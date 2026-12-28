import { useEffect } from "react";

import type { RefObject } from "react";

import { loadSeasonArtwork } from "@/components/seasons/loadSeasonArtwork";

export const HEDGEHOG_WIDTH = 350;
export const HEDGEHOG_HEIGHT = 292;
export const LEAF_RELEASE_MS = 330;

interface Point {
  x: number;
  y: number;
}

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function pulse(time: number, start: number, peak: number, end: number) {
  return (
    ease((time - start) / (peak - start)) *
    (1 - ease((time - peak) / (end - peak)))
  );
}

function influence(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  return 1 - ease(Math.hypot((x - cx) / rx, (y - cy) / ry));
}

const columns = [0, 55, 97, 125, 151, 180, 214, 265, 310, HEDGEHOG_WIDTH];
const rows = [0, 62, 113, 145, 175, 199, 221, 236, 253, HEDGEHOG_HEIGHT];

const mesh = rows.flatMap((y) =>
  columns.map((x) => {
    const anchored = 1 - ease((y - 224) / 26);
    return {
      x,
      y,
      face: influence(x, y, 162, 192, 166, 95) * anchored,
      muzzle: influence(x, y, 148, 220, 74, 38) * anchored,
      quills: influence(x, y, 195, 91, 150, 104),
      chest: influence(x, y, 247, 194, 105, 79) * anchored,
    };
  })
);

const triangles = rows.slice(1).flatMap((_, row) =>
  columns.slice(1).flatMap((__, col) => {
    const i = row * columns.length + col;
    const below = i + columns.length;
    return [
      [i, i + 1, below],
      [i + 1, below + 1, below],
    ];
  })
);

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  source: Point[],
  target: Point[]
) {
  const [p, q, r] = source;
  const [a, b, c] = target;
  const u = q.x - p.x,
    v = q.y - p.y,
    w = r.x - p.x,
    z = r.y - p.y;
  const d = u * z - v * w;
  const xx = ((b.x - a.x) * z - (c.x - a.x) * v) / d;
  const xy = ((c.x - a.x) * u - (b.x - a.x) * w) / d;
  const yx = ((b.y - a.y) * z - (c.y - a.y) * v) / d;
  const yy = ((c.y - a.y) * u - (b.y - a.y) * w) / d;
  const cx = (a.x + b.x + c.x) / 3,
    cy = (a.y + b.y + c.y) / 3;

  ctx.save();
  ctx.beginPath();
  for (const point of target)
    ctx.lineTo(
      point.x + (point.x - cx) * 0.043,
      point.y + (point.y - cy) * 0.043
    );
  ctx.closePath();
  ctx.clip();
  ctx.transform(
    xx,
    yx,
    xy,
    yy,
    a.x - xx * p.x - xy * p.y,
    a.y - yx * p.x - yy * p.y
  );
  ctx.drawImage(image, 0, 0);
  ctx.restore();
}

function makeLid(
  image: HTMLImageElement,
  x: number,
  y: number,
  fromX: number,
  fromY: number
) {
  const patch = document.createElement("canvas");
  const size = 46;
  patch.width = patch.height = size;
  const ctx = patch.getContext("2d");
  if (!ctx) return undefined;
  ctx.drawImage(image, fromX - 23, fromY - 23, size, size, 0, 0, size, size);
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createRadialGradient(23, 23, 15.5, 23, 23, 23);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(1, "#fff0");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  return { patch, x, y };
}

function paintLid(
  ctx: CanvasRenderingContext2D,
  lid: ReturnType<typeof makeLid>,
  closure: number
) {
  if (!lid || closure < 0.03) return;
  const { patch, x, y } = lid;
  const edge = y - 16 + closure * 32;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 23, y - 23, 46, edge - y + 23);
  ctx.clip();
  ctx.drawImage(patch, x - 23, y - 23);
  ctx.restore();

  const closed = ease((closure - 0.67) / 0.28);
  ctx.strokeStyle = `rgba(72,47,33,${0.85 * closed})`;
  ctx.lineWidth = 2.7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 1);
  ctx.quadraticCurveTo(x - 1, y + 10.5, x + 10, y + 2.5);
  ctx.stroke();
}

export function useHedgehogMotion(
  ref: RefObject<HTMLCanvasElement | null>,
  started: RefObject<number>,
  curious: RefObject<boolean>,
  active: boolean,
  quiet: boolean
) {
  useEffect(() => {
    const canvas = ref.current;
    const output = canvas?.getContext("2d");
    if (!canvas || !output) return;
    const working = document.createElement("canvas");
    working.width = HEDGEHOG_WIDTH;
    working.height = HEDGEHOG_HEIGHT;
    const face = working.getContext("2d");
    if (!face) return;
    const image = loadSeasonArtwork("hedgehog.webp");
    const moving =
      active && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lids: ReturnType<typeof makeLid>[] = [];
    let frame = 0;
    let previous = 0;
    let watch = 0;
    const birth = performance.now();

    function paint(now: number) {
      if (!output || !face || !canvas) return;
      if (moving) frame = requestAnimationFrame(paint);
      const age = (now - birth) / 1000;
      const time =
        moving && started.current ? (now - started.current) / 1000 : -1;
      const reacting = time >= 0 && time < 0.96;
      if (now - previous < (reacting ? 15 : 30) && previous) return;
      watch +=
        (Number(moving && curious.current) - watch) *
        (1 - Math.exp(-Math.min(50, now - previous) / 137));
      previous = now;

      const drawBack = pulse(time, 0, 0.149, 0.217);
      const sneeze = pulse(time, 0.147, 0.264, 0.445);
      const rebound = pulse(time, 0.414, 0.534, 0.749);
      const spines = pulse(time, 0.223, 0.332, 0.595);
      const sniff = moving
        ? pulse(age % 8.7, 2.22, 2.43, 2.78) +
          0.58 * pulse(age % 8.7, 2.66, 2.82, 3.06)
        : 0;
      const breath = moving ? Math.sin(age * 1.62) : 0;
      const attention = watch * (1 - Math.max(drawBack, sneeze));
      const idleBlink = moving
        ? Math.max(
            pulse(age % 11.8, 3.08, 3.16, 3.31),
            pulse(age % 11.8, 8.21, 8.31, 8.48)
          )
        : 0;
      const blink = quiet
        ? 0.55
        : Math.max(
            idleBlink,
            0.45 * drawBack,
            pulse(time, 0.13, 0.256, 0.487),
            0.95 * pulse(time, 0.727, 0.809, 0.98)
          );

      let sprite: CanvasImageSource = image;
      if (blink > 0.03) {
        face.clearRect(0, 0, HEDGEHOG_WIDTH, HEDGEHOG_HEIGHT);
        face.drawImage(image, 0, 0);
        for (const lid of lids) paintLid(face, lid, blink);
        sprite = working;
      }

      output.clearRect(0, 0, HEDGEHOG_WIDTH, HEDGEHOG_HEIGHT);
      if (!moving) output.drawImage(sprite, 0, 0);
      else {
        const target = mesh.map((point) => ({
          x:
            point.x +
            (6 * drawBack - 30 * sneeze + 5 * rebound - 6 * attention) *
              point.face +
            (4 * sniff - 10 * sneeze - 3 * attention) * point.muzzle +
            7 * spines * point.quills,
          y:
            point.y +
            (-12 * drawBack + 24 * sneeze - 7 * rebound - 6 * attention) *
              point.face +
            (-5 * sniff + 5 * drawBack + 7 * sneeze - 3 * attention) *
              point.muzzle +
            (1.3 * breath - 6 * spines) * point.quills +
            (1.4 * breath + 5 * spines) * point.chest,
        }));
        for (const indices of triangles)
          drawTriangle(
            output,
            sprite,
            indices.map((i) => mesh[i]),
            indices.map((i) => target[i])
          );
      }
      canvas.dataset.painted = "";
    }

    function ready() {
      lids = [
        makeLid(image, 123, 171, 110, 140),
        makeLid(image, 212, 193, 230, 165),
      ];
      paint(performance.now());
    }
    if (image.complete && image.naturalWidth) ready();
    else image.onload = ready;
    return () => {
      cancelAnimationFrame(frame);
      image.onload = null;
    };
  }, [active, curious, quiet, ref, started]);
}
