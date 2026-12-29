import "server-only";
import { Client } from "@upstash/qstash";
import { getEnv } from "@/lib/env";
import { signHmacPayload } from "@/lib/hmac";
import { validateOutboundUrl } from "@/lib/fetch-retry";
import type { ContactJobPayload } from "@/lib/validation";

/**
 * Enqueues an async contact-delivery job onto Upstash QStash so the user's
 * HTTP request returns 202 Accepted immediately while delivery retries happen
 * reliably in the background (with DLQ support).
 */
export async function enqueueContactJob(
  payload: ContactJobPayload,
): Promise<{ queued: boolean; mode: "qstash" | "local-log" }> {
  const env = getEnv();
  const rawBody = JSON.stringify(payload);

  if (env.QSTASH_TOKEN) {
    const client = new Client({ token: env.QSTASH_TOKEN });
    const destination = `${env.SITE_URL.replace(/\/$/, "")}/api/webhooks/qstash`;
    await validateOutboundUrl(destination);

    const signingSecret = env.HMAC_SECRET_CURRENT ?? env.WEBHOOK_HMAC_SECRET;
    const signatureHeader = signingSecret
      ? signHmacPayload(rawBody, signingSecret)
      : undefined;

    await client.publishJSON({
      url: destination,
      body: payload,
      retries: 3,
      headers: signatureHeader
        ? { "x-portfolio-signature": signatureHeader }
        : undefined,
    });

    return { queued: true, mode: "qstash" };
  }

  // Local development fallback when QStash credentials aren't set yet.
  console.info("[local-queue] Contact job recorded:", {
    submissionId: payload.submissionId,
    receivedAt: payload.receivedAt,
  });
  return { queued: true, mode: "local-log" };
}
