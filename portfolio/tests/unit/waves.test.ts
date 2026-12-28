import { describe, expect, it } from "vitest";

import { Waves } from "@/components/water/waves";

describe("Cover refraction", () => {
  it("keeps the same resolution along the long edge when the screen rotates", () => {
    const wide = new Waves(2);
    const tall = new Waves(0.5);
    expect([wide.width, wide.height]).toEqual([tall.height, tall.width]);
    expect(wide.width).toBeGreaterThan(wide.height);
  });

  it("propagates a disturbance across the water and leaves the boundary flat", () => {
    const water = new Waves(1);
    const center = water.width / 2;
    const sample = (x: number) =>
      water.normals()[4 * (center * water.width + x)];
    expect(sample(center + 2)).toBe(128);
    water.drop(0.5, 0.5, 1);
    expect(sample(center - 2)).toBeGreaterThan(128);
    expect(sample(center + 2)).toBeLessThan(128);
    expect(sample(center + 12)).toBe(128);

    for (let i = 0; i < 16; i++) water.step();
    expect(sample(center + 12)).not.toBe(128);
    expect(sample(0)).toBe(128);
  });
});
