import { useEffect, useLayoutEffect, useRef, useState } from "react";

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
  return <dialog ref={ref} className={`${styles.pondNote} m-auto text-center`} aria-label="Message in a Bottle"
    onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div>
      <small>Pond post &nbsp; / &nbsp; 0{index + 1}</small>
      <p>{notes[index]}</p>
      <button onClick={close}>Fold it back</button>
    </div>
  </dialog>;
}

export default function Explore({ paused, busy }: { paused: boolean; busy: boolean }) {
  const { discover, night, found } = usePond();
  const [hidden, hide] = useState(false);
  const [bottle, drift] = useState(false);
  const [passport, toggle] = useState(false);
  const [letter, read] = useState(false);
  const [feeds, feed] = useState(0);
  const [glints, sparkle] = useState<{x: number; y: number} | null>(null);
  const [visitor, visit] = useState(false);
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
    if (!active || unlocked || feeds >= 3) return;
    const timer = window.setTimeout(() => visit(!visitor), visitor ? 16000 : 30000 + Math.random() * 16000);
    return () => clearTimeout(timer);
  }, [active, unlocked, feeds, visitor]);
  useEffect(() => { if (busy) { read(false); toggle(false); } }, [busy]);
  const [food, setFood] = useState<{ x: number; y: number; id: number } | null>(null);
  return (
    <>
      <button data-feed="" className={`${styles.feed} text-center absolute inset-0 w-full h-full`} aria-label="Feed the koi" onClick={(event) => {
        const x = event.detail ? event.clientX : innerWidth * 0.42;
        const y = event.detail ? event.clientY : innerHeight * 0.54;
        feed(count => count + 1);
        setFood({ x, y, id: event.timeStamp });
      }}>
        <span>Feed the koi</span>
      </button>
      {food && !paused && (
        <div data-crumbs="" className={styles.crumbs} key={food.id} aria-hidden="true" style={{ left: food.x, top: food.y }}>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ rotate: `${i * 45}deg` }}>
              <i style={{ animationDelay: `${i * 0.035}s` }} />
            </span>
          ))}
        </div>
      )}
      <div className={styles.pondLife} data-rest={!active}>
        {night && glints && active && <div data-glints="" className={`${styles.glints} absolute pointer-events-none`} aria-hidden="true" style={{ left: glints.x, top: glints.y }}
          onAnimationEnd={() => sparkle(null)}>
          {Array.from({length:28}, (_,i) => <span key={i} style={{ rotate:i*137+"deg", height:(6+i%7*2)+"vmin" }} />)}
        </div>}
        {night ? <div data-moonlight="" className={`${styles.moonlight} absolute inset-0 pointer-events-none`} aria-hidden="true">
          <span /><span /><span />
          {Array.from({length: 24}, (_, i) => <i key={i} style={{
            left: (i * 43 % 96) + "%", top: (i * i * 7.6 % 96) + "%", animationDelay: -i * .9 + "s" }} />)}
        </div> : <SeasonPlay active={active} />}
        {(bottle || paused) && <button className={styles.bottle} aria-label="Read the message in a bottle"
          onClick={() => { drift(true); discover("bottle"); read(true); }} />}
        {!unlocked && (visitor || feeds >= 3) &&
          <button className={styles.gold} aria-label="Catch the golden koi" onClick={e => {
              const box = e.currentTarget.getBoundingClientRect();
              if (active) sparkle({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
              discover("gold");
            }}
            style={food ? {
              left: Math.max(20, Math.min(77, food.x / innerWidth * 100)) + "%",
              top: Math.max(16, Math.min(83, food.y / innerHeight * 100)) + "%",
            } : undefined}><i /></button>}
      </div>
      <Passport open={passport && !busy} toggle={toggle} />
      {letter && !busy && <Letter close={() => read(false)} />}
      <nav className={styles.objects} aria-label="Explore">
        <a className={`${styles.book} absolute`} href="#about" aria-label="Intro">
          <span className={`${styles.brushed} absolute whitespace-nowrap`}>Intro</span>
          <i className={styles.popUp} aria-hidden="true"><i data-avatar="" className={`${stationery.koiPerson} block`} /><em>Hi there!</em></i>
        </a>
        <div className={`${styles.prints} absolute`}>
          <a className={`${styles.brushed} absolute whitespace-nowrap`} href="#projects">Projects</a>
          {PROJECTS.map((p) => (
            <a className={`${styles.print} absolute`} key={p.slug} href={`#projects/${p.slug}`} aria-label={p.title}
              aria-describedby={p.status === "Coming soon" ? `status-${p.slug}` : undefined}>
              <span style={{ backgroundImage: `url(/pond/${p.slug}.webp)` }} />
              {p.status === "Coming soon" && <strong id={`status-${p.slug}`} className={styles.tape}>{p.status}</strong>}
              <em>{p.title}</em>
            </a>
          ))}
        </div>
        <SteppingStones active={active} />
      </nav>
    </>
  );
}
