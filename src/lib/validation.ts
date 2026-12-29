import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(160),
  subject: z.string().trim().min(3, "Please add a short subject").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Message should be at least 10 characters")
    .max(2000),
  /** Honeypot field: bots fill this, real users never see it. */
  company: z.string().max(0, "Invalid submission").optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const idempotencyKeySchema = z
  .string()
  .uuid("Idempotency-Key must be a valid UUID");

export const contactJobSchema = z.object({
  submissionId: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  subject: z.string().min(1),
  message: z.string().min(1),
  receivedAt: z.string().min(1),
});

export type ContactJobPayload = z.infer<typeof contactJobSchema>;
