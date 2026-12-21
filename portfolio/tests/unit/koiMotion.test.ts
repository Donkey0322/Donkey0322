import { describe, expect, it } from "vitest";

import { createKoiMotion, FEEDING_SECONDS } from "@/components/water/koiMotion";

describe("koi motion", () => {
  it.for([
    { cover: true, sx: 1, sy: 0.625, fps: 30 },
    { cover: false, sx: 1, sy: 0.625, fps: 60 },
    { cover: true, sx: 0.54, sy: 1.17, fps: 60 },
    { cover: false, sx: 0.54, sy: 1.17, fps: 120 },
  ])("keeps turns wide and wraps only offscreen ($cover, $sx by $sy at $fps FPS)", ({ cover, sx, sy, fps }) => {
    const motion = createKoiMotion(cover, sx < sy);
    const dt = 1 / fps;
    motion.step(dt, sx, sy);
    let wraps = 0;
    let worstCurvature = 0;

    for (let frame = 1; frame <= 75 * fps; frame++) {
      const before = motion.poses.slice();
      if (frame <= 20 * fps && frame % (5 * fps) === 1) {
        motion.attract({ x: before[8] + 0.01, y: before[9] }, 4);
      }
      motion.step(dt, sx, sy);
      for (let i = 0; i < before.length; i += 4) {
        const [x, y, angle, length] = motion.poses.subarray(i, i + 4);
        const oldX = before[i], oldY = before[i + 1], oldAngle = before[i + 2];
        const dx = (x - oldX) * sx;
        const dy = (y - oldY) * sy;
        if (Math.abs(dx) > sx / 2 || Math.abs(dy) > sy / 2) {
          if (Math.abs(dx) > sx / 2) expect(Math.min(Math.abs(x - 0.5), Math.abs(oldX - 0.5))).toBeGreaterThan(0.5 + 0.58 * length / sx);
          if (Math.abs(dy) > sy / 2) expect(Math.min(Math.abs(y - 0.5), Math.abs(oldY - 0.5))).toBeGreaterThan(0.5 + 0.58 * length / sy);
          wraps++;
          continue;
        }

        const distance = Math.hypot(dx, dy);
        const turn = Math.atan2(Math.sin(angle - oldAngle), Math.cos(angle - oldAngle));
        expect(distance).toBeGreaterThan(0.005 * dt);
        worstCurvature = Math.max(worstCurvature, Math.abs(turn) * length / distance);
      }
    }

    expect(wraps).toBeGreaterThan(0);
    expect(worstCurvature).toBeLessThan(1 / 0.70);
  });

  it.for([
    { sx: 1, sy: 0.625, wait: 0, x: 0.42, y: 0.54 },
    { sx: 1, sy: 0.625, wait: 8, x: 0.75, y: 0.72 },
    { sx: 0.54, sy: 1.17, wait: 0, x: 0.42, y: 0.54 },
    { sx: 0.54, sy: 1.17, wait: 20, x: 0.25, y: 0.4 },
  ])("gathers the three koi and keeps them near the food ($sx by $sy)", ({ sx, sy, wait, x, y }) => {
    const fps = 60;
    const motion = createKoiMotion(false, sx < sy);
    for (let i = 0; i < wait * fps; i++) motion.step(1 / fps, sx, sy);
    motion.attract({ x, y });
    let firstGathered = Infinity;
    let together = 0;
    let longestGathering = 0;

    for (let frame = 0; frame < FEEDING_SECONDS * fps; frame++) {
      motion.step(1 / fps, sx, sy);
      const distances = [0, 4, 8].map(i =>
        Math.hypot((motion.poses[i] - x) * sx, (motion.poses[i + 1] - y) * sy),
      );
      if (Math.max(...distances) < 0.25) {
        firstGathered = Math.min(firstGathered, frame / fps);
        together++;
        longestGathering = Math.max(longestGathering, together);
      } else {
        together = 0;
      }
    }

    expect(firstGathered).toBeLessThan(4);
    expect(longestGathering / fps).toBeGreaterThan(2);
  });

  it("cruises slowly, sprints to food, glides while eating and resumes cruising", () => {
    const motion = createKoiMotion(false, false);
    const dt = 1 / 60;
    const sy = 0.625;
    const advance = (frames: number) => {
      const [x, y] = motion.poses;
      for (let i = 0; i < frames; i++) motion.step(dt, 1, sy);
      return Math.hypot(motion.poses[0] - x, (motion.poses[1] - y) * sy) / (frames * dt);
    };

    advance(1);
    const cruise = advance(30);
    expect(cruise).toBeGreaterThan(0.03);
    expect(cruise).toBeLessThan(0.07);
    const [x, y, angle] = motion.poses;
    motion.attract({ x: x + Math.cos(angle) * 0.49, y: y + Math.sin(angle) * 0.49 / sy });
    expect(advance(30)).toBeGreaterThan(cruise * 3);
    advance(150);
    expect(advance(60)).toBeLessThan(cruise * 0.5);
    advance((FEEDING_SECONDS - 4 + 1) * 60);
    const resumed = advance(30);
    expect(resumed).toBeGreaterThan(0.03);
    expect(resumed).toBeLessThan(0.08);
  });

  it("sends a single idle koi to inspect a splash and gives feeding priority", () => {
    const motion = createKoiMotion(false, false);
    const control = createKoiMotion(false, false);
    const dt = 1 / 60;
    const sy = 0.625;
    const advance = (frames: number) => {
      for (let i = 0; i < frames; i++) {
        motion.step(dt, 1, sy);
        control.step(dt, 1, sy);
      }
    };
    advance(1);
    const [x, y, heading] = motion.poses;
    const point = { x: x + Math.cos(heading + .45) * .25, y: y + Math.sin(heading + .45) * .25 / sy };
    motion.lookAt(point, 1, sy);
    expect(motion.curiousKoi).toBe(0);
    advance(85);
    const distance = (poses: Float32Array) => Math.hypot(poses[0] - point.x, (poses[1] - point.y) * sy);
    expect(distance(motion.poses)).toBeLessThan(distance(control.poses));
    expect(motion.poses.slice(4)).toEqual(control.poses.slice(4));

    advance(265);
    expect(motion.curiousKoi).toBeNull();
    motion.attract({ x: .4, y: .5 });
    motion.lookAt(point, 1, sy);
    expect(motion.curiousKoi).toBeNull();
  });

  it("leaves the first feeding spot when fresh food lands elsewhere", () => {
    const motion = createKoiMotion(false, false);
    motion.attract({ x: 0.42, y: 0.54 });
    for (let i = 0; i < 240; i++) motion.step(1 / 60, 1, 0.625);
    motion.attract({ x: 0.92, y: 0.24 });
    for (let i = 0; i < 240; i++) motion.step(1 / 60, 1, 0.625);
    for (const i of [0, 4, 8]) {
      expect(Math.hypot(motion.poses[i] - 0.92, (motion.poses[i + 1] - 0.24) * 0.625)).toBeLessThan(0.25);
    }
  });
});
