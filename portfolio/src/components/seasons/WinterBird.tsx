import { useCallback, useEffect, useRef, useState } from "react";

import type { WinterPhase } from "@/components/seasons/WinterPond";

import { usePond } from "@/components/discoveries/discoveries";
import { useSeasonTimer } from "@/components/seasons/SeasonSurface";
import { HEIGHT, WIDTH } from "@/components/seasons/WinterArtwork";
import { createWinterPond } from "@/components/seasons/WinterPond";

import shore from "@/components/seasons/SeasonPlay.module.css";
import winter from "@/components/seasons/WinterBird.module.css";

export default function WinterBird({
  active,
  paused,
}: {
  active: boolean;
  paused: boolean;
}) {
  const { discover, found } = usePond();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pond = useRef<ReturnType<typeof createWinterPond>>(undefined);
  const [phase, setPhase] = useState<WinterPhase>("idle");
  const [quiet, setQuiet] = useState(false);
  const onImpact = useRef<() => void>(undefined);
  const phaseRef = useRef<WinterPhase>("idle");

  useEffect(() => {
    onImpact.current = () => {
      if (!found.includes("winter")) discover("winter");
    };
  }, [discover, found]);

  const updatePhase = useCallback((next: WinterPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const reset = useCallback(() => {
    updatePhase("idle");
    setQuiet(false);
  }, [updatePhase]);

  useEffect(() => {
    reset();
    window.addEventListener("resize", reset);
    if (canvas.current) {
      pond.current = createWinterPond(canvas.current, active, (next) => {
        updatePhase(next);
        if (next === "settle") onImpact.current?.();
      });
    }
    return () => {
      pond.current?.dispose();
      pond.current = undefined;
      window.removeEventListener("resize", reset);
    };
  }, [active, reset, updatePhase]);

  useSeasonTimer(quiet ? 690 : undefined, true, reset);

  return (
    <div
      className={`${shore.shore} ${winter.scene}`}
      data-season-play="winter"
      data-bird={phase}
    >
      <i className={winter.ice} aria-hidden="true" />
      <i className={winter.pine} aria-hidden="true" />
      <div className={winter.fallback} aria-hidden="true">
        <i />
        <i />
      </div>
      <canvas
        className={winter.art}
        ref={canvas}
        width={WIDTH}
        height={HEIGHT}
        aria-hidden="true"
      />
      {(paused || quiet) && phase === "settle" && (
        <i className={winter.quietRipple} aria-hidden="true" />
      )}
      <button
        type="button"
        className={`${shore.hotspot} ${winter.hotspot}`}
        aria-label="Greet the bird"
        aria-disabled={phase !== "idle"}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") pond.current?.watch(true);
        }}
        onPointerLeave={() => pond.current?.watch(false)}
        onClick={() => {
          if (phaseRef.current !== "idle" || pond.current?.start()) return;
          updatePhase("settle");
          setQuiet(true);
          onImpact.current?.();
        }}
      />
      <span role="status" className="sr-only">
        {phase === "settle"
          ? "Snow falls from the branch and ripples across the pond."
          : ""}
      </span>
    </div>
  );
}
