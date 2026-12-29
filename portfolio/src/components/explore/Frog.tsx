import { useEffect, useRef, useState } from "react";

import { usePond } from "@/components/discoveries/discoveries";

import explore from "@/components/explore/Explore.module.css";
import styles from "@/components/explore/Frog.module.css";

const years = ["2023", "2025", "2026"];
const calls = ["Ribbit!", "One more…", "Koi parade!"];

export default function SteppingStones({ active }: { active: boolean }) {
  const { discover } = usePond();
  const frog = useRef<HTMLButtonElement>(null);
  const [asleep, sleep] = useState(false);
  const [hops, setHops] = useState(0);
  useEffect(() => {
    const node = frog.current;
    if (!node || !active) return;
    let timer = window.setTimeout(() => sleep(true), 8000);
    function watch(e: PointerEvent) {
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width / 2,
        dy = e.clientY - rect.top;
      const distance = Math.hypot(dx, dy);
      if (distance > 175) return;
      sleep(false);
      clearTimeout(timer);
      timer = window.setTimeout(() => sleep(true), 8000);
      node.style.setProperty(
        "--look",
        Math.max(-10, Math.min(10, dx / 10)) + "deg"
      );
    }
    window.addEventListener("pointermove", watch);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", watch);
    };
  }, [active, hops]);
  const peek = hops > 3 && hops % 3 === 1;
  const stone = [2, 1, 0, 1][hops % 4];
  return (
    <>
      <div className={`${styles.stones} absolute`}>
        <a
          className={`${explore.brushed} absolute whitespace-nowrap`}
          href="#experience"
        >
          Experience
        </a>
        {years.map((year, i) => (
          <a
            key={year}
            className={`${styles.step} absolute grid place-items-center`}
            href={`#experience/${year}`}
            style={{ backgroundImage: `url(/pond/stone-${i}.webp)` }}
            aria-label={`Experience in ${year}`}
          >
            {year}
          </a>
        ))}
        <button
          ref={frog}
          data-frog=""
          className={`${styles.frog} absolute`}
          data-stone={stone}
          data-sleep={active && asleep}
          onClick={() => {
            sleep(false);
            if ((hops + 1) % 3 === 0) discover("frog");
            setHops(hops + 1);
          }}
          aria-label="Make the frog jump"
        >
          <span
            key={hops}
            className={peek ? styles.peek : hops ? styles.jump : ""}
          >
            <i />
            <em aria-live="polite">
              {active && asleep
                ? "Zzz…"
                : peek
                  ? "Still here!"
                  : hops
                    ? calls[(hops - 1) % 3]
                    : "Psst!"}
            </em>
          </span>
        </button>
      </div>
      {hops > 0 && hops % 3 === 0 && (
        <div
          data-parade=""
          className={`${styles.parade} absolute inset-0 pointer-events-none`}
          key={hops}
          aria-hidden="true"
        >
          {Array.from({ length: 9 }, (_, i) => (
            <i
              key={i}
              style={{
                top: `${(i * 37) % 84}%`,
                width: `${13 + ((i * 7) % 10)}vmax`,
                animationDelay: `${i * 0.18}s`,
                filter: `hue-rotate(${i * 39}deg)`,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
