import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/vitals/route";

it("only logs validated same-origin measurements without URLs or cookies", () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const submit = (name: string, value: string, source = "same-origin") =>
    POST(new Request("https://www.mantisdarling.in/api/vitals?private=1", {
      method: "POST",
      headers: { "sec-fetch-site": source, "x-vital": name, "x-value": value, cookie: "test=1" },
    })).status;
  try {
    expect(submit("CLS", "0.0245")).toBe(204);
    expect(submit("INP", "85", "cross-site")).toBe(403);
    expect(submit("other", "34")).toBe(400);
    expect(submit("LCP", "NaN")).toBe(400);
    expect(log.mock.calls).toEqual([["[web-vital]", { name: "CLS", value: 0.0245 }]]);
  } finally {
    log.mockRestore();
  }
});
