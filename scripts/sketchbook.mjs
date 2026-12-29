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
   ${['Lasso', 'Watershed', 'Phantom Jam', 'Bulb'].map((name, i) => `<button aria-pressed="${!i}" data-choice="${i}"${name === 'Bulb' ? ' data-controls-bulb' : ''}>${name}</button>`).join('')}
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
  <div class="bulb-head">
   <h4>Bulb</h4>
   <div class="bulb-camera" role="group" aria-label="Camera direction">
    <button data-facing="south" aria-pressed="true">South</button>
    <button data-facing="up" aria-pressed="false">Overhead</button>
    <button data-facing="north" aria-pressed="false">North</button>
   </div>
   <div class="bulb-latitude">
    <div><label for="latitude">Latitude <strong data-degrees>32° S</strong></label>
     <button data-perth aria-label="Reset latitude to Perth, 32 degrees south"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4v6h6M3 10a7 7 0 1 1 2.5 5.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>Perth</button>
    </div>
    <input type="range" min="-90" max="90" step="1" value="-32" id="latitude" aria-valuetext="32 degrees south, Perth">
    <div class="latitude-scale" aria-hidden="true"><span>90° S</span><span>Equator</span><span>90° N</span></div>
   </div>
   <button class="bulb-play" data-shutter aria-keyshortcuts="Space" aria-controls="night-sky">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M4 2L18 10 4 18Z"/><path d="M4 3H8V17H4ZM12 3H16V17H12Z"/></svg>
      <span>Play exposure</span>
   </button>
  </div>
  <canvas id="night-sky" role="img" width="1600" height="900" aria-label="Simulated star trails looking south from Perth"></canvas>
  <div class="bulb-progress" aria-hidden="true"></div>
  <div class="art-keys">
   <output aria-label="Exposure time" aria-live="off">4 h 30 min</output>
   <button data-time="15" aria-pressed="false">15 min</button><button data-time="270" aria-pressed="true">4½ hours</button>
   <button data-star aria-pressed="false">Trace one star</button>
  </div>
  <p data-sky-help>Tap the sky or press <kbd>Space</kbd> to play and pause. Watch 4½ hours of star trails form in nine seconds.</p>
  <p data-offscreen hidden>The star has left the frame. <button data-retrace>Trace another star</button></p>
  <details><summary>Why do the stars draw arcs?<span aria-hidden="true">+</span></summary>
  <p>A camera in Bulb mode keeps its shutter open for as long as you hold the button. Earth turns beneath the tripod, so each star leaves a trail. Hold the play button and release it to keep your own exposure.</p>
  <p data-pole>In Perth the south celestial pole sits about 32° above the horizon. The stars appear to turn clockwise around it.</p>
  <p>Keep facing south and slide north from Perth. The south celestial pole sinks to the horizon at the equator, then slips below it. Switch to North to see the other pole rise. Both cameras look 20° above the horizon. Overhead looks straight up through a wider lens.</p>
  <p>Choose “Trace one star” to follow the same star as you move. The stars are simulated. Earth turns about 15.04° an hour relative to them.</p></details>
 </section>
</section>`;
