# Implementation

The generator reads the project manifest and produces six HTML documents. Vite processes the stylesheet and TypeScript entry and copies the public fonts, project images and CV. Canonical URLs and the asset base are separate so the same source runs at a domain root or under a project path.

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

## Passion projects

Lasso leaves the original Treefrog WebP untouched. The same traced polygons define pointer targets, thumbnail masks and Canvas clipping paths. Each enlarged fragment samples the original drawing. The other three pieces load on first selection. An intersection observer and page visibility listener stop work when a piece leaves view. Reduced motion starts the animated pieces paused. Bulb starts on a still frame. The play button, sky and Space toggle playback. Holding the button for at least 400 ms freezes the exposure on release. The keyboard shortcut is active while Bulb is in view and leaves other controls their native actions.

- **Watershed** loads a [225 × 161 elevation grid](CONTENT.md#bluff-knoll) on first selection. A priority flood from the boundary fills depressions with a small positive slope. Each cell drains along the steepest descent to one of its eight neighbours. Accumulated upstream cell counts determine stream width. The renderer rotates an orthographic mesh and stores the nearest face at each pixel for depth testing and pointer selection. Projected streams and labels use the same depth buffer. Only camera and viewport changes require the terrain to be rasterised again. Dragging uses a smaller buffer and releasing restores full resolution.
- **Phantom Jam** advances 34 vehicles around a 715 m ring in 50 ms steps. Each driver reacts to the gap and closing speed ahead. All drivers compute their next speeds before positions change. A circular buffer preserves one minute of trajectories. The street view, spiral and speed readout all use the same vehicle states. The simulation runs at three times real time.
- **Bulb** projects a seeded, synthetic star field through a rectilinear lens. The altitude of the visible celestial pole equals the absolute latitude. The camera starts facing south from Perth (32° S), turns north above the equator and tilts up beyond 32° in either hemisphere to keep the pole in frame. The simplified 15° per hour rotation gives a 67.5° turn in 4½ simulated hours, clockwise facing south and anticlockwise facing north. Each hemisphere has a fixed reference star for comparing exposures.

  A second canvas accumulates trails so playback only draws the latest segment. Changing latitude reprojects the full exposure at the current time. Multiple slider events between frames share one redraw.

## Delivery

The build checks landmarks, local references and the PDF header. Browser tests exercise production files through Vite preview. The site uses local assets and has no analytics service or contact backend.
