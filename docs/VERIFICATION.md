# Verification

## Redesign review

[Run 51331253831](https://github.com/krishnuni/portfolio/actions/runs/51331253831) checked the third design pass on the pull request. All six Node test groups passed, including the comparison of A* and Dijkstra with an independent reference on 80 generated terrains. The TypeScript and Vite build completed. The verifier found six HTML documents and 102 local references and checked the CV's PDF header.

Seventeen Chromium cases passed. The layout matrix ran once on desktop across nine widths, with the duplicate phone invocation skipped. The final test configuration splits the same matrix across the two browser profiles. For the result on any later revision, use the check on that commit in [GitHub Actions](https://github.com/krishnuni/portfolio/actions/workflows/pages.yml).

The [desktop](screenshots/desktop.jpg), [phone](screenshots/phone.jpg), [Hush](screenshots/hush.jpg), [Gateway](screenshots/gateway.jpg) and [Search Atlas](screenshots/search-atlas.jpg) captures are from the production build of that review. The design review also covered a 1280 × 720 laptop, an 820px tablet, Search Atlas at 320px and the start of its case study at desktop and phone widths.

## Reproduce

Follow the [local verification steps](../README.md#verify). The browser suite uses Vite preview with the same base path as the build. The two Chromium profiles exercise the following.

- Navigation, index links, project circuit, contact, the CV download link and the PDF response.
- Loading the optional surface study, changing the library and architecture view, and editing the reading sample with the keyboard.
- Computing, comparing, replaying and editing a weighted search.
- Reduced motion, selected axe checks for WCAG A and AA, and layout at 320, 375, 430, 740, 768, 921, 1024, 1280 and 1920 CSS pixels.

The workflow retains the Playwright report and attachments for seven days. Pull requests skip deployment.

## Scope

Phone emulation does not cover physical devices or Safari. Automated accessibility checks cover selected rules and page states. They cannot establish full conformance. Clipboard permissions, mail clients, hardware acceleration and PDF viewers vary by device. Each application's verification record covers its own implementation. These checks do not test Hush audio output or independently validate Gateway's equations.

The [November deployment](https://github.com/krishnuni/portfolio/actions/runs/41786853166) documents the earlier site. It predates this design.
