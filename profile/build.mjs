// Run node profile/build.mjs from the repository root after updating the artwork.
// GitHub image embeds need self-contained SVGs without scripts or remote assets.
import { readFileSync, writeFileSync } from 'node:fs';

const art = name => {
  const data = readFileSync('portfolio/public/pond/' + name);
  return 'data:image/' + (name.endsWith('.jpg') ? 'jpeg' : 'webp') + ';base64,' + data.toString('base64');
};
const save = (name, w, h, content) => writeFileSync('profile/' + name + '.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
text{font-family:Georgia,'Times New Roman',serif;fill:#352d20}
@media(prefers-reduced-motion:reduce){*{animation:none!important}ellipse{opacity:.45}}
</style>
${content}
</svg>\n`);

const snow = Array.from({length: 44}, (_, i) => {
  const x = (i * 317 + 43) % 1080;
  const duration = 10 + i % 9;
  const y = (i * 139 + 67) % 578;
  const flake = i % 5 === 0;
  const size = flake ? 18 + i % 14 : 3 + i % 5;
  return `<g transform="translate(${x} ${y})"><g style="animation:fall ${duration}s linear -${duration*y/578}s infinite;--start:-${y}px">
    ${flake ? `<use xlink:href="#snowflake" transform="scale(${size / 32})" opacity=".8"/>` : `<circle r="${size/2}" fill="white"/>`}
  </g></g>`;
});
const rings = [[530,501],[126,497],[692,533]];
save('pond', 1100, 578, `<style>
@keyframes fall{0%{transform:translate(0,var(--start));opacity:0}10%,88%{opacity:.95}50%{transform:translate(38px,calc(var(--start) + 289px))}100%{transform:translate(-10px,calc(var(--start) + 578px));opacity:0}}
@keyframes ripple{0%{transform:scale(.2);opacity:0}16%{opacity:.9}100%{transform:scale(2);opacity:0}}
@keyframes drift{50%{transform:translateX(7px)}}
</style>
<defs>
<clipPath id="edge"><rect width="1100" height="578" rx="25"/></clipPath>
<image id="snowflake" x="-16" y="-16" width="32" height="32" xlink:href="${art('winter.webp')}"/>
<image id="scene" width="1100" height="578" xlink:href="${art('share.jpg')}"/>
<filter id="frost" color-interpolation-filters="sRGB">
  <feColorMatrix values=".25 .52 .09 0 .025  .23 .59 .11 0 .075  .2 .58 .18 0 .14  0 0 0 1 0"/>
</filter>
<radialGradient id="warmth"><stop offset=".7" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
<mask id="portrait"><ellipse cx="841" cy="309" rx="239" ry="299" fill="url(#warmth)"/></mask>
</defs>
<g clip-path="url(#edge)">
<use xlink:href="#scene" filter="url(#frost)"/>
<use xlink:href="#scene" mask="url(#portrait)"/>
${rings.map(([x,y])=>`<g transform="translate(${x} ${y})" fill="none" stroke="#fffbe1" stroke-width="2">${[0,1].map(n=>`<ellipse rx="48" ry="6" style="animation:ripple 4.8s linear -${n*1.2+x/190}s infinite"/>`).join('')}</g>`).join('')}
${snow.join('')}
<g transform="translate(78 414)">
<rect width="282" height="61" rx="30" fill="#993e22"/>
<text x="27" y="40" style="fill:#fff8df;font-size:28px">Enter the pond</text>
<path d="M225 31H255m-11-11 11 11-11 11" stroke="#fff8df" stroke-width="2.6" fill="none" style="animation:drift 2.4s ease-in-out infinite"/>
</g></g>`);

for (const [name, label, asset] of [['about','About','book'],['projects','Projects','fan'],['resume','Résumé','passport'],['contact','Contact','bottle']]) {
  save(name, 260, 103, `<rect x="1" y="1" width="258" height="101" rx="17" fill="#fcf4e3" stroke="#dcc39b" stroke-width="2"/>
  <image x="14" y="10" width="78" height="83" xlink:href="${art(asset+'.webp')}"/>
  <text x="161" y="62" text-anchor="middle" font-size="34">${label}</text>`);
}

save('activity',1100,99,`<style>
@media(prefers-color-scheme:dark){text{fill:#f4e6c8}}
@keyframes swim{50%{transform:translate(24px,-4px) rotate(3deg)}}
</style>
<defs><image id="fish" width="125" height="75" xlink:href="${art('koi.webp')}"/></defs>
<path d="M0 50H217M883 50H1100" stroke="#c6a770" stroke-width="1.5"/>
<g transform="translate(230 10)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out infinite"/></g>
<g transform="translate(870 10) scale(-1 1)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out -2s infinite"/></g>
<text x="550" y="62" font-size="40" text-anchor="middle">GitHub Activity</text>`);
