import { SEASONS, STORAGE_KEY } from "@/lib/season/types";

// Run before hydration so the calendar season or saved choice sets the palette on first paint.
export const SEASON_BOOT_SCRIPT = `(() => {
  const seasons = ${JSON.stringify(SEASONS)};
  const month = new Date().getMonth();
  // March–May is spring. December and the first two months are winter.
  let season = seasons[Math.floor(((month + 10) % 12) / 3)];
  try {
    const saved = window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
    if (seasons.includes(saved)) season = saved;
  } catch {}
  document.documentElement.setAttribute("data-season", season);
})();`;
