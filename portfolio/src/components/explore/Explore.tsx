import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { GoldInteraction, GoldVisit } from "@/components/water/goldKoi";
import type { RefObject } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import Passport from "@/components/discoveries/Passport";
import SteppingStones from "@/components/explore/Frog";
import SeasonPlay from "@/components/seasons/SeasonPlay";
import { PROJECTS } from "@/lib/site/profile";

import styles from "@/components/explore/Explore.module.css";
import stationery from "@/components/shared/Stationery.module.css";

const notes = [
  "I probably spent more time making these fish swim than writing my résumé.",
  "The frog requested a corner office. I gave it three rocks.",
  "A koi just reviewed my code. Apparently it needs more comments and fewer crumbs.",
  "Somewhere in my notebook, a cup of tea is waiting for a second pour.",
  "Three little snacks might coax a little moonlight out of the pond.",
];

function Letter({ close }: { close: () => void }) {
  const { notes: count } = usePond();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  const index = Math.max(count - 1, 0) % notes.length;
  return (
    <dialog
      ref={ref}
      className={`${styles.pondNote} m-auto text-center`}
      aria-label="Message in a Bottle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <small>Pond post &nbsp; / &nbsp; 0{index + 1}</small>
        <p>{notes[index]}</p>
        <button onClick={close}>Fold it back</button>
      </div>
    </dialog>
  );
}

export default function Explore({
  paused,
  busy,
  gold,
}: {
  paused: boolean;
  busy: boolean;
  gold: RefObject<GoldInteraction | null>;
}) {
  const { discover, night, found } = usePond();
  const [hidden, hide] = useState(false);
  const [bottle, drift] = useState(false);
  const [passport, toggle] = useState(false);
  const [letter, read] = useState(false);
  const feeds = useRef(0);
  const [glints, sparkle] = useState<{ x: number; y: number } | null>(null);
  const goldButton = useRef<HTMLButtonElement>(null);
  const [goldArtFailed, setGoldArtFailed] = useState(false);
  const [visitor, visit] = useState<GoldVisit | null>(null);
  const unlocked = found.includes("gold");
  const active = !paused && !busy && !hidden && !letter && !passport;
  useEffect(() => {
    const change = () => hide(document.hidden);
    change();
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  useEffect(() => {
    if (!active) return;
    const arrival = window.setTimeout(() => drift(true), 2400);
    return () => clearTimeout(arrival);
  }, [active]);
  useEffect(() => {
    if (!active || unlocked || visitor) return;
    const timer = window.setTimeout(
      () => visit((current) => current ?? { food: null }),
      30000 + Math.random() * 16000
    );
    return () => clearTimeout(timer);
  }, [active, unlocked, visitor]);

  useLayoutEffect(() => {
    const button = goldButton.current;
    if (!visitor || unlocked || !button) return;
    gold.current = {
      visit: visitor,
      button,
      canSwim: active,
    };
    return () => {
      gold.current = null;
    };
  }, [active, gold, unlocked, visitor]);
  useEffect(() => {
    if (busy) {
      read(false);
      toggle(false);
    }
  }, [busy]);
  const [food, setFood] = useState<{ x: number; y: number; id: number } | null>(
    null
  );
  return (
    <>
      <button
        data-feed=""
        className={`${styles.feed} text-center absolute inset-0 w-full h-full`}
        aria-label="Feed the koi"
        onClick={(event) => {
          const x = event.detail ? event.clientX : innerWidth * 0.42;
          const y = event.detail ? event.clientY : innerHeight * 0.54;
          feeds.current++;
          if (!unlocked && (visitor || feeds.current >= 3)) {
            const bounds = event.currentTarget.getBoundingClientRect();
            const foodPoint = event.detail
              ? {
                  x: (x - bounds.left) / bounds.width,
                  y: (y - bounds.top) / bounds.height,
                }
              : { x: 0.42, y: 0.54 };
            if (visitor) visitor.food = foodPoint;
            else visit({ food: foodPoint });
          }
          setFood({ x, y, id: event.timeStamp });
        }}
      >
        <span>Feed the koi</span>
      </button>
      {food && !paused && (
        <div
          data-crumbs=""
          className={styles.crumbs}
          key={food.id}
          aria-hidden="true"
          style={{ left: food.x, top: food.y }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ rotate: `${i * 45}deg` }}>
              <i style={{ animationDelay: `${i * 0.035}s` }} />
            </span>
          ))}
        </div>
      )}
      <div className={styles.pondLife} data-rest={!active}>
        {night && glints && active && (
          <div
            data-glints=""
            className={`${styles.glints} absolute pointer-events-none`}
            aria-hidden="true"
            style={{ left: glints.x, top: glints.y }}
            onAnimationEnd={() => sparkle(null)}
          >
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                style={{
                  rotate: i * 137 + "deg",
                  height: 6 + (i % 7) * 2 + "vmin",
                }}
              />
            ))}
          </div>
        )}
        {night ? (
          <div
            data-moonlight=""
            className={`${styles.moonlight} absolute inset-0 pointer-events-none`}
            aria-hidden="true"
          >
            <span />
            <span />
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 43) % 96) + "%",
                  top: ((i * i * 7.6) % 96) + "%",
                  animationDelay: -i * 0.9 + "s",
                }}
              />
            ))}
          </div>
        ) : (
          <SeasonPlay active={active} paused={paused} />
        )}
        {(bottle || paused) && (
          <button
            className={styles.bottle}
            aria-label="Read the message in a bottle"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              drift(true);
              discover("bottle");
              read(true);
            }}
          >
            <span className={styles.bottleWake} aria-hidden="true">
              <i />
              <i />
            </span>
            <span className={styles.bottleReflection} aria-hidden="true" />
            <span className={styles.bottleGlass} aria-hidden="true" />
          </button>
        )}
        {!unlocked && visitor && (
          <button
            type="button"
            ref={goldButton}
            className={styles.gold}
            aria-label="Catch the golden koi"
            disabled={busy || hidden || letter || passport}
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              if (active)
                sparkle({
                  x: box.x + box.width / 2,
                  y: box.y + box.height / 2,
                });
              visit(null);
              discover("gold");
            }}
          >
            <Image
              src={goldArtFailed ? "/pond/koi.webp" : "/pond/gold.webp"}
              alt=""
              fill
              unoptimized
              className={goldArtFailed ? styles.goldTint : undefined}
              onError={() => setGoldArtFailed(true)}
            />
          </button>
        )}
      </div>
      <Passport open={passport && !busy} toggle={toggle} />
      {letter && !busy && <Letter close={() => read(false)} />}
      <nav className={styles.objects} aria-label="Explore">
        <a
          className={`${styles.book} absolute`}
          href="#about"
          aria-label="Intro"
        >
          <span className={`${styles.brushed} absolute whitespace-nowrap`}>
            Intro
          </span>
          <i className={styles.popUp} aria-hidden="true">
            <i data-avatar="" className={`${stationery.koiPerson} block`} />
            <em>Hi there!</em>
          </i>
        </a>
        <div className={`${styles.prints} absolute`}>
          <a
            className={`${styles.brushed} absolute whitespace-nowrap`}
            href="#projects"
          >
            Projects
          </a>
          {PROJECTS.map((p) => (
            <a
              className={`${styles.print} absolute`}
              key={p.slug}
              href={`#projects/${p.slug}`}
              aria-label={p.title}
              aria-describedby={
                p.status === "Coming soon" ? `status-${p.slug}` : undefined
              }
            >
              <span style={{ backgroundImage: `url(/pond/${p.slug}.webp)` }} />
              {p.status === "Coming soon" && (
                <strong id={`status-${p.slug}`} className={styles.tape}>
                  {p.status}
                </strong>
              )}
              <em>{p.title}</em>
            </a>
          ))}
        </div>
        <SteppingStones active={active} />
      </nav>
    </>
  );
}
