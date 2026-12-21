import { useEffect, useId, useRef, useState } from "react";

import type { AnimationEvent } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import { type DragonflyPhase, useDragonflyFlight } from "@/components/seasons/DragonflyFlight";
import { grassSeedOrigins, PerchedBird, Reflection, Silvergrass } from "@/components/seasons/SeasonIllustrations";
import { SurfaceEffects, useAmbientDrops, useSeasonSurface, useSeasonTimer } from "@/components/seasons/SeasonSurface";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPlay.module.css";

interface Motion { active: boolean; paused: boolean }

const blossomTips = [[.085,.115], [.24,.51], [.414,.441], [.595,.29], [.15,.87], [.33,.76]];

function CherryBoughs({ sources = false }: { sources?: boolean }) {
  return <>
    <i className={styles.cherryBack} />
    <i className={styles.cherryLow} />
    <i className={styles.cherryHigh}>
      {sources && blossomTips.map(([x,y], i) => <b key={i} data-blossom-tip=""
        className={styles.blossomTip} style={{ left: x * 100 + "%", top: y * 100 + "%" }} />)}
    </i>
  </>;
}

function Blossom({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [shaking, shake] = useState(false);

  function petals(full: boolean) {
    const scene = surface.stage.current?.getBoundingClientRect();
    if (!scene) return;
    const tips = Array.from(surface.stage.current?.querySelectorAll("[data-blossom-tip]") ?? []);
    const sources = full ? tips : [tips[Math.floor(performance.now() / 490) % tips.length]];
    surface.emit(sources.flatMap((tip, i) => {
      if (!tip) return [];
      const origin = tip.getBoundingClientRect();
      const fromX = (origin.x - scene.x) * 100 / scene.width;
      const fromY = (origin.y - scene.y) * 100 / scene.height;
      const y = Math.min(94, fromY + (full ? 25 + i * 5 % 13 : 24));
      const offsets = full ? [20 + (i * 4) % 13, 31, 11, 39] : [11, 16, 22];
      const nearWater = offsets.find(offset => document.elementFromPoint(
        scene.x + scene.width * (fromX - offset) / 100, scene.y + scene.height * y / 100,
      )?.closest("[data-feed]"));
      const x = fromX - (nearWater ?? offsets[0]);
      return [{ kind: "petal" as const, fromX, fromY, x, y, touchesWater: nearWater !== undefined,
        accent: full && (i === 1 || i === 4),
        duration: full ? 735 + (i * 157) % 475 : 1340, delay: full ? i * 67 : 0 }];
    }));
  }

  useEffect(() => {
    const reset = () => shake(false);
    if (!active) reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  useAmbientDrops(active, 7100, () => { if (!shaking) petals(false); });
  useSeasonTimer("shake-release", shaking ? 126 : undefined, active, () => petals(true));
  useSeasonTimer("shake", shaking ? (active ? 1770 : 680) : undefined, active || paused, () => shake(false));

  return <div ref={surface.stage} className={`${styles.shore} ${styles.spring}`} data-season-play="spring" data-shaking={shaking && active}>
    <div className={styles.canopyShadow} aria-hidden="true" />
    <Reflection><CherryBoughs /></Reflection>
    <div className={styles.world} aria-hidden="true"><CherryBoughs sources /></div>
    <SurfaceEffects {...surface} />
    {paused && shaking && <i className={styles.quietRipple} aria-hidden="true" />}
    <button type="button" className={`${styles.hotspot} ${styles.blossomHotspot}`}
      aria-label="Shake the cherry blossoms" aria-disabled={shaking}
      onPointerMove={event => surface.wind(event)}
      onPointerLeave={surface.calm}
      onClick={() => {
        if (shaking) return;
        if (!found.includes("spring")) discover("spring");
        if (active || paused) shake(true);
      }} />
  </div>;
}

function LotusStems() {
  const id = useId();
  return <svg className={styles.stems} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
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
  </svg>;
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
    if (!active || (dew !== "left" && dew !== "right") || !event.animationName.includes("dew-roll")) return;
    const scene = surface.stage.current?.getBoundingClientRect();
    const edge = event.currentTarget.getBoundingClientRect();
    if (scene) {
      const fromX = (edge.x + edge.width / 2 - scene.left) * 100 / scene.width;
      const fromY = (edge.y + edge.height / 2 - scene.top) * 100 / scene.height;
      surface.emit([{ kind: "water", fromX, fromY, x: Math.min(98, fromX + direction.current * 2.6),
        y: Math.max(fromY + 1, Math.min(98, fromY + 5.4)), duration: 335 }]);
    }
    setDew("splash");
  }

  useSeasonTimer(dew, dew === "splash" ? 680 : undefined, active, () => setDew("idle"));

  useDragonflyFlight(surface.stage, phase, active, paused, () => {
    setPhase("perched");
    roll(-1);
  });

  return <div ref={surface.stage} className={`${styles.shore} ${styles.summer}`} data-season-play="summer" data-dragonfly={phase} data-dew={dew}>
    <div className={styles.padShadow} aria-hidden="true" />
    <LotusStems />
    <Reflection><i className={styles.lotus} /><i className={styles.lotusBud} /></Reflection>
    <div className={styles.world} aria-hidden="true">
      <i className={`${styles.lily} ${styles.lilyUpper}`} />
      <i className={`${styles.lily} ${styles.lilyLeft}`} />
      <i className={`${styles.lily} ${styles.lilySmall}`} />
      <i className={`${styles.lily} ${styles.lilyLanding}`} data-landing-pad="">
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
    <button type="button" className={`${styles.hotspot} ${styles.lotusHotspot}`}
      aria-label={perched ? "Release the dragonfly" : "Call the dragonfly"}
      aria-disabled={phase === "approaching"}
      onPointerMove={event => surface.wind(event, roll)} onPointerLeave={surface.calm}
      onClick={() => {
        if (phase === "approaching") return;
        if (perched) {
          setPhase("following");
        } else {
          setPhase(active ? "approaching" : "perched");
          if (!found.includes("summer")) discover("summer");
        }
      }} />
  </div>;
}

function AutumnBreeze({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [gusting, gust] = useState(false);
  const started = useRef(0);
  const origin = useRef(.73);

  function finish() {
    if (!found.includes("autumn")) discover("autumn");
    gust(false);
  }

  useEffect(() => {
    const reset = () => { started.current = 0; gust(false); };
    if (!active) reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  function seeds(gust: boolean) {
    const sources = grassSeedOrigins(origin.current, gust);
    surface.emit(sources.map(({ x, y, delay }, i) => ({
      kind: "seed", fromX: x, fromY: y,
      x: x - (13 + (i * 7) % 17),
      y: Math.min(94, y + (i === 2 ? 46 : 13 + (i * 6) % 16)),
      duration: 1040 + (i * 127) % 450,
      delay,
      accent: gust && i % 2 === 0,
      touchesWater: gust && i === 2,
    })));
  }

  function position(clientX: number) {
    const scene = surface.stage.current?.getBoundingClientRect();
    if (scene) origin.current = (clientX - scene.left) / scene.width;
  }

  useAmbientDrops(active, 12300, () => { if (!gusting) seeds(false); });
  useSeasonTimer("gust", gusting ? (active ? 1720 : 680) : undefined, active || paused, finish);

  return <div ref={surface.stage} className={`${styles.shore} ${styles.autumn}`} data-season-play="autumn" data-gust={gusting && active}>
    <i className={styles.grassLight} aria-hidden="true" />
    <div className={styles.floatingLeaves} aria-hidden="true"><i /><i /><i /></div>
    <Silvergrass active={active} started={started} wind={surface.windLevel} origin={origin} />
    <SurfaceEffects {...surface} />
    {paused && gusting && <i className={styles.quietRipple} aria-hidden="true" />}
    <button type="button" className={`${styles.hotspot} ${styles.grassHotspot}`}
      aria-label="Send an autumn breeze" aria-disabled={gusting}
      onPointerMove={event => {
        if (gusting || event.pointerType !== "mouse") return;
        position(event.clientX);
        surface.wind(event);
      }}
      onPointerLeave={surface.calm}
      onClick={event => {
        if (gusting) return;
        if (!active) {
          if (!found.includes("autumn")) discover("autumn");
          if (paused) gust(true);
          return;
        }
        if (event.detail) position(event.clientX);
        surface.calm();
        started.current = performance.now();
        gust(true);
        seeds(true);
      }} />
  </div>;
}

type BirdInteraction = "idle" | "react" | "falling" | "settle";

// Each patch sits on existing snow in the visible branch artwork.
const snowPatches = [[.58,.46], [.15,.66], [.285,.48], [.44,.47]];

function WinterBird({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [phase, setPhase] = useState<BirdInteraction>("idle");
  const started = useRef(0);
  const [curious, setCurious] = useState(false);
  const { stage } = surface;

  useEffect(() => {
    const reset = () => {
      started.current = 0;
      setPhase("idle");
      setCurious(false);
    };
    if (!active) reset();
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [active]);

  function award() {
    if (!found.includes("winter")) discover("winter");
  }

  function releaseSnow() {
    if (!stage.current) return;
    const scene = stage.current.getBoundingClientRect();
    const heights = [24, 19, 25, 22];
    const drops = Array.from(stage.current.querySelectorAll("[data-snow-source]")).flatMap((patch, i) => {
      const box = patch.getBoundingClientRect();
      const fromX = (box.x + box.width / 2 - scene.x) * 100 / scene.width;
      const fromY = (box.y + box.height / 2 - scene.y) * 100 / scene.height;
      const options = [7 + i, 12 + i, 3 + i, -3];
      const landingY = Math.min(94, fromY + heights[i]);
      const drift = options.find(offset => document.elementFromPoint(
        scene.x + scene.width * (fromX - offset) / 100, scene.y + scene.height * landingY / 100,
      )?.closest("[data-feed]"));
      if (drift === undefined && i !== 0) return [];
      return [{
        kind: i === 0 ? "snow-clump" as const : "snow" as const,
        fromX, fromY, x: fromX - (drift ?? 5), y: landingY,
        duration: [635, 720, 560, 795][i], delay: [0, 35, 80, 118][i],
        touchesWater: drift !== undefined,
      }];
    });
    setPhase("falling");
    surface.emit(drops);
  }

  function splash() {
    if (phase !== "falling") return;
    award();
    setPhase("settle");
  }

  function perch(reflected: boolean) {
    return <div className={styles.perch}>
      <i className={styles.pineBack} />
      <i className={styles.snowBranch}>
        {snowPatches.map(([x, y], i) => <b key={i} className={styles.snowPatch}
          data-snow-source={reflected ? undefined : ""}
          style={{ left: x * 100 + "%", top: y * 100 + "%" }} />)}
      </i>
      <i className={styles.perchContact} />
      <PerchedBird active={active} started={started} curious={curious} reflected={reflected} />
    </div>;
  }

  useSeasonTimer(phase, phase === "react" ? 295 : undefined, active, releaseSnow);
  useSeasonTimer(phase, phase === "settle" ? (paused ? 680 : 1070) : undefined, active || paused, () => {
    started.current = 0;
    setPhase("idle");
  });

  return <div ref={stage} className={`${styles.shore} ${styles.winter}`} data-season-play="winter" data-bird={phase}>
    <i className={styles.ice} aria-hidden="true" />
    <div className={styles.perchShadow} aria-hidden="true" />
    <Reflection>{perch(true)}</Reflection>
    <div className={styles.world} aria-hidden="true">{perch(false)}</div>
    <SurfaceEffects {...surface} onSnowImpact={splash} />
    {paused && phase === "settle" && <i className={styles.quietRipple} aria-hidden="true" />}
    <button type="button" className={`${styles.hotspot} ${styles.birdHotspot}`}
      aria-label="Greet the bird" aria-disabled={phase !== "idle"}
      onPointerEnter={event => { if (active && event.pointerType === "mouse") setCurious(true); }}
      onPointerLeave={() => setCurious(false)}
      onClick={() => {
        if (phase !== "idle") return;
        if (!active) { award(); setPhase("settle"); return; }
        started.current = performance.now();
        setPhase("react");
      }} />
    <span role="status" className="sr-only">{phase === "settle" ? "Snow falls from the branch and ripples across the pond." : ""}</span>
  </div>;
}

export default function SeasonPlay(motion: Motion) {
  const { season } = useSeason();
  switch (season) {
    case "spring": return <Blossom {...motion} />;
    case "summer": return <Dragonfly {...motion} />;
    case "autumn": return <AutumnBreeze {...motion} />;
    case "winter": return <WinterBird {...motion} />;
  }
}
