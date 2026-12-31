import { strand, strands } from '../src/lib/ribbon.ts';

// Each letter uses a 100 unit cap height, a 74 unit x-height and the same angled cuts.
const shoulder = 'V26H21V36Q29 24 45 24C62 24 71 35 71 54V100H49V57Q49 43 37 43Q22 43 22 59V100Z';
const forms = {
  V: 'M0 0H25L49 74L73 0H98L63 100H35Z',
  a: 'M3 48C5 33 18 24 38 24Q70 24 70 53V100H49V91Q41 102 24 102C8 102 0 92 0 80Q0 60 27 57L48 54V52Q48 41 36 41Q26 41 24 48ZM48 68L32 70Q22 71 22 79Q22 86 32 86C42 86 48 80 48 72Z',
  i: 'M0 26H22V100H0Z M-1 10a12 12 0 1 0 24 0a12 12 0 1 0-24 0Z',
  K: 'M0 0H23V42L59 0H87L47 46L89 100H60L31 62L23 71V100H0Z',
  r: 'M0 100V26H21V41C25 29 35 24 47 25V47C30 45 22 51 22 68V100Z',
  s: 'M1 77H22Q23 86 36 86Q47 86 47 79C47 67 3 77 3 48Q3 25 35 24C54 24 66 33 67 48H46Q45 40 34 40Q24 40 24 46C24 58 68 48 68 77Q68 101 35 102Q4 102 1 77Z',
  h: 'M0 100V0H22V35Q29 24 45 24C62 24 71 35 71 54V100H49V57Q49 43 37 43Q22 43 22 59V100Z',
  n: 'M0 100' + shoulder
};
function letters(word, stops) {
  return [...word].map((key, i) =>
    `<g transform="translate(${stops[i]} 0)"><path class="letter" style="--order:${i}" fill-rule="evenodd" d="${forms[key]}"/></g>`
  ).join('');
}

export const signature = `<svg viewBox="0 0 82 44" aria-hidden="true" class="signature">
  <path fill="currentColor" d="M0 1H14L24 30L34 1H48L32 43H16ZM50 1H63L55 21L68 1H82L65 22L76 43H60L53 26L47 43H34Z"/>
</svg>`;

function sweep() {
  return Array.from({length:strands},(_,i)=>`<path d="${strand(i/(strands-1))}"/>`).join('');
}
function sky() {
  // Seeded points keep the print identical through page transitions.
  let seed=28;
  const rand=()=> (seed = seed * 16807 % 2147483647) / 2147483647;
  return Array.from({length:150},()=>`<circle cx="${Math.floor(rand()*1440)}" cy="${Math.floor(rand()*572)}" r="${(.35+rand()**3*1.7).toFixed(2)}"/>`).join('');
}
function flare(x,y,r,ink) {
  return `<path transform="translate(${x} ${y}) scale(${r/12})" fill="${ink}"
    d="M0 -13C1 -2 2 -1 12 0C2 1 1 2 0 13C-1 2 -2 1 -12 0C-2 -1 -1 -2 0 -13"/>`;
}

export function plate(url) {
  return `<h1 id="hero-title"><span class="sr-only">Vai Krishnan</span>
  <svg class="print" viewBox="0 0 1440 600" aria-hidden="true">
    <defs>
      <clipPath id="limb"><circle r="135"/></clipPath>
      <g id="current" fill="none" stroke="var(--red)" stroke-width="2.1">${sweep()}</g>
      <path id="track" d="M-310 0a310 85 0 1 0 620 0a310 85 0 1 0-620 0"/>
    </defs>
    <g class="sky" fill="#ebebfa" opacity=".7">${sky()}</g>
    <g class="paths"><g class="silk"><use href="#current"/></g></g>
    <g class="moon-position">
      <g class="moon" style="isolation:isolate">
        <use href="#track" transform="rotate(-21)" stroke="var(--purple)" stroke-width="2" fill="none"/>
        <g transform="rotate(-21)"><circle class="behind" r="10" fill="#f3f0de" visibility="hidden"/></g>
        <g clip-path="url(#limb)">
          <image x="-143" y="-143" width="286" height="286" href="${url('media/luna.webp')}"/>
          <circle r="135" fill="#b9bcff" style="mix-blend-mode:multiply"/>
        </g>
        <path d="M-310 0a310 85 0 1 0 620 0" transform="rotate(-21)" stroke="var(--purple)" stroke-width="2.8" fill="none"/>
        <g transform="rotate(-21)"><circle class="bead" r="10" fill="#f3f0de" cx="269" cy="42"/></g>
      </g>
    </g>
    <g fill="currentColor">
      <g class="given">${letters('Vai',[0,84,161])}</g>
      <g class="family">${letters('Krishnan',[0,95,147,173,246,324,399,476])}</g>
    </g>
    <g class="sparks">
      ${flare(628,62,13,'var(--purple)')}${flare(135,469,18,'var(--purple)')}${flare(1320,325,12,'currentColor')}
    </g>
  </svg></h1>`;
}

// The leaves of the book rotate on a shared spine as the reader scrolls.
export function fan() {
  const pages = Array.from({length:20}, (_,i) =>
    `<path class="page" style="--leaf:${i-9.5}" transform="rotate(${(i-9.5)*7.7} 180 206)"
      d="M180 206C168 152 163 100 181 24L215 11Q180 106 180 206Z"/>`
  ).join('');
  return `<svg aria-hidden="true" class="fan" viewBox="0 0 360 242"><g fill="var(--petal)" stroke="var(--paper)" stroke-width="1.5">${pages}</g></svg>`;
}
function pages() {
  return Array.from({length:10},(_,i)=>`<path class="leaf" d="M48 83Q46 67 ${5+4*i} ${43-i*3}L${10+4*i} ${27-i*2}Q47 52 48 83ZM48 83Q50 67 ${91-4*i} ${43-i*3}L${86-4*i} ${27-i*2}Q49 52 48 83Z"/>`).join('');
}
function trajectories() {
  return Array.from({length:9},(_,i)=>`<ellipse cx="48" cy="48" rx="45" ry="15" transform="rotate(${-80+i*13} 48 48)" />`).join('');
}
function terrain() {
  const cells=Array.from({length:25},(_,i)=>`<rect x="${i%5*19}" y="${Math.floor(i/5)*19}" width="16" height="16"/>`).join('');
  return `<g fill="#50765c" stroke="none">${cells}</g>
    <path d="M8 65H27V27H84V65" stroke="#f1d58a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
}
// A wall and its return turning about the long score on the floor.
function hinge() {
  return Array.from({length:9}, (_,i) => {
    const a = i * Math.PI / 16;
    const x = 12 + 40 * Math.cos(a), y = 81 - 40 * Math.sin(a);
    return `<path d="M12 81 52 56 L${x+40} ${y-25} L${x} ${y} Z"/>`;
  }).join('');
}
function record() {
  const grooves = [44, 40, 36, 32, 28, 24, 20]
    .map(r => `<circle cx="47" cy="49" r="${r}"/>`).join('');
  return `${grooves}<circle cx="47" cy="49" r="12" stroke-width="9"/>
    <path d="M87 8 76 39 59 53" fill="none" stroke="var(--paper)" stroke-width="9"/>
    <path d="M87 8 76 39 59 53" stroke-width="4" stroke-linecap="round"/>
    <circle cx="87" cy="8" r="5" fill="currentColor"/>`;
}
export function vignette(id) {
  return `<svg class="vignette" viewBox="0 0 96 96" aria-hidden="true" stroke="currentColor"
    fill="none" stroke-width="2.25">${({ hush: pages, gateway: trajectories, 'search-atlas': terrain, fold: hinge, needle: record })[id]()}</svg>`;
}
