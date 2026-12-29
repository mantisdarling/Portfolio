import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getEnv } from "@/lib/env";
import { verifyHmacPayload } from "@/lib/hmac";
import { contactJobSchema } from "@/lib/validation";
import { fetchWithRetry } from "@/lib/fetch-retry";
import { getDb } from "@/lib/db";
import { contactSubmissions } from "@/lib/db/schema";

/**
 * Async webhook consumer invoked by Upstash QStash.
 * Verifies HMAC-SHA256 signature with constant-time comparison before
 * sending the email via Resend with timeout + exponential backoff retries.
 */
export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const env = getEnv();
  const rawBody = await request.text();

  // Verify HMAC signature when configured (required in production)
  if (env.WEBHOOK_HMAC_SECRET) {
    const signature = request.headers.get("x-portfolio-signature");
    const valid = verifyHmacPayload(rawBody, signature, env.WEBHOOK_HMAC_SECRET);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid webhook signature", requestId },
        { status: 401 },
      );
    }
  } else if (env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Webhook secret is not configured", requestId },
      { status: 500 },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON payload", requestId },
      { status: 400 },
    );
  }

  const parsed = contactJobSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid job payload", requestId },
      { status: 400 },
    );
  }

  const job = parsed.data;

  // Dispatch email via Resend with timeout + exponential backoff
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
      // Non-2xx triggers QStash automatic retry / DLQ routing.
      return NextResponse.json(
        { error: "Email delivery failed", requestId },
        { status: 502 },
      );
    }
  } else {
    console.info("[webhook/qstash] Simulated email delivery:", {
      submissionId: job.submissionId,
      subject: job.subject,
    });
  }

  const db = getDb();
  if (db) {
    await db
      .update(contactSubmissions)
      .set({ status: "sent", processedAt: new Date() })
      .where(eq(contactSubmissions.submissionId, job.submissionId));
  }

  return NextResponse.json({ ok: true, submissionId: job.submissionId, requestId });
}
