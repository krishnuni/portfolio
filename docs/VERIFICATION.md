# Verification

## Design review

[Run 51337326428](https://github.com/krishnuni/portfolio/actions/runs/51337326428) verified the third design pass. The TypeScript and Vite build completed, and the verifier found six HTML documents, 96 local references and a PDF header in the supplied CV. The run passed eight Node tests and 24 Chromium cases, including the temporary design comparisons.

The [desktop](screenshots/desktop.jpg) and [phone](screenshots/phone.jpg) captures show the animated opening in progress. The [Hush](screenshots/hush.jpg), [Gateway](screenshots/gateway.jpg) and [Search Atlas](screenshots/search-atlas.jpg) captures show each project with reduced motion. The review also covered an 820px tablet, the 1280 × 720 laptop layout and a 320px phone layout. See the [design notes](DESIGN.md) for the composition changes.

The final test suite replaces the temporary comparisons with a check that all three project links fit inside the first 720px of the laptop viewport. Each later commit has its own [Actions result](https://github.com/krishnuni/portfolio/actions/workflows/pages.yml).

## Automated coverage

Follow the [local verification steps](../README.md#verify). The browser checks run on the production artifact at the configured base path.

- Six search tests include 80 generated grids compared against an independent shortest-path reference, unreachable destinations, cost accounting, invalid inputs and deterministic replay.
- Two orbital tests check the location of L1, invalid launch points, forward/backward joins and conservation of the Jacobi integral within an absolute tolerance of 3 × 10⁻⁸ across all 33 sample tracks.
- Desktop and phone Chromium profiles exercise the menu, project links, case study circuit, contact, PDF delivery, original surface study, library cutaway, reading controls, pathfinding, motion preferences, pause and resume, and rendering the Earth–Moon study without animation.
- The layout matrix checks the homepage, three case studies, résumé and 404 at 320, 375, 430, 740, 741, 768, 921, 1024, 1280 and 1920 CSS pixels. Selected WCAG A and AA checks run with axe on each page.

The workflow retains browser attachments for seven days. Pull requests skip deployment.

## Scope

Emulation does not cover physical devices or Safari. Automated accessibility checks cover selected rules and page states. They cannot establish full conformance. Clipboard permissions, mail clients, hardware acceleration and PDF viewers vary by device.

Local trajectory tests only cover the [portfolio study](ARCHITECTURE.md#gateway-passage). The full applications have their own verification records. These checks do not certify physical audio output from Hush or independently validate Gateway's Rust solver.
