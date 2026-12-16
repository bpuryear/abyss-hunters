# Navigating the full chart by keyboard

Build handoff for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). The reference is 41c4fe3. Start from the 03:24 journal in [the replay](../tools/chart-keys.mjs) and Tab from the rate button. Previously focus went straight to Heading. The full chart now takes focus, outlined in amber. The exterior inset stays out of the tab order.

Use arrows to pan the view, + or = to zoom in, − to zoom out and Home to return to Sable. Each arrow moves the view 80 CSS pixels regardless of display density. This step was chosen for a visible movement at 720 px height. Dragging and keyboard movement use the same scale. Changing the view with the keyboard cancels any pending chart click.

[Previous view](evidence/chart-keys/before.jpg) · [After Right, Down and +](evidence/chart-keys/zoom.jpg) · [After two view changes](evidence/chart-keys/back.jpg)

## Matched Chromium checks

| Viewport | Text | Device scale | [Previous width after +](evidence/chart-keys/before.json) | [Updated width after +](evidence/chart-keys/after.json) |
| --- | ---: | ---: | ---: | ---: |
| 1280 × 720 | 100% | 1 | 53.7 km | 41.3 km |
| 1152 × 720 | 120% | 2 | 48.3 km | 37.2 km |

The probe observes the visible width legend and Sable’s drawn ring in CSS coordinates. Right and Down shift the ring left and up by 80 px each, within 0.5 px. Open Watch with K, press / and type `v-k+`. Escape clears the query and a second Escape returns to the chart. The view stays in place. V moves focus to the Chart button in the exterior. V again restores chart focus, position and zoom. The JPEGs immediately after zoom and after the Watch and exterior round trip were byte-identical at each size. Minus reverses the zoom. Home centers Sable. The clock stays paused at 03:24, the rate remains 1×, and all three orders and the saved journal stay unchanged.

An independent review found a dead end with Stations open. The chart could receive focus while the desk still blocked arrows. [Panning with Stations open](evidence/chart-keys/deskPan.jpg) now works at both tested sizes. The revised check sends Right to a station button first, verifies the chart did not move, then tabs from rate to the chart and pans with the desk still open. Escape returns focus to Stations.

## Reproduce

```sh
npm run build
npm run offline
OUT=/tmp/chart-keys node tools/chart-keys.mjs
OUT=/tmp/helm-keys node tools/shell-input.mjs --keyboard-only
OUT=/tmp/checkpoints node tools/patrol-shell.mjs
OUT=/tmp/overlay node tools/overlay-chart.mjs
npm test
```

Use BUILD with a 41c4fe3 standalone and --baseline on the chart replay to record the old behavior. The reference skips the additional Watch and desk cases. The production and offline builds passed with the existing Vite chunk size warning. All 1,322 automated tests passed. All [six live helm cases](evidence/chart-keys/helm.json) passed. The [four checkpoint routes](evidence/chart-keys/checkpoints.json) passed, and the four pointer replays still opened Puffin after panning with Stations open. These checks cover viewport navigation. At that revision, keyboard measurement, grouped chart names, assistive technology output and target Mac performance remained open.

## Measuring from the keyboard

In the [reference build](evidence/chart-keys/ruler-before.json) at 9125c0a, choosing Measure left focus on Stations. Pressing Enter [reopened the desk](evidence/chart-keys/ruler-before.jpg) and placed no mark. The [revised replay](evidence/chart-keys/ruler-after.json) uses the same paused 03:24 journal at both sizes above.

Choose **Stations → Chart tools → Measure**. The chart takes focus and four violet ticks mark its center. Press Enter for A, pan with the arrows and press Enter for B. Shift reduces the step from 80 to 8 CSS pixels. A click still marks the pointer location. Enter always uses the center, even when the mouse has moved. Escape closes an open station first. On the chart it ends measurement, keeping the last completed line. Clear removes that line.

[Preview after Right](evidence/chart-keys/ruler-preview.jpg) · [Completed line after Escape](evidence/chart-keys/ruler-done.jpg)

| 03:24 replay | Visible reading |
| --- | ---: |
| Right from A | 3.35 km |
| Shift+Left | 3.02 km |
| Shift+Right then move the pointer 120 px right of center | 8.39 km |
| Enter held through a repeat, then Escape | 3.35 km |
| Two clicks 80 px apart | 3.35 km |

The [browser probe](../tools/ruler-keys.mjs) checks the canvas text and chart description at preview, commit and finish. It also checks the unchanged clock, pause, rate, orders and saved journal. The unit test covers an obscured center, pointer capture, duplicate points, fine movement and zoom. A chart description does not establish what a screen reader announces. Live player testing and grouped names remain open under #102.

```sh
npm run build && npm run offline
OUT=/tmp/ruler-final node tools/ruler-keys.mjs
BUILD=/tmp/ruler-before.html OUT=/tmp/ruler-base node tools/ruler-keys.mjs --baseline
```

Use the offline file built from 9125c0a for the baseline. Its report intentionally records the failed checks.

Opening Stations during a replacement and pressing Escape preserved A. Tabbing back to the chart restored a 335 m preview. Two V presses discarded the unfinished replacement and recovered the previous 3.35 km line. Clear left visible keyboard focus on the map.

Independent visual review found the preview and completed line hard to distinguish. The hint changes to “Measure again” and the dash pattern lengthens. After Escape, Clear is inside Chart tools. The small ruler type and “steady speed” estimate while drifting at zero ordered speed also need player review.
