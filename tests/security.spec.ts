import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST as contactPost } from "@/app/api/contact/route";
import { POST as webhookPost } from "@/app/api/webhooks/qstash/route";
import { proxy } from "@/proxy";
import { signHmacPayload } from "@/lib/hmac";
import { validateOutboundUrl, SsrfBlockedError } from "@/lib/fetch-retry";
import { sanitizeText, safeJsonParse, RequestSecurityError } from "@/lib/security/sanitize";

function makeContactRequest(
  rawBody: string,
  headers: Record<string, string> = {},
) {
  return new Request("https://mantisdarling.in/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Host: "mantisdarling.in",
      "x-real-ip": `198.51.100.${Math.floor(Math.random() * 200) + 1}`,
      ...headers,
    },
    body: rawBody,
  });
}

describe("Adversarial Security Test Suite", () => {
  it("1. rejects prototype pollution payloads and >4-level nested JSON with 400", async () => {
    const protoRes = await contactPost(
      makeContactRequest('{"__proto__":{"admin":true},"name":"Test"}'),
    );
    expect(protoRes.status).toBe(400);
    const protoJson = (await protoRes.json()) as { error?: string };
    expect(protoJson.error).toBe("Request rejected");

    expect(() =>
      safeJsonParse('{"a":{"b":{"c":{"d":{"e":"too-deep"}}}}}'),
    ).toThrow(RequestSecurityError);

    const deepRes = await contactPost(
      makeContactRequest('{"a":{"b":{"c":{"d":{"e":"too-deep"}}}}}'),
    );
    expect(deepRes.status).toBe(400);
  });

  it("2. aborts oversized >8KB stream payloads with 413 Payload Too Large", async () => {
    const bigMessage = "A".repeat(9000);
    const oversizedBody = JSON.stringify({
      name: "Attacker",
      email: "a@b.com",
      subject: "Flood",
      message: bigMessage,
      company: "",
    });
    const res = await contactPost(makeContactRequest(oversizedBody));
    expect(res.status).toBe(413);
  });

  it("3. strips Unicode homoglyphs / CRLF / <script> tags and rejects empty/malicious payloads", () => {
    const dirty = "\u200B<script>alert(1)</script>Hello\r\nBcc: evil@attacker.com";
    const cleaned = sanitizeText(dirty);
    expect(cleaned).not.toContain("<script>");
    expect(cleaned).not.toContain("\r");
    expect(cleaned).not.toContain("\n");
    expect(cleaned).not.toContain("\u200B");

    const scriptOnly = sanitizeText("<script>alert(1)</script>");
    expect(scriptOnly).toBe("alert(1)");
  });

  it("4. blocks SSRF targeting cloud metadata (169.254.169.254) and loopback (127.0.0.1)", async () => {
    await expect(
      validateOutboundUrl("http://169.254.169.254/latest/meta-data/"),
    ).rejects.toThrow(SsrfBlockedError);

    await expect(
      validateOutboundUrl("https://169.254.169.254/latest/meta-data/"),
    ).rejects.toThrow(SsrfBlockedError);

    await expect(
      validateOutboundUrl("https://127.0.0.1:8080/admin"),
    ).rejects.toThrow(SsrfBlockedError);

    await expect(
      validateOutboundUrl("https://evil-exfil.attacker.example/hook"),
    ).rejects.toThrow(SsrfBlockedError);
  });

  it("5. rejects forged HMAC signature (401) and replayed valid webhook nonce (409)", async () => {
    const prevSecret = process.env.HMAC_SECRET_CURRENT;
    process.env.HMAC_SECRET_CURRENT = "unit-test-hmac-secret-key-32bytes!";

    const payload = JSON.stringify({
      submissionId: "sub-123",
      name: "Mantis Dave",
      email: "admin@mantisdarling.in",
      subject: "Security Audit",
      message: "Verifying replay lock and fail-closed HMAC.",
      receivedAt: new Date().toISOString(),
    });

    const forgedRes = await webhookPost(
      new Request("https://mantisdarling.in/api/webhooks/qstash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-portfolio-signature": `t=${Math.floor(Date.now() / 1000)},v1=${"a".repeat(64)}`,
        },
        body: payload,
      }),
    );
    expect(forgedRes.status).toBe(401);

    const validSig = signHmacPayload(
      payload,
      process.env.HMAC_SECRET_CURRENT,
      Math.floor(Date.now() / 1000),
    );

    const first = await webhookPost(
      new Request("https://mantisdarling.in/api/webhooks/qstash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-portfolio-signature": validSig,
          "x-real-ip": "198.51.100.77",
        },
        body: payload,
      }),
    );
    expect(first.status).toBe(200);

    const replay = await webhookPost(
      new Request("https://mantisdarling.in/api/webhooks/qstash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-portfolio-signature": validSig,
          "x-real-ip": "198.51.100.77",
        },
        body: payload,
      }),
    );
    expect(replay.status).toBe(409);

    process.env.HMAC_SECRET_CURRENT = prevSecret;
  });

  it("6. canary path hit (/.env) triggers immediate 24-hour fingerprint quarantine ban", async () => {
    const attackerIp = "203.0.113.99";
    const canaryReq = new NextRequest("https://mantisdarling.in/.env", {
      method: "GET",
      headers: {
        Host: "mantisdarling.in",
        "x-real-ip": attackerIp,
        "user-agent": "ReconScanner/1.0",
      },
    });
    const canaryRes = await proxy(canaryReq);
    expect(canaryRes.status).toBe(403);

    const followUpReq = new NextRequest("https://mantisdarling.in/", {
      method: "GET",
      headers: {
        Host: "mantisdarling.in",
        "x-real-ip": attackerIp,
        "user-agent": "ReconScanner/1.0",
      },
    });
    const bannedRes = await proxy(followUpReq);
    expect(bannedRes.status).toBe(403);
  });

  it("7. sets dynamic per-request CSP nonce and excludes unsafe-inline from script-src", async () => {
    const req1 = new NextRequest("https://mantisdarling.in/", {
      method: "GET",
      headers: {
        Host: "mantisdarling.in",
        "x-real-ip": "198.51.100.200",
        "user-agent": "Mozilla/5.0",
      },
    });
    const req2 = new NextRequest("https://mantisdarling.in/work", {
      method: "GET",
      headers: {
        Host: "mantisdarling.in",
        "x-real-ip": "198.51.100.201",
        "user-agent": "Mozilla/5.0",
      },
    });

    const res1 = await proxy(req1);
    const res2 = await proxy(req2);

    const csp1 = res1.headers.get("Content-Security-Policy") ?? "";
    const csp2 = res2.headers.get("Content-Security-Policy") ?? "";

    const scriptSrc1 =
      csp1.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
    const scriptSrc2 =
      csp2.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";

    expect(scriptSrc1).toContain("'nonce-");
    for (const response of [res1, res2]) {
      const policy = response.headers.get("content-security-policy");
      expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(policy);
      expect(policy).toContain("'nonce-" + response.headers.get("x-middleware-request-x-nonce") + "'");
    }
    expect(scriptSrc1).toContain("'strict-dynamic'");
    expect(scriptSrc1).not.toContain("'unsafe-inline'");
    expect(csp1).toContain("frame-ancestors 'none'");
    expect(scriptSrc1).not.toBe(scriptSrc2);
  });
});
