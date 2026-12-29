import { describe, expect, it, vi } from "vitest";
import { signHmacPayload, verifyHmacPayload } from "@/lib/hmac";
import { contactSchema } from "@/lib/validation";
import { fetchWithRetry } from "@/lib/fetch-retry";

describe("HMAC webhook signing", () => {
  const secret = "super-secret-signing-key-1234";
  const body = JSON.stringify({ submissionId: "abc", subject: "Hello" });

  it("verifies a valid fresh signature", () => {
    const now = 1700000000;
    const header = signHmacPayload(body, secret, now);
    expect(verifyHmacPayload(body, header, secret, 300, now + 60)).toBe(true);
  });

  it("rejects a tampered body", () => {
    const now = 1700000000;
    const header = signHmacPayload(body, secret, now);
    expect(
      verifyHmacPayload(`${body} `, header, secret, 300, now + 10),
    ).toBe(false);
  });

  it("rejects stale timestamps to prevent replay attacks", () => {
    const now = 1700000000;
    const header = signHmacPayload(body, secret, now);
    expect(verifyHmacPayload(body, header, secret, 300, now + 301)).toBe(false);
  });
});

describe("contactSchema validation", () => {
  it("accepts valid inquiry payloads", () => {
    const result = contactSchema.safeParse({
      name: "Alex Rivera",
      email: "alex@example.com",
      subject: "Senior role",
      message: "Would love to chat about a full-stack role on our team.",
      company: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects honeypot-filled bot submissions", () => {
    const result = contactSchema.safeParse({
      name: "Bot",
      email: "bot@spam.test",
      subject: "Buy links",
      message: "Click this link for guaranteed ranking today.",
      company: "SpamCorp",
    });
    expect(result.success).toBe(false);
  });
});

describe("fetchWithRetry", () => {
  it("retries transient 503 responses and succeeds", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
      .mockResolvedValueOnce(new Response("ok", { status: 200 }));

    vi.stubGlobal("fetch", fetchMock);
    const sleep = vi.fn().mockResolvedValue(undefined);

    const res = await fetchWithRetry("https://api.resend.com/emails", {}, {
      maxRetries: 2,
      baseDelayMs: 10,
      sleep,
    });

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });
});
