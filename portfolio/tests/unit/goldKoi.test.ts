import { expect, it } from "vitest";

import { createGoldKoi } from "@/components/water/goldKoi";

it.for([
  { sx: 1, sy: 0.625, food: null },
  { sx: 1, sy: 0.625, food: { x: 0.31, y: 0.56 } },
  { sx: 0.54, sy: 1.17, food: null },
  { sx: 0.54, sy: 1.17, food: { x: 0.82, y: 0.25 } },
])(
  "enters quickly and stays in the pond at the regular cruise pace ($sx, $food)",
  ({ sx, sy, food }) => {
    const koi = createGoldKoi(sx, sy);
    const dt = 1 / 60;
    expect(koi.pose[1] + (0.6 * koi.pose[3]) / sy).toBeLessThan(0);
    let peakEntrySpeed = 0;
    let peakCruiseSpeed = 0;
    let visibleFrames = 0;
    for (let frame = 0; frame < 45 / dt; frame++) {
      const [x, y, angle, length] = koi.pose;
      koi.step(dt, sx, sy, food);
      const [nextX, nextY, nextAngle] = koi.pose;
      const dx = (nextX - x) * sx;
      const dy = (nextY - y) * sy;
      const distance = Math.hypot(dx, dy);
      const turn = Math.atan2(
        Math.sin(nextAngle - angle),
        Math.cos(nextAngle - angle)
      );
      if (frame < 120) peakEntrySpeed = Math.max(peakEntrySpeed, distance / dt);
      if (frame > 600 && Math.abs(dx) < sx / 2 && Math.abs(dy) < sy / 2) {
        peakCruiseSpeed = Math.max(peakCruiseSpeed, distance / dt);
        expect((Math.abs(turn) * length) / distance).toBeLessThan(1.42);
      }
      if (frame > 20 / dt && nextX > 0 && nextX < 1 && nextY > 0 && nextY < 1)
        visibleFrames++;
    }
    expect(peakEntrySpeed).toBeGreaterThan(0.22);
    expect(peakCruiseSpeed).toBeGreaterThan(0.045);
    expect(peakCruiseSpeed).toBeLessThan(0.086);
    expect(visibleFrames).toBeGreaterThan(15 / dt);
  }
);

it("responds to fresh food after settling into the same cruise as the other koi", () => {
  const pond = { sx: 1, sy: 0.625 };
  const dt = 1 / 60;
  const koi = createGoldKoi(pond.sx, pond.sy);
  for (let i = 0; i < 12 / dt; i++) koi.step(dt, pond.sx, pond.sy, null);
  const [x, y, heading] = koi.pose;
  const food = {
    x: x + Math.cos(heading) * 0.48,
    y: y + (Math.sin(heading) * 0.48) / pond.sy,
  };
  for (let i = 0; i < 36; i++) koi.step(dt, pond.sx, pond.sy, food);
  const distance = Math.hypot(koi.pose[0] - x, (koi.pose[1] - y) * pond.sy);
  expect(distance / (36 * dt)).toBeGreaterThan(0.14);
});
