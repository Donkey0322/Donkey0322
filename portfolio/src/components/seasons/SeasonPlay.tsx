import { useEffect, useRef, useState } from "react";

import { usePond } from "@/components/discoveries/discoveries";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPlay.module.css";

function Blossom() {
  const { discover } = usePond();
  const [bloom, shake] = useState(0);
  return <div className={`${styles.shore} ${styles.spring}`} data-season-play="spring">
    <span className={styles.shoreBank} data-shore-bank="" aria-hidden="true" />
    <span className={styles.shoreGround} data-shore-ground="" aria-hidden="true" />
    <button type="button" className={`${styles.hotspot} ${styles.blossomHotspot}`} aria-label="Shake the cherry blossoms"
      onClick={() => { shake(bloom + 1); discover("spring"); }} />
    {bloom > 0 && <span key={`petals-${bloom}`} className={styles.petals} aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) =>
        <i key={i} style={{ left: (19 + i * 29 % 36) + "%", top: (40 + i * 17 % 19) + "%",
          animationDelay: i * .05 + "s", animationDuration: 2.1 + i % 4 * .35 + "s" }} />)}
      <b className={styles.springRing} />
    </span>}
  </div>;
}

function Dragonfly({ active }: { active: boolean }) {
  const { discover } = usePond();
  const [landed, land] = useState(false);
  const fly = useRef<HTMLSpanElement>(null);
  const shore = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const insect = fly.current;
    const stage = shore.current;
    const frog = document.querySelector<HTMLElement>("[data-frog]");
    if (!active || landed || !insect || !frog || !stage) return;
    let rest = 0, escape = 0, hunting = false;
    const place = (x: number, y: number) => {
      const bounds = stage.getBoundingClientRect();
      insect.style.left = (x - bounds.left) + "px";
      insect.style.top = (y - bounds.top) + "px";
    };
    function follow(event: globalThis.PointerEvent) {
      if (event.pointerType !== "mouse" || hunting) return;
      clearTimeout(rest);
      const { clientX: x, clientY: y, target } = event;
      if (!(target instanceof Element && target.closest("[data-feed]"))) return;
      rest = window.setTimeout(() => {
        place(Math.min(innerWidth - 32, x + 22), Math.max(42, y - 22));
      }, 500);
    }
    function hunt() {
      if (!insect || !frog) return;
      hunting = true;
      clearTimeout(rest);
      const box = frog.getBoundingClientRect();
      place(box.left + box.width * 1.45, box.top - 8);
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
  return <div ref={shore} className={`${styles.shore} ${styles.summer}`} data-season-play="summer" data-landed={landed}>
    <span className={styles.lotusRoot} aria-hidden="true" />
    <span className={styles.shoreBank} data-shore-bank="" aria-hidden="true" />
    <span className={styles.shoreGround} data-shore-ground="" aria-hidden="true" />
    <span className={styles.lotusPad} data-lotus-pad="" aria-hidden="true" />
    {landed && <span className={styles.lotusRing} aria-hidden="true" />}
    <button type="button" className={`${styles.hotspot} ${styles.lotusHotspot}`}
      aria-label={landed ? "Release the dragonfly" : "Call the dragonfly"}
      onClick={() => { land(!landed); discover("summer"); }} />
    <span ref={fly} aria-hidden="true" className={styles.dragonfly} />
  </div>;
}

const leafLayers = [styles.leavesTop, styles.leavesMiddle, styles.leavesBottom];

function AutumnLeaves() {
  const { discover } = usePond();
  const [cleared, brush] = useState(0);
  const revealed = cleared === leafLayers.length;

  function uncover() {
    if (revealed) {
      brush(0);
      return;
    }
    if (cleared === leafLayers.length - 1) discover("autumn");
    brush(cleared + 1);
  }

  return <div className={styles.autumn} data-season-play="autumn" data-revealed={revealed}>
    <span className={styles.autumnWaterline} aria-hidden="true"><i /><i /></span>
    <span className={styles.autumnBank} data-autumn-bank="" aria-hidden="true" />
    <span className={styles.autumnGround} aria-hidden="true" />
    <div className={styles.autumnClearing}>
      <span className={styles.hedgehog} data-autumn-hedgehog="" aria-hidden="true" />
      {leafLayers.map((layer, index) => (
        <span key={layer} className={`${styles.autumnLeaves} ${layer}`}
          data-cleared={index < cleared} aria-hidden="true" />
      ))}
      <button type="button" className={`${styles.hotspot} ${styles.autumnBrush}`}
        aria-label={revealed ? "Cover the hedgehog" : "Brush aside the leaves"} onClick={uncover} />
    </div>
    <span role="status" className="sr-only">{revealed ? "A hedgehog is hiding in the leaves." : ""}</span>
  </div>;
}

const snowActions = ["Roll a snowball", "Stack the snowballs", "Wrap the snowman's scarf", "Build another snowman"];

function BuildSnowman() {
  const { discover } = usePond();
  const [step, setStep] = useState(0);
  const finished = step === 3;
  function build() {
    if (step === 2) discover("winter");
    setStep((step + 1) % snowActions.length);
  }
  return <div className={`${styles.shore} ${styles.winter}`} data-season-play="winter" data-snow-step={step}>
    <span className={styles.shoreBank} data-shore-bank="" aria-hidden="true" />
    <span className={styles.shoreGround} data-shore-ground="" aria-hidden="true" />
    <div className={styles.snowClearing}>
      {step > 0 && <span className={styles.snowContact} aria-hidden="true" />}
      {step > 0 && !finished && <i className={styles.snowBody} aria-hidden="true" />}
      {step === 2 && <i className={styles.snowHead} aria-hidden="true" />}
      <span className={styles.snowman} aria-hidden="true" />
      {step > 0 && <span key={step} className={styles.snowDust} aria-hidden="true" />}
    </div>
    <button type="button" className={`${styles.hotspot} ${styles.snowHotspot}`} aria-label={snowActions[step]} onClick={build} />
    <span role="status" className="sr-only">{finished ? "The snowman is wearing a red scarf." : ""}</span>
  </div>;
}

export default function SeasonPlay({ active }: { active: boolean }) {
  const { season } = useSeason();
  switch (season) {
    case "spring": return <Blossom />;
    case "summer": return <Dragonfly active={active} />;
    case "autumn": return <AutumnLeaves />;
    case "winter": return <BuildSnowman />;
  }
}
