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

Use BUILD with a 41c4fe3 standalone and --baseline on the chart replay to record the old behavior. The reference skips the additional Watch and desk cases. The production and offline builds passed with the existing Vite chunk size warning. All 1,322 automated tests passed. All [six live helm cases](evidence/chart-keys/helm.json) passed. The [four checkpoint routes](evidence/chart-keys/checkpoints.json) passed, and the four pointer replays still opened Puffin after panning with Stations open. These checks cover viewport navigation. Keyboard measurement, grouped chart names, assistive technology output and target Mac performance remain open.
