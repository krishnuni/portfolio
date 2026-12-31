# Verification

## Release checks

Each push to main has its own [GitHub Actions result](https://github.com/krishnuni/portfolio/actions/workflows/pages.yml). The build checks all eight HTML documents, local references and the PDF header of the downloadable CV before browser verification.

The [desktop](screenshots/desktop.jpg) and [phone](screenshots/phone.jpg) captures show the opening. The [Needle desktop](screenshots/needle.jpg) and [phone](screenshots/needle-phone.jpg) views show the sample record sorted by play count. The [Fold desktop](screenshots/fold.jpg) and [phone](screenshots/fold-phone.jpg) captures show the assembly player in its initial state. Compare [Hush](screenshots/hush.jpg), [Gateway](screenshots/gateway.jpg), [Search Atlas](screenshots/search-atlas.jpg), [Lasso](screenshots/lasso.jpg) and [Phantom Jam](screenshots/phantom-jam.jpg) with the [design notes](DESIGN.md).

## Automated coverage

Follow the [local verification steps](../README.md#verify). The browser checks run on the production artifact at the configured base path.

- Six search tests include 80 generated grids compared against an independent shortest-path reference, unreachable destinations, cost accounting, invalid inputs and deterministic replay.
- Two orbital tests check the location of L1, invalid launch points, forward/backward joins and conservation of the Jacobi integral within an absolute tolerance of 3 × 10⁻⁸ across all 33 sample tracks.
- Fold tests cover the 376.36 × 341.96 mm blank, all 18 crease axes, distance preservation across each moving group, stationary neighbours and the six tab faces at Z = −0.8 mm. The [refresh script](ARCHITECTURE.md#fold-assembly) also checks all 72 intermediate and final samples against the original studio to within 0.000001 mm before rounding. Browser checks cover playback, keyboard steps, the cradle link and both endpoints.
- Needle tests cover the 21-day half-life and the order of the four sample tracks. Browser checks switch sides on both the homepage and the case study, check keyboard activation and verify the app and source links.
- The simulation tests check that every drainage route terminates, that the two starting cells drain to the expected outlets and that the traffic disturbance moves backwards while cars maintain positive gaps.
- The terrain picking test checks four headings and a low angle with occluded slopes. Browser tests select all three regions directly on the frog, check both toes, and exercise camera drags, the overhead view and route resets.
- Bulb checks all 181 latitudes in three fixed views. An independent altitude and azimuth calculation checks the projection using an 86,164.09-second sidereal day. Other tests cover polar motion, the horizon crossing, the equatorial band and selecting a visible arc. Desktop and phone tests exercise Space without page scroll, tap and click playback, camera direction, latitude changes, loss and recovery of a traced star, presets and the Perth reset.
- Desktop and phone Chromium profiles exercise the menu, project links, case study circuit, contact, PDF delivery, all four artworks, narrator switching, reading controls, pathfinding, motion preferences, pause and resume, and rendering the Earth–Moon study without animation.
- The layout matrix checks the homepage, five case studies, résumé and 404 at 320, 375, 430, 740, 741, 768, 921, 1024, 1280 and 1920 CSS pixels. Selected WCAG A and AA checks run with axe on each page.

The workflow retains browser attachments for seven days. Pull requests skip deployment.

## Scope

Emulation does not cover physical devices or Safari. Automated accessibility checks cover selected rules and page states. They cannot establish full conformance. Clipboard permissions, mail clients, hardware acceleration and PDF viewers vary by device.

Local trajectory tests only cover the [portfolio study](ARCHITECTURE.md#gateway-passage). The full applications have their own verification records. These checks do not certify physical audio output from Hush or independently validate Gateway's Rust solver.
