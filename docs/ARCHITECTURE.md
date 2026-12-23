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

## Other controls

Hush pairs an application capture with a build-time architecture list. The partially covered list is inert. The dedicated case study also contains the complete list. Its reading sample controls only that sample.

The terrain in Search Atlas uses a small independent solver. Each cardinal move costs the positive weight of its destination. A* and Dijkstra use a binary heap. BFS uses a FIFO queue. Manhattan distance is admissible because each edge costs at least one. The controller invalidates replay history when the scenario or algorithm changes. Route cost and movement count appear at the final frame. The full worker and checkpoint implementation belongs to the linked application.

The optional surface study lives in a disclosure below experience. Opening the disclosure imports Three.js. A Canvas projection uses the same height function when WebGL is unavailable. A static SVG remains available without either renderer.

## Delivery

The build checks landmarks, local references and the PDF header. Browser tests exercise production files through Vite preview. The site uses local assets and has no analytics service or contact backend.
