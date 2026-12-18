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

const leaves = [[80,9,0.8],[258,14,0.56],[512,12,0.65],[607,11,0.84],[908,14,0.7],[1015,10,1.1]];
const rings = [[530,501],[126,497],[692,533]];
save('pond', 1100, 578, `<style>
@keyframes fall{0%{transform:translate(0,-40px);opacity:0}10%,80%{opacity:.9}35%{transform:translate(80px,155px)}68%{transform:translate(-25px,363px)}100%{transform:translate(74px,560px);opacity:0}}
@keyframes tumble{0%{transform:rotate(-45deg)}100%{transform:rotate(315deg)}}
@keyframes ripple{0%{transform:scale(.2);opacity:0}16%{opacity:.9}100%{transform:scale(2);opacity:0}}
@keyframes drift{50%{transform:translateX(7px)}}
</style>
<defs>
<clipPath id="edge"><rect width="1100" height="578" rx="25"/></clipPath>
<g id="leaf"><path fill="#c65223" d="M0 8 Q-4 3-13 3L-9 0 -16 -8 -4 -4 0 -18 4 -4 14 -9 9 0 13 3 Q4 3 0 8"/><path d="M1 14L0 -11M0 4L-10 -4M0 4L9 -4" fill="none" stroke="#8d3619" stroke-width=".9"/></g>
</defs>
<g clip-path="url(#edge)">
<image width="1100" height="578" xlink:href="${art('share.jpg')}"/>
${rings.map(([x,y])=>`<g transform="translate(${x} ${y})" fill="none" stroke="#fffbe1" stroke-width="2">${[0,1].map(n=>`<ellipse rx="48" ry="6" style="animation:ripple 4.8s linear -${n*1.2+x/190}s infinite"/>`).join('')}</g>`).join('')}
${leaves.map(([x,d,s],i)=>`<g transform="translate(${x} 5)" ><g opacity="0" style="animation:fall ${d}s linear -${(i+.5)*d/6}s infinite"><g style="animation:tumble ${d*.75}s linear infinite"><use xlink:href="#leaf" transform="scale(${s})"/></g></g></g>`).join('')}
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
