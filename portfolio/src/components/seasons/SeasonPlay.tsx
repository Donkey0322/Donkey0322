import { useEffect, useRef, useState } from "react";

import type { PointerEvent } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPlay.module.css";

function Blossom() {
  const { discover } = usePond();
  const [bloom, shake] = useState(0);
  return <button className={`${styles.play} ${styles.branch}`} aria-label="Shake the cherry blossoms"
    onClick={() => { shake(bloom + 1); discover("spring"); }}>
    <span key={bloom} className={bloom ? styles.shaking : ""}>
      {bloom > 0 && Array.from({ length: 18 }, (_, i) =>
        <i key={i} style={{ left: (i * 29 % 85) + "%", top: (i * 17 % 55) + "%",
          animationDelay: i * .038 + "s", animationDuration: 1.8 + i % 4 * .45 + "s" }} />)}
    </span>
  </button>;
}

function Dragonfly({ active }: { active: boolean }) {
  const { discover } = usePond();
  const [landed, land] = useState(false);
  const fly = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const insect = fly.current;
    const frog = document.querySelector<HTMLElement>("[data-frog]");
    if (!active || landed || !insect || !frog) return;
    let rest = 0, escape = 0, hunting = false;
    function follow(event: globalThis.PointerEvent) {
      if (event.pointerType !== "mouse" || hunting) return;
      clearTimeout(rest);
      const { clientX: x, clientY: y, target } = event;
      if (!(target instanceof Element && target.closest("[data-feed]"))) return;
      rest = window.setTimeout(() => {
        insect?.style.setProperty("left", Math.min(innerWidth - 32, x + 22) + "px");
        insect?.style.setProperty("top", Math.max(42, y - 22) + "px");
      }, 500);
    }
    function hunt() {
      if (!insect || !frog) return;
      hunting = true;
      clearTimeout(rest);
      const box = frog.getBoundingClientRect();
      insect.style.left = box.left + box.width * 1.45 + "px";
      insect.style.top = box.top - 8 + "px";
      frog.dataset.hunting = "";
      escape = window.setTimeout(() => {
        insect.removeAttribute("style");
        delete frog.dataset.hunting;
        hunting = false;
      }, 1130);
    }
    const interval = window.setInterval(hunt, 14500);
    window.addEventListener("pointermove", follow);
    return () => {
      clearInterval(interval);
      clearTimeout(rest);
      clearTimeout(escape);
      delete frog.dataset.hunting;
      insect.removeAttribute("style");
      window.removeEventListener("pointermove", follow);
    };
  }, [landed, active]);
  return <>
    <button className={`${styles.play} ${styles.pad}`} aria-label={landed ? "Release the dragonfly" : "Call the dragonfly"}
      onClick={() => { land(!landed); discover("summer"); }} />
    <span ref={fly} aria-hidden="true" className={`${styles.dragonfly} pointer-events-none`} data-landed={landed} />
  </>;
}

function AutumnFan() {
  const { discover } = usePond();
  const [leaves, place] = useState<number[]>([]);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  function fit(i: number) {
    if (leaves.includes(i)) return;
    if (leaves.length === 2) discover("autumn");
    place([...leaves, i]);
  }
  return <div className={`${styles.play} ${styles.leaves} pointer-events-none`}>
    {leaves.length === 3 && <button aria-label="Scatter the leaves" className={`${styles.fan} inset-0`}
      onPointerDown={() => { drag.current = null; }} onClick={e => { if (!e.detail || !drag.current?.moved) place([]); }} />}
    {[0, 1, 2].map(i => <button key={i} data-fit={leaves.includes(i)} disabled={leaves.includes(i)}
      aria-label={"Place maple leaf " + (i + 1)}
      onPointerDown={e => {
        drag.current = { x: e.clientX, y: e.clientY, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        const start = drag.current;
        if (!start || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const x = e.clientX - start.x, y = e.clientY - start.y;
        if (Math.hypot(x,y) > 5) start.moved = true;
        e.currentTarget.style.translate = x + "px " + y + "px";
      }}
      onPointerUp={e => {
        const box = e.currentTarget.parentElement?.getBoundingClientRect();
        e.currentTarget.style.translate = "";
        if (drag.current?.moved && box && Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2) < box.width * .43) fit(i);
      }}
      onPointerCancel={e => { drag.current = null; e.currentTarget.style.translate = ""; }}
      onClick={e => { if (!e.detail || !drag.current?.moved) fit(i); }}
      className={`${styles.maple} ${[styles.leaf0, styles.leaf1, styles.leaf2][i]}`} />)}
  </div>;
}

function Frost() {
  const { discover } = usePond();
  const ice = useRef<HTMLCanvasElement>(null);
  const moved = useRef(false);
  function reset() {
    const ctx = ice.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0,0,320,220);
    const wash = ctx.createLinearGradient(0, 0, 220, 210);
    wash.addColorStop(0, "#fff");
    wash.addColorStop(.5, "#bddbeaee");
    wash.addColorStop(1, "#ffffffcf");
    ctx.fillStyle = wash;
    ctx.fillRect(0,0,320,220);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = 23;
  }
  useEffect(reset, []);
  function draw(event: PointerEvent<HTMLButtonElement>, start: boolean) {
    const ctx = ice.current?.getContext("2d");
    if (!ctx) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) * 320 / box.width;
    const y = (event.clientY - box.top) * 220 / box.height;
    if (start) {
      event.currentTarget.setPointerCapture(event.pointerId);
      moved.current = false;
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      ctx.lineTo(x, y);
      ctx.stroke();
      if (!moved.current) discover("winter");
      moved.current = true;
    }
  }
  return <div className={`${styles.play} ${styles.ice}`}>
    <button aria-label="Draw on the frost" onPointerDown={e => draw(e,true)} onPointerMove={e => draw(e,false)}
      onClick={e => {
        if (e.detail && moved.current) return;
        const ctx = ice.current?.getContext("2d");
        ctx?.fill(new Path2D("M75 75L121 107Q190 42 258 110Q190 170 121 113L75 151Q96 110 75 75Z"));
        discover("winter");
      }}><canvas ref={ice} width="320" height="220" /></button>
    <button aria-label="Clear the frost" onClick={reset} />
  </div>;
}

export default function SeasonPlay({ active }: { active: boolean }) {
  const { season } = useSeason();
  switch (season) {
    case "spring": return <Blossom />;
    case "summer": return <Dragonfly active={active} />;
    case "autumn": return <AutumnFan />;
    case "winter": return <Frost />;
  }
}
