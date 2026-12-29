import facets from './facets.json' with { type: 'json' };

const regions = ['Eye', 'Crown', 'Foot'];
// Ten traced polygons per region. Each fill averages the original pixels inside it.
function polygons(parts) {
  const coords = parts.map(({ points }) =>
    points.split(' ').map((pair) => pair.split(',').map(Number)),
  );
  const axis = (ps, i) => ps.map((p) => p[i]);
  const mean = (ps, i) => axis(ps, i).reduce((a, b) => a + b, 0) / ps.length;
  const points = coords.flat(),
    cx = mean(points, 0),
    cy = mean(points, 1);
  return parts
    .map((part, j) => {
      const dx = (mean(coords[j], 0) - cx) * 0.57,
        dy = (mean(coords[j], 1) - cy) * 0.57;
      return `<polygon points="${part.points}" fill="${part.ink}" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px"/>`;
    })
    .join('');
}
export const sketchbook = (url) => `
<section class="sketchbook" data-sketchbook aria-labelledby="sketchbook-title">
 <div class="art-heading">
  <h3 id="sketchbook-title">Sketchbook</h3>
  <div class="art-switch" role="group" aria-label="Choose an artwork">
   ${['Lasso', 'Watershed', 'Phantom Jam', 'Bulb'].map((name, i) => `<button aria-pressed="${!i}" data-choice="${i}">${name}</button>`).join('')}
  </div>
 </div>
 <section data-art="lasso" aria-label="Lasso">
  <div class="frog-layout">
   <div class="frog-intro">
    <h4>Lasso</h4>
    <p class="art-credit">Treefrog by Vai Krishnan</p>
    <p>I used to make graphics for Twitch streamers in Photoshop. I’d draw a shape with the polygonal lasso, average the colour inside it, then move on to the next one.</p>
    <p>This frog was one of my favourites.</p>
   </div>
   <figure>
    <img src="${url('media/treefrog.webp')}" loading="lazy" width="1000" height="1000" alt="Vai’s pink and blue polygonal treefrog reaching through a ring">
    <svg class="overlay" viewBox="0 0 1000 1000" aria-hidden="true">${facets.map((a) => `<g>${polygons(a)}</g>`).join('')}</svg>
   </figure>
   <div class="frog-parts">
    <div role="group" aria-label="Explore the original colours">
      ${facets.map((a, i) => `<button data-part="${i}" aria-pressed="false"><svg aria-hidden="true" viewBox="${['235 180 280 280', '345 50 420 450', '426 595 320 350'][i]}">${polygons(a)}</svg>${regions[i]}</button>`).join('')}
    </div>
    <p>Choose a detail to pull its shapes apart. Each colour comes from the original drawing.</p>
   </div>
  </div>
 </section>
 <section data-art="watershed" aria-label="Watershed" hidden>
  <h4>Watershed</h4><p class="art-credit">Follow a drop to the edge.</p>
  <canvas width="1600" height="900" role="img" tabindex="0" aria-label="Two downhill routes. Tap the ridge or use the arrow keys to move the selected drop one cell." ></canvas>
  <div class="art-keys"><button data-drop="0" aria-pressed="false">Drop A</button><button data-drop="1" aria-pressed="true">Drop B</button><button data-reset>Reset ridge</button><button data-animate>Pause</button></div>
  <p>These drops start one cell apart and drain to different edges. Tap the mountain or move a drop with the arrow keys. Thicker streams drain a larger area.</p>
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
