# Implementation

The generator reads the project manifest and produces eight HTML documents. Vite processes the stylesheet and TypeScript entry and copies the public fonts, project images and CV. Canonical URLs and the asset base are separate so the same source runs at a domain root or under a project path.

## Lettering and motion

The heading includes accessible text and a decorative inline SVG. The generator builds each glyph from a shared outline dictionary, then places the given name and family name separately. The initial print works with JavaScript disabled. The same TypeScript curve function provides the static paths and their time-varying control points.

The pointer sets a target for a damped spring. Its displacement moves the Moon and reshapes the 24 cubic curves. The marker follows an ellipse and switches between layers at the limb. The poster is illustrative. It is independent of the numerical example in Gateway.

The motion controller observes the poster, paper fan and trajectory study. It cancels the frame loop when paused, off screen or in a hidden tab. The reduced-motion media query also controls the initial state and disables automatic page transitions. Native links work in browsers without the View Transition API.

## Gateway passage

The portfolio uses the Earth–Moon mass ratio and Jacobi offset in [Gateway's verification configuration](https://github.com/krishnuni/gateway/blob/b208011bb03397c9dcedeb07535b154fe686a31f/scripts/verify-engine.mjs). The small TypeScript integrator is independent of Gateway's production Rust engine.

1. Bisect the horizontal acceleration between the primaries to locate L1 in the rotating frame.
2. Distribute 33 initial positions on the vertical line through L1. Set vertical velocity to zero and derive the positive horizontal speed from the common Jacobi constant.
3. Integrate forwards and backwards with fixed-step fourth-order Runge–Kutta. The step is 0.001 in dimensionless rotating-frame time. Store every eighth sample. Stop after 2.8 units in each direction or before a close approach to the Moon.
4. Project the sampled paths at a fixed camera angle. Cache their strokes on an offscreen canvas. Interpolate the moving markers along the samples. The view is cropped around the passage.

The portfolio starts computing when the study is within 480 CSS pixels of the viewport. It checks elapsed time after each trajectory and yields to the browser between batches. Missing Canvas support leaves the project description, full application capture and links available.

These are example crossing trajectories. They do not reproduce the corrected periodic orbit, continuation or invariant-manifold calculations of the full application. The local tests check initial conditions and Jacobi drift. The Sun–Jupiter image below the sketch is a separate capture of Gateway itself.

Selecting a trajectory searches the projected samples for the nearest point. Dragging stays on that path. A path selector and position slider give the same control from the keyboard. On phones the overview and magnified passage reuse the same path geometry. The browser strokes both at their own resolution.

## Reading and search

Hush pairs a reader capture with two short MP3s. They use the same text, quantised Kokoro model and Heart and George voices available to the reader. Only the rendered audio is served here. Switching voices seeks to the start of the current sentence using the measured pause in each recording. Returning to Reader, scrolling away or hiding the tab pauses playback.

The terrain in Search Atlas uses a small independent solver. Each cardinal move costs the positive weight of its destination. A* and Dijkstra use a binary heap. BFS uses a FIFO queue. Manhattan distance is admissible because each edge costs at least one. The controller invalidates replay history when the scenario or algorithm changes. The A* and BFS comparison updates on every edit. Terrain editing requires an explicit toggle to preserve vertical scrolling on touchscreens. The full worker and checkpoint implementation belongs to the linked application.

## Fold assembly

The homepage replays one solution from [Fold](https://github.com/krishnuni/Fold). The full studio handles design, export and collision checks. The portfolio loads a small Canvas renderer when the spread comes within 500 CSS pixels of the viewport. The static camera render and ordinary links also work without JavaScript.

To refresh `src/content/fold.json`, install the dependencies of the [matching studio checkout](CONTENT.md#fold) next to this repository, then run `node scripts/export-fold.mjs ../Fold` with Node 24. The script solves the camera example, obtains the guide order and identifies which panels move at each hinge. It compares every vertex against the studio at four angles per fold before saving the pattern.

Coordinates are in millimetres with Z up. The first two vertices of each turning panel define its crease. `src/lib/fold.ts` caches each completed quarter-turn and uses Rodrigues’ formula to rotate the moving panels around the current crease. Seeking only recomputes the active turn. `src/fold.ts` projects the panels, paints the rails around the camera image and tracks the final loading step separately. The fitted four-rib cradle is a different example linked from the spread.

Playback starts on request, stops off screen and pauses when the tab is hidden. Reduced motion shows completed steps. The arrow keys step one crease at a time.

## Passion projects

Lasso leaves the original Treefrog WebP untouched. The same traced polygons define pointer targets, thumbnail masks and Canvas clipping paths. Each enlarged fragment samples the original drawing. The other three pieces load on first selection. An intersection observer and page visibility listener stop work when a piece leaves view. Reduced motion starts the animated pieces paused. Bulb starts on a still frame. The play button, sky and Space toggle playback. Holding the button for at least 400 ms freezes the exposure on release. The keyboard shortcut is active while Bulb is in view and leaves other controls their native actions.

- **Watershed** loads a [225 × 161 elevation grid](CONTENT.md#bluff-knoll) on first selection. A priority flood from the boundary fills depressions with a small positive slope. Each cell drains along the steepest descent to one of its eight neighbours. Accumulated upstream cell counts determine stream width. The renderer rotates an orthographic mesh and stores the nearest face at each pixel for depth testing and pointer selection. Projected streams and labels use the same depth buffer. Only camera and viewport changes require the terrain to be rasterised again. Dragging uses a smaller buffer and releasing restores full resolution.
- **Phantom Jam** advances 34 vehicles around a 715 m ring in 50 ms steps. Each driver reacts to the gap and closing speed ahead. All drivers compute their next speeds before positions change. A circular buffer preserves one minute of trajectories. The street view, spiral and speed readout all use the same vehicle states. The simulation runs at three times real time.
- **Bulb** starts with a 4½-hour exposure looking south from Perth (32° S). The latitude slider moves the observer along one meridian with the camera fixed to the local horizon. Only the direction buttons reframe the shot.

### Bulb projection

The 12,800 seeded stars are synthetic. Changing latitude keeps the same longitude, start time and catalogue. The field includes both celestial hemispheres. A selected star keeps its identity until the visitor chooses a new one, even when it sets or leaves the frame.

In [sky.ts](../src/lib/sky.ts), a star of declination δ and initial westward hour angle H has components (cos δ sin H, cos δ cos H, sin δ). Angles used by the trigonometric functions are in radians. The [US Naval Observatory’s mean sidereal rate](https://aa.usno.navy.mil/faq/GAST) advances H by 1.0027379 × 15° per mean solar hour, about 67.685° in 270 minutes. This rotation is independent of latitude. The opposite apparent directions around the poles come from looking in different directions.

For latitude φ and rotated components (x, y, z), the [local horizon coordinates](https://aa.usno.navy.mil/faq/alt_az) are

- West = x
- North = z cos φ − y sin φ
- Up = z sin φ + y cos φ

The south and north cameras point 20° above the horizontal with a focal length of 864 pixels on a 1600 × 900 canvas. The original Perth crop places the optical axis at (984, 432). Overhead points straight up with north at the top, a centred crop and a 420-pixel focal length. Each rectilinear view divides the image-plane components by forward depth. Points behind the camera are discarded and the horizon clips trails as stars rise or set. At either geographic pole the chosen meridian sets the limiting orientation.

[trails.ts](../src/art/trails.ts) accumulates trails in a second canvas. Playback adds just the newest segments. A new latitude or lens reprojects the full exposure at the current time, coalescing slider events into one redraw per animation frame. Each frame represents a stationary exposure taken at the chosen location. A trail is sampled at intervals of at most five simulated minutes. Colour, brightness and the foreground are artistic choices. The model omits refraction, terrain, precession and changes in Earth's rotation rate.

## Delivery

The build checks landmarks, local references and the PDF header. Browser tests exercise production files through Vite preview. The site uses local assets and has no analytics service or contact backend.

## Needle rankings

The homepage and case study both render the same sample record. The generator calculates the first side with the TypeScript module used by the browser. The count side remains readable without JavaScript.

Each sample track has a list of play counts grouped by age in days. The second side sums `count × 2^(-age / 21)` over each group and ranks by the unrounded result. The browser only rounds for display. The full app measures age in seconds relative to the newest saved event. All times in this example fall on whole days.
