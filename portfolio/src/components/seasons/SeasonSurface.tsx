import { useCallback, useEffect, useRef, useState } from "react";

import type { CSSProperties, PointerEvent } from "react";

import styles from "@/components/seasons/SeasonPlay.module.css";

type ParticleKind = "petal" | "water";

interface Drop {
  kind: ParticleKind;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  duration: number;
  delay?: number;
  touchesWater?: boolean;
  accent?: boolean;
}

interface Burst {
  id: number;
  drops: Drop[];
}

/** Local wind is measured relative to the hotspot and never claims a discovery. */
export function useSeasonSurface(active: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const lastPointer = useRef({ x: 0, at: 0, impulseAt: -Infinity });
  const serial = useRef(0);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const calm = useCallback(() => {
    lastPointer.current.at = 0;
    stage.current?.style.removeProperty("--pointer-wind");
  }, []);

  const clear = useCallback(() => {
    calm();
    setBursts((previous) => (previous.length ? [] : previous));
  }, [calm]);

  useEffect(() => {
    if (!active) clear();
    window.addEventListener("resize", clear);
    return () => window.removeEventListener("resize", clear);
  }, [active, clear]);

  function emit(drops: Drop[]) {
    if (!active || !drops.length) return;
    const id = ++serial.current;
    setBursts((previous) => [...previous.slice(-1), { id, drops }]);
  }

  function wind(event: PointerEvent, onImpulse?: (direction: number) => void) {
    if (!active || event.pointerType !== "mouse") return;
    const previous = lastPointer.current;
    const elapsed = event.timeStamp - previous.at;
    const speed =
      previous.at && elapsed < 180
        ? (event.clientX - previous.x) / Math.max(12, elapsed)
        : 0;
    previous.x = event.clientX;
    previous.at = event.timeStamp;
    const amount = Math.max(-5, Math.min(5, speed * 3.2));
    stage.current?.style.setProperty("--pointer-wind", amount + "deg");
    if (Math.abs(amount) > 2.1 && event.timeStamp - previous.impulseAt > 840) {
      previous.impulseAt = event.timeStamp;
      onImpulse?.(Math.sign(amount));
    }
  }

  function release(id: number) {
    setBursts((previous) => previous.filter((burst) => burst.id !== id));
  }

  return { stage, bursts, emit, calm, wind, release };
}

export function SurfaceEffects({
  bursts,
  release,
}: Pick<ReturnType<typeof useSeasonSurface>, "bursts" | "release">) {
  return (
    <div className={styles.surfaceEffects} aria-hidden="true">
      {bursts.map(({ id, drops }) => {
        const duration =
          Math.max(...drops.map((drop) => drop.duration + (drop.delay ?? 0))) +
          2200;
        return (
          <span
            key={id}
            className={styles.burst}
            style={{ animationDuration: duration + "ms" }}
            onAnimationEnd={(event) => {
              if (event.currentTarget === event.target) release(id);
            }}
          >
            {drops.map(
              (
                {
                  kind,
                  x,
                  y,
                  fromX,
                  fromY,
                  duration,
                  delay = 0,
                  touchesWater,
                  accent,
                },
                index
              ) => (
                <span
                  key={index}
                  className={styles.impact}
                  data-kind={kind}
                  data-accent={accent}
                  style={
                    {
                      left: x + "%",
                      top: y + "%",
                      "--fall-x": fromX - x + "cqw",
                      "--fall-y": fromY - y + "cqh",
                      "--fall-time": duration + "ms",
                      "--fall-delay": delay + "ms",
                      "--fall-turn": (index % 2 ? 135 : -150) + "deg",
                    } as CSSProperties
                  }
                >
                  <i />
                  {touchesWater !== false && <b />}
                </span>
              )
            )}
          </span>
        );
      })}
    </div>
  );
}

export function useSeasonTimer(
  delay: number | undefined,
  running: boolean,
  complete: () => void
) {
  const callback = useRef(complete);
  useEffect(() => {
    callback.current = complete;
  }, [complete]);
  useEffect(() => {
    if (!running || delay === undefined) return;
    const timer = window.setTimeout(() => callback.current(), delay);
    return () => clearTimeout(timer);
  }, [delay, running]);
}

export function useAmbientDrops(
  active: boolean,
  interval: number,
  drop: () => void
) {
  const callback = useRef(drop);
  useEffect(() => {
    callback.current = drop;
  }, [drop]);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => callback.current(), interval);
    return () => clearInterval(timer);
  }, [active, interval]);
}
