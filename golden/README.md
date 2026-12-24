# Visual baselines

From the root, after the [normal install and Chromium setup](../README.md), run `npm run golden` to capture or `npm test` to compare. Check image diffs before accepting a new baseline. Capture and comparison use the same ordered poses in `tools/check.mjs`.

- Street captures use 1280 × 800 desktop and 390 × 844 touch viewports, DPR 1, full detail and the live interface. Each set includes the wide view, Matteo, Blossom, Pavilion, mid-road, both ends, minimum zoom (0.58 desktop or 0.60 phone) and maximum zoom (2.35).
- Character captures use the 512 × 512 studio at phase 0.77 in four directions.
- Chromium starts each page with seed 1225 and a manual 60 Hz clock. Two simulation ticks run per street pose. The camera staging hook exists only on the local test server.
- The reference renderer is Playwright Chromium on Linux with Mesa lavapipe. Other systems fall back to SwiftShader and may rasterize differently. Match the reference environment before changing a baseline. Image size must match. A change of more than 8 levels in any RGB channel counts as a changed pixel. More than 0.1% changed pixels fails the check.
