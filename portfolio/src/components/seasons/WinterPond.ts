import type { Point } from "@/components/seasons/WinterArtwork";

import { loadSeasonArtwork } from "@/components/seasons/loadSeasonArtwork";
import {
  branchDeflection,
  ease,
  HEIGHT,
  paintBird,
  paintBranch,
  paintReflection,
  snowSources,
  WIDTH,
} from "@/components/seasons/WinterArtwork";

export type WinterPhase = "idle" | "react" | "falling" | "settle";

interface Flake {
  from: Point;
  water: Point;
  size: number;
  release: number;
  flight: number;
}

function waterPoint(
  bounds: DOMRect,
  position: Point,
  depth: number,
  drift: number
) {
  for (const rise of [0, 20, -19]) {
    const y = Math.min(422, position.y + depth + rise);
    for (const dx of [drift, drift - 25, drift + 20, drift - 51, drift + 37]) {
      const x = position.x + dx;
      if (
        document
          .elementFromPoint(
            bounds.left + (x * bounds.width) / WIDTH,
            bounds.top + (y * bounds.height) / HEIGHT
          )
          ?.closest("[data-feed]")
      )
        return { x, y };
    }
  }
  return null;
}

function paintSnow(
  ctx: CanvasRenderingContext2D,
  point: Point,
  size: number,
  opacity: number,
  turn = 0,
  flat = 1
) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(turn);
  ctx.scale(size, size * flat);
  ctx.globalAlpha = opacity;
  const shade = ctx.createLinearGradient(-0.35, -0.88, 0.44, 0.8);
  shade.addColorStop(0, "#fffff7");
  shade.addColorStop(0.36, "#f5fbf7");
  shade.addColorStop(0.73, "#d7e9ee");
  shade.addColorStop(1, "#7aa5b7");
  ctx.fillStyle = shade;
  ctx.strokeStyle = "#7194a36d";
  ctx.lineWidth = 0.105;
  ctx.beginPath();
  ctx.moveTo(-0.96, 0.23);
  ctx.bezierCurveTo(-1.12, -0.06, -0.72, -0.47, -0.48, -0.5);
  ctx.bezierCurveTo(-0.28, -0.9, 0.17, -0.79, 0.32, -0.57);
  ctx.bezierCurveTo(0.59, -0.66, 0.68, -0.26, 0.88, -0.19);
  ctx.bezierCurveTo(1.14, 0.12, 0.77, 0.57, 0.5, 0.55);
  ctx.bezierCurveTo(0.09, 0.88, -0.09, 0.47, -0.44, 0.58);
  ctx.bezierCurveTo(-0.66, 0.58, -0.9, 0.45, -0.96, 0.23);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Reflected sky on the far crest, cooler compressed water on the near crest. */
function paintWater(
  ctx: CanvasRenderingContext2D,
  point: Point,
  t: number,
  emphasis = 1
) {
  const lifetime = 1.18;
  ctx.save();
  ctx.translate(point.x, point.y);
  for (let i = 0; i < 3; i++) {
    const age = t - i * 0.136;
    if (age < 0 || age >= lifetime) continue;
    const progress = age / lifetime;
    const radius =
      (5 + 61 * (1 - (1 - progress) ** 1.7)) * (0.96 - i * 0.1) * emphasis;
    const envelope = ease(age / 0.07) * (1 - ease(progress)) * (0.9 - i * 0.13);
    ctx.globalAlpha = envelope;
    ctx.lineWidth = (1.7 - progress * 0.75) * emphasis;
    ctx.strokeStyle = "#f6fffd";
    ctx.beginPath();
    ctx.ellipse(
      -4 * progress,
      0.3 + 3 * progress,
      radius,
      radius * 0.225,
      -0.105,
      Math.PI * 1.02,
      Math.PI * 1.89
    );
    ctx.stroke();
    ctx.strokeStyle = "#518191ce";
    ctx.lineWidth *= 0.8;
    ctx.beginPath();
    ctx.ellipse(
      -4 * progress,
      1.3 + 3 * progress,
      radius,
      radius * 0.235,
      -0.105,
      Math.PI * 0.04,
      Math.PI * 0.91
    );
    ctx.stroke();
    ctx.strokeStyle = "#e2f8f7d2";
    ctx.lineWidth *= 0.66;
    ctx.beginPath();
    ctx.ellipse(
      -4 * progress,
      2.75 + 3 * progress,
      radius * 1.04,
      radius * 0.244,
      -0.105,
      Math.PI * 0.21,
      Math.PI * 0.83
    );
    ctx.stroke();
  }
  if (t < 0.22) {
    const p = t / 0.22;
    ctx.globalAlpha =
      Math.sin(Math.PI * Math.min(1, p + 0.15)) * (1 - p) * 0.88;
    ctx.strokeStyle = "#f6ffff";
    ctx.lineWidth = 1.38 * emphasis;
    ctx.beginPath();
    ctx.moveTo(-5 * emphasis, 0);
    ctx.quadraticCurveTo(
      -6 * emphasis,
      -9 * Math.sin(Math.PI * p) * emphasis,
      -2 * emphasis,
      -3 * emphasis
    );
    ctx.moveTo(4 * emphasis, -0.2);
    ctx.quadraticCurveTo(
      6 * emphasis,
      -6 * Math.sin(Math.PI * p) * emphasis,
      8 * emphasis,
      -3 * emphasis
    );
    ctx.stroke();
  }
  ctx.restore();
}

function paintFlake(
  ctx: CanvasRenderingContext2D,
  flake: Flake,
  t: number,
  index: number
) {
  const age = t - flake.release;
  if (age < 0) return;
  if (age < flake.flight) {
    const p = age / flake.flight;
    const fall = 0.22 * p + 0.78 * p * p;
    const x =
      flake.from.x +
      (flake.water.x - flake.from.x) * p +
      Math.sin(p * Math.PI) * (index % 2 ? 2.2 : 4.3);
    const y = flake.from.y + (flake.water.y - flake.from.y) * fall;
    paintSnow(
      ctx,
      { x, y },
      flake.size,
      0.99,
      p * (index % 2 ? -0.98 : 0.67),
      0.64 + 0.36 * ease(p / 0.21)
    );
    return;
  }
  const wet = age - flake.flight;
  if (wet < 0.19) {
    paintSnow(
      ctx,
      flake.water,
      flake.size * (1 - 0.58 * ease(wet / 0.19)),
      0.82 * (1 - ease(wet / 0.19)),
      0,
      0.36
    );
  }
  if (index === 0) paintWater(ctx, flake.water, wet);
  else if (index === 1) paintWater(ctx, flake.water, wet, 0.37);
}

export function createWinterPond(
  canvas: HTMLCanvasElement,
  active: boolean,
  onPhase: (phase: WinterPhase) => void
) {
  const context = canvas.getContext("2d");
  const birdLayer = document.createElement("canvas");
  birdLayer.width = WIDTH;
  birdLayer.height = HEIGHT;
  const birdPaint = birdLayer.getContext("2d");
  if (!context || !birdPaint) return;
  const ctx = context;
  const plumage = birdPaint;
  const bird = loadSeasonArtwork("bird-idle.webp");
  const branch = loadSeasonArtwork("snowy-perch.webp");
  let frame = 0,
    previous = 0,
    startAt: number | null = null;
  let ready = false,
    disposed = false,
    watching = false;
  let attention = 0;
  let phase: WinterPhase = "idle";
  let flakes: Flake[] = [];

  function updatePhase(next: WinterPhase) {
    if (phase === next) return;
    phase = next;
    onPhase(next);
  }

  function draw(now: number) {
    if (active) frame = requestAnimationFrame(draw);
    if (!ready || (active && now - previous < 23)) return;
    const delta = previous ? Math.min(80, now - previous) : 28;
    previous = now;
    let time = startAt === null ? 5 : (now - startAt) / 1000;
    const lead = flakes[0];
    const impact = lead ? lead.release + lead.flight : Infinity;
    if (startAt !== null) {
      if (time >= impact + 1.28) {
        startAt = null;
        time = 5;
        flakes = [];
        updatePhase("idle");
      } else if (time >= impact) {
        updatePhase("settle");
      } else if (lead && time >= lead.release) {
        updatePhase("falling");
      }
    }

    attention +=
      ((watching && startAt === null ? 1 : 0) - attention) *
      (1 - Math.exp(-delta / 165));
    const ambient = active ? now / 1000 : 0;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    plumage.clearRect(0, 0, WIDTH, HEIGHT);
    paintBird(plumage, bird, time, ambient, attention);
    const wake = time >= impact ? 1 - ease((time - impact) / 0.95) : 0;
    paintReflection(ctx, birdLayer, time, ambient * 1.15, wake);
    paintBranch(ctx, branch, time);

    for (const source of snowSources) {
      const visible =
        startAt === null || time < source.release
          ? 1
          : ease((time - 1.35) / 0.87);
      if (visible > 0)
        paintSnow(
          ctx,
          { x: source.x, y: source.y + branchDeflection(source.x, time) },
          source.size,
          0.89 * visible,
          -0.04,
          0.64
        );
    }
    ctx.drawImage(birdLayer, 0, 0);
    flakes.forEach((flake, i) => paintFlake(ctx, flake, time, i));
  }

  function resize() {
    if (startAt === null) return;
    startAt = null;
    flakes = [];
    watching = false;
    updatePhase("idle");
  }

  window.addEventListener("resize", resize);
  void Promise.all([bird.decode(), branch.decode()])
    .then(() => {
      if (disposed) return;
      ready = true;
      draw(performance.now());
      canvas.dataset.painted = "";
    })
    .catch(() => {
      /* The painted HTML fallback stays visible when a texture cannot load. */
    });

  return {
    watch(value: boolean) {
      watching = value;
    },
    start() {
      if (!ready || !active || startAt !== null) return false;
      const scene = canvas.getBoundingClientRect();
      const candidates = snowSources.map((source) => {
        const from = {
          x: source.x,
          y: source.y + branchDeflection(source.x, source.release),
        };
        const water = waterPoint(scene, from, source.depth, source.drift);
        return (
          water && {
            from,
            water,
            size: source.size,
            release: source.release,
            flight: source.flight,
          }
        );
      });
      if (!candidates[0]) return false;
      flakes = candidates.filter((flake) => flake !== null);
      startAt = performance.now();
      updatePhase("react");
      return true;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      delete canvas.dataset.painted;
      window.removeEventListener("resize", resize);
    },
  };
}
