import { createContext, useContext, useEffect, useState } from "react";

import type { Season } from "@/lib/season/types";

import { SEASONS } from "@/lib/season/types";

export const seals = [
  ["frog", "Frog Whisperer", "Three hops make a parade."],
  ["bottle", "Message in a Bottle", "Look for a cork in the water."],
  ["tea", "Tea Time", "Refill my cup in Intro."],
  ["code", "Curious Developer", "Ask my laptop who I am."],
  ["seasons", "Four Seasons", "Play by the bank in every season."],
  ["gold", "The Chosen One", "Feed the koi three times. Watch for gold."],
] as const;

type Discovery = (typeof seals)[number][0] | Season;
const key = "portfolio:pond:v1";
const initial = { found: [] as Discovery[], notes: 0, night: false };

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as
      typeof initial | null;
    if (!saved || !Array.isArray(saved.found)) return initial;
    const known = [...SEASONS, ...seals.map(([id]) => id)];
    const found = known.filter((id) => saved.found.includes(id));
    return {
      found,
      night: found.includes("gold") && saved.night === true,
      notes:
        Number.isSafeInteger(saved.notes) && saved.notes >= 0 ? saved.notes : 0,
    };
  } catch {
    return initial;
  }
}

export function useDiscoveries() {
  const [record, update] = useState<typeof initial | null>(null);
  useEffect(() => update(restore()), []);
  useEffect(() => {
    if (!record) return;
    try {
      localStorage.setItem(key, JSON.stringify(record));
    } catch {
      /* Continue with the in-memory record. */
    }
  }, [record]);

  function discover(id: Discovery) {
    update((saved) => {
      const previous = saved ?? initial;
      const found = new Set(previous.found);
      if (found.has(id) && id !== "bottle") return previous;
      found.add(id);
      if (SEASONS.every((s) => found.has(s))) found.add("seasons");
      return {
        found: [...found],
        notes: previous.notes + Number(id === "bottle"),
        night: id === "gold" || previous.night,
      };
    });
  }
  function setNight(night: boolean) {
    update(
      (saved) =>
        saved && { ...saved, night: night && saved.found.includes("gold") }
    );
  }
  return { ...(record ?? initial), discover, setNight };
}

export const Discoveries = createContext<ReturnType<
  typeof useDiscoveries
> | null>(null);
export function usePond() {
  const value = useContext(Discoveries);
  if (!value) throw new Error("Missing pond provider");
  return value;
}
