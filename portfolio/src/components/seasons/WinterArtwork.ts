export const WIDTH = 600;
export const HEIGHT = 448;

export interface Point {
  x: number;
  y: number;
}

const FOOT_X = 458;
const ROOT_X = 640;
const BRANCH = { x: 150, y: 175.2, width: 492, height: 170.24 };
const BIRD = { x: 411.55, y: 179.87, width: 120.2, height: 86.7 };

export const snowSources = [
  {
    x: 439,
    y: 251.5,
    size: 9.2,
    release: 0.345,
    flight: 0.6,
    drift: -27,
    depth: 120,
  },
  {
    x: 408,
    y: 251,
    size: 4.5,
    release: 0.407,
    flight: 0.67,
    drift: -20,
    depth: 116,
  },
  {
    x: 373,
    y: 248,
    size: 2.8,
    release: 0.48,
    flight: 0.7,
    drift: -35,
    depth: 126,
  },
  {
    x: 309,
    y: 249,
    size: 2.1,
    release: 0.56,
    flight: 0.73,
    drift: -18,
    depth: 112,
  },
];

export function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

function pulse(t: number, start: number, peak: number, end: number) {
  return (
    ease((t - start) / (peak - start)) * (1 - ease((t - peak) / (end - peak)))
  );
}

/** A cantilever under a load at the feet: zero travel and zero slope at the root. */
export function branchDeflection(x: number, time: number) {
  const distance = Math.max(0, (ROOT_X - x) / (ROOT_X - FOOT_X));
  const flex =
    distance < 1
      ? (distance * distance * (3 - distance)) / 2
      : (3 * distance - 1) / 2;
  const local = time - Math.min(0.18, Math.max(0, distance - 1) * 0.095);
  const recoil = Math.max(0, local - 0.277);
  const rebound = Math.sin(recoil * 19) * Math.exp(-recoil * 5.3);
  return flex * (2.65 * pulse(local, 0.045, 0.21, 0.39) - 2.08 * rebound);
}

const columns = [0, 0.08, 0.165, 0.27, 0.36, 0.48, 0.6, 0.72, 0.84, 1];
const rows = [0, 0.12, 0.275, 0.43, 0.57, 0.7, 0.81, 0.9, 1];
const eye = rows.indexOf(0.275) * columns.length + columns.indexOf(0.165);

const mesh = rows.flatMap((v) =>
  columns.map((u) => ({
    x: u * BIRD.width,
    y: v * BIRD.height,
    foot: ease((v - 0.74) / 0.14),
    head: (1 - ease((u - 0.27) / 0.29)) * (1 - ease((v - 0.42) / 0.31)),
    breast: Math.max(0, 1 - Math.hypot((u - 0.41) / 0.44, (v - 0.61) / 0.41)),
    wing: Math.max(0, 1 - Math.hypot((u - 0.64) / 0.39, (v - 0.46) / 0.42)),
    tail: ease((u - 0.61) / 0.34),
  }))
);
const triangles = rows.slice(0, -1).flatMap((_, r) =>
  columns.slice(0, -1).flatMap((__, c) => {
    const i = r * columns.length + c;
    const lower = i + columns.length;
    return [
      [i, i + 1, lower],
      [i + 1, lower + 1, lower],
    ];
  })
);

function triangle(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  source: Point[],
  target: Point[]
) {
  const [p, q, r] = source;
  const [a, b, c] = target;
  const du = q.x - p.x,
    dv = q.y - p.y,
    eu = r.x - p.x,
    ev = r.y - p.y;
  const determinant = du * ev - dv * eu;
  const ax = ((b.x - a.x) * ev - (c.x - a.x) * dv) / determinant;
  const bx = ((c.x - a.x) * du - (b.x - a.x) * eu) / determinant;
  const ay = ((b.y - a.y) * ev - (c.y - a.y) * dv) / determinant;
  const by = ((c.y - a.y) * du - (b.y - a.y) * eu) / determinant;

  // Overlap adjacent rasterized clips by a fraction of a pixel to avoid hairline seams.
  const cx = (a.x + b.x + c.x) / 3,
    cy = (a.y + b.y + c.y) / 3;
  const edge = ({ x, y }: Point) => {
    const amount = 0.31 / (Math.hypot(x - cx, y - cy) || 1);
    return [x + (x - cx) * amount, y + (y - cy) * amount] as const;
  };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...edge(a));
  ctx.lineTo(...edge(b));
  ctx.lineTo(...edge(c));
  ctx.closePath();
  ctx.clip();
  ctx.transform(
    ax,
    ay,
    bx,
    by,
    a.x - ax * p.x - bx * p.y,
    a.y - ay * p.x - by * p.y
  );
  ctx.drawImage(image, 0, 0, BIRD.width, BIRD.height);
  ctx.restore();
}

export function paintBird(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  time: number,
  ambient: number,
  notice: number
) {
  const tuck = pulse(time, 0, 0.185, 0.46);
  const feathers = pulse(time, 0.145, 0.3, 0.65);
  const bodyShake = Math.sin((time - 0.16) * 34) * feathers;
  const wingShake =
    Math.sin((time - 0.227) * 30) * pulse(time, 0.2, 0.35, 0.69);
  const tailShake = Math.sin((time - 0.3) * 25) * pulse(time, 0.25, 0.41, 0.79);
  const quiet = 1 - pulse(time, 0, 0.14, 0.84);
  const nod =
    (notice * 0.17 + Math.max(0, Math.sin(ambient * 0.71 - 2.2)) ** 18 * 0.11) *
    quiet;
  const breath =
    Math.sin(ambient * 2.4 + Math.sin(ambient * 0.83) * 0.32) * quiet;
  const headAngle = -0.39 * tuck - nod + feathers * Math.sin(time * 42) * 0.066;
  const cos = Math.cos(headAngle),
    sin = Math.sin(headAngle);
  const anchor = branchDeflection(FOOT_X, time);
  const vertices = mesh.map((p) => {
    const hx = p.x - 44,
      hy = p.y - 35;
    const dx =
      p.head * (hx * cos - hy * sin - hx + tuck * 1.6) +
      p.breast * (bodyShake * 1.9 - feathers * 2.5) +
      p.wing * wingShake * 1.6;
    const dy =
      p.head * (hx * sin + hy * cos - hy + tuck * 1.2) +
      p.breast * (tuck * 5.5 + breath * 0.95 + feathers * 2.9) +
      p.wing * wingShake * 4.2 +
      p.tail * (tailShake * 5 - tuck * 1.8);
    const flex =
      anchor + p.foot * (branchDeflection(BIRD.x + p.x, time) - anchor);
    return {
      x: BIRD.x + p.x + dx * (1 - p.foot),
      y: BIRD.y + p.y + dy * (1 - p.foot) + flex,
    };
  });

  for (const indices of triangles)
    triangle(
      ctx,
      image,
      indices.map((i) => mesh[i]),
      indices.map((i) => vertices[i])
    );

  const blinkClock = (ambient + 0.42 * Math.sin(ambient * 0.22)) % 6.7;
  const blink = pulse(blinkClock, 4.34, 4.42, 4.52) * quiet;
  if (blink > 0.05) {
    const p = vertices[eye];
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.fillStyle = "#ded7c8";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 3.05, 2.6, -0.26, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#8d8377a6";
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 0.1, 2.35, 1.55, -0.26, 0.25, 2.85);
    ctx.stroke();
    ctx.restore();
  }
}

export function paintBranch(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  time: number
) {
  // Vertical sections share endpoint heights and slopes with the foot and snow coordinates.
  const steps = 42;
  const width = BRANCH.width / steps;
  const source = image.naturalWidth / steps;
  for (let i = 0; i < steps; i++) {
    const x = BRANCH.x + i * width;
    const left = branchDeflection(x, time);
    const right = branchDeflection(x + width, time);
    ctx.save();
    ctx.transform(1, (right - left) / width, 0, 1, x, BRANCH.y + left);
    ctx.drawImage(
      image,
      i * source,
      0,
      source,
      image.naturalHeight,
      0,
      0,
      width + 0.17,
      BRANCH.height
    );
    ctx.restore();
  }
}

type ReflectionPoint = [x: number, y: number];
const submergedTwig: ReflectionPoint[][] = [
  [
    [250, 287],
    [266, 278],
    [287, 269],
    [309, 260],
  ],
  [
    [337, 253],
    [370, 250],
    [400, 252],
    [423, 251],
  ],
  [
    [461, 251],
    [492, 251],
    [527, 245],
    [549, 234],
  ],
  [
    [571, 222],
    [589, 211],
    [607, 209],
    [628, 203],
  ],
];

export function paintReflection(
  ctx: CanvasRenderingContext2D,
  bird: HTMLCanvasElement,
  time: number,
  current: number,
  wake: number
) {
  ctx.save();
  ctx.lineCap = "round";
  for (const [i, segment] of submergedTwig.entries()) {
    const shape = segment.map(([x, y]) => ({
      x: x - 9 + 2.8 * Math.sin(x * 0.041 + current + i),
      y:
        470 -
        (y + branchDeflection(x, time)) * 0.36 +
        Math.sin(x * 0.031 - current) * (1.4 + wake * 2),
    }));
    const gradient = ctx.createLinearGradient(shape[0].x, 0, shape[3].x, 0);
    gradient.addColorStop(0, "#47778100");
    gradient.addColorStop(0.33, "#67818445");
    gradient.addColorStop(0.68, "#6d888c56");
    gradient.addColorStop(1, "#63848b00");
    ctx.strokeStyle = gradient;
    ctx.lineWidth = i === 0 ? 2.6 : 3.7;
    ctx.filter = "blur(1.55px)";
    ctx.beginPath();
    ctx.moveTo(shape[0].x, shape[0].y);
    ctx.bezierCurveTo(
      shape[1].x,
      shape[1].y,
      shape[2].x,
      shape[2].y,
      shape[3].x,
      shape[3].y
    );
    ctx.stroke();
  }

  ctx.save();
  // A diffuse pool of reflected belly light preserves volume even across a pale crest.
  ctx.translate(448 + Math.sin(current) * 2.1, 392);
  ctx.scale(1, 0.42);
  const belly = ctx.createRadialGradient(-9, -3, 4, -3, 0, 43);
  belly.addColorStop(0, "#fdf4dc70");
  belly.addColorStop(0.52, "#e5e6d94d");
  belly.addColorStop(0.81, "#8faab827");
  belly.addColorStop(1, "#94b2bd00");
  ctx.fillStyle = belly;
  ctx.fillRect(-48, -48, 96, 96);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.42 - wake * 0.078;
  ctx.filter = "blur(2.25px) saturate(.25)";
  // Crop to the near plumage, then project that patch across the local water plane.
  const sway = Math.sin(current * 0.9) * (2 + wake * 2.5);
  ctx.translate(415 + sway, 414 + Math.sin(current * 1.03) * 1.7);
  ctx.scale(0.95, -0.49);
  ctx.transform(1, 0.035, -0.16, 1, 0, 0);
  ctx.drawImage(bird, 412, 181, 82, 76, 0, 0, 82, 76);
  ctx.restore();

  ctx.filter = "blur(.85px)";
  ctx.strokeStyle = "#b3d4da72";
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.moveTo(406, 399 + Math.sin(current) * 1.3);
  ctx.quadraticCurveTo(449, 393, 501, 388 + Math.sin(current + 1) * 1.6);
  ctx.moveTo(450, 409);
  ctx.quadraticCurveTo(479, 399 + Math.sin(current), 515, 401);
  ctx.stroke();
  ctx.restore();
}
