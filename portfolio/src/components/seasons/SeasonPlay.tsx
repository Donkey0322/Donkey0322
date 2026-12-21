import { useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import { type DragonflyPhase, useDragonflyFlight } from "@/components/seasons/DragonflyFlight";
import { PerchedBird, Silvergrass } from "@/components/seasons/SeasonIllustrations";
import { SurfaceEffects, useAmbientDrops, useSeasonSurface, useSeasonTimer } from "@/components/seasons/SeasonSurface";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPlay.module.css";

interface Motion { active: boolean; paused: boolean }

function Reflection({ children }: { children: ReactNode }) {
  return <div className={styles.reflection} aria-hidden="true">{children}</div>;
}

function CherryBoughs() {
  return <>
    <i className={styles.cherryBack} />
    <i className={styles.cherryHigh} />
    <i className={styles.cherryLow} />
  </>;
}

function Blossom({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [shaking, shake] = useState(false);

  function petals(count: number, direction = -1) {
    const flowers = [[40,55], [54,47], [67,37], [75,34], [55,57], [70,60], [88,54], [66,77], [87,70]];
    const spread = count < 4 ? Math.floor(performance.now() / 260) : 0;
    surface.emit(Array.from({ length: count }, (_, i) => {
      const [fromX, fromY] = flowers[(i + spread) % flowers.length];
      return { kind: "petal", fromX, fromY, x: fromX + direction * (count > 3 ? 10 + i % 5 * 3 : 5 + i * 3),
        y: Math.min(96, fromY + 21 + i * 7 % 17), duration: 780 + i % 5 * 145, delay: 30 + i * 59 };
    }));
  }

  useAmbientDrops(active, 6900, () => { if (!shaking) petals(2); });
  useSeasonTimer("shake", shaking ? (paused ? 0 : 1300) : undefined, active || paused, () => shake(false));

  return <div ref={surface.stage} className={`${styles.shore} ${styles.spring}`} data-season-play="spring" data-shaking={shaking}>
    <div className={styles.canopyShadow} aria-hidden="true" />
    <Reflection><CherryBoughs /></Reflection>
    <div className={styles.world} aria-hidden="true"><CherryBoughs /></div>
    <SurfaceEffects {...surface} />
    <button type="button" className={`${styles.hotspot} ${styles.blossomHotspot}`}
      aria-label="Shake the cherry blossoms" aria-disabled={shaking}
      onPointerMove={event => surface.wind(event, direction => { if (!shaking) petals(2, direction); })}
      onPointerLeave={surface.calm}
      onClick={() => {
        if (shaking) return;
        if (!found.includes("spring")) discover("spring");
        if (active) { shake(true); petals(9); }
      }} />
  </div>;
}

function LilyPads({ reflected = false }: { reflected?: boolean }) {
  return <>
    <i className={`${styles.lily} ${styles.lilyUpper}`} />
    <i className={`${styles.lily} ${styles.lilyLeft}`} />
    <i className={`${styles.lily} ${styles.lilySmall}`} />
    <i className={`${styles.lily} ${styles.lilyLanding}`} data-landing-pad={reflected ? undefined : ""}><b className={styles.dew} /><b className={styles.dewSmall} /></i>
    <i className={styles.lotus} />
    <i className={styles.lotusBud} />
  </>;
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

  useEffect(() => { if (!active) setDew("idle"); }, [active]);
  useSeasonTimer(dew, dew === "left" || dew === "right" ? 410 : undefined, active, () => {
    const leaf = surface.stage.current?.querySelector("[data-landing-pad]")?.getBoundingClientRect();
    const scene = surface.stage.current?.getBoundingClientRect();
    if (leaf && scene) {
      const fromX = (leaf.left + leaf.width * (direction.current < 0 ? .08 : .91) - scene.left) * 100 / scene.width;
      const fromY = (leaf.top + leaf.height * .75 - scene.top) * 100 / scene.height;
      surface.emit([{ kind: "water", fromX, fromY, x: Math.min(97, fromX + direction.current * 4.2),
        y: Math.min(98, fromY + 8), duration: 335 }]);
    }
    setDew("splash");
  });
  useSeasonTimer(dew, dew === "splash" ? 680 : undefined, active, () => setDew("idle"));

  useDragonflyFlight(surface.stage, phase, active, paused, () => {
    setPhase("perched");
    roll(-1);
  });

  return <div ref={surface.stage} className={`${styles.shore} ${styles.summer}`} data-season-play="summer" data-dragonfly={phase} data-dew={dew}>
    <div className={styles.stems} aria-hidden="true"><i /><i /><i /></div>
    <div className={styles.padShadow} aria-hidden="true" />
    <Reflection><LilyPads reflected /></Reflection>
    <div className={styles.world} aria-hidden="true"><LilyPads /></div>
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

  function finish() {
    if (!found.includes("autumn")) discover("autumn");
    gust(false);
  }

  function seeds(count: number, direction = -1) {
    const plumes = [[46,53], [59,45], [67,32], [76,27], [68,60], [78,67]];
    const head = count < 3 ? Math.floor(performance.now() / 270) : 0;
    surface.emit(Array.from({ length: count }, (_, i) => {
      const [fromX, fromY] = plumes[(head + i) % plumes.length];
      return { kind: "seed", fromX, fromY, x: fromX + direction * (17 + i * 3 % 22),
        y: Math.min(95, fromY + (i === 3 ? 38 : 9 + i * 5 % 23)), duration: 970 + i % 4 * 170, delay: 120 + i * 94, touchesWater: count > 3 && i === 3 };
    }));
  }

  useAmbientDrops(active, 8900, () => { if (!gusting) seeds(1); });
  useSeasonTimer("gust", gusting ? (paused ? 0 : 1780) : undefined, active || paused, finish);

  return <div ref={surface.stage} className={`${styles.shore} ${styles.autumn}`} data-season-play="autumn" data-gust={gusting}>
    <div className={styles.floatingLeaves} aria-hidden="true"><i /><i /><i /></div>
    <Silvergrass active={active} started={started} wind={surface.windLevel} />
    <SurfaceEffects {...surface} />
    <button type="button" className={`${styles.hotspot} ${styles.grassHotspot}`}
      aria-label="Send an autumn breeze" aria-disabled={gusting}
      onPointerMove={event => surface.wind(event, direction => { if (!gusting) seeds(2, direction); })}
      onPointerLeave={surface.calm}
      onClick={() => {
        if (gusting) return;
        if (!active) { finish(); return; }
        started.current = performance.now();
        gust(true);
        seeds(7);
      }} />
  </div>;
}

type BirdInteraction = "idle" | "react" | "falling" | "settle";

function WinterBird({ active, paused }: Motion) {
  const { discover, found } = usePond();
  const surface = useSeasonSurface(active);
  const [phase, setPhase] = useState<BirdInteraction>("idle");
  const started = useRef(0);
  const point = useRef<{ x: number; y: number } | null>(null);
  const berry = useRef<HTMLElement>(null);
  const { stage, clear } = surface;

  useEffect(() => {
    const water = stage.current?.closest("section")?.querySelector("[data-water]");
    const cancel = () => {
      point.current = null;
      started.current = 0;
      setPhase("idle");
      clear();
      water?.dispatchEvent(new CustomEvent("pond:curiosity", { detail: null }));
    };
    if (!active) cancel();
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("resize", cancel);
      water?.dispatchEvent(new CustomEvent("pond:curiosity", { detail: null }));
    };
  }, [active, stage, clear]);

  function award() {
    if (!found.includes("winter")) discover("winter");
  }

  function releaseBerry() {
    const scene = stage.current?.getBoundingClientRect();
    const fruit = berry.current?.getBoundingClientRect();
    if (!scene || !fruit) { setPhase("idle"); return; }
    const fromX = (fruit.left + fruit.width * .5 - scene.left) * 100 / scene.width;
    const fromY = (fruit.top + fruit.height * .5 - scene.top) * 100 / scene.height;
    const spots = [[fromX - 11, fromY + 17], [fromX - 19, fromY + 16], [fromX - 6, fromY + 12]];
    const target = spots.find(([x,y]) => document.elementFromPoint(scene.left + scene.width * x / 100,
      scene.top + scene.height * y / 100)?.closest("[data-feed]"));
    const [x,y] = target ?? spots[0];
    point.current = target ? { x, y } : null;
    setPhase("falling");
    surface.emit([
      { kind: "berry", fromX, fromY, x, y, duration: 660 },
      ...[[42,62], [59,58], [69,58], [82,53]].map(([snowX, snowY], i) => ({
        kind: "snow" as const, fromX: snowX, fromY: snowY,
        x: snowX - 3 - i * 2, y: Math.min(91, snowY + 21 + i), duration: 650 + i * 65, delay: 68 + i * 82,
      })),
    ]);
  }

  function splash() {
    if (phase !== "falling") return;
    const scene = stage.current?.getBoundingClientRect();
    const water = stage.current?.closest("section")?.querySelector("[data-water]");
    const bounds = water?.getBoundingClientRect();
    if (active && scene && water && bounds && point.current) {
      const x = scene.left + scene.width * point.current.x / 100;
      const y = scene.top + scene.height * point.current.y / 100;
      if (document.elementFromPoint(x, y)?.closest("[data-feed]")) {
        water.dispatchEvent(new CustomEvent("pond:curiosity", {
          detail: { x: (x - bounds.left) / bounds.width, y: (y - bounds.top) / bounds.height },
        }));
      }
    }
    point.current = null;
    award();
    setPhase("settle");
  }

  function perch(reflected: boolean) {
    return <div className={styles.perch}>
      <i className={styles.snowBranch} />
      <i className={styles.pineForeground} />
      <i className={styles.perchContact} />
      <i className={styles.attachedBerry} ref={reflected ? undefined : berry}
        data-attached-berry="" data-present={phase === "idle" || phase === "react"} />
      <PerchedBird active={active} started={started} wind={surface.windLevel} />
    </div>;
  }

  useAmbientDrops(active, 9100, () => {
    if (phase === "idle") surface.emit([{ kind: "water", fromX: 45, fromY: 65, x: 43, y: 84, duration: 820 }]);
  });
  useSeasonTimer(phase, phase === "react" ? 385 : undefined, active, releaseBerry);
  useSeasonTimer(phase, phase === "settle" ? (paused ? 680 : 1050) : undefined, active || paused, () => {
    started.current = 0;
    setPhase("idle");
  });

  return <div ref={stage} className={`${styles.shore} ${styles.winter}`} data-season-play="winter" data-bird={phase}>
    <i className={styles.ice} aria-hidden="true" />
    <div className={styles.perchShadow} aria-hidden="true" />
    <Reflection>{perch(true)}</Reflection>
    <div className={styles.world} aria-hidden="true">{perch(false)}</div>
    <SurfaceEffects {...surface} onBerryImpact={splash} />
    {paused && phase === "settle" && <i className={styles.quietRipple} aria-hidden="true" />}
    <button type="button" className={`${styles.hotspot} ${styles.birdHotspot}`}
      aria-label="Greet the bird" aria-disabled={phase !== "idle"}
      onPointerMove={event => {
        surface.wind(event);
        if (active && event.pointerType === "mouse") {
          const box = event.currentTarget.getBoundingClientRect();
          surface.windLevel.current = Math.max(-1, Math.min(.95, (event.clientX - box.left) / box.width * 1.7 - 1));
        }
      }}
      onPointerLeave={surface.calm}
      onClick={() => {
        if (phase !== "idle") return;
        if (!active) { award(); setPhase("settle"); return; }
        started.current = performance.now();
        setPhase("react");
      }} />
    <span role="status" className="sr-only">{phase === "settle" ? "A berry drops from the snowy branch into the pond." : ""}</span>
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
