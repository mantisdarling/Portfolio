CREATE TABLE "contact_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"submission_id" varchar(64) NOT NULL,
	"idempotency_key" varchar(64) NOT NULL,
	"name" varchar(80) NOT NULL,
	"email" varchar(160) NOT NULL,
	"subject" varchar(120) NOT NULL,
	"message" varchar(2000) NOT NULL,
	"status" varchar(24) DEFAULT 'queued' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	CONSTRAINT "contact_status_chk" CHECK ("contact_submissions"."status" IN ('queued', 'sent', 'failed')),
	CONSTRAINT "contact_name_len_chk" CHECK (char_length("contact_submissions"."name") >= 2),
	CONSTRAINT "contact_message_len_chk" CHECK (char_length("contact_submissions"."message") >= 10)
);
--> statement-breakpoint
CREATE TABLE "security_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_type" varchar(48) NOT NULL,
	"fingerprint_hash" varchar(64) NOT NULL,
	"payload_digest" varchar(64) NOT NULL,
	"prev_hash" varchar(64) NOT NULL,
	"entry_hash" varchar(64) NOT NULL,
	"metadata" text DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "contact_submission_id_uidx" ON "contact_submissions" USING btree ("submission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "contact_idempotency_key_uidx" ON "contact_submissions" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "contact_status_created_idx" ON "contact_submissions" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "security_events_entry_hash_uidx" ON "security_events" USING btree ("entry_hash");--> statement-breakpoint
CREATE INDEX "security_events_type_created_idx" ON "security_events" USING btree ("event_type","created_at");