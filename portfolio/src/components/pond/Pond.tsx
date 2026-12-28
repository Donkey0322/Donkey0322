"use client";

import { useEffect, useRef, useState } from "react";

import type { Selection } from "@/components/journal/Journal";
import type { GoldInteraction } from "@/components/water/goldKoi";

import {
  Discoveries,
  useDiscoveries,
} from "@/components/discoveries/discoveries";
import Explore from "@/components/explore/Explore";
import Journal from "@/components/journal/Journal";
import CurtainLink from "@/components/navigation/CurtainLink";
import { Cover } from "@/components/pond/Cover";
import Curtain from "@/components/pond/Curtain";
import SeasonPicker from "@/components/seasons/SeasonPicker";
import { KoiArrow, Stamp } from "@/components/shared/Stationery";
import Water from "@/components/water/Water";
import { EXPERIENCE, PROFILE, PROJECTS } from "@/lib/site/profile";

import styles from "@/components/pond/Pond.module.css";
import stationery from "@/components/shared/Stationery.module.css";

const home = { explore: false, selection: null };

function readHash(hash = location.hash): {
  explore: boolean;
  selection: Selection | null;
} {
  const [chapter, item] = hash.slice(1).split("/");
  if (chapter === "explore") return { explore: true, selection: null };
  if (chapter === "about" || chapter === "contact")
    return { explore: true, selection: { chapter, index: 0 } };
  if (chapter === "projects") {
    const index = Math.max(
      0,
      PROJECTS.findIndex(
        (p) => p.slug === (item === "jobradar-ai" ? "jobradar" : item)
      )
    );
    return { explore: true, selection: { chapter, index } };
  }
  if (chapter === "experience") {
    const index = Math.max(
      0,
      EXPERIENCE.findIndex((job) => job.dates.startsWith(item, 4))
    );
    return { explore: true, selection: { chapter, index } };
  }
  return home;
}

export default function Pond() {
  const pond = useDiscoveries();
  const [route, setRoute] = useState<ReturnType<typeof readHash>>(home);
  const [phase, setPhase] = useState<"cover" | "reveal" | null>(null);
  const [paused, setPaused] = useState(true);
  const root = useRef<HTMLElement>(null);
  const gold = useRef<GoldInteraction | null>(null);
  const { explore, selection } = route;
  const fromExplore = useRef(false);
  const destination = useRef("");

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setPaused(media.matches);
      if (media.matches) {
        setPhase(null);
        setRoute(readHash());
      }
    };
    syncMotion();
    setRoute(readHash());
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    function navigate(event: HashChangeEvent) {
      fromExplore.current = new URL(event.oldURL).hash === "#explore";
      destination.current = new URL(event.newURL).hash;
      const next = readHash(destination.current);
      if (
        paused ||
        next.explore === explore ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setPhase(null);
        setRoute(next);
      } else {
        // A native modal lives above the curtain. Dismiss it before the doors close.
        setRoute({ explore, selection: null });
        setPhase("cover");
      }
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, [explore, paused]);

  function advance() {
    if (phase === "cover") {
      // Switch scenes only while the two sliding panels meet.
      // Use the original navigation. A refresh of the Next route while
      // the doors are sliding can clear the hash without a hashchange.
      if (!location.hash && destination.current) {
        history.replaceState(null, "", destination.current);
      }
      setRoute(readHash(destination.current));
      setPhase("reveal");
    } else {
      setPhase(null);
      root.current?.focus({ preventScroll: true });
    }
  }

  function close() {
    if (location.hash === "#explore") return;
    if (fromExplore.current) history.back();
    else location.replace("#explore");
  }

  return (
    <Discoveries.Provider value={pond}>
      <main
        data-night={explore && pond.night}
        id="main"
        tabIndex={-1}
        ref={root}
        className={`${styles.pond} fixed inset-0 isolate`}
        data-paused={paused}
        data-scene={explore ? "explore" : "cover"}
        data-open={selection?.chapter}
        onClickCapture={(event) => {
          const link =
            event.target instanceof Element && event.target.closest("a");
          if (!link) return;
          const x = event.detail ? event.clientX : innerWidth / 2;
          const y = event.detail ? event.clientY : innerHeight / 2;
          root.current?.style.setProperty("--tap-x", x + "px");
          root.current?.style.setProperty("--tap-y", y + "px");
        }}
      >
        <section
          className={styles.scene}
          id="hero"
          aria-label={explore ? "Explore the pond" : "Welcome"}
          inert={!!phase}
        >
          <Water
            gold={gold}
            night={explore && pond.night}
            paused={paused}
            cover={!explore}
          />
          <div className={styles.seasonWash} />
          <div className={styles.drift} aria-hidden="true">
            {Array.from({ length: explore ? 18 : 10 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 38.2 + 18) % 100}%`,
                  top: `${(i * i * 7.54 + 14) % 100}%`,
                  animationDelay: `-${i * 2.1}s`,
                  animationDuration: `${11 + (i % 7)}s`,
                }}
              />
            ))}
          </div>
          {explore ? (
            <>
              <header>
                <h1>
                  <a href="#hero" aria-label="Back to home">
                    <KoiArrow back /> {PROFILE.alias} Lee
                  </a>
                </h1>
                <div className={styles.exploreActions}>
                  <CurtainLink
                    className={stationery.stampLink}
                    href="/resume"
                    aria-label="Résumé"
                  >
                    <Stamp motif="resume" />
                    <span className={styles.linkText}>Résumé</span>
                  </CurtainLink>
                  <a
                    className={stationery.stampLink}
                    href="#contact"
                    aria-label="Contact"
                  >
                    <Stamp motif="email" />
                    <span className={styles.linkText}>Contact</span>
                  </a>
                  <SeasonPicker explore />
                </div>
              </header>
              <Explore
                gold={gold}
                paused={paused}
                busy={!!selection || !!phase}
              />
            </>
          ) : (
            <Cover />
          )}
          <button
            className={`${styles.motion} absolute`}
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Play motion" : "Pause motion"}
            title={paused ? "Play motion" : "Pause motion"}
          >
            {paused ? "▷" : "Ⅱ"}
          </button>
        </section>
        {phase && <Curtain opening={phase === "reveal"} advance={advance} />}
        {!phase && selection && (
          <Journal
            key={selection.chapter}
            selection={selection}
            close={close}
          />
        )}
      </main>
    </Discoveries.Provider>
  );
}
