import { afterEach, expect, it, vi } from "vitest";
import { createDialWater } from "./dialWater";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([
  { radius: 98, clearance: 30 },
  { radius: 140, clearance: 30 },
  { radius: 600, clearance: 30 },
  { radius: 633, clearance: 40 },
  { radius: 740, clearance: 40 },
])("keeps waves and stretched spray clear of labels at radius $radius", ({ radius, clearance }) => {
  let peak = 0;
  let spray = 0;
  let distance = 0;
  let stretch = 1;
  const noop = () => {};
  const gradient = () => ({ addColorStop: noop });
  vi.stubGlobal("window", { devicePixelRatio: 2 });
  vi.spyOn(Math, "random").mockReturnValue(0.85);
  vi.stubGlobal("Path2D", class {
    lineTo(x: number, y: number) {
      peak = Math.max(peak, Math.hypot(x, y - radius) - radius);
    }
    moveTo = noop;
    arc = noop;
    closePath = noop;
  });
  const ctx = {
    createConicGradient: gradient, createRadialGradient: gradient,
    setTransform: noop, clearRect: noop, beginPath: noop, fill: noop, stroke: noop,
    save: noop, restore: noop, rotate: noop, ellipse: noop, arc: noop,
    translate(x: number, y: number) {
      if (x || y) {
        distance = Math.hypot(x, y - radius);
        stretch = 1;
      }
    },
    scale(x: number, y: number) {
      if (x !== y) stretch = x;
      else if (x < 8) spray = Math.max(spray, distance + x * stretch - radius);
    },
  };
  const canvas = { style: {}, getContext: () => ctx } as unknown as HTMLCanvasElement;
  const water = createDialWater(canvas)!;
  water.resize(2 * radius + 90, 950, radius, clearance);
  for (let i = 1; i <= 90; i++) {
    if (i === 20) water.setDetail(36);
    if (i === 52) water.setDetail(60);
    water.paint(i * 1000 / 60, i < 28 ? 18 : i < 55 ? -18 : 0);
  }
  expect(peak).toBeGreaterThan(8);
  expect(spray).toBeGreaterThan(peak + 6);
  expect(Math.max(peak, spray)).toBeLessThan(clearance - 2);
});
