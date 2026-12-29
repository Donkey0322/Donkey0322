import { useEffect, useRef, useState } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import AutumnWaterline from "@/components/seasons/AutumnWaterline";
import {
  HEDGEHOG_HEIGHT,
  HEDGEHOG_WIDTH,
  LEAF_RELEASE_MS,
  useHedgehogMotion,
} from "@/components/seasons/HedgehogMotion";
import { useSeasonTimer } from "@/components/seasons/SeasonSurface";

import autumn from "@/components/seasons/AutumnHideaway.module.css";
import shore from "@/components/seasons/SeasonPlay.module.css";

type Phase = "idle" | "sneeze" | "fall" | "water" | "quiet";

export default function AutumnHideaway({ active }: { active: boolean }) {
  const { discover } = usePond();
  const [phase, setPhase] = useState<Phase>("idle");
  const canvas = useRef<HTMLCanvasElement>(null);
  const started = useRef(0);
  const curious = useRef(false);
  useHedgehogMotion(canvas, started, curious, active, phase === "quiet");

  useEffect(() => {
    const reset = () => {
      started.current = 0;
      curious.current = false;
      setPhase("idle");
    };
    reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  useSeasonTimer(phase === "sneeze" ? LEAF_RELEASE_MS : undefined, active, () =>
    setPhase("fall")
  );
  useSeasonTimer(
    phase === "water" ? 1300 : phase === "quiet" ? 760 : undefined,
    active || phase === "quiet",
    () => setPhase("idle")
  );

  function land() {
    if (!active || phase !== "fall") return;
    setPhase("water");
    discover("autumn");
  }

  const touchedWater = phase === "water" || phase === "quiet";
  const hasRipple = phase === "fall" || touchedWater;

  return (
    <div
      className={`${shore.shore} ${autumn.scene}`}
      data-season-play="autumn"
      data-hideaway={phase}
      data-live={active}
    >
      <div className={autumn.scenery} aria-hidden="true">
        <AutumnWaterline />
        <div className={autumn.drifters}>
          <i />
          <i />
          <i />
        </div>
        <div className={autumn.pocket}>
          <div className={autumn.hedgehog} data-hedgehog="">
            <canvas
              ref={canvas}
              width={HEDGEHOG_WIDTH}
              height={HEDGEHOG_HEIGHT}
            />
          </div>
        </div>
        <i className={autumn.sill} />
        <span
          className={autumn.looseLeaf}
          data-autumn-leaf=""
          onAnimationEnd={(event) => {
            if (
              event.target === event.currentTarget &&
              event.animationName.includes("leaf-fall")
            )
              land();
          }}
        />
        {phase === "water" && <i className={autumn.replacementLeaf} />}
        {hasRipple && (
          <i
            className={autumn.impact}
            data-autumn-impact={touchedWater ? "" : undefined}
          />
        )}
      </div>
      <button
        type="button"
        className={`${shore.hotspot} ${autumn.hotspot}`}
        aria-label="Make the hedgehog sneeze"
        aria-disabled={phase !== "idle"}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") curious.current = true;
        }}
        onPointerLeave={() => {
          curious.current = false;
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible"))
            curious.current = true;
        }}
        onBlur={() => {
          curious.current = false;
        }}
        onClick={() => {
          if (phase !== "idle") return;
          if (
            active &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            started.current = performance.now();
            setPhase("sneeze");
          } else {
            setPhase("quiet");
            discover("autumn");
          }
        }}
      />
      <span className="sr-only" role="status">
        {touchedWater
          ? "The hedgehog sneezes and a maple leaf ripples across the pond."
          : ""}
      </span>
    </div>
  );
}
