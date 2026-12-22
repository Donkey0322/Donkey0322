export const seasons = ["spring", "summer", "autumn", "winter"];

export function seasonAt(date, timeZone = "Asia/Taipei") {
  const month = Number(
    new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone }).format(
      date,
    ),
  );
  return seasons[Math.floor(((month + 9) % 12) / 3)];
}

// Cards share the website's stationery paper. Ink and koi come from the
// season tokens in portfolio/src/app/globals.css; accent is a deeper koi
// that stays readable as small text on the paper. Banner colors sit on the
// painted photo instead of paper.
const PAPER = "fffbef";
const tokens = {
  spring: {
    ink: "3a1f2c",
    koi: "ff5d8f",
    accent: "b0406a",
    banner: { title: "542a44", accent: "9b355e", button: "9b355e", label: "ffffff" },
  },
  summer: {
    ink: "112b2a",
    koi: "ff7849",
    accent: "1f7a6d",
    banner: { title: "143e40", accent: "06645c", button: "06645c", label: "ffffff" },
  },
  autumn: {
    ink: "2c160a",
    koi: "d63a1c",
    accent: "a5431f",
    banner: { title: "55483b", accent: "923f23", button: "923f23", label: "ffffff" },
  },
  winter: {
    ink: "14202d",
    koi: "6190b8",
    accent: "3f6f98",
    banner: { title: "edf6ff", accent: "c4e2f7", button: "dfedfa", label: "122d49" },
  },
};

export function themeFor(season) {
  if (!(season in tokens)) throw RangeError("Unknown season: " + season);
  return { paper: PAPER, ...tokens[season] };
}
