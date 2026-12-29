import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { contactSchema, idempotencyKeySchema } from "@/lib/validation";
import {
  checkContactRateLimit,
  getIdempotencyRecord,
  setIdempotencyRecord,
} from "@/lib/redis";
import { getDb } from "@/lib/db";
import { contactSubmissions } from "@/lib/db/schema";
import { enqueueContactJob } from "@/lib/qstash";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();

  try {
    // 1. Sliding-window rate limiting
    const ip = getClientIp(request);
    const rate = await checkContactRateLimit(ip);
    if (!rate.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly.", requestId },
        { status: 429 },
      );
    }

    // 2. Validate optional/provided Idempotency-Key
    const rawKey = request.headers.get("idempotency-key");
    const keyResult = rawKey
      ? idempotencyKeySchema.safeParse(rawKey)
      : { success: true as const, data: crypto.randomUUID() };

    if (!keyResult.success) {
      return NextResponse.json(
        { error: "Invalid Idempotency-Key header (expected UUID).", requestId },
        { status: 400 },
      );
    }
    const idempotencyKey = keyResult.data;

    // 3. Return cached response for duplicate submissions
    const existing = await getIdempotencyRecord(idempotencyKey);
    if (existing) {
      return NextResponse.json(
        {
          accepted: true,
          duplicate: true,
          submissionId: existing,
          requestId,
        },
        { status: 200 },
      );
    }

    // 4. Parse & strictly validate body with Zod (includes honeypot check)
    const body: unknown = await request.json().catch(() => null);
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your form fields.",
          issues: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
          requestId,
        },
        { status: 400 },
      );
    }

    const submissionId = crypto.randomUUID();
    const receivedAt = new Date().toISOString();

    // 5. Persist to Postgres if configured (serverless pooled HTTP driver)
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

    // 6. Enqueue background email delivery via QStash (retries + DLQ)
    const job = await enqueueContactJob({
      submissionId,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      receivedAt,
    });

    // 7. Store idempotency key for 24h
    await setIdempotencyRecord(idempotencyKey, submissionId, 86400);

    return NextResponse.json(
      {
        accepted: true,
        submissionId,
        deliveryMode: job.mode,
        requestId,
      },
      { status: 202 },
    );
  } catch (error) {
    console.error("[api/contact] failed", { requestId, error });
    return NextResponse.json(
      { error: "Unable to process your message right now.", requestId },
      { status: 500 },
    );
  }
}
