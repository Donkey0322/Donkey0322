// Run node profile/build.mjs from the repository root after updating the artwork.
// GitHub image embeds need self-contained SVGs without scripts or remote assets.
import { readFileSync, writeFileSync } from 'node:fs';

const art = name => {
  const data = readFileSync(name === 'winter.jpg' ? 'profile/winter.jpg' : 'portfolio/public/pond/' + name);
  return 'data:image/' + (name.endsWith('.jpg') ? 'jpeg' : name.split('.').pop()) + ';base64,' + data.toString('base64');
};
const save = (name, w, h, content) => writeFileSync('profile/' + name + '.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
text{font-family:Georgia,'Times New Roman',serif;fill:#edf6ff}
@media(prefers-reduced-motion:reduce){*{animation:none!important}ellipse{opacity:.45}}
</style>
${content}
</svg>\n`);

const snow = Array.from({length: 74}, (_, i) => {
  const x = (i * 317 + 43) % 1080;
  const duration = 10 + i % 9;
  const y = (i * 139 + 67) % 500;
  return `<g transform="translate(${x} ${y})" opacity="${(3+i%6)/10}">
    <circle r="${1+i%5*.47}" fill="white" style="animation:fall ${duration}s linear -${duration*y/500}s infinite;--start:-${y}px"/>
  </g>`;
});
const rings = [[524,461],[126,477],[792,455]];
save('pond', 1100, 500, `<style>
@keyframes fall{0%{transform:translate(0,var(--start));opacity:0}10%,88%{opacity:.95}50%{transform:translate(38px,calc(var(--start) + 250px))}100%{transform:translate(-10px,calc(var(--start) + 500px));opacity:0}}
@keyframes ripple{0%{transform:scale(.2);opacity:0}16%{opacity:.9}100%{transform:scale(2);opacity:0}}
@keyframes drift{50%{transform:translateX(7px)}}
</style>
<defs>
<clipPath id="edge"><rect width="1100" height="500" rx="25"/></clipPath>
</defs>
<g clip-path="url(#edge)">
<image width="1100" height="500" preserveAspectRatio="xMidYMid slice" xlink:href="${art('winter.jpg')}"/>
<image x="74" y="108" width="62" height="62" xlink:href="${art('icon.png')}"/>
<text x="150" y="148" style="font:600 20px Arial,sans-serif;letter-spacing:5px;fill:#c4e2f7">DONKEY LEE</text>
<text x="70" y="248" font-size="86" letter-spacing="-3">Yun-Chen Lee</text>
<text x="77" y="299" font-size="35" font-style="italic" style="fill:#c4e2f7">Software Engineer</text>
${rings.map(([x,y])=>`<g transform="translate(${x} ${y})" fill="none" stroke="#ecfaff" stroke-width="2">${[0,1].map(n=>`<ellipse rx="48" ry="6" style="animation:ripple 4.8s linear -${n*1.2+x/190}s infinite"/>`).join('')}</g>`).join('')}
${snow.join('')}
<g transform="translate(76 338)">
<rect width="282" height="61" rx="30" fill="#dfedfa"/>
<text x="27" y="40" style="fill:#122d49;font-size:28px">Enter the pond</text>
<path d="M225 31H255m-11-11 11 11-11 11" stroke="#122d49" stroke-width="2.6" fill="none" style="animation:drift 2.4s ease-in-out infinite"/>
</g></g>`);

for (const [name, label, asset] of [['about','About','book'],['projects','Projects','fan'],['resume','Résumé','passport'],['contact','Contact','bottle']]) {
  save(name, 260, 103, `<rect x="1" y="1" width="258" height="101" rx="17" fill="#142b46" stroke="#355573" stroke-width="2"/>
  <defs><filter id="ice" color-interpolation-filters="sRGB">
    <feColorMatrix values=".20 .48 .10 0 .06 .23 .57 .12 0 .07 .24 .62 .14 0 .12 0 0 0 1 0"/>
  </filter></defs>
  <image filter="url(#ice)" x="14" y="10" width="78" height="83" xlink:href="${art(asset+'.webp')}"/>
  <text x="161" y="62" text-anchor="middle" font-size="34">${label}</text>`);
}

save('activity',1100,99,`<style>
text{fill:#193856}
@media(prefers-color-scheme:dark){text{fill:#d4ecff}}
@keyframes swim{50%{transform:translate(24px,-4px) rotate(3deg)}}
</style>
<defs><image id="fish" width="125" height="75" xlink:href="${art('koi.webp')}"/></defs>
<path d="M0 50H217M883 50H1100" stroke="#88a9c3" stroke-width="1.5"/>
<g transform="translate(230 10)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out infinite"/></g>
<g transform="translate(870 10) scale(-1 1)"><use xlink:href="#fish" style="animation:swim 6s ease-in-out -2s infinite"/></g>
<text x="550" y="62" font-size="40" text-anchor="middle">GitHub Activity</text>`);
