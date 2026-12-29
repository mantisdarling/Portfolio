import "server-only";
import { z } from "zod";
import { sanitizeText } from "@/lib/security/sanitize";
import {
  brandValidatedEmail,
  type SanitizedString,
  type ValidatedEmail,
} from "@/lib/security/types";

const sanitizedField = (minLen: number, maxLen: number, msg: string) =>
  z
    .string()
    .max(maxLen * 2)
    .transform((val) => sanitizeText(val))
    .refine((val) => val.length >= minLen, { message: msg })
    .refine((val) => val.length <= maxLen, { message: `Must be at most ${maxLen} characters` });

export const contactSchema = z
  .object({
    name: sanitizedField(2, 80, "Please enter your name"),
    email: z
      .string()
      .trim()
      .max(160)
      .transform((val) => sanitizeText(val).toLowerCase())
      .pipe(z.string().email("Please enter a valid email").max(160))
      .transform((val) => brandValidatedEmail(val)),
    subject: sanitizedField(3, 120, "Please add a short subject"),
    message: sanitizedField(
      10,
      2000,
      "Message should be at least 10 characters",
    ),
    /** Honeypot field: bots fill this, real users never see it. */
    company: z.string().max(0, "Invalid submission").optional().default(""),
    /** Optional client form-open timestamp (ms) for human-fill verification. */
    issuedAt: z.number().int().positive().optional(),
  })
  .strict();

export type ContactInput = {
  name: SanitizedString;
  email: ValidatedEmail;
  subject: SanitizedString;
  message: SanitizedString;
  company: string;
  issuedAt?: number;
};

export const idempotencyKeySchema = z
  .string()
  .uuid("Idempotency-Key must be a valid UUID");

export const contactJobSchema = z
  .object({
    submissionId: z.string().min(1).max(64),
    name: sanitizedField(1, 80, "Invalid name"),
    email: z
      .string()
      .trim()
      .email()
      .max(160)
      .transform((val) => brandValidatedEmail(val.toLowerCase())),
    subject: sanitizedField(1, 120, "Invalid subject"),
    message: sanitizedField(1, 2000, "Invalid message"),
    receivedAt: z.string().min(1).max(64),
  })
  .strict();

export type ContactJobPayload = z.infer<typeof contactJobSchema>;
