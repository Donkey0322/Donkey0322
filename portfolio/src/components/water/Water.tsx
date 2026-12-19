"use client";

import { useEffect, useRef } from "react";

import { createKoiMotion } from "@/components/water/koiMotion";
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
  const koi = createKoiMotion(cover, canvas.clientHeight > canvas.clientWidth);
  const { poses, beats } = koi;
  let grid: Waves | null = null;
  let sx = 1, sy = 1;
  let time = 0, wake = 0, accumulator = 0;
  let last = performance.now();
  let pending: Point | null = null;
  let trail: Point | null = null;
  let frameId = 0;
  let moon = canvas.dataset.night === "true" ? 1 : 0;
  const drops: (Point & { at: number })[] = [];

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    koi.step(dt, sx, sy);
    wake -= dt;
    if (grid && wake <= 0) {
      for (let i = 0; i < poses.length; i += 4) {
        const x = poses[i], y = poses[i + 1], angle = poses[i + 2], length = poses[i + 3];
        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
          grid.drop(x - Math.cos(angle) * length * 0.35 / sx,
            y - Math.sin(angle) * length * 0.35 / sy, 0.065);
        }
      }
      wake = 0.18;
    }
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
      koi.attract(p, 3);
    }
    for (const delay of [0, 0.16, 0.34]) drops.push({ ...p, at: time + delay });
  }

  function feed(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest("[data-feed]")) return;
    const point = event.detail ? { x: event.clientX / canvas.clientWidth, y: event.clientY / canvas.clientHeight }
      : { x: 0.42, y: 0.54 };
    koi.attract(point);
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
