// Line drawings for the masthead, orbital plate and project index.
// Geometry is part of the document, including the initial, motionless state.
export const signature = `<svg viewBox="0 0 104 60" aria-hidden="true" class="signature">
  <path d="M3 28C10 12 23 1 26 7c3 6-15 51-9 49C25 53 56 5 69 3c7-1-5 12-12 16" />
  <path d="M68 31c-1-9-21 1-23 11-2 11 16-5 23-13-3 6-9 19-2 16 5-2 12-9 17-16-5 10-8 18-1 15 5-2 12-8 18-11"/>
  <circle cx="87" cy="19" r="3.6" fill="var(--red)" stroke="none"/>
</svg>`;

const star = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r / 10})"
  d="M0-12C.5-2 2-.5 10 0C2 .5 .5 2 0 12C-.5 2-2 .5-10 0C-2-.5-.5-2 0-12Z"/>`;

const stars = [[92, 194, 9], [164, 97, 4], [229, 85, 15], [611, 356, 15], [586, 330, 4],
  [137, 450, 5], [463, 499, 7], [629, 61, 6], [76, 337, 4], [565, 445, 5]];
const specks = [[155,176],[124,120],[190,129],[179,230],[270,53],[113,283],[56,256],[114,376],
  [210,413],[240,474],[328,506],[545,397],[638,384],[570,297],[628,244],[655,306],[536,60],[396,36],[99,470]];
const ticks = Array.from({ length: 120 }, (_, i) =>
  `<path transform="rotate(${i * 3} 360 270)" d="M360 60v${i % 5 === 0 ? 10 : 4}"/>`).join('');

export function plate(url) {
  return `<figure class="plate" data-plate>
    <svg class="orbit" viewBox="0 0 720 540" aria-hidden="true" data-orbit>
      <defs>
        <clipPath id="lunar-edge"><circle cx="360" cy="270" r="178"/></clipPath>
        <path id="foreground" d="M318 0A318 97 0 0 1-318 0" />
        <pattern id="hatching" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <path d="M0 0V3" stroke="currentColor" stroke-width="1"/>
        </pattern>
      </defs>
      <g fill="currentColor">
        ${stars.map(s => star(...s)).join('')}
        ${specks.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="${i%3===0 ? 1.75 : 1.05}"/>`).join('')}
      </g>
      <g stroke="currentColor" fill="none" opacity=".45" stroke-width=".8">
        <circle cx="360" cy="270" r="205" stroke-dasharray="2 4"/>
        <path d="M360 23V517M105 270h510" stroke-dasharray="4 6"/>
        <path d="M354 26h12m-6-6v12m-6 482h12m-6-6v12M102 265v10m-5-5h10m508-5v10m-5-5h10" />
        ${ticks}
      </g>
      <circle cx="497" cy="163" r="105" fill="var(--red)"/>
      <g fill="none" stroke="currentColor" stroke-width="1">
        <ellipse cx="360" cy="270" rx="339" ry="122" transform="rotate(-24 360 270)" opacity=".46"/>
        <ellipse cx="360" cy="270" rx="283" ry="75" transform="rotate(-24 360 270)" stroke-dasharray="3 5" opacity=".65"/>
        <path d="M-318 0A318 97 0 0 1 318 0" transform="translate(360 270) rotate(-24)"/>
      </g>
      <g data-far transform="translate(0 0)" visibility="hidden"><circle r="10" fill="currentColor"/></g>
      <g clip-path="url(#lunar-edge)">
        <circle cx="360" cy="270" r="178" fill="var(--paper)"/>
        <image x="172.5" y="82.5" width="375" height="375" href="${url('media/luna.webp')}" style="mix-blend-mode:multiply"/>
      </g>
      <g transform="translate(360 270) rotate(-24)" fill="none" stroke="currentColor">
        <use href="#foreground"/>
        <path d="M339 0A339 122 0 0 1-339 0" opacity=".46"/>
        <path d="M283 0A283 75 0 0 1-283 0" stroke-dasharray="3 5" opacity=".65"/>
      </g>
      <g clip-path="url(#lunar-edge)" fill="none" stroke="var(--paper)" stroke-width="1.3">
        <g transform="translate(360 270) rotate(-24)">
          <path d="M339 0A339 122 0 0 1-339 0" opacity=".5"/>
          <use href="#foreground"/>
          <path d="M283 0A283 75 0 0 1-283 0" stroke-dasharray="3 5" opacity=".65"/>
        </g>
      </g>
      <g transform="translate(153 400)">
        <circle r="27" fill="var(--paper)"/>
        <circle r="27" fill="url(#hatching)" stroke="currentColor"/>
        <path d="M-10-25A27 27 0 0 1 10 25Q28-2-10-25" fill="currentColor"/>
      </g>
      <g data-near transform="translate(650.5 140.7)">
        <circle r="14" fill="var(--paper)" stroke="currentColor"/>
        <circle r="9" fill="var(--red)"/>
      </g>
    </svg>
    <figcaption class="plate-caption">
      <span><i>Fig. 1</i> &nbsp; Orbital study</span>
      <div class="orbit-controls" hidden>
        <label><span class="sr-only">Orbit position</span><input aria-label="Orbit position" data-phase type="range" min="0" max="360" value="0"></label>
        <button type="button" data-play aria-label="Play orbit" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M7 5h3v14H7zm7 0h3v14h-3z"/><path class="play" d="M7 4l13 8-13 8z"/></svg>
        </button>
      </div>
    </figcaption>
  </figure>`;
}

function pages() {
  // A stack of leaves opening away from the spine.
  const leaves = Array.from({ length: 9 }, (_, i) => {
    const y = 39 - i * 2.9, x = 5 + i * 2.4;
    return `<path d="M48 73 Q${32+i} ${45-i*2} ${x} ${y} L${x+8} ${y-12} Q${34+i} ${28-i} 48 52Z"/>`;
  }).join('');
  return `<g transform="rotate(-8 48 48)"><g id="leaves">${leaves}</g><use href="#leaves" transform="translate(96 0) scale(-1 1)"/>
    <path stroke="var(--red)" stroke-width="3" d="M47 70l-4 12"/></g>`;
}
function trajectories() {
  return `<g transform="translate(48 48) rotate(-32)">
    <circle r="20" fill="currentColor" />
    ${Array.from({ length: 7 }, (_, i) =>
      `<ellipse rx="49" ry="${6 + i * 2.7}" transform="rotate(${i * 5 - 14})" fill="none"/>`).join('')}
    <circle cx="38" cy="-10.8" r="5.4" stroke="none" fill="var(--red)"/>
    <path d="M-20 3q15 13 38 6M-18 9q13 10 32 4M-20-2q20 15 40 6" stroke="var(--paper)" fill="none"/>
  </g>`;
}
function terrain() {
  return `<g transform="matrix(1 .5 -1 .5 48 12)" fill="none">
    <path d="M0 0H42V42H0Z"/>
    ${Array.from({length: 6}, (_, i) => `<path d="M${i*6+6} 0v42M0 ${i*6+6}h42"/>`).join('')}
    <path fill="currentColor" d="M6 6h6v12H6ZM18 18h6v18h-6ZM30 6h6v12h-6ZM30 30h12v6H30Z"/>
    <path stroke="var(--red)" stroke-width="3.5" d="M3 33H15V15H27V27H39"/>
    <path d="M0 42v8h42v-8m0 8 6-6V2l-6-2M0 46h42l3-3V1"/>
  </g>`;
}

export function vignette(id) {
  return `<svg class="vignette" viewBox="0 0 96 96" aria-hidden="true" stroke="currentColor" stroke-linejoin="round"
    fill="var(--paper)" stroke-width="1.35">${({ hush: pages, gateway: trajectories, 'search-atlas': terrain })[id]()}</svg>`;
}
