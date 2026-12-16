# Patrol HUD comparison · #102

Open [index.html](index.html) locally in a browser at 1280×720. Use **B** for the original, **J** to switch 00:00 and 06:55, **V** to change view, **L** to move the task near the helm. **K** opens Watch, **D** opens damage, Escape returns. Try changing a heading, then compare the order with the actual value. Click Stations for the study key list.

This is a desktop interaction sketch. The images are static frames from Abyss Hunters. Controls are local examples only. Time, reports, map and boat do not advance. Existing chart lettering is baked into the frame, scale is illustrative and the station list is deliberately incomplete. B always shows the unmodified restore. There is no save access. The layout switch is for a research comparison only.

[06:55 original](busy-chart.jpg) · [06:55 study](study-busymap.jpg) · [00:00 exterior original](quiet-exterior.jpg) · [00:00 exterior study](study-quietsea.jpg)

## Evidence

From the root of a checkout with dependencies installed, build with `npm run build && npm run offline`. Run `OUT=/tmp/hud-counts node docs/examples/hud-rebuild/measure-area.mjs` with Chromium at /usr/bin/chromium or set CHROME. The script uses the original layout selectors. Compare with [counts.json](counts.json) for e37e5e6. Retain the original journals and counting rules as the shell migrates.

The live default scene received 51.8% and 51.3% of 8 px grid probes at quiet and busy restore. The folded-only variant received 64.3% and 63.8%. The separate O + H case in [#120](../../ROOMY_CHART.md) uses another journal and a rectangle-union calculation.

The clean backdrops came from 6db0627 with the stage expanded to 1280×720 and sibling panels hidden. Across the same grid, the recorded image element occupied 90.4% and 88.1% under the proposed chart overlays, 91.0% and 88.6% under the exterior overlays. These figures measure space only. They cannot show gameplay parity, frame rate, readability or a player preference. Compare both task positions under time pressure before choosing one. Test the real game against [the full acceptance plan](https://github.com/bpuryear/abyss-hunters/issues/102).
