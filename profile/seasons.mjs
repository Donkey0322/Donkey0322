export const seasons = ["spring", "summer", "autumn", "winter"];

export function seasonAt(date, timeZone = "Asia/Taipei") {
  const month = Number(
    new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone }).format(
      date,
    ),
  );
  return seasons[Math.floor(((month + 9) % 12) / 3)];
}

// Background, border, heading, ink, area chart, then language swatches.
const palettes = {
  spring:
    "fff5f7 e9bbc9 9b355e 542a44 db7899 b45680 709c90 f2b471 9071ac d992a3 61849e",
  summer:
    "effbf6 a4d6c7 06645c 143e40 279989 20889b 74ac5f e8b848 e7837f 777ab0 46b4a1",
  autumn:
    "fff9ed dec9a7 923f23 55483b bb633c 42797c 6986a0 d8ab4e c45c31 956481 a64236",
  winter:
    "142b46 355573 a9deff e2edf7 78b6d4 66c9de a09ade 638bd1 9ee1cf c9d8fc b694cb",
};
const github =
  "ffffff e4e2e2 0366d6 586069 40c463 3178c6 3572a5 f1e05a da5b0b 945db7 e34c26".split(
    " ",
  );

export function themeFor(season) {
  const colors = palettes[season].split(" ");
  const [paper, border, heading, ink] = colors;
  const palette = new Map(github.map((key, i) => [key, colors[i]]));
  return {
    paper,
    border,
    heading,
    ink,
    recolor(svg) {
      if (!svg.includes("<svg") || !/#ffffff/i.test(svg))
        throw Error("Unexpected GitHub card format");
      return svg.replace(
        /#([a-f0-9]{6})\b/gi,
        (match, key) => "#" + (palette.get(key.toLowerCase()) ?? key),
      );
    },
  };
}
