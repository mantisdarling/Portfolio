import { afterEach, expect, it, vi } from "vitest";
import { createDialWater } from "../../components/sections/dialWater";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([
  [320, 113, 30],
  [390, 148, 30],
  [1366, 740, 40],
])("keeps fast spray below the labels at %i pixels", (width, radius, clearance) => {
  vi.stubGlobal("window", { innerWidth: width, devicePixelRatio: 3 });
  vi.stubGlobal("Path2D", class {
    lineTo() {}
    moveTo() {}
    arc() {}
    closePath() {}
  });
  let seed = 11;
  vi.spyOn(Math, "random").mockImplementation(() => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  });

  // Record each droplet's center and both canvas scales, including velocity stretch.
  const edges: number[] = [];
  let distance = 0;
  let stretch = 1;
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    createRadialGradient: gradient,
    createConicGradient: gradient,
    translate(x: number, y: number) {
      if (x || y) distance = Math.hypot(x, y - radius) - radius;
    },
    scale(x: number, y: number) {
      if (x !== y) stretch = Math.max(x, y);
      else if (distance > 0) {
        edges.push(distance + x * stretch);
        distance = 0;
      }
    },
  }, { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) });
  const canvas = { style: {}, getContext: () => context } as unknown as HTMLCanvasElement;
  const water = createDialWater(canvas)!;
  water.resize(width, 844, radius, clearance);
  for (let i = 1; i <= 12; i++) water.paint(i * 16, 0);
  expect(edges).toHaveLength(0);
  for (let i = 13; i <= 90; i++) water.paint(i * 16, i < 38 ? 14 : i < 60 ? -14 : 0);
  expect(edges.length).toBeGreaterThan(0);
  expect(Math.max(...edges)).toBeLessThanOrEqual(clearance - 3 + 1e-6);
});
