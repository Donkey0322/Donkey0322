export interface Point { x: number; y: number }

interface Koi extends Point {
  angle: number;
  length: number;
  cruise: number;
  strokeRate: number;
  followPond: boolean;
  arrived: boolean;
  speed: number;
  turn: number;
  phase: number;
  seed: number;
  alpha: number;
}

export const FEEDING_SECONDS = 6.5;

const POND_CRUISE = 0.056;
const POND_STROKE_RATE = 0.9;
const TAU = 2 * Math.PI;
const TURN_RADIUS = 0.72; // In body lengths, in the same isotropic units as speed.
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function smoothstep(min: number, max: number, value: number) {
  const t = clamp((value - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
}

export function angleError(target: number, current: number) {
  return (target - current + 3 * Math.PI) % TAU - Math.PI;
}

function createFish(cover: boolean, portrait: boolean): Koi[] {
  const start = cover
    ? [[portrait ? 0.27 : 0.15, portrait ? 0.31 : 0.49, -1.32], [0.8, 0.8, 2.65], [0.66, 0.22, -2.8]]
    : [[0.60, 0.16, 2.9], [0.88, 0.80, 2.65], [0.34, 0.57, -1]];
  const lengths = cover ? [0.29, 0.32, 0.17] : [0.19, 0.21, 0.245];
  const speeds = [0.052, 0.063, POND_CRUISE];
  const opacities = [0.82, 0.9, 0.98];
  return start.map(([x, y, angle], index) => ({
    x, y, angle,
    length: lengths[index],
    cruise: speeds[index],
    strokeRate: index === 2 ? POND_STROKE_RATE : 0.72 + index * 0.09,
    followPond: index === 2,
    arrived: false,
    speed: speeds[index],
    turn: 0,
    phase: index * 2.5,
    seed: index * 2.5 + 0.3,
    alpha: opacities[index],
  }));
}

// Guide one koi around open water using the tangent to an oval. It never chases a point.
function pondTurn(fish: Koi, sx: number, sy: number, cover: boolean, time: number) {
  const radius = 0.31 * Math.min(sx, sy);
  const rx = radius + 0.18 * Math.max(0, sx - sy);
  const ry = radius + 0.18 * Math.max(0, sy - sx);
  const x = (fish.x - 0.49) * sx / rx;
  const y = (fish.y - (cover ? 0.47 : 0.48)) * sy / ry;
  const distance = Math.hypot(x, y);
  const desiredRadius = 1 + 0.14 * Math.sin(time * 0.23 + fish.seed);
  const inward = clamp((desiredRadius - distance) * 1.4, -1.2, 0.65);
  const desired = Math.atan2((-x + inward * y) * ry, (y + inward * x) * rx);
  return angleError(desired, fish.angle) * 1.3 * smoothstep(0.08, 0.38, distance);
}

type SwimmingPose = Pick<Koi, "x" | "y" | "angle" | "length" | "speed" | "turn" | "phase">;

export function advanceKoi(
  koi: SwimmingPose,
  desiredSpeed: number, desiredTurn: number, speedBlend: number, turnBlend: number,
  dt: number, sx: number, sy: number,
) {
  koi.speed += (desiredSpeed - koi.speed) * speedBlend;
  const turnLimit = koi.speed / (koi.length * TURN_RADIUS);
  koi.turn = clamp(
    koi.turn + (clamp(desiredTurn, -turnLimit, turnLimit) - koi.turn) * turnBlend,
    -turnLimit, turnLimit,
  );
  const halfTurn = koi.turn * dt * 0.5;
  // Follow the arc tangent through the middle of the frame.
  koi.x += Math.cos(koi.angle + halfTurn) * koi.speed * dt / sx;
  koi.y += Math.sin(koi.angle + halfTurn) * koi.speed * dt / sy;
  koi.angle = (koi.angle + 2 * halfTurn + 3 * Math.PI) % TAU - Math.PI;
  koi.phase = (koi.phase + dt * (2.5 + 24 * koi.speed)) % TAU;
  return koi.turn / turnLimit;
}

export function createKoiMotion(cover: boolean, portrait: boolean) {
  return createSwimmers(createFish(cover, portrait), cover);
}

// Match the ordinary koi that circles the pond, starting from the entrance pose.
export function createResidentKoi(pose: SwimmingPose) {
  return createSwimmers([{
    ...pose,
    cruise: POND_CRUISE,
    strokeRate: POND_STROKE_RATE,
    followPond: true,
    arrived: false,
    seed: 7.8,
    alpha: 0.98,
  }], false);
}

function createSwimmers(fish: Koi[], cover: boolean) {
  const poses = new Float32Array(fish.length * 4);
  const beats = new Float32Array(fish.length * 3);
  let time = 0;
  let food: Point | null = null;
  let feedingTime = 0;
  let glance: { point: Point; index: number; remaining: number } | null = null;

  return {
    poses,
    beats,
    get curiousKoi() { return glance?.index ?? null; },
    stopLooking() { glance = null; },
    lookAt(point: Point, sx: number, sy: number) {
      if (cover || feedingTime > 0) return;
      let nearest = .62;
      let chosen = -1;
      for (const [index, koi] of fish.entries()) {
        if (koi.x < .04 || koi.x > .96 || koi.y < .05 || koi.y > .94) continue;
        const dx = (point.x - koi.x) * sx, dy = (point.y - koi.y) * sy;
        const heading = Math.abs(angleError(Math.atan2(dy, dx), koi.angle));
        const distance = Math.hypot(dx, dy);
        // A fish already swimming away from a splash at the viewport edge
        // needs room to turn. Prefer a fish that can approach across the pond.
        const effort = distance + heading * .13 + smoothstep(1.3, 2.6, heading) * .09;
        if (distance > .48) continue;
        if (effort < nearest) {
          nearest = effort;
          chosen = index;
        }
      }
      if (chosen >= 0) glance = { point, index: chosen, remaining: 4.4 };
    },
    attract(point: Point, seconds = FEEDING_SECONDS) {
      glance = null;
      food = point;
      for (const koi of fish) koi.arrived = false;
      feedingTime = seconds;
    },
    step(dt: number, sx: number, sy: number) {
      time += dt;
      feedingTime = Math.max(0, feedingTime - dt);
      if (glance) {
        glance.remaining -= dt;
        if (glance.remaining <= 0) glance = null;
      }
      const feedStrength = smoothstep(0, 1.6, feedingTime);
      const speedBlend = 1 - Math.exp(-dt * (1.8 + 5 * feedStrength));
      const turnBlend = 1 - Math.exp(-dt * (2.8 + 7 * feedStrength));
      for (const [index, koi] of fish.entries()) {
        const t = time + koi.seed;
        const stroke = Math.max(0, Math.sin(t * koi.strokeRate)) ** 3;
        let desiredSpeed = koi.cruise * (0.80 + 0.12 * Math.sin(t * 0.48) + 0.54 * stroke);
        let desiredTurn = 0.17 * Math.sin(t * 0.47) + 0.09 * Math.sin(t * 0.93);
        if (koi.followPond) desiredTurn = 0.32 * desiredTurn + pondTurn(koi, sx, sy, cover, time);

        if (food && feedStrength > 0) {
          const dx = (food.x - koi.x) * sx;
          const dy = (food.y - koi.y) * sy;
          const distance = Math.hypot(dx, dy);
          const error = angleError(Math.atan2(dy, dx), koi.angle);
          // Leave room to finish a turn when the food is behind the fish.
          // Once it reaches the food, glide instead of circling for another pass.
          const reach = koi.length * (0.58 + 0.18 * smoothstep(0.55, 1.5, Math.abs(error)));
          const facingAway = smoothstep(1.55, 2.15, Math.abs(error));
          if (distance < 0.35 * koi.length || (distance <= reach && Math.abs(error) < 1.65)) koi.arrived = true;
          const approach = koi.arrived ? 0 : Math.max(facingAway, smoothstep(reach, reach + 0.16, distance));
          const foodSpeed = koi.cruise * (0.14 + 5.8 * approach);
          desiredSpeed += feedStrength * (foodSpeed - desiredSpeed);
          desiredTurn += feedStrength * ((koi.arrived ? 0 : error * 6) - desiredTurn);
        }

        if (glance?.index === index && feedStrength === 0) {
          const dx = (glance.point.x - koi.x) * sx, dy = (glance.point.y - koi.y) * sy;
          const distance = Math.hypot(dx, dy);
          const heading = angleError(Math.atan2(dy, dx), koi.angle);
          const inspect = smoothstep(0, 1.1, glance.remaining) * (1 - smoothstep(3.85, 4.4, glance.remaining));
          if (glance.remaining < 3.5 && distance < koi.length * .43 && Math.abs(heading) < 1.3) glance.remaining = Math.min(glance.remaining, .72);
          desiredTurn += (heading * 3.6 - desiredTurn) * inspect;
          desiredSpeed += (koi.cruise * (1 + 1.65 * smoothstep(.12, .33, distance)) - desiredSpeed) * inspect;
        }

        const bend = advanceKoi(koi, desiredSpeed, desiredTurn, speedBlend, turnBlend, dt, sx, sy);

        // Keep approaching on the same side while food is present. When the
        // fish resume cruising, reappear only from beyond the opposite edge.
        const mx = 0.66 * koi.length / sx;
        const my = 0.66 * koi.length / sy;
        if (feedingTime === 0) {
          if (koi.x > 1 + mx) koi.x = -mx;
          if (koi.x < -mx) koi.x = 1 + mx;
          if (koi.y > 1 + my) koi.y = -my;
          if (koi.y < -my) koi.y = 1 + my;
        }
        poses[index * 4] = koi.x;
        poses[index * 4 + 1] = koi.y;
        poses[index * 4 + 2] = koi.angle;
        poses[index * 4 + 3] = koi.length;
        beats[index * 3] = koi.phase;
        beats[index * 3 + 1] = bend;
        beats[index * 3 + 2] = koi.alpha;
      }
    },
  };
}

// A quiet oval keeps the moonlit koi in the open water between the scenery.
export function createMoonKoi() {
  const pose = new Float32Array(4);
  const beat = new Float32Array(3);
  let orbit = -Math.PI * 0.32;
  let phase = 0;

  return {
    pose,
    beat,
    step(dt: number, sx: number, sy: number, light: number) {
      const portrait = sx < sy;
      const rx = portrait ? 0.19 : 0.15;
      const ry = portrait ? 0.105 : 0.17;
      orbit = (orbit + dt * .53) % TAU;
      const dx = -rx * sx * Math.sin(orbit);
      const dy = ry * sy * Math.cos(orbit);
      phase = (phase + dt * (2.5 + 24 * .53 * Math.hypot(dx, dy))) % TAU;
      pose.set([
        (portrait ? .60 : .33) + rx * Math.cos(orbit),
        (portrait ? .39 : .50) + ry * Math.sin(orbit),
        Math.atan2(dy, dx),
        .20,
      ]);
      beat.set([phase, .36, light * .98]);
    },
  };
}
