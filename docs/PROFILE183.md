# Depth forecast at the helm · 0.183

Press **Y** or click **Profile** in Open ocean to compare the keel trace with the seabed. Change a depth order while the profile is open. Move the pointer over the graph to inspect a moment, or focus it and use arrows, Home and End. **Close** or **Y** returns to the previous panel. The full instrument layout and chart retain their existing forecast strip.

Opening the strip in the corner layout used to shift the helm and resize the world. An always-visible graph would consume space even when cruising. The new panel temporarily replaces the right-hand orders in the corner layout. It uses the existing forecast and cursor. The route strip stays available. Changing to the full HUD is still possible with Shift+O. Clearance rounds down while depths round to the nearest metre. Hover the clearance label for that distinction.

| Viewport | Previous sea height | Revised sea height | Revised risk preview |
|---|---|---|---|
| 1152×720 | [381 px](evidence/core183/before/opened-1152.jpg) | [720 px](evidence/core183/play/opened-1152.jpg) | [Depth change](evidence/core183/play/deep-1152.jpg) |
| 1920×1080 | [735 px](evidence/core183/before/opened-1920.jpg) | [1080 px](evidence/core183/play/opened-1920.jpg) | [Depth change](evidence/core183/play/deep-1920.jpg) |

Independent review preferred the stationary layout and visible close button. Thin lines are harder to distinguish on the smaller plot. The 110 m maximum and 111 m projected grounding depth can be confused. The forecast stops at the last surviving sample, one second before the predicted loss. These remain readability issues. Sea height measures canvas bounds, including the area behind instruments.

## Reproduction

Run in Linux Chromium with the prior artifact next to the checkout.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
BUILD=../Abyss-0.182.0.html node tools/profile183.mjs
node tools/profile183.mjs
node tools/standalone.js
OUT=docs/evidence/core183/chart node tools/ahead169.mjs
```
