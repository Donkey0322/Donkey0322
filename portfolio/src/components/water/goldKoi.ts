import type { Point } from "@/components/water/koiMotion";

import {
  advanceKoi,
  angleError,
  createResidentKoi,
} from "@/components/water/koiMotion";

export interface GoldVisit {
  food: Point | null;
  swimmer?: ReturnType<typeof createGoldKoi>;
}

// Explore owns the visit and the button. Water updates its geometry each frame.
export interface GoldInteraction {
  visit: GoldVisit;
  button: HTMLButtonElement;
  canSwim: boolean;
}

export function createGoldKoi(sx: number, sy: number) {
  const fish = {
    x: sx < sy ? 0.74 : 0.58,
    y: -0.17 / sy,
    angle: Math.PI * 0.58,
    length: 0.22,
    speed: 0.15,
    turn: 0,
    phase: 0,
  };
  const pose = new Float32Array([fish.x, fish.y, fish.angle, fish.length]);
  const beat = new Float32Array([fish.phase, 0, 0.98]);
  let resident: ReturnType<typeof createResidentKoi> | null = null;
  let lastFood: Point | null = null;

  return {
    pose,
    beat,
    step(dt: number, sx: number, sy: number, food: Point | null) {
      if (resident) {
        if (food && food !== lastFood) resident.attract(food);
        lastFood = food;
        resident.step(dt, sx, sy);
        pose.set(resident.poses);
        beat.set(resident.beats);
        return;
      }

      lastFood = food;
      const portrait = sx < sy;
      // A feed can guide the entrance, but keep it in clear water.
      const goalX = food
        ? Math.min(
            portrait ? 0.73 : 0.48,
            Math.max(portrait ? 0.4 : 0.29, food.x)
          )
        : portrait
          ? 0.6
          : 0.42;
      const goalY = food
        ? Math.min(
            portrait ? 0.48 : 0.59,
            Math.max(portrait ? 0.39 : 0.36, food.y)
          )
        : portrait
          ? 0.44
          : 0.51;
      const dx = (goalX - fish.x) * sx;
      const dy = (goalY - fish.y) * sy;
      const distance = Math.hypot(dx, dy);
      const speed =
        0.14 + 0.16 * Math.min(1, Math.max(0, (distance - 0.095) / 0.24));
      const turn = 5 * angleError(Math.atan2(dy, dx), fish.angle);
      const bend = advanceKoi(
        fish,
        speed,
        turn,
        1 - Math.exp(-6 * dt),
        1 - Math.exp(-8 * dt),
        dt,
        sx,
        sy
      );
      pose.set([fish.x, fish.y, fish.angle, fish.length]);
      beat.set([fish.phase, bend, 0.98]);
      // Keep the position, heading and tail beat continuous as cruise takes over.
      if (distance < 0.095) resident = createResidentKoi(fish);
    },
  };
}
