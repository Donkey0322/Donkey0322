"use client";

import { useEffect, useRef } from "react";

import { renderer } from "@/components/water/renderer";
import { Waves } from "@/components/water/waves";

import styles from "@/components/water/Water.module.css";

interface Point { x: number; y: number }

// Match the visible HTML fallback. Only rebuild the ink texture on resize.
function lettering(view: HTMLCanvasElement) {
  const title = document.createElement("canvas");
  title.width = view.width;
  title.height = view.height;
  const ctx = title.getContext("2d");
  if (!ctx) return null;
  ctx.scale(view.width / view.clientWidth, view.height / view.clientHeight);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  view.closest("section")?.querySelectorAll<HTMLElement>("[data-identity] > *").forEach((line) => {
    const box = line.getBoundingClientRect();
    const style = getComputedStyle(line);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing = style.letterSpacing;
    ctx.fillText(line.textContent ?? "", box.x + box.width / 2, box.y + box.height / 2, view.clientWidth * 0.94);
  });
  return title;
}

function animate(canvas: HTMLCanvasElement, gpu: NonNullable<ReturnType<typeof renderer>>, cover: boolean) {
  const fish = [
    { x: 0.60, y: 0.16, angle: 2.9, length: 0.19, speed: 0.052, alpha: 0.82 },
    { x: 0.88, y: 0.80, angle: 2.65, length: 0.21, speed: 0.063, alpha: 0.9 },
    { x: 0.34, y: 0.57, angle: -1, length: 0.245, speed: 0.056, alpha: 0.98 },
  ].map((f, i) => ({ ...f, heading: f.angle, phase: i * 2.5, seed: i * 3.1 + 0.3 }));
  if (cover) {
    const portrait = canvas.clientHeight > canvas.clientWidth;
    const start = [
      { x: portrait ? .27 : .15, y: portrait ? .31 : .49, angle: -1.32, length: .29 },
      { x: .8, y: .8, angle: 2.65, length: .32 },
      { x: .66, y: .22, angle: 3.48, length: .17 },
    ];
    fish.forEach((f, i) => Object.assign(f, start[i], { heading: start[i].angle }));
  }
  const poses = new Float32Array(12);
  const beats = new Float32Array(9);
  let grid: Waves | null = null;
  let sx = 1, sy = 1;
  let time = 0, wake = 0, accumulator = 0;
  let last = performance.now();
  let target: Point | null = null;
  let attraction = 0;
  let pending: Point | null = null;
  let trail: Point | null = null;
  let frameId = 0;
  let moon = canvas.dataset.night === "true" ? 1 : 0;
  const drops: (Point & { at: number })[] = [];

  function swim(dt: number) {
    time += dt;
    attraction = Math.max(0, attraction - dt);
    wake -= dt;
    fish.forEach((f, i) => {
      const t = time + f.seed;
      let heading = f.heading + 0.63 * Math.sin(t * 0.43) + 0.48 * Math.sin(time * 0.17 + f.seed * 2);
      let speed = 0.9 + 0.25 * Math.sin(t * 0.8) + Math.max(0, Math.sin(t * 0.57)) ** 8;
      // One fish loops back through open water while the others can leave the pond.
      if (i === 2 && cover) {
        // Let one of the koi circle the name even when both larger fish leave.
        const x = 0.5 + 0.33 * Math.cos(time * 0.21 + 1.05);
        const y = 0.5 - 0.3 * Math.sin(time * 0.21 + 1.05);
        heading = Math.atan2((y - f.y) * sy, (x - f.x) * sx);
      } else if (i === 2) {
        const narrow = sx < 1;
        const x = narrow ? 0.47 + 0.30 * Math.sin(time * 0.28) : 0.46 + 0.11 * Math.sin(time * 0.43);
        const y = narrow ? 0.36 + 0.08 * Math.sin(time * 0.42) : 0.43 + 0.24 * Math.sin(time * 0.34);
        heading = Math.atan2((y - f.y) * sy, (x - f.x) * sx);
      }
      if (target && attraction > 0) {
        const dx = (target.x - f.x) * sx;
        const dy = (target.y - f.y) * sy;
        if (Math.hypot(dx, dy) > f.length * 0.55) {
          heading = Math.atan2(dy, dx);
          speed += attraction * 0.65;
        }
      }
      const delta = heading - f.angle;
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta)) * 2.2;
      f.angle += turn * dt;
      f.phase += dt * (4.3 + speed * 2.5);
      const vx = Math.cos(f.angle) / sx;
      const vy = Math.sin(f.angle) / sy;
      f.x += vx * f.speed * speed * dt;
      f.y += vy * f.speed * speed * dt;
      // The full tail must clear the frame before the fish re-enters.
      const mx = f.length * 0.6 / sx, my = f.length * 0.6 / sy;
      if (f.x > 1 + mx) f.x = -mx;
      if (f.x < -mx) f.x = 1 + mx;
      if (f.y > 1 + my) f.y = -my;
      if (f.y < -my) f.y = 1 + my;
      if (wake <= 0) grid?.drop(f.x - vx * f.length * 0.35, f.y - vy * f.length * 0.35, 0.065);
      poses.set([f.x, f.y, f.angle, f.length], i * 4);
      beats.set([f.phase, turn, f.alpha], i * 3);
    });
    if (wake <= 0) wake = 0.18;
  }

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    swim(dt);
    if (grid) updateWater(dt, grid);
    const targetLight = canvas.dataset.night === "true" ? 1 : 0;
    moon += (targetLight - moon) * Math.min(1, dt * 3);
    gpu.draw(grid, poses, beats, moon);
    frameId = requestAnimationFrame(frame);
  }

  function updateWater(dt: number, grid: Waves) {
    if (pending) {
      const dx = pending.x - (trail?.x ?? pending.x);
      const dy = pending.y - (trail?.y ?? pending.y);
      const count = Math.min(12, Math.ceil(Math.hypot(dx * grid.width, dy * grid.height) / 2.5));
      if (!trail) grid.drop(pending.x, pending.y, 0.65);
      for (let i = 0; i < count; i++) {
        grid.drop(pending.x - dx * i / count, pending.y - dy * i / count, 0.22);
      }
      trail = pending;
      pending = null;
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i];
      if (drop.at <= time) {
        grid.drop(drop.x, drop.y, 1.35);
        drops.splice(i, 1);
      }
    }
    accumulator += dt;
    while (accumulator >= 1 / 120) {
      grid.step();
      accumulator -= 1 / 120;
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const factor = Math.min(devicePixelRatio, 2, 2000 / Math.max(w, h));
    canvas.width = Math.round(w * factor);
    canvas.height = Math.round(h * factor);
    const unit = Math.min(Math.max(w, h), Math.min(w, h) * 1.85);
    sx = w / unit;
    sy = h / unit;
    grid = cover ? new Waves(w / h) : null;
    gpu.resize(grid, sx, sy, cover ? lettering(canvas) : null);
    grid?.drop(0.48, 0.47, 0.85);
  }

  const point = (event: PointerEvent) => ({
    x: event.clientX / canvas.clientWidth,
    y: event.clientY / canvas.clientHeight,
  });
  function move(event: PointerEvent) {
    pending = point(event);
  }
  function leave() { pending = trail = null; }
  function splash(event: PointerEvent) {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest("[data-picker]"))) return;
    const p = point(event);
    if (!cover) return;
    if (event.target instanceof Element && event.target.closest("[data-enter]")) {
      target = p;
      attraction = 3;
    }
    for (const delay of [0, 0.16, 0.34]) drops.push({ ...p, at: time + delay });
  }

  function feed(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest("[data-feed]")) return;
    target = event.detail ? { x: event.clientX / canvas.clientWidth, y: event.clientY / canvas.clientHeight }
      : { x: 0.42, y: 0.54 };
    attraction = 4;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  frameId = requestAnimationFrame(frame);
  if (cover) window.addEventListener("pointermove", move);
  else window.addEventListener("click", feed);
  if (cover) window.addEventListener("pointerdown", splash);
  document.addEventListener("pointerleave", leave);
  window.addEventListener("pointercancel", leave);
  return () => {
    observer.disconnect();
    window.removeEventListener("click", feed);
    cancelAnimationFrame(frameId);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", splash);
    document.removeEventListener("pointerleave", leave);
    window.removeEventListener("pointercancel", leave);
    gpu.dispose();
  };
}

export default function Water({ paused, cover, night }: { paused: boolean; cover: boolean; night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || paused) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    const pond = new Image(), koi = new Image();
    pond.src = cover ? "/pond/cover.jpg" : "/pond/pond.webp";
    koi.src = "/pond/koi.webp";
    function start() {
      if (disposed || !gl || !canvas || gl.isContextLost()) return;
      const gpu = renderer(gl, pond, koi, cover);
      if (!gpu) return;
      stop = animate(canvas, gpu, cover);
      canvas.dataset.ready = "true";
    }
    function lost(event: Event) {
      event.preventDefault();
      stop?.();
      if (canvas) delete canvas.dataset.ready;
    }
    // Keep the HTML title visible until the canvas can paint with the same fonts.
    const ready = [pond.decode(), koi.decode()];
    if (cover) ready.push(document.fonts.ready.then(() => undefined));
    void Promise.all(ready).then(start).catch(() => {
      // The painted CSS scene remains usable if image decoding fails.
    });
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", start);
    return () => {
      disposed = true;
      stop?.();
      delete canvas.dataset.ready;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", start);
    };
  }, [paused, cover]);

  return (
    <div data-water="" className={styles.water} aria-hidden="true">
      <i /><i /><i />
      <canvas ref={ref} data-night={night} />
    </div>
  );
}
