// Run from the profile-cards checkout after stats.mjs wrote profile-stats.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { seasonAt, seasons, themeFor } from "./seasons.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url));
// Banner photos live beside this script.
// Everything else is shared pond art from the website.
const art = (name) => {
  const local = name.endsWith(".jpg");
  const data = source(local ? name : "../portfolio/public/pond/" + name);
  const type = name.split(".").pop();
  return (
    "data:image/" +
    (type === "jpg" ? "jpeg" : type) +
    ";base64," +
    data.toString("base64")
  );
};
const font = (file) => source("fonts/" + file).toString("base64");
const fonts = `@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font("fraunces.woff2")}) format("woff2");font-weight:400 600}
@font-face{font-family:"Source Sans 3";src:url(data:font/woff2;base64,${font("source-sans-3.woff2")}) format("woff2");font-weight:400 700}
.d{font-family:Fraunces,Georgia,serif}.s{font-family:"Source Sans 3","Segoe UI",Arial,sans-serif}`;
const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const compact = (n) =>
  n >= 10000 ? Math.round(n / 1000) + "k" : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);
// Watercolour pigments for languages. A language keeps one colour in both
// rows, assigned in order of first appearance. "Other" is always grey.
const pigments = ["3f6f98", "d9a441", "c8553d", "7a9a5b", "8a5a83", "3d8c8a", "b8794a"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const stats = JSON.parse(readFileSync(process.env.PROFILE_STATS || "profile-stats.json", "utf8"));
const named = [...new Set([...stats.languages.byRepo, ...stats.languages.byCommit].map((l) => l.name))].filter((n) => n !== "Other");
const pigment = (name) => (name === "Other" ? "b9b1a3" : pigments[named.indexOf(name) % pigments.length]);
const current = seasonAt(new Date(), process.env.PROFILE_TIMEZONE || "Asia/Taipei");
console.log("Active profile season:", current);

for (const season of seasons) {
  const { paper, ink, koi, accent, banner: b } = themeFor(season);
  const winter = season === "winter";
  const destinations = season === current ? [season, "current"] : [season];
  for (const dest of destinations) mkdirSync("seasons/" + dest, { recursive: true });
  const readme = source("../README.md")
    .toString()
    .replaceAll("https://raw.githubusercontent.com/Donkey0322/Donkey0322/profile-cards/seasons/current/", "./");
  writeFileSync(`seasons/${season}/README.md`, readme);
  const save = (name, w, h, content, text = b.title) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
${fonts}
text{fill:#${text}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}ellipse{opacity:.45}}
</style>
${content}
</svg>\n`;
    for (const dest of destinations) writeFileSync(`seasons/${dest}/${name}.svg`, svg);
  };
  // Stationery paper with a soft shadow and a faint ruled inner edge.
  const sheet = (w, h, inset = 6, radius = 16) => `<defs><filter id="paper" x="-5%" y="-5%" width="110%" height="120%">
  <feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#2a1a0c" flood-opacity=".16"/></filter></defs>
  <rect x="${inset}" y="${inset - 2}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${radius}" fill="#${paper}" stroke="#${ink}" stroke-opacity=".14" filter="url(#paper)"/>
  <rect x="${inset + 9}" y="${inset + 7}" width="${w - inset * 2 - 18}" height="${h - inset * 2 - 18}" rx="${radius - 6}" fill="none" stroke="#${ink}" stroke-opacity=".1" stroke-dasharray="2 5"/>`;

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
<text class="d" x="74" y="225" style="font-size:90px;font-weight:500;letter-spacing:-2.5px">Yun-Chen Lee</text>
<text class="s" x="80" y="274" style="font-size:29px;font-weight:600;fill:#${b.accent}">Software engineer</text>
${rings.map(([x, y]) => `<g transform="translate(${x} ${y})" fill="none" stroke="#ecfaff" stroke-width="2">${[0, 1].map((n) => `<ellipse rx="48" ry="6" style="animation:ripple 4.8s linear -${n * 1.2 + x / 190}s infinite"/>`).join("")}</g>`).join("")}
${particles.join("")}
<g transform="translate(78 311)">
<rect width="237" height="51" rx="25" fill="#${b.button}"/>
<text class="d" x="21" y="34" style="fill:#${b.label};font-size:24px">Enter the pond</text>
<path d="M193 26H214m-8-8 8 8-8 8" stroke="#${b.label}" stroke-width="2.6" fill="none" style="animation:drift 2.4s ease-in-out infinite"/>
</g></g>`,
  );

  // Postcards: the website's perforated postage stamp in the corner, a
  // cancellation mark across it, and the destination in Fraunces.
  for (const [name, label, caption, tilt, motif] of [
    ["about", "About", "Story & skills", -5, ["koi-portrait.webp", 612, 688, "0 26 612 612"]],
    ["projects", "Projects", "Things I build", 4, ["stamps.webp", 512, 512, "0 0 256 256"]],
    ["resume", "Résumé", "Read the PDF", -3, ["stamps.webp", 512, 512, "256 256 256 256"]],
    ["contact", "Contact", "Say hello", 5, ["stamps.webp", 512, 512, "0 256 256 256"]],
  ]) {
    const [file, width, height, view] = motif;
    const size = 64;
    const inset = 6;
    const holes = Array.from({ length: 9 }, (_, k) => (k + 0.5) * (size / 9));
    const punch = holes
      .flatMap((t) => [[t, 0], [t, size], [0, t], [size, t]])
      .map(([cx, cy]) => `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="2.4"/>`)
      .join("");
    const wave = (y) => `M150 ${y}q8 -5 16 0t16 0 16 0 16 0`;
    save(
      name,
      260,
      120,
      `${sheet(260, 120, 5, 12)}
  <defs>
    <mask id="perforation"><rect width="${size}" height="${size}" fill="white"/><g fill="black">${punch}</g></mask>
    <filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1" dy="1.6" stdDeviation="1.3" flood-color="#412710" flood-opacity=".3"/></filter>
  </defs>
  <g fill="none" stroke="#${ink}" stroke-opacity=".2" stroke-width="1.6">
    <path d="${wave(40)}"/><path d="${wave(52)}"/><path d="${wave(64)}"/>
  </g>
  <g transform="translate(174 20) rotate(${tilt} ${size / 2} ${size / 2})" filter="url(#lift)">
    <rect width="${size}" height="${size}" fill="#${paper}" mask="url(#perforation)"/>
    <svg x="${inset}" y="${inset}" width="${size - inset * 2}" height="${size - inset * 2}" viewBox="${view}" preserveAspectRatio="xMidYMid slice">
      <image width="${width}" height="${height}" xlink:href="${art(file)}"/>
    </svg>
    <rect x="${inset}" y="${inset}" width="${size - inset * 2}" height="${size - inset * 2}" fill="none" stroke="#744220" stroke-opacity=".26"/>
  </g>
  <circle cx="178" cy="86" r="14" fill="none" stroke="#${accent}" stroke-opacity=".4" stroke-width="1.4"/>
  <circle cx="178" cy="86" r="10" fill="none" stroke="#${accent}" stroke-opacity=".25"/>
  <text class="d" x="26" y="62" style="font-size:31px;font-weight:500;fill:#${ink}">${label}</text>
  <text class="s" x="27" y="88" style="font-size:12.5px;font-weight:700;letter-spacing:1.4px;fill:#${accent}">${escape(caption.toUpperCase())} →</text>`,
    );
  }

  // A paper label keeps the heading readable on GitHub's light and dark pages.
  save(
    "activity",
    1100,
    96,
    `<style>@keyframes swim{50%{transform:translate(24px,-4px) rotate(3deg)}}</style>
<defs><image id="fish" width="125" height="75" xlink:href="${art("koi.webp")}"/>
<filter id="label" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#2a1a0c" flood-opacity=".18"/></filter></defs>
<path d="M0 48H200M900 48H1100" stroke="#${koi}" stroke-opacity=".5" stroke-width="1.5"/>
<g transform="translate(214 10)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out infinite"/></g>
<g transform="translate(886 10) scale(-1 1)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out -2s infinite"/></g>
<rect x="373" y="18" width="354" height="60" rx="30" fill="#${paper}" stroke="#${ink}" stroke-opacity=".14" filter="url(#label)"/>
<text class="d" x="550" y="59" text-anchor="middle" style="font-size:34px;font-weight:500;fill:#${ink}">GitHub Activity</text>`,
  );

  // The last twelve months: headline numbers over one bar per week.
  {
    const [w, h] = [1100, 380];
    const [left, right, top, bottom] = [54, 1046, 196, 318];
    const max = Math.max(1, ...stats.weeks.map((week) => week.count));
    const step = (right - left) / stats.weeks.length;
    const barWidth = Math.max(3, step - 5);
    const heightOf = (count) => (count ? Math.max(4, (count / max) * (bottom - top)) : 2);
    const points = stats.weeks.map((week, i) => [left + i * step + step / 2, bottom - heightOf(week.count)]);
    const peak = stats.weeks.reduce((best, week, i) => (week.count > stats.weeks[best].count ? i : best), 0);
    const labels = stats.weeks
      .map((week, i) => [new Date(week.start + "T00:00:00Z"), i])
      .filter(([date, i]) => i && date.getUTCDate() <= 7 && date.getUTCMonth() % 2 === 0)
      .map(([date, i]) => `<text class="s" x="${left + i * step + step / 2}" y="${bottom + 30}" text-anchor="middle" style="font-size:14px;fill:#${ink};fill-opacity:.55">${months[date.getUTCMonth()]}</text>`)
      .join("");
    const figures = [
      [stats.commits, "Commits"],
      [stats.pullRequests, "Pull requests"],
      [stats.privateContributions, "Private work"],
      [stats.repositories, "Repositories"],
    ]
      .map(([value, label], i) => {
        const x = 640 + i * 104;
        return `${i ? `<path d="M${x - 14} 62V122" stroke="#${ink}" stroke-opacity=".12"/>` : ""}
  <text class="d" x="${x}" y="100" style="font-size:36px;font-weight:500;fill:#${ink}">${compact(value)}</text>
  <text class="s" x="${x + 1}" y="124" style="font-size:14px;font-weight:600;fill:#${ink};fill-opacity:.6">${label}</text>`;
      })
      .join("");
    const [px, py] = points[peak];
    save(
      "year",
      w,
      h,
      `${sheet(w, h, 6, 22)}
  <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#${koi}" stop-opacity=".85"/><stop offset="1" stop-color="#${koi}" stop-opacity=".35"/>
  </linearGradient></defs>
  <text class="s" x="${left}" y="64" style="font-size:13.5px;font-weight:700;letter-spacing:2.4px;fill:#${accent}">THE LAST 12 MONTHS</text>
  <text class="d" x="${left - 2}" y="114" style="font-size:52px;font-weight:500;letter-spacing:-1px;fill:#${ink}">${stats.contributions.toLocaleString("en-US")}<tspan class="s" dx="12" style="font-size:22px;font-weight:600;letter-spacing:0;fill-opacity:.7">contributions</tspan></text>
  <text class="s" x="${left}" y="146" style="font-size:16px;fill:#${ink};fill-opacity:.62">On GitHub since ${stats.joined} · public and private work · ${stats.stars} stars</text>
  ${figures}
  <path d="M${left} ${bottom}H${right}" stroke="#${ink}" stroke-opacity=".16"/>
  ${points.map(([x, y], i) => `<rect x="${(x - barWidth / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${(bottom - y).toFixed(1)}" rx="${Math.min(3, barWidth / 2).toFixed(1)}" fill="${i === peak ? `#${accent}` : "url(#wash)"}"/>`).join("")}
  <text class="s" x="${Math.min(px, right - 60)}" y="${py - 10}" text-anchor="middle" style="font-size:13px;font-weight:700;fill:#${accent}">${stats.weeks[peak].count} this week</text>
  ${labels}`,
    );
  }

  // Languages by repository and by commit as two segmented ink bars.
  {
    const [w, h] = [1100, 300];
    const [x0, x1] = [244, 1046];
    const row = (label, list, y) => {
      let x = x0;
      const width = x1 - x0;
      const bars = list
        .map((l) => {
          const span = (width * l.percent) / 100;
          const bar = `<rect x="${x.toFixed(1)}" y="${y - 12}" width="${Math.max(0, span - 3).toFixed(1)}" height="16" rx="8" fill="#${pigment(l.name)}"/>`;
          x += span;
          return bar;
        })
        .join("");
      let lx = x0;
      const legend = list
        .map((l) => {
          const item = `<circle cx="${lx + 5}" cy="${y + 27}" r="5" fill="#${pigment(l.name)}"/>
  <text class="s" x="${lx + 16}" y="${y + 32}" style="font-size:15px;font-weight:600;fill:#${ink}">${escape(l.name)} <tspan style="font-weight:400;fill-opacity:.6">${l.percent}%</tspan></text>`;
          lx += 26 + (l.name.length + String(l.percent).length + 2) * 8.2;
          return item;
        })
        .join("");
      return `<text class="s" x="54" y="${y + 3}" style="font-size:16px;font-weight:700;fill:#${ink};fill-opacity:.75">${label}</text>${bars}${legend}`;
    };
    save(
      "languages",
      w,
      h,
      `${sheet(w, h, 6, 22)}
  <text class="s" x="54" y="64" style="font-size:13.5px;font-weight:700;letter-spacing:2.4px;fill:#${accent}">LANGUAGES</text>
  <text class="d" x="52" y="104" style="font-size:34px;font-weight:500;fill:#${ink}">What I write in</text>
  ${row("By repository", stats.languages.byRepo, 158)}
  ${row("By commit", stats.languages.byCommit, 230)}`,
    );
  }
}
