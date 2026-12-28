import { useEffect, useId, useRef, useState } from "react";

import type { DragonflyPhase } from "@/components/seasons/DragonflyFlight";
import type { AnimationEvent } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import AutumnHideaway from "@/components/seasons/AutumnHideaway";
import { useDragonflyFlight } from "@/components/seasons/DragonflyFlight";
import { Reflection } from "@/components/seasons/SeasonIllustrations";
import {
  SurfaceEffects,
  useAmbientDrops,
  useSeasonSurface,
  useSeasonTimer,
} from "@/components/seasons/SeasonSurface";
import WinterBird from "@/components/seasons/WinterBird";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPlay.module.css";

interface Motion {
  active: boolean;
  paused: boolean;
}

const blossomTips = [
  [0.085, 0.115],
  [0.24, 0.51],
  [0.414, 0.441],
  [0.595, 0.29],
  [0.15, 0.87],
  [0.33, 0.76],
];

function CherryBoughs({ sources = false }: { sources?: boolean }) {
  return (
    <>
      <i className={styles.cherryBack} />
      <i className={styles.cherryLow} />
      <i className={styles.cherryHigh}>
        {sources &&
          blossomTips.map(([x, y], i) => (
            <b
              key={i}
              data-blossom-tip=""
              className={styles.blossomTip}
              style={{ left: x * 100 + "%", top: y * 100 + "%" }}
            />
          ))}
      </i>
    </>
  );
}

function Blossom({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [shaking, shake] = useState(false);

  function petals(full: boolean) {
    const scene = surface.stage.current?.getBoundingClientRect();
    if (!scene) return;
    const tips = Array.from(
      surface.stage.current?.querySelectorAll("[data-blossom-tip]") ?? []
    );
    const sources = full
      ? tips
      : [tips[Math.floor(performance.now() / 490) % tips.length]];
    surface.emit(
      sources.flatMap((tip, i) => {
        if (!tip) return [];
        const origin = tip.getBoundingClientRect();
        const fromX = ((origin.x - scene.x) * 100) / scene.width;
        const fromY = ((origin.y - scene.y) * 100) / scene.height;
        const y = Math.min(94, fromY + (full ? 25 + ((i * 5) % 13) : 24));
        const offsets = full ? [20 + ((i * 4) % 13), 31, 11, 39] : [11, 16, 22];
        const nearWater = offsets.find((offset) =>
          document
            .elementFromPoint(
              scene.x + (scene.width * (fromX - offset)) / 100,
              scene.y + (scene.height * y) / 100
            )
            ?.closest("[data-feed]")
        );
        const x = fromX - (nearWater ?? offsets[0]);
        return [
          {
            kind: "petal" as const,
            fromX,
            fromY,
            x,
            y,
            touchesWater: nearWater !== undefined,
            accent: full && (i === 1 || i === 4),
            duration: full ? 735 + ((i * 157) % 475) : 1340,
            delay: full ? i * 67 : 0,
          },
        ];
      })
    );
  }

  useEffect(() => {
    const reset = () => shake(false);
    if (!active) reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  useAmbientDrops(active, 7100, () => {
    if (!shaking) petals(false);
  });
  useSeasonTimer(shaking ? 126 : undefined, active, () => petals(true));
  useSeasonTimer(
    shaking ? (active ? 1770 : 680) : undefined,
    active || paused,
    () => shake(false)
  );

  return (
    <div
      ref={surface.stage}
      className={`${styles.shore} ${styles.spring}`}
      data-season-play="spring"
      data-shaking={shaking && active}
    >
      <div className={styles.canopyShadow} aria-hidden="true" />
      <Reflection>
        <CherryBoughs />
      </Reflection>
      <div className={styles.world} aria-hidden="true">
        <CherryBoughs sources />
      </div>
      <SurfaceEffects {...surface} />
      {paused && shaking && (
        <i className={styles.quietRipple} aria-hidden="true" />
      )}
      <button
        type="button"
        className={`${styles.hotspot} ${styles.blossomHotspot}`}
        aria-label="Shake the cherry blossoms"
        aria-disabled={shaking}
        onPointerMove={(event) => surface.wind(event)}
        onPointerLeave={surface.calm}
        onClick={() => {
          if (shaking) return;
          if (!found.includes("spring")) discover("spring");
          if (active || paused) shake(true);
        }}
      />
    </div>
  );
}

function LotusStems() {
  const id = useId();
  return (
    <svg
      className={styles.stems}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4a774e" stopOpacity=".66" />
          <stop offset=".56" stopColor="#447759" stopOpacity=".37" />
          <stop offset="1" stopColor="#386b59" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeLinecap="round">
        <path d="M 61,65 C 55,68 50,70 44,70 S 30,75 25,88" strokeWidth=".65" />
        <path d="M 83,57 C 85,63 80,65 75,71 S 72,79 68,86" strokeWidth=".46" />
        <path d="M 87,46 C 92,53 88,56 81,60 S 77,67 76,72" strokeWidth=".35" />
      </g>
    </svg>
  );
}

function Dragonfly({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [phase, setPhase] = useState<DragonflyPhase>("following");
  const perched = phase === "perched";

  const [dew, setDew] = useState<"idle" | "left" | "right" | "splash">("idle");
  const direction = useRef(-1);
  function roll(sign: number) {
    if (!active || dew !== "idle") return;
    direction.current = sign;
    setDew(sign < 0 ? "left" : "right");
  }

  useEffect(() => {
    const reset = () => setDew("idle");
    if (!active) reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  function dropDew(event: AnimationEvent<HTMLElement>) {
    if (
      !active ||
      (dew !== "left" && dew !== "right") ||
      !event.animationName.includes("dew-roll")
    )
      return;
    const scene = surface.stage.current?.getBoundingClientRect();
    const edge = event.currentTarget.getBoundingClientRect();
    if (scene) {
      const fromX =
        ((edge.x + edge.width / 2 - scene.left) * 100) / scene.width;
      const fromY =
        ((edge.y + edge.height / 2 - scene.top) * 100) / scene.height;
      surface.emit([
        {
          kind: "water",
          fromX,
          fromY,
          x: Math.min(98, fromX + direction.current * 2.6),
          y: Math.max(fromY + 1, Math.min(98, fromY + 5.4)),
          duration: 335,
        },
      ]);
    }
    setDew("splash");
  }

  useSeasonTimer(dew === "splash" ? 680 : undefined, active, () =>
    setDew("idle")
  );

  useDragonflyFlight(surface.stage, phase, active, paused, () => {
    setPhase("perched");
    roll(-1);
  });

  return (
    <div
      ref={surface.stage}
      className={`${styles.shore} ${styles.summer}`}
      data-season-play="summer"
      data-dragonfly={phase}
      data-dew={dew}
    >
      <div className={styles.padShadow} aria-hidden="true" />
      <LotusStems />
      <Reflection>
        <i className={styles.lotus} />
        <i className={styles.lotusBud} />
      </Reflection>
      <div className={styles.world} aria-hidden="true">
        <i className={`${styles.lily} ${styles.lilyUpper}`} />
        <i className={`${styles.lily} ${styles.lilyLeft}`} />
        <i className={`${styles.lily} ${styles.lilySmall}`} />
        <i
          className={`${styles.lily} ${styles.lilyLanding}`}
          data-landing-pad=""
        >
          <b className={styles.padWake} />
          <b className={styles.dew} onAnimationEnd={dropDew} />
          <b className={styles.dewSmall} />
        </i>
        <i className={styles.lotus} />
        <i className={styles.lotusBud} />
      </div>
      <SurfaceEffects {...surface} />
      <i className={styles.flyShadow} data-fly-shadow="" aria-hidden="true" />
      <i className={styles.dragonfly} data-fly-actor="" aria-hidden="true" />
      <button
        type="button"
        className={`${styles.hotspot} ${styles.lotusHotspot}`}
        aria-label={perched ? "Release the dragonfly" : "Call the dragonfly"}
        aria-disabled={phase === "approaching"}
        onPointerMove={(event) => surface.wind(event, roll)}
        onPointerLeave={surface.calm}
        onClick={() => {
          if (phase === "approaching") return;
          if (perched) {
            setPhase("following");
          } else {
            setPhase(active ? "approaching" : "perched");
            if (!found.includes("summer")) discover("summer");
          }
        }}
      />
    </div>
  );
}

export default function SeasonPlay(motion: Motion) {
  const { season } = useSeason();
  switch (season) {
    case "spring":
      return <Blossom {...motion} />;
    case "summer":
      return <Dragonfly {...motion} />;
    case "autumn":
      return <AutumnHideaway active={motion.active} />;
    case "winter":
      return <WinterBird {...motion} />;
  }
}
