# Vai Krishnan — Software engineering

My software engineering portfolio features **Hush**, **Gateway** and **Search Atlas**, with case studies, experience and a downloadable CV.

**[Visit the portfolio](https://vai.is-a.dev/)** · [Design](docs/DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Verification](docs/VERIFICATION.md)

![The actual portfolio in a desktop browser](docs/screenshots/desktop.jpg)

## The experience

The opening combines custom lettering with a moving print. Move the pointer across it to bend the paths, or use the motion control to hold the composition still. Each drawing in the index opens a different project.

- **[Hush](https://vai.is-a.dev/work/hush/)** pairs a reading interface with on-device narration. Slide between its library and architecture, then try the reading controls in the case study.
- **[Gateway](https://vai.is-a.dev/work/gateway/)** visualises the geometry of gravitational transport. Follow 33 computed trajectories through Earth–Moon L1, then explore the actual Sun–Jupiter experiment, numerical choices and validation record.
- **[Search Atlas](https://vai.is-a.dev/work/search-atlas/)** demonstrates weighted pathfinding with an editable example. Compare A*, Dijkstra and breadth-first search on the same terrain.

The case studies describe each implementation, its trade-offs and the limits of its verification. The résumé includes the original October 2026 CV. An optional surface sketch under About loads its renderer only on request.

<details>
<summary>Phone composition and project screenshots</summary>

![The actual portfolio at 390px viewport width](docs/screenshots/phone.jpg)

![Hush library and book typography](docs/screenshots/hush.jpg)

![Gateway with the Earth–Moon trajectory study](docs/screenshots/gateway.jpg)

![Search Atlas with a computed route](docs/screenshots/search-atlas.jpg)

</details>

## Run locally

Use Node.js 24 and the committed lockfile.

```sh
npm ci
npm run dev
```

Run the tests before previewing the production build.

```sh
npm test
npm run build
npm run preview
```

The build is static. No API key, account, database or application server is needed at runtime.

## Verify

```sh
npm run typecheck
npm test
BASE_PATH=/portfolio/ npm run build
npx playwright install --with-deps chromium
BASE_PATH=/portfolio/ npm run test:browser
```

In PowerShell, set `$env:BASE_PATH = '/portfolio/'` for the project-path build and browser checks. Browser tests use the actual built artifact, including its base path. They cover desktop/phone navigation, CV delivery, case studies, architecture reveal, keyboard controls, weighted search, the reading study, overflow, reduced motion and selected automated accessibility checks. [Executed results and limits](docs/VERIFICATION.md) are separate from configured tests.

## Repository map

| Location                      | Responsibility                                                      |
| ----------------------------- | ------------------------------------------------------------------- |
| `src/content/projects.json`   | Curated project descriptions, source links, evidence and limits     |
| `scripts/generate-pages.mjs`  | Complete static HTML for the homepage, case studies, résumé and 404 |
| `scripts/illustrations.mjs`  | Glyph outlines, lunar print and project line drawings                    |
| `src/lib/ribbon.ts`           | Static and time-varying curves for the poster                        |
| `src/lib/transfer.ts`         | L1 equilibrium and the trajectory study                           |
| `src/motion.ts`               | Spring response, visibility, motion preferences and Canvas rendering |
| `src/main.ts`                 | Navigation, cutaway, reading study and search playback              |
| `src/lib/search.ts`           | Original small search implementation for this portfolio             |
| `src/surface.ts`              | Deferred Three.js renderer                                          |
| `src/surface-fallback.ts`     | Interactive Canvas renderer when WebGL is unavailable               |
| `src/lib/surface-math.ts`     | Shared analytic design geometry                                     |
| `src/style.css`               | Responsive layout, material, typography and motion system           |
| `public/`                     | Local fonts, actual project images, original SVG and CV             |
| `tests/`                      | Independent algorithm comparisons and production browser flows      |
| `.github/workflows/pages.yml` | Verification, static build and Pages deployment                     |

The case studies use screenshots and documentation from the application repositories. Each portfolio demonstration runs independently.

## Deploy and maintain

GitHub Pages uses the **GitHub Actions** publishing source. Pushes to `main` run the checks, build for the configured Pages base path and deploy only after verification succeeds. Pull requests verify without deployment. No long-lived deployment credential is stored in source.

The canonical address is [vai.is-a.dev](https://vai.is-a.dev/). See [domain setup](docs/DOMAIN.md) for the distinction between the canonical address and the build base path.

Edit the manifest and build script, then run the checks. Generated HTML, dependencies and build output are ignored. The source and lockfile reproduce the site.

## Credits and rights

Portfolio-specific source and writing are copyright Vai Krishnan. No open-source licence has been selected for this code. The lunar illustration was generated with OpenAI image generation. It is decorative. The project screenshots and CV retain their original authorship. Three.js uses the MIT licence. [Figtree](public/fonts/OFL-Figtree.txt) and [Instrument Serif](public/fonts/OFL-InstrumentSerif.txt) use the SIL Open Font License. See [credits](public/third-party-notices.txt).
