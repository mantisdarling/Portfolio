import "server-only";
import { sql } from "drizzle-orm";
import {
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";

/**
 * Stores incoming contact form inquiries.
 * Strict varchar bounds and check constraints match Zod validation limits.
 */
export const contactSubmissions = pgTable(
  "contact_submissions",
  {
    id: serial("id").primaryKey(),
    submissionId: varchar("submission_id", { length: 64 }).notNull(),
    idempotencyKey: varchar("idempotency_key", { length: 64 }).notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    email: varchar("email", { length: 160 }).notNull(),
    subject: varchar("subject", { length: 120 }).notNull(),
    message: varchar("message", { length: 2000 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().default("queued"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("contact_submission_id_uidx").on(table.submissionId),
    uniqueIndex("contact_idempotency_key_uidx").on(table.idempotencyKey),
    index("contact_status_created_idx").on(table.status, table.createdAt),
    check(
      "contact_status_chk",
      sql`${table.status} IN ('queued', 'sent', 'failed')`,
    ),
    check("contact_name_len_chk", sql`char_length(${table.name}) >= 2`),
    check("contact_message_len_chk", sql`char_length(${table.message}) >= 10`),
  ],
);

/**
 * Tamper-evident hash-chained security audit log.
 * Each row's `entryHash` chains `prevHash + timestamp + eventType + fingerprintHash + payloadDigest`.
 */
export const securityEvents = pgTable(
  "security_events",
  {
    id: serial("id").primaryKey(),
    eventType: varchar("event_type", { length: 48 }).notNull(),
    fingerprintHash: varchar("fingerprint_hash", { length: 64 }).notNull(),
    payloadDigest: varchar("payload_digest", { length: 64 }).notNull(),
    prevHash: varchar("prev_hash", { length: 64 }).notNull(),
    entryHash: varchar("entry_hash", { length: 64 }).notNull(),
    metadata: text("metadata").notNull().default("{}"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("security_events_entry_hash_uidx").on(table.entryHash),
    index("security_events_type_created_idx").on(
      table.eventType,
      table.createdAt,
    ),
  ],
);
