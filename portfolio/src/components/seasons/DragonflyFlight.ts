import { useEffect, useRef } from "react";

import type { RefObject } from "react";

export type DragonflyPhase = "following" | "approaching" | "perched";

interface Point {
  x: number;
  y: number;
}

export function useDragonflyFlight(
  stage: RefObject<HTMLDivElement | null>,
  phase: DragonflyPhase,
  active: boolean,
  paused: boolean,
  land: () => void
) {
  const position = useRef<Point | null>(null);
  const aim = useRef<Point | null>(null);
  const previousPhase = useRef<DragonflyPhase>(phase);
  const onLand = useRef(land);
  useEffect(() => {
    onLand.current = land;
  }, [land]);

  useEffect(() => {
    const scene = stage.current;
    const insect = scene?.querySelector<HTMLElement>("[data-fly-actor]");
    const shadow = scene?.querySelector<HTMLElement>("[data-fly-shadow]");
    const leaf = scene?.querySelector<HTMLElement>("[data-landing-pad]");
    const frog = document.querySelector<HTMLElement>("[data-frog]");
    if (!scene || !insect || !shadow || !leaf) return;
    const stageNode = scene;
    const actor = insect;
    const ground = shadow;
    const pad = leaf;

    let frame = 0,
      dwell = 0,
      escape = 0;
    let huntTarget: Point | null = null;
    let previous = performance.now();
    const start = previous;
    const lifting =
      previousPhase.current === "perched" && phase === "following";
    previousPhase.current = phase;
    let angle = -22;

    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      clearTimeout(dwell);
      if (!(
        event.target instanceof Element && event.target.closest("[data-feed]")
      ))
        return;
      const { clientX, clientY } = event;
      // Keep the original water-only target, half-second dwell and flight offset.
      dwell = window.setTimeout(() => {
        aim.current = {
          x: Math.min(innerWidth - 32, clientX + 22),
          y: Math.max(42, clientY - 22),
        };
      }, 500);
    }

    function hunt() {
      if (!frog || phase !== "following") return;
      const box = frog.getBoundingClientRect();
      huntTarget = { x: box.left + box.width * 1.45, y: box.top - 8 };
      frog.dataset.hunting = "";
      escape = window.setTimeout(() => {
        huntTarget = null;
        delete frog.dataset.hunting;
      }, 1130);
    }

    function draw(now: number) {
      const bounds = stageNode.getBoundingClientRect();
      const home = {
        x: bounds.left + bounds.width * (0.72 + Math.sin(now / 1420) * 0.045),
        y: bounds.top + bounds.height * (0.55 + Math.sin(now / 1830) * 0.037),
      };
      const landing =
        phase === "following" ? null : pad.getBoundingClientRect();
      const destination = landing
        ? {
            x: landing.left + landing.width * 0.53,
            y: landing.top + landing.height * 0.52,
          }
        : (huntTarget ?? aim.current ?? home);
      const current = position.current ?? home;
      const dt = Math.max(0, Math.min(50, now - previous));
      previous = now;
      const response = phase === "approaching" ? 151 : 244;
      const elapsed = Math.max(0, now - start);
      const takingOff = lifting || phase === "approaching";
      const acceleration = takingOff
        ? 0.24 + 0.76 * Math.min(1, elapsed / 160)
        : 1;
      const weight =
        phase === "perched" || paused
          ? 1
          : 1 - Math.exp((-dt * acceleration) / response);
      const dx = destination.x - current.x;
      const dy = destination.y - current.y;
      const next = { x: current.x + dx * weight, y: current.y + dy * weight };
      position.current = next;
      const desired =
        phase === "following"
          ? -22 + Math.max(-34, Math.min(33, dx * 0.28))
          : -26;
      angle += (desired - angle) * weight;
      const x = next.x - bounds.left;
      const y = next.y - bounds.top;
      const lift =
        takingOff && !paused
          ? Math.sin(Math.PI * Math.min(1, elapsed / 710)) *
            Math.min(16, bounds.width * 0.03)
          : 0;
      actor.style.transform = `translate3d(${x}px,${y - lift}px,0) translate(-50%,-50%) rotate(${angle}deg)`;
      ground.style.transform = `translate3d(${x + 3}px,${y + (phase === "perched" ? 5 : 17)}px,0) translate(-50%,-50%)`;
      if (
        phase === "approaching" &&
        (paused || (elapsed >= 710 && Math.hypot(dx, dy) < 3.6))
      ) {
        onLand.current();
        return;
      }
      if (active) frame = requestAnimationFrame(draw);
    }

    function resize() {
      clearTimeout(dwell);
      aim.current = null;
      if (paused) draw(performance.now());
    }

    window.addEventListener("resize", resize);
    if (active) {
      window.addEventListener("pointermove", follow, { passive: true });
      frame = requestAnimationFrame(draw);
    } else if (paused) {
      draw(performance.now());
    }
    const patrol =
      active && phase === "following" ? window.setInterval(hunt, 14500) : 0;
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(patrol);
      clearTimeout(dwell);
      clearTimeout(escape);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("resize", resize);
      if (frog) delete frog.dataset.hunting;
    };
  }, [stage, phase, active, paused]);
}
