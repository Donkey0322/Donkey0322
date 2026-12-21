import { useEffect, useRef } from "react";

import type { RefObject } from "react";

import styles from "@/components/seasons/SeasonPlay.module.css";

function loadArt(file: string) {
  const image = new Image();
  image.src = "/pond/seasons/" + file + ".webp";
  return image;
}

/** Horizontal bands of one painted silhouette. The mesh holds the feet and bends only the feathers. */
export function PerchedBird({ active, started, wind }: {
  active: boolean; started: RefObject<number>; wind: RefObject<number>;
}) {
  const bird = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = bird.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const paint = ctx;
    const output = canvas;
    const image = loadArt("bird-idle");
    let animation = 0;
    let previous = 0;
    const height = output.height;
    const width = output.width;
    const rows = 38;
    let head = 0;

    function draw(now: number) {
      if (active) animation = requestAnimationFrame(draw);
      if (!image.complete || !image.naturalWidth || (active && now - previous < 28)) return;
      previous = now;
      output.dataset.painted = "";
      const elapsed = started.current ? (now - started.current) / 1000 : 2;
      const bow = elapsed < 1.18 ? Math.sin(Math.PI * Math.min(1, elapsed / .96)) : 0;
      const ruffle = elapsed > .22 && elapsed < .86
        ? Math.sin((elapsed - .22) * 26) * Math.sin(Math.PI * (elapsed - .22) / .64) : 0;
      const idle = Math.sin(now / 925) * .75 + Math.sin(now / 2040) * .52;
      const movement = active ? bow * 15 + idle : 0;
      head += ((active ? wind.current * 5 : 0) - head) * .14;
      const lean = active ? (head - bow * 12 + ruffle * 4.1) : 0;
      const yAt = (y: number) => y * height + movement * Math.pow(Math.max(0, 1 - y / .81), 1.55);
      paint.clearRect(0, 0, width, height);
      for (let row = 0; row < rows; row++) {
        const y = row / rows;
        const next = (row + 1) / rows;
        const feather = Math.pow(Math.max(0, 1 - y / .82), 1.58);
        const x = lean * feather;
        const sy = y * image.naturalHeight;
        const sh = (next - y) * image.naturalHeight;
        paint.drawImage(image, 0, sy, image.naturalWidth, sh, 9 + x, yAt(y), width - 18, yAt(next) - yAt(y) + .18);
      }
    }
    image.onload = () => draw(performance.now());
    return () => {
      image.onload = null;
      cancelAnimationFrame(animation);
    };
  }, [active, started, wind]);
  return <span className={styles.bird}>
    <canvas width="368" height="244" ref={bird} />
    <i />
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

/** Deform each spray continuously from its fixed base. The reflection copies the same drawn pose. */
export function Silvergrass({ active, started, wind }: {
  active: boolean; started: RefObject<number>; wind: RefObject<number>;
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
    const images = sprays.map(([name]) => loadArt(name));
    const width = canvas.width, height = canvas.height;
    let animation = 0, previous = 0, local = 0;

    function draw(now: number) {
      if (active) animation = requestAnimationFrame(draw);
      if (active && now - previous < 32) return;
      previous = now;
      const elapsed = started.current ? (now - started.current) / 1000 : 3;
      const target = active ? wind.current : 0;
      local += (target - local) * .17;
      ctx.clearRect(0, 0, width, height);
      sprays.forEach(([, x, y, w, h, phase], index) => {
        const image = images[index];
        if (!image.complete || !image.naturalWidth) return;
        const flow = Math.min(1, Math.max(0, (elapsed - index * .083) / 1.28));
        const gust = active ? Math.sin(Math.PI * flow) ** 1.20 * (58 - index * 4) : 0;
        const idle = active ? Math.sin(now / 1140 + phase) * 3.7 + Math.sin(now / 2950 + phase * .53) * 2 : 0;
        const bend = idle + local * (13 - index * 1.25) - gust;
        const rows = 29;
        ctx.globalAlpha = index === 5 ? .70 : 1;
        for (let row = 0; row < rows; row++) {
          const stripe = row / rows;
          const tip = 1 - stripe;
          const recover = flow > .64 && flow < 1 ? Math.sin((flow - .64) * Math.PI / .36) * 5 * tip ** 3 : 0;
          const deform = bend * tip ** 2.25 + recover;
          ctx.drawImage(image, 0, stripe * image.naturalHeight, image.naturalWidth, image.naturalHeight / rows,
            x * width + deform, (y + stripe * h) * height, w * width, h * height / rows + .3);
        }
      });
      ctx.globalAlpha = 1;
      reflected.clearRect(0, 0, width, height);
      reflected.drawImage(output, 0, 0);
    }
    if (active) animation = requestAnimationFrame(draw);
    else for (const image of images) image.onload = () => draw(performance.now());
    return () => {
      cancelAnimationFrame(animation);
      for (const image of images) image.onload = null;
    };
  }, [active, started, wind]);
  return <>
    <div className={styles.reflection} aria-hidden="true"><canvas ref={reflection} width="600" height="448" /></div>
    <canvas className={styles.silvergrass} ref={front} width="600" height="448" aria-hidden="true" />
  </>;
}
