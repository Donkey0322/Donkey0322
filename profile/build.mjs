// Run from the profile-cards checkout after generating the github theme.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { seasonAt, seasons, themeFor } from "./seasons.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url));
const art = (name) => {
  const photo = name.endsWith(".jpg");
  const data = source(photo ? name : "../portfolio/public/pond/" + name);
  return (
    "data:image/" +
    (photo ? "jpeg" : name.split(".").pop()) +
    ";base64," +
    data.toString("base64")
  );
};
const cards = [
  "0-profile-details",
  "1-repos-per-language",
  "2-most-commit-language",
  "3-stats",
  "4-productive-time",
];
const current = seasonAt(
  new Date(),
  process.env.PROFILE_TIMEZONE || "Asia/Taipei",
);
console.log("Active profile season:", current);
for (const season of seasons) {
  const { paper, border, ink, heading, recolor } = themeFor(season);
  const winter = season === "winter";
  const title = winter ? "edf6ff" : ink;
  const accent = winter ? "c4e2f7" : heading;
  const button = winter ? "dfedfa" : heading;
  const labelColor = winter ? "122d49" : "ffffff";
  const destinations = season === current ? [season, "current"] : [season];
  for (const dest of destinations)
    mkdirSync("seasons/" + dest, { recursive: true });
  function publish(name, svg) {
    for (const dest of destinations)
      writeFileSync(`seasons/${dest}/${name}.svg`, svg);
  }
  for (const card of cards) {
    publish(
      card,
      recolor(
        readFileSync(`profile-summary-card-output/github/${card}.svg`, "utf8"),
      ),
    );
  }
  const readme = source("../README.md")
    .toString()
    .replaceAll(
      "https://raw.githubusercontent.com/Donkey0322/Donkey0322/profile-cards/seasons/current/",
      "./",
    );
  writeFileSync(`seasons/${season}/README.md`, readme);
  const save = (name, w, h, content) =>
    publish(
      name,
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
text{font-family:Georgia,'Times New Roman',serif;fill:#${title}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}ellipse{opacity:.45}}
</style>
${content}
</svg>\n`,
    );

  const particles = Array.from({ length: winter ? 74 : 14 }, (_, i) => {
    const x = (i * 317 + 43) % 1080;
    const duration = 10 + (i % 9);
    const y = (i * 139 + 67) % 500;
    if (season === "summer") {
      return `<circle cx="${x}" cy="${350 + ((i * 43) % 142)}" r="3" fill="#ffffbb" style="animation:glow 5s ease-in-out -${i * 0.7}s infinite"/>`;
    }
    const shape = {
      winter: `<circle r="${1 + (i % 5) * 0.47}" fill="white"/>`,
      spring: '<path fill="#f696b6" d="M0 9Q-12 -3-3 -9L0 -6 3 -9Q11 0 0 9"/>',
      autumn:
        '<path fill="#c34718" d="M0 10L-1 4-11 0-7 -2-10 -7-3 -4 0 -13 3 -4 10 -7 7 -2 11 0 1 4Z"/>',
    }[season];
    return `<g transform="translate(${x} ${y})" opacity="${(3 + (i % 6)) / 10}">
    <g style="animation:fall ${duration}s linear -${(duration * y) / 500}s infinite;--start:-${y}px">${shape}</g>
  </g>`;
  });
  const rings = [
    [524, 461],
    [126, 477],
    [792, 455],
  ];
  save(
    "pond",
    1100,
    500,
    `<style>
@keyframes glow{0%,100%{opacity:.1}50%{opacity:1;transform:translate(18px,-38px)}}
@keyframes fall{0%{transform:translate(0,var(--start));opacity:0}10%,88%{opacity:.95}50%{transform:translate(38px,calc(var(--start) + 250px))}100%{transform:translate(-10px,calc(var(--start) + 500px));opacity:0}}
@keyframes ripple{0%{transform:scale(.2);opacity:0}16%{opacity:.9}100%{transform:scale(2);opacity:0}}
@keyframes drift{50%{transform:translateX(7px)}}
</style>
<defs>
<clipPath id="edge"><rect width="1100" height="500" rx="25"/></clipPath>
</defs>
<g clip-path="url(#edge)">
<image width="1100" height="500" preserveAspectRatio="xMidYMid slice" xlink:href="${art(season + ".jpg")}"/>
<image x="74" y="119" width="62" height="62" xlink:href="${art("icon.png")}"/>
<text x="150" y="158" style="font:600 20px Arial,sans-serif;letter-spacing:5px;fill:#${accent}">DONKEY LEE</text>
<text x="70" y="248" font-size="86" letter-spacing="-3">Yun-Chen Lee</text>
<text x="77" y="299" font-size="35" font-style="italic" style="fill:#${accent}">Software Engineer</text>
${rings.map(([x, y]) => `<g transform="translate(${x} ${y})" fill="none" stroke="#ecfaff" stroke-width="2">${[0, 1].map((n) => `<ellipse rx="48" ry="6" style="animation:ripple 4.8s linear -${n * 1.2 + x / 190}s infinite"/>`).join("")}</g>`).join("")}
${particles.join("")}
<g transform="translate(76 338)">
<rect width="282" height="61" rx="30" fill="#${button}"/>
<text x="27" y="40" style="fill:#${labelColor};font-size:28px">Enter the pond</text>
<path d="M225 31H255m-11-11 11 11-11 11" stroke="#${labelColor}" stroke-width="2.6" fill="none" style="animation:drift 2.4s ease-in-out infinite"/>
</g></g>`,
  );

  for (const [name, label, asset] of [
    ["about", "About", "book"],
    ["projects", "Projects", "fan"],
    ["resume", "Résumé", "passport"],
    ["contact", "Contact", "bottle"],
  ]) {
    save(
      name,
      260,
      103,
      `<rect x="1" y="1" width="258" height="101" rx="17" fill="#${paper}" stroke="#${border}" stroke-width="2"/>
  <defs><filter id="ice" color-interpolation-filters="sRGB">
    <feColorMatrix values=".20 .48 .10 0 .06 .23 .57 .12 0 .07 .24 .62 .14 0 .12 0 0 0 1 0"/>
  </filter></defs>
  <image ${winter ? 'filter="url(#ice)"' : ""} x="14" y="10" width="78" height="83" xlink:href="${art(asset + ".webp")}"/>
  <text x="161" y="62" text-anchor="middle" font-size="34" style="fill:#${ink}">${label}</text>`,
    );
  }

  save(
    "activity",
    1100,
    99,
    `<style>
text{fill:#${winter ? "193856" : heading}}
@media(prefers-color-scheme:dark){text{fill:#d4ecff}}
@keyframes swim{50%{transform:translate(24px,-4px) rotate(3deg)}}
</style>
<defs><image id="fish" width="125" height="75" xlink:href="${art("koi.webp")}"/></defs>
<path d="M0 50H217M883 50H1100" stroke="#${winter ? "88a9c3" : border}" stroke-width="1.5"/>
<g transform="translate(230 10)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out infinite"/></g>
<g transform="translate(870 10) scale(-1 1)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out -2s infinite"/></g>
<text x="550" y="62" font-size="40" text-anchor="middle">GitHub Activity</text>`,
  );
}
