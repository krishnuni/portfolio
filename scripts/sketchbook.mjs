import facets from './facets.json' with { type: 'json' };

const regions = ['Eye', 'Crown', 'Foot'];
// All coordinates refer to the original 1000 × 1000 drawing.
const windows = ['273 216 190 200', '412 123 300 310', '422 701 320 280'];
function polygons(parts) {
  return parts.map((points) => `<polygon points="${points}"/>`).join('');
}
export const sketchbook = (url) => `
<section id="passion-projects" class="sketchbook" data-sketchbook aria-labelledby="sketchbook-title">
 <div class="art-heading">
  <h3 id="sketchbook-title">Passion projects</h3>
  <div class="art-switch" role="group" aria-label="Choose a passion project">
   ${['Lasso', 'Watershed', 'Phantom Jam', 'Bulb'].map((name, i) => `<button aria-pressed="${!i}" data-choice="${i}">${name}</button>`).join('')}
  </div>
 </div>
 <section data-art="lasso" aria-label="Lasso">
  <div class="frog-layout">
   <div class="frog-intro">
    <h4>Lasso</h4>
    <p class="art-credit">Treefrog by Vai Krishnan</p>
    <div class="frog-study">
      <div class="frog-copy"><p>I used to make graphics for Twitch streamers in Photoshop. I’d draw a shape with the polygonal lasso, average the colour inside it, then move on to the next one.</p>
      <p>This frog was one of my favourites.</p></div>
      <canvas hidden width="920" height="540" role="img" aria-label="Enlarged detail"></canvas>
    </div>
   </div>
   <figure>
    <img src="${url('media/treefrog.webp')}" loading="lazy" width="1000" height="1000" alt="Vai’s pink and blue polygonal treefrog reaching through a ring">
    <svg class="overlay" viewBox="0 0 1000 1000" aria-hidden="true">${facets.map((a, i) => `<g data-region="${i}">${polygons(a)}</g>`).join('')}</svg>
   </figure>
   <div class="frog-parts">
    <div role="group" aria-label="Explore the original drawing">
      ${facets.map((a, i) => `<button data-part="${i}" aria-pressed="false"><svg aria-hidden="true" viewBox="${windows[i]}"><clipPath id="part-${i}"><path d="${a.map((points) => 'M' + points + 'Z').join(' ')}"/></clipPath><image href="${url('media/treefrog.webp')}" width="1000" height="1000" clip-path="url(#part-${i})"/></svg>${regions[i]}</button>`).join('')}
    </div>
    <p>Tap the eye, crown or foot to see its shapes. Tap again to put them back.</p>
   </div>
  </div>
 </section>
 <section data-art="watershed" aria-label="Watershed" hidden>
  <header class="ridge-title">
    <div><h4>Watershed</h4><p class="art-credit">Bluff Knoll · Stirling Range, WA</p></div>
    <div class="angles" role="group" aria-label="Terrain camera">
      <button data-turn="-1" aria-label="Rotate left"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5v6h6M3 11a9 9 0 1 1 2.5 7"/></svg></button>
      <button data-turn="1" aria-label="Rotate right"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 5v6h-6m6 0a9 9 0 1 0-2.5 7"/></svg></button>
      <button data-map>Top view</button>
    </div>
  </header>
  <div class="relief">
    <canvas width="1200" height="620" role="img" tabindex="0" aria-label="Bluff Knoll terrain. Use arrows to move the selected drop, Shift and arrows to rotate or tilt the view." aria-describedby="ridge-help"></canvas>
    <svg class="north" aria-hidden="true" viewBox="0 0 64 64"><text x="32" y="13" text-anchor="middle" fill="currentColor">N</text><path d="M32 17L26 44 32 40 38 44Z" fill="currentColor"/><path d="M32 17V40L38 44Z" fill="#66a4ff"/></svg>
  </div>
  <div class="art-keys">
    <button data-drop="0" aria-pressed="false">Drop A<span></span></button>
    <button data-drop="1" aria-pressed="true">Drop B<span></span></button>
    <button data-reset>Reset</button>
    <button data-animate>Pause</button>
  </div>
  <p class="sr-only" data-result role="status"></p>
  <p id="ridge-help">Drag to rotate. Choose a drop, then tap the mountain or use the arrow keys to move it. The distances follow each route to the edge of the map.</p>
  <details><summary>How does the water find its way?<span aria-hidden="true">+</span></summary>
    <p>The two drops start about 26 metres apart on the ridge. They flow into different valleys. Each step follows the steepest descent to one of eight neighbours. Wider blue lines show where more water would collect.</p>
    <p>The model uses 36,225 elevation samples, with 40 m contour lines and the height stretched 1.85×. It fills small hollows to let water drain. The paths are simulated, and the distances are measured on the map.</p>
    <p>Elevation from <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a>. SRTM data courtesy of the U.S. Geological Survey.</p>
  </details>
 </section>
 <section data-art="traffic" aria-label="Phantom Jam" hidden>
  <canvas role="img" width="1600" height="900" aria-label="Phantom Jam. A yellow car in a line of traffic and its highlighted trajectory. The 34 cars drive clockwise as the queue moves backwards."></canvas>
  <div class="art-keys"><button data-brake>Brake</button><button data-next>Next car</button><button data-reset>Reset road</button><button data-animate>Pause</button></div>
  <p>Tap a car on the ring to make it brake. Follow it in yellow on the street. Each line traces a minute of driving, from the centre out. The orange queue moves against the traffic.</p>
 </section>
 <section data-art="bulb" aria-label="Bulb" hidden>
  <canvas role="img" width="1600" height="900" aria-label="A simulated long exposure looking south from Perth. Star trails circle the south celestial pole."></canvas>
  <div class="bulb-caption"><h4>Bulb</h4><span>South from Perth</span><output aria-live="off">4 h 30 min</output></div>
  <div class="art-keys"><button data-shutter>Hold shutter</button><button data-time="15">15 min</button><button data-time="270">4½ hours</button><button data-star aria-pressed="false">Trace one star</button></div>
  <p>Hold the shutter or the space bar to build an exposure, then release to keep it. Nine seconds here is 4½ hours under the night sky.</p>
  <details><summary>Why do the stars draw arcs?<span aria-hidden="true">+</span></summary>
  <p>The camera stays on its tripod as Earth turns. While the shutter is open, light from each star draws a curve. Imagine extending Earth’s axis through the South Pole into the sky. From Perth, that point sits about 32° above the southern horizon.</p>
  <p>In this simulation the sky turns 15° an hour. Stars close to the pole trace smaller circles. Choose “Trace one star” and compare the two exposures to see the same trail grow.</p></details>
 </section>
</section>`;
