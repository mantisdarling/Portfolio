import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { contactSchema, idempotencyKeySchema } from "@/lib/validation";
import {
  checkContactRateLimit,
  getIdempotencyRecord,
  isFingerprintQuarantined,
  isGlobalCircuitBreakerActive,
  quarantineFingerprint,
  recordSecurityStrike,
  setIdempotencyRecord,
} from "@/lib/redis";
import { getDb } from "@/lib/db";
import { contactSubmissions } from "@/lib/db/schema";
import { enqueueContactJob } from "@/lib/qstash";
import {
  computeClientFingerprint,
  verifyPowSolution,
} from "@/lib/security/fingerprint";
import {
  readBoundedJsonBody,
  RequestSecurityError,
} from "@/lib/security/sanitize";
import { recordSecurityEvent } from "@/lib/security/audit";

const MIN_HUMAN_FILL_MS = 800;

function verifySameOriginPost(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost !== host.toLowerCase()) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();

  try {
    const env = getEnv();
    const fp = await computeClientFingerprint(
      request,
      env.HMAC_SECRET_CURRENT ?? env.WEBHOOK_HMAC_SECRET,
    );

    // 1. Tier-2 Quarantine Check
    if (await isFingerprintQuarantined(fp)) {
      return NextResponse.json({ error: "Request rejected" }, { status: 403 });
    }

    // 2. Cross-Site Defense (Sec-Fetch-Site / Origin check)
    if (!verifySameOriginPost(request)) {
      await recordSecurityStrike(fp, "cross-site-origin-mismatch");
      return NextResponse.json({ error: "Request rejected" }, { status: 403 });
    }

    // 3. Tier-3 Global Circuit Breaker (Proof-of-Work challenge under velocity spike)
    if (await isGlobalCircuitBreakerActive()) {
      const powHeader = request.headers.get("x-pow-solution");
      if (!(await verifyPowSolution(fp, powHeader))) {
        return NextResponse.json(
          { error: "Request rejected" },
          { status: 429, headers: { "Retry-After": "60", "X-PoW-Required": "sha256:4" } },
        );
      }
    }

    // 4. Tier-1 Sliding-Window Rate Limit
    const rate = await checkContactRateLimit(fp);
    if (!rate.success) {
      return NextResponse.json(
        { error: "Request rejected" },
        { status: 429, headers: { "Retry-After": String(rate.resetSeconds) } },
      );
    }

    // 5. Validate Idempotency-Key
    const rawKey = request.headers.get("idempotency-key");
    const keyResult = rawKey
      ? idempotencyKeySchema.safeParse(rawKey)
      : { success: true as const, data: crypto.randomUUID() };

    if (!keyResult.success) {
      await recordSecurityStrike(fp, "invalid-idempotency-key");
      return NextResponse.json({ error: "Request rejected" }, { status: 400 });
    }
    const idempotencyKey = keyResult.data;

    // 6. Return cached response for duplicate submissions
    const existing = await getIdempotencyRecord(idempotencyKey);
    if (existing) {
      return NextResponse.json(
        {
          accepted: true,
          duplicate: true,
          submissionId: existing,
        },
        { status: 200 },
      );
    }

    // 7. Bounded Stream Cutoff (8KB) + Prototype-Safe Depth-Capped JSON Parse
    const body = await readBoundedJsonBody(request);

    // 8. Strict Zod Schema + NFKC/XSS/CRLF Sanitization -> Branded Types
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      const banned = await recordSecurityStrike(fp, "invalid-contact-schema");
      if (banned) {
        await recordSecurityEvent({
          eventType: "quarantine_ban",
          fingerprint: fp,
          payloadSummary: { reason: "invalid-contact-schema" },
        });
      }
      return NextResponse.json({ error: "Request rejected" }, { status: 400 });
    }

    // 9. Minimum human form-fill time check when issuedAt timestamp is provided
    if (
      parsed.data.issuedAt !== undefined &&
      Date.now() - parsed.data.issuedAt < MIN_HUMAN_FILL_MS
    ) {
      await quarantineFingerprint(fp, "headless-fast-submit");
      return NextResponse.json({ error: "Request rejected" }, { status: 400 });
    }

    const submissionId = crypto.randomUUID();
    const receivedAt = new Date().toISOString();

    // 10. Persist to Postgres using 100% parameterized Drizzle insert
    const db = getDb();
    if (db) {
      await db
        .insert(contactSubmissions)
        .values({
          submissionId,
          idempotencyKey,
          name: parsed.data.name,
          email: parsed.data.email,
          subject: parsed.data.subject,
          message: parsed.data.message,
          status: "queued",
        })
        .onConflictDoNothing();
    }

    // 11. Enqueue background email delivery via QStash
    const job = await enqueueContactJob({
      submissionId,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      receivedAt,
    });

    await setIdempotencyRecord(idempotencyKey, submissionId, 86400);

    await recordSecurityEvent({
      eventType: "contact_submitted",
      fingerprint: fp,
      payloadSummary: { submissionId, deliveryMode: job.mode },
    });

    return NextResponse.json(
      {
        accepted: true,
        submissionId,
        deliveryMode: job.mode,
      },
      { status: 202 },
    );
  } catch (error) {
    if (error instanceof RequestSecurityError) {
      return NextResponse.json(
        { error: "Request rejected" },
        { status: error.status },
      );
    }
    console.error("[api/contact] internal error", {
      requestId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json({ error: "Request rejected" }, { status: 500 });
  }
}
