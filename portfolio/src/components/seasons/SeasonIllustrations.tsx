import { useEffect, useId, useRef } from "react";

import type { CSSProperties, ReactNode, RefObject } from "react";

import styles from "@/components/seasons/SeasonPlay.module.css";

export function Reflection({ children }: { children: ReactNode }) {
  const id = useId();
  return <>
    <svg aria-hidden="true" width="0" height="0" className={styles.refraction}>
      <defs>
        <filter id={id} x="-12%" y="-16%" width="124%" height="132%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".019 .048" numOctaves="2" seed="19" result="current" />
          <feDisplacementMap in="SourceGraphic" in2="current" scale="17" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
    <div className={styles.reflection} style={{ "--refraction": `url("#${id}")` } as CSSProperties} aria-hidden="true">
      <div>{children}</div>
    </div>
  </>;
}

function loadArt(file: string) {
  const image = new Image();
  image.src = "/pond/seasons/" + file + ".webp";
  return image;
}

/** Bend the plumage around the feet. The eye and beak travel with the head bands. */
export function PerchedBird({ active, started, curious, reflected }: {
  active: boolean; started: RefObject<number>; curious: boolean; reflected: boolean;
}) {
  const bird = useRef<HTMLCanvasElement>(null);
  const eye = useRef<HTMLElement>(null);
  const watching = useRef(curious);
  useEffect(() => { watching.current = curious; }, [curious]);

  useEffect(() => {
    const canvas = bird.current;
    const paint = canvas?.getContext("2d");
    if (!paint || !canvas) return;
    const output = canvas;
    const ctx = paint;
    const image = loadArt("bird-idle");
    const { width, height } = output;
    const rows = 48;
    let animation = 0;
    let previous = 0;
    let attention = 0;

    function draw(now: number) {
      if (active) animation = requestAnimationFrame(draw);
      if (!image.naturalWidth || (active && now - previous < 26)) return;
      previous = now;
      if (!output.hasAttribute("data-painted")) output.dataset.painted = "";

      const t = started.current ? (now - started.current) / 1000 : 2;
      const crouch = t < .45 ? Math.sin(Math.PI * t / .45) : 0;
      const feathers = t > .16 && t < .54
        ? Math.sin((t - .16) * 37) * Math.sin(Math.PI * (t - .16) / .38) : 0;
      const idleNod = Math.max(0, Math.sin(now / 1650 - .65)) ** 14;
      attention += ((active && watching.current ? 1 : 0) - attention) * .16;
      const dip = active ? 38 * crouch + 20 * attention + 6 * idleNod : 0;
      const lean = active ? -25 * crouch - 12 * attention + 10 * feathers : 0;
      const breath = active ? Math.sin(now / 550) * 1.4 : 0;
      const featherWeight = (y: number) => Math.max(0, 1 - y / .9) ** 1.25;
      const yAt = (y: number) => y * height + dip * featherWeight(y);
      const xAt = (y: number) => lean * featherWeight(y);
      const puffAt = (y: number) => (Math.sin(Math.PI * y / .88) ** 2) *
        (breath + (active && y < .88 ? Math.abs(feathers) * 12 + crouch * 5 : 0));

      ctx.clearRect(0, 0, width, height);
      for (let row = 0; row < rows; row++) {
        const y = row / rows;
        const next = (row + 1) / rows;
        const puff = puffAt(y);
        ctx.drawImage(image, 0, y * image.naturalHeight, image.naturalWidth, image.naturalHeight / rows,
          15 + xAt(y) - puff / 2, yAt(y), width - 30 + puff, yAt(next) - yAt(y) + .23);
      }
      if (eye.current) {
        const ey = .275;
        const ex = (15 + (width - 30) * .168 + xAt(ey) - puffAt(ey) * .332) / width;
        eye.current.style.left = ex * 100 + "%";
        eye.current.style.top = yAt(ey) / height * 100 + "%";
      }
    }
    image.onload = () => draw(performance.now());
    if (image.complete) draw(performance.now());
    return () => {
      image.onload = null;
      cancelAnimationFrame(animation);
    };
  }, [active, started]);

  return <span className={styles.bird}>
    <canvas width="368" height="244" ref={bird} />
    {!reflected && <i ref={eye} />}
  </span>;
}

const sprays = [
  ["v4-grass-high", .56, .035, .54, .94, .2],
  ["v4-grass-mid", .40, .19, .61, .89, 1.24],
  ["v4-grass-high", .68, .31, .42, .77, 2.91],
  ["v4-grass-low", .20, .39, .73, .71, 3.94],
  ["v4-grass-mid", .48, .48, .64, .67, 5.19],
  ["v3-grass-low", .44, .68, .63, .50, 5.66],
  ["v4-grass-low", .33, .56, .63, .59, 1.85],
] as const;

function gustOnset(distance: number) {
  return .045 + distance * .82;
}

function gustStrength(elapsed: number, distance: number) {
  const phase = (elapsed - gustOnset(distance)) / 1.12;
  if (phase < 0 || phase >= 1.37) return 0;
  if (phase > 1) return -.15 * Math.sin((phase - 1) * Math.PI / .37);
  return Math.sin(Math.PI * phase) ** 1.45;
}

export function grassSeedOrigins(origin: number, gust: boolean) {
  const sequence = [0, 1, 3, 4, 6].map(index => {
    const [name, x, y, w, h] = sprays[index];
    const tipX = x + w * (name.endsWith("low") ? .22 : .19);
    const tipY = name.endsWith("high") ? .14 : .17;
    const distance = Math.abs(origin - tipX);
    const release = gustOnset(distance) + .29;
    const bend = gust ? gustStrength(release, distance) * (1 - tipY) ** 2.45 * 81 : 0;
    return { x: tipX * 100 - bend / 6, y: (y + h * tipY) * 100, delay: gust ? Math.round(release * 1000) : 0 };
  });
  return gust ? sequence.sort((a, b) => a.delay - b.delay) : [sequence[2]];
}

/** Paint the warmed near grass once. Feather detail comes from the original soft alpha. */
function warmGrass(image: HTMLImageElement, isNear: boolean) {
  const toned = document.createElement("canvas");
  toned.width = image.naturalWidth;
  toned.height = image.naturalHeight;
  const ctx = toned.getContext("2d");
  if (!ctx) return image;
  if (isNear) {
    ctx.filter = "brightness(.69) contrast(1.16) sepia(.25)";
    ctx.globalAlpha = .68;
    ctx.drawImage(image, 1.1, 1.6);
  }
  ctx.filter = isNear ? "contrast(1.13) brightness(.91)" : "brightness(.96) contrast(1.06)";
  ctx.globalAlpha = 1;
  ctx.drawImage(image, 0, 0);
  if (isNear) {
    ctx.filter = "brightness(1.13)";
    ctx.globalAlpha = .34;
    ctx.drawImage(image, 0, -.6);
  }
  return toned;
}

/** Each anchored stem bends from base to tip, with a stagger from the local wind origin. */
export function Silvergrass({ active, started, wind, origin }: {
  active: boolean; started: RefObject<number>; wind: RefObject<number>; origin: RefObject<number>;
}) {
  const front = useRef<HTMLCanvasElement>(null);
  const reflection = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = front.current;
    const paint = canvas?.getContext("2d");
    const mirror = reflection.current?.getContext("2d");
    if (!canvas || !paint || !mirror) return;
    const output = canvas;
    const ctx = paint;
    const reflected = mirror;
    const stage = output.parentElement;
    const images = sprays.map(([name]) => loadArt(name));
    const tinted: (HTMLCanvasElement | HTMLImageElement | undefined)[] = [];
    const local = sprays.map(() => 0);
    const { width, height } = canvas;
    let animation = 0, previous = 0;
    let leafSway = 0;

    function draw(now: number) {
      if (active) animation = requestAnimationFrame(draw);
      if (active && now - previous < 28) return;
      previous = now;
      const elapsed = active && started.current ? (now - started.current) / 1000 : 3;
      const nearLeaves = gustStrength(elapsed + .01, .26);
      leafSway += ((active ? wind.current * 1.9 : 0) - leafSway) * .12;
      stage?.style.setProperty("--leaf-push", (leafSway - nearLeaves * 15).toFixed(2) + "cqw");
      ctx.clearRect(0, 0, width, height);
      sprays.forEach(([, x, y, w, h, phase], index) => {
        const image = images[index];
        if (!image.complete || !image.naturalWidth) return;
        const sprite = tinted[index] ??= warmGrass(image, index === 1 || index >= 3);
        const distance = Math.abs(origin.current - (x + w * .19));
        const target = active ? wind.current * Math.max(.06, 1 - distance * 3.1) : 0;
        local[index] += (target - local[index]) * (.22 - distance * .15);
        const idle = active ? Math.sin(now / 1350 + phase) * 4.8 + Math.sin(now / 3150 + phase * .53) * 3 : 0;
        const rows = 35;
        ctx.globalAlpha = index === 5 ? .57 : index === 0 || index === 2 ? .89 : 1;
        const gust = gustStrength(elapsed, distance) * 81;
        for (let row = 0; row < rows; row++) {
          const stripe = row / rows;
          const tip = 1 - stripe;
          const delayed = gustStrength(elapsed - .15 * tip, distance) * 81;
          const bend = (idle + local[index] * 26 - (gust * .28 + delayed * .72)) * tip ** 2.45;
          ctx.drawImage(sprite, 0, stripe * image.naturalHeight, image.naturalWidth, image.naturalHeight / rows,
            x * width + bend, (y + stripe * h) * height, w * width, h * height / rows + .31);
        }
      });
      ctx.globalAlpha = 1;
      reflected.clearRect(0, 0, width, height);
      reflected.drawImage(output, 0, 0);
    }
    if (active) animation = requestAnimationFrame(draw);
    else for (const image of images) image.onload = () => draw(performance.now());
    if (!active && images.every(image => image.complete)) draw(performance.now());
    return () => {
      cancelAnimationFrame(animation);
      stage?.style.removeProperty("--leaf-push");
      for (const image of images) image.onload = null;
    };
  }, [active, started, wind, origin]);
  return <>
    <Reflection><canvas ref={reflection} width="600" height="448" /></Reflection>
    <canvas className={styles.silvergrass} ref={front} width="600" height="448" aria-hidden="true" />
  </>;
}
