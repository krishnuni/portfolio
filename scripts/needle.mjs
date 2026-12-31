import { captions, sleeveRows } from '../src/lib/needle.ts';

// The same printed sleeve carries both rankings. Without scripts it shows side A.
function print() {
  const lines = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    const y = 44 + 125 * t;
    return `<path d="M-3 ${y} C92 ${y - 95 + t * 146} 146 ${y + 146 - t * 130} 238 ${y + 34 - t * 95} S367 ${y + 40 - t * 105} 487 ${y - 8}"/>`;
  }).join('');
  return `<svg viewBox="0 0 480 200" aria-hidden="true" class="sleeve-art">
    <circle cx="321" cy="91" r="87" fill="var(--satellite)"/>
    <g stroke="currentColor" stroke-width="2.6" fill="none">${lines}</g>
    <path d="M174 6Q174 38 205 38Q174 38 174 70Q174 38 143 38Q174 38 174 6" fill="currentColor"/>
  </svg>`;
}

export function needleStudy() {
  return `<figure class="needle-study" data-needle data-side="a" aria-label="Compare rankings in a sample library">
    <div class="pressing">
      <div class="record" aria-hidden="true"><i></i></div>
      <div class="sleeve">
        <div class="sleeve-label">
          <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="currentColor"/>
          <path d="M9 30 16 10 23 30 31 7" stroke="var(--sleeve)" stroke-width="4.7" fill="none"/><circle cx="31" cy="7" r="3.6" fill="var(--sleeve)"/></svg>
          Sample library <span aria-hidden="true">33⅓ RPM</span>
        </div>
        ${print()}
        <div class="sleeve-list" aria-live="polite" aria-atomic="true">
          <div class="sleeve-heading"><span>Track</span><span data-unit>Plays</span></div>
          <ol>${sleeveRows(false)
            .map(({ title, value }) => `<li><strong>${title}</strong><span>${value}</span></li>`)
            .join('')}</ol>
        </div>
      </div>
    </div>
    <div class="needle-sides" role="group" aria-label="Rank tracks by" data-sides hidden>
      <button type="button" aria-pressed="true"><span aria-hidden="true">A</span>Most played</button>
      <button type="button" aria-pressed="false"><span aria-hidden="true">B</span>Recent weight</button>
    </div>
    <figcaption>${captions[0]}</figcaption>
  </figure>`;
}
