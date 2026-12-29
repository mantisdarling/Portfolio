import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getEnv } from "@/lib/env";
import {
  computeSignatureDigest,
  DEFAULT_MAX_AGE_SECONDS,
  verifyAndBrandWebhookPayload,
} from "@/lib/hmac";
import { contactJobSchema } from "@/lib/validation";
import { fetchWithRetry } from "@/lib/fetch-retry";
import { getDb } from "@/lib/db";
import { contactSubmissions } from "@/lib/db/schema";
import { acquireReplayNonce, quarantineFingerprint } from "@/lib/redis";
import { computeClientFingerprint } from "@/lib/security/fingerprint";
import { recordSecurityEvent } from "@/lib/security/audit";
import { MAX_BODY_BYTES, safeJsonParse } from "@/lib/security/sanitize";

/**
 * Async webhook consumer invoked by Upstash QStash.
 * Enforces fail-closed dual-key HMAC-SHA256 verification, 180s replay window,
 * 300s atomic Redis nonce lock, bounded JSON parsing, and SSRF-locked egress.
 */
export async function POST(request: Request) {
  const requestId = crypto.randomUUID();

  try {
    const env = getEnv();
    const fp = await computeClientFingerprint(
      request,
      env.HMAC_SECRET_CURRENT ?? env.WEBHOOK_HMAC_SECRET,
    );

    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.split(";")[0]?.trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "Request rejected" }, { status: 415 });
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request rejected" }, { status: 413 });
    }

    const secrets = [
      env.HMAC_SECRET_CURRENT,
      env.HMAC_SECRET_PREVIOUS,
      env.WEBHOOK_HMAC_SECRET,
    ].filter((s): s is string => typeof s === "string" && s.length >= 16);

    const signature = request.headers.get("x-portfolio-signature");

    // Fail-closed: if no keys configured or signature invalid -> 401
    const verifiedPayload = verifyAndBrandWebhookPayload(
      rawBody,
      signature,
      secrets,
      DEFAULT_MAX_AGE_SECONDS,
    );
    if (!verifiedPayload || !signature) {
      await quarantineFingerprint(fp, "webhook-signature-failure");
      await recordSecurityEvent({
        eventType: "signature_failure",
        fingerprint: fp,
        payloadSummary: { requestId },
      });
      return NextResponse.json({ error: "Request rejected" }, { status: 401 });
    }

    // Atomic 300s Redis SET NX replay lock
    const nonceDigest = computeSignatureDigest(signature);
    const acquired = await acquireReplayNonce(nonceDigest, 300);
    if (!acquired) {
      await recordSecurityEvent({
        eventType: "replay_detected",
        fingerprint: fp,
        payloadSummary: { requestId },
      });
      return NextResponse.json({ error: "Request rejected" }, { status: 409 });
    }

    const parsedJson = safeJsonParse(verifiedPayload);
    const parsed = contactJobSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return NextResponse.json({ error: "Request rejected" }, { status: 400 });
    }

    const job = parsed.data;

    if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL) {
      const response = await fetchWithRetry(
        "https://api.resend.com/emails",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: env.CONTACT_FROM_EMAIL,
            to: [env.CONTACT_TO_EMAIL],
            reply_to: job.email,
            subject: `[Portfolio] ${job.subject}`,
            text: `From: ${job.name} <${job.email}>\nReceived: ${job.receivedAt}\nID: ${job.submissionId}\n\n${job.message}`,
          }),
        },
        { timeoutMs: 5000, maxRetries: 2 },
      );

      if (!response.ok) {
        console.error("[webhook/qstash] Resend delivery failed", {
          requestId,
          status: response.status,
          submissionId: job.submissionId,
        });
        return NextResponse.json({ error: "Request rejected" }, { status: 502 });
      }
    } else {
      console.info("[webhook/qstash] Simulated email delivery:", {
        submissionId: job.submissionId,
      });
    }

    const db = getDb();
    if (db) {
      await db
        .update(contactSubmissions)
        .set({ status: "sent", processedAt: new Date() })
        .where(eq(contactSubmissions.submissionId, job.submissionId));
    }

    await recordSecurityEvent({
      eventType: "webhook_processed",
      fingerprint: fp,
      payloadSummary: { submissionId: job.submissionId },
    });

    return NextResponse.json({ ok: true, submissionId: job.submissionId });
  } catch {
    return NextResponse.json({ error: "Request rejected" }, { status: 500 });
  }
}
