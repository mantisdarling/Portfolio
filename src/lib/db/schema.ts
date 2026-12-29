import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  varchar,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Stores incoming contact form inquiries.
 * Indexes support fast idempotency lookups and admin queue filtering.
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
    message: text("message").notNull(),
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
  ],
);

/**
 * Tracks aggregate view counts per project slug using atomic increments.
 */
export const projectViews = pgTable(
  "project_views",
  {
    slug: varchar("slug", { length: 80 }).primaryKey(),
    views: integer("views").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("project_views_updated_idx").on(table.updatedAt)],
);
