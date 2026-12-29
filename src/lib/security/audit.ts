import "server-only";
import crypto from "node:crypto";
import { desc } from "drizzle-orm";
import { getEnv } from "@/lib/env";
import { getDb } from "@/lib/db";
import { securityEvents } from "@/lib/db/schema";
import type { VerifiedClientFingerprint } from "@/lib/security/types";

export type SecurityEventType =
  | "canary_trigger"
  | "signature_failure"
  | "replay_detected"
  | "quarantine_ban"
  | "contact_submitted"
  | "webhook_processed";

let lastKnownChainHash = "0".repeat(64);

function getAuditHmacKey(): string {
  try {
    const env = getEnv();
    return (
      env.HMAC_SECRET_CURRENT ??
      env.WEBHOOK_HMAC_SECRET ??
      "ephemeral-local-audit-chain-key"
    );
  } catch {
    return "ephemeral-local-audit-chain-key";
  }
}

export function computeAuditEntryHash(params: {
  prevHash: string;
  timestampIso: string;
  eventType: SecurityEventType;
  fingerprintHash: string;
  payloadDigest: string;
  serverKey: string;
}): string {
  const material = `${params.prevHash}|${params.timestampIso}|${params.eventType}|${params.fingerprintHash}|${params.payloadDigest}`;
  return crypto
    .createHmac("sha256", params.serverKey)
    .update(material, "utf8")
    .digest("hex");
}

/**
 * Appends a tamper-evident hash-chained security event to Postgres (when configured)
 * and updates the in-memory chain tail. Never throws to avoid masking security responses.
 */
export async function recordSecurityEvent(params: {
  eventType: SecurityEventType;
  fingerprint: VerifiedClientFingerprint;
  payloadSummary: Record<string, string | number | boolean>;
}): Promise<string> {
  const timestampIso = new Date().toISOString();
  const safeJson = JSON.stringify(params.payloadSummary);
  const payloadDigest = crypto
    .createHash("sha256")
    .update(safeJson, "utf8")
    .digest("hex");

  let prevHash = lastKnownChainHash;
  const db = getDb();

  if (db) {
    try {
      const [latest] = await db
        .select({ entryHash: securityEvents.entryHash })
        .from(securityEvents)
        .orderBy(desc(securityEvents.id))
        .limit(1);
      if (latest?.entryHash) {
        prevHash = latest.entryHash;
      }
    } catch {
      // Fallback to in-memory tail
    }
  }

  const entryHash = computeAuditEntryHash({
    prevHash,
    timestampIso,
    eventType: params.eventType,
    fingerprintHash: params.fingerprint,
    payloadDigest,
    serverKey: getAuditHmacKey(),
  });

  lastKnownChainHash = entryHash;

  if (db) {
    try {
      await db.insert(securityEvents).values({
        eventType: params.eventType,
        fingerprintHash: params.fingerprint,
        payloadDigest,
        prevHash,
        entryHash,
        metadata: safeJson,
      });
    } catch {
      // Never crash request handling on audit telemetry write
    }
  }

  return entryHash;
}
