import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  CERTIFICATIONS,
  EXPERIENCE_HIGHLIGHTS,
  FAQ_ITEMS,
  FIELD_NOTES,
  GALLERY_ITEMS,
  PROJECTS,
  SITE,
} from "@/data/portfolio";
import { HETDEX_NODES, NEUROSCHED_NODES } from "@/data/architecture";
import { TERMINAL_OUTPUTS } from "@/data/commands";

const projectSchema = z.object({
  slug: z.string().min(1),
  index: z.string().min(2),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  year: z.string().min(4),
  role: z.string().min(1),
  duration: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(10),
  challenge: z.string().min(10),
  architecture: z.string().min(10),
  stack: z.array(z.string().min(1)).min(1),
  metrics: z
    .array(z.object({ label: z.string().min(1), value: z.string().min(1) }))
    .min(1),
  highlights: z.array(z.string().min(1)).min(1),
  accent: z.string().startsWith("#"),
  pattern: z.enum(["grid", "diagonal", "radial", "bars", "signal"]),
  image: z.string().startsWith("/images/").optional(),
  liveUrl: z.string().url(),
  repoUrl: z.string().url(),
});

describe("portfolio data integrity", () => {
  it("validates all projects against strict Zod schema", () => {
    expect(PROJECTS.length).toBeGreaterThanOrEqual(5);
    for (const p of PROJECTS) {
      expect(() => projectSchema.parse(p)).not.toThrow();
    }
  });

  it("ensures every referenced local asset exists in public/", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    for (const p of PROJECTS) {
      if (p.image) {
        expect(fs.existsSync(path.join(publicDir, p.image))).toBe(true);
      }
    }
    for (const g of GALLERY_ITEMS) {
      if (g.image) {
        expect(fs.existsSync(path.join(publicDir, g.image))).toBe(true);
      }
    }
    for (const f of FIELD_NOTES) {
      if (f.image) {
        expect(fs.existsSync(path.join(publicDir, f.image))).toBe(true);
      }
    }
  });

  it("has populated metadata, architecture nodes, and terminal commands", () => {
    expect(SITE.email).toContain("@");
    expect(EXPERIENCE_HIGHLIGHTS.length).toBeGreaterThan(0);
    expect(CERTIFICATIONS.length).toBeGreaterThan(0);
    expect(FAQ_ITEMS.length).toBeGreaterThan(0);
    expect(NEUROSCHED_NODES.length).toBe(6);
    expect(HETDEX_NODES.length).toBe(4);
    expect(TERMINAL_OUTPUTS.whoami?.length).toBeGreaterThan(0);
    expect(TERMINAL_OUTPUTS.neofetch?.length).toBeGreaterThan(0);
    expect(TERMINAL_OUTPUTS.specs?.length).toBeGreaterThan(0);
  });
});
