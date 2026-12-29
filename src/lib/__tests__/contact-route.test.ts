import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/contact/route";

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200) + 1}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact", () => {
  it("rejects invalid form inputs with HTTP 400", async () => {
    const res = await POST(
      makeRequest({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "Too short",
        company: "",
      }),
    );
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error?: string; issues?: unknown[] };
    expect(json.error).toBe("Request rejected");
    expect(json.issues).toBeUndefined();
  });

  it("rejects malformed Idempotency-Key header with HTTP 400", async () => {
    const res = await POST(
      makeRequest(
        {
          name: "Alex Rivera",
          email: "alex@example.com",
          subject: "Research collaboration",
          message: "Interested in discussing your HETDEX and NeuroSched work.",
          company: "",
        },
        { "idempotency-key": "not-a-uuid" },
      ),
    );
    expect(res.status).toBe(400);
  });

  it("accepts valid inquiry and deduplicates identical Idempotency-Key", async () => {
    const key = crypto.randomUUID();
    const ip = "192.168.50.10";
    const payload = {
      name: "Alex Rivera",
      email: "alex@example.com",
      subject: "Research collaboration",
      message: "Interested in discussing your HETDEX and NeuroSched work.",
      company: "",
    };

    const first = await POST(
      makeRequest(payload, { "idempotency-key": key, "x-forwarded-for": ip }),
    );
    expect(first.status).toBe(202);
    const firstJson = (await first.json()) as {
      accepted?: boolean;
      submissionId?: string;
    };
    expect(firstJson.accepted).toBe(true);
    expect(firstJson.submissionId).toBeDefined();

    const second = await POST(
      makeRequest(payload, { "idempotency-key": key, "x-forwarded-for": ip }),
    );
    expect(second.status).toBe(200);
    const secondJson = (await second.json()) as {
      accepted?: boolean;
      duplicate?: boolean;
      submissionId?: string;
    };
    expect(secondJson.accepted).toBe(true);
    expect(secondJson.duplicate).toBe(true);
    expect(secondJson.submissionId).toBe(firstJson.submissionId);
  });
});
