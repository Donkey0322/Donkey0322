import { useEffect, useRef, useState } from "react";

import type { Season } from "@/lib/season/types";

import { usePond } from "@/components/discoveries/discoveries";
import { SEASON_LABEL, SEASONS } from "@/lib/season/types";
import { useSeason } from "@/providers/season";

import styles from "@/components/seasons/SeasonPicker.module.css";

export const scenes = { ...SEASON_LABEL, night: "Moonlit Night" };
export type Scene = Season | "night";

export default function SeasonPicker({
  explore = false,
}: {
  explore?: boolean;
}) {
  const { season, setSeason } = useSeason();
  const { found, night, setNight } = usePond();
  const active = explore && night ? "night" : season;
  const options: Scene[] =
    explore && found.includes("gold") ? [...SEASONS, "night"] : SEASONS;
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  function close() {
    toggle(false);
    trigger.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!open) return;
    list.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus();
  }, [open]);

  return (
    <div
      data-picker=""
      className={styles.picker}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) close();
        if (["ArrowUp", "ArrowDown"].includes(event.key)) {
          event.preventDefault();
          if (!open) return toggle(true);
          const items = Array.from(
            list.current?.querySelectorAll("button") ?? []
          );
          const step = event.key === "ArrowDown" ? 1 : -1;
          items[
            (items.findIndex((item) => item === document.activeElement) +
              step +
              items.length) %
              items.length
          ]?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          toggle(false);
      }}
      onMouseDown={(event) => {
        // WebKit can focus the pond instead of a tapped button before its click fires.
        if (
          open &&
          event.button === 0 &&
          event.target instanceof Element &&
          event.target.closest(`button, .${styles.dismissPicker}`)
        ) {
          event.preventDefault();
        }
      }}
    >
      {open && (
        <div
          className={`${styles.dismissPicker} fixed inset-0`}
          aria-hidden="true"
          onClick={close}
        />
      )}
      <button
        className={`${styles.currentSeason} relative`}
        ref={trigger}
        aria-label={"Season: " + scenes[active]}
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <i style={{ backgroundImage: "url(/pond/" + active + ".webp)" }} />
        <b
          className={styles.seasonName}
          data-long-night={active === "night" || undefined}
        >
          {scenes[active]}
        </b>
        {active === "night" && <b className={styles.shortNight}>Night</b>}
        <span aria-hidden="true" />
      </button>
      {open && (
        <div
          className={`${styles.seasonList} absolute`}
          role="group"
          aria-label="Season"
          ref={list}
        >
          {options.map((id) => (
            <button
              key={id}
              aria-label={"Switch to " + scenes[id]}
              aria-pressed={active === id}
              onClick={() => {
                if (id !== "night") setSeason(id);
                setNight(id === "night");
                close();
              }}
            >
              <i style={{ backgroundImage: "url(/pond/" + id + ".webp)" }} />
              {scenes[id]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
