# #102 · One patrol HUD from 900 px

Open ocean starts in exterior view. Press Space to pause, V for chart and Enter on Stations. Escape returns focus to Stations. In manual and waypoint patrols the same HUD now stays in place between 900 and 959 px. The [800 px follow-up](#keeping-controls-on-screen-at-800-px) extends this range.

| 900×600 · 120% text | 45e77d0 | Revised |
| --- | --- | --- |
| Exterior | [Before](evidence/patrol-900/exterior-before.jpg) | [After](evidence/patrol-900/exterior.jpg) |
| Chart | [Before](evidence/patrol-900/chart-before.jpg) | [After](evidence/patrol-900/chart.jpg) |

These are live starts paused at different seconds. Compare the same viewport and controls. At 900 px the [old layout](evidence/patrol-900/base.json) put the rate button outside the viewport. [Replays at 900 and 959](evidence/patrol-900/two.json) found no blocked or offscreen buttons in either view, including inside Stations. The clock and helm orders held through view and panel changes.

## Test results

* From Training → Crew drill, Escape then Tab to Skip. At 959 px the count fell from [29](evidence/narrow-crew/keys.json) to [six](evidence/patrol-900/keys.json). Both keys committed each choice once, including after a focused resize from 960. The [independent replay](evidence/patrol-900/final-crew-resize.json) checked 1280 → 959, fresh 900, the [03:15 closure](evidence/patrol-900/expiry-after.jpg) and 900 → 899. The [baseline](evidence/patrol-900/resize-old.json) lacked that closure. Returning from 899 did not [replay a stale event](evidence/patrol-900/expiry.json).
* Independent review found that Stations partly covered the starting East exit marker. The narrower [station list](evidence/patrol-900/900-chart-stations.jpg) leaves it visible. In Broken Convoy, Orders also covered the booking message. The [adjusted panel](evidence/patrol-900/booked.jpg) leaves room for three lines. The [course preview](evidence/patrol-900/preview.jpg) kept the track key clear of the helm. After cancel, confirm and direct route, the [playthrough](evidence/patrol-900/way-two.json) recorded arrival at 09:35 and [completed at 10:56](evidence/patrol-900/result.jpg).
* Before the final two panel spacing changes, the [helm replay](evidence/patrol-900/shell-input.json) passed six live keyboard paths and 16 restored cases across 900 and 959 px, 100% and 120% text, both views, 00:00 and 06:55. [Camera hold](evidence/patrol-900/patrol-dom.json), [photo return](evidence/patrol-900/photo-return.json), [convoy resize](evidence/patrol-900/convoy.json) and [crossing](evidence/patrol-900/way-crossing.json) passed on that build. The reports include the build hashes. The final build repeated the compact HUD, crew and Broken Convoy paths above.
* Production and offline builds succeeded. 1,381 automated tests passed. Open panels can still cover chart content. The older layout, general marker clearance, human recognition, screen reader output and M2 performance remain unresolved.

## Repeat in Chromium

Build 45e77d0 separately and copy its dist/Abyss.html to /tmp/p900-old.html. Run from the candidate checkout.

```sh
npm run build && npm run offline
BUILD=/tmp/p900-old.html OUT=results/compact-before node tools/patrol-compact.mjs --baseline
BUILD=/tmp/p900-old.html OUT=results/resize-before node tools/crew-resize.mjs --baseline
node tools/patrol-compact.mjs
node tools/crew-resize.mjs
node tools/crew-choice.mjs --narrow
node tools/crew-expiry.mjs --resize-only
WIDTH=900 node tools/convoy-waypoint.mjs
WIDTH=900 node tools/convoy-waypoint.mjs --crossing
LIVE_WIDTH=900 WIDTHS=900,959 node tools/shell-input.mjs
node tools/patrol-dom.mjs
node tools/photo-return.mjs
node tools/convoy-orders.mjs
npm test
```

## Keeping controls on screen at 800 px

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [Original runs on 0f8e0b3](evidence/patrol-800/before.json) · [Revised runs](evidence/patrol-800/after.json)

Start Open ocean, press Space, then V. At 800×600 with 120% text the previous exterior put Pause, Next event and rate beyond the window edge. Chart also lost Next event and rate. The main patrol layout now stays in place at widths from 800 through 899 CSS pixels. Next event is available from the rate control. Below 800 the legacy layout still applies.

| 800×600 at 120% | Previous | Revised |
| --- | --- | --- |
| Exterior | [Time controls off-screen](evidence/patrol-800/before-sea.jpg) | [Pause and rate](evidence/patrol-800/sea.jpg) |
| Chart | [Old dashboard](evidence/patrol-800/before-chart.jpg) | [Stations open](evidence/patrol-800/stations.jpg) |
| Orders | [First pass](evidence/patrol-800/orders-first.jpg) | [Narrower panel](evidence/patrol-800/orders.jpg) |
| Broken convoy | [First preview](evidence/patrol-800/course-first.jpg) | [Track key above helm](evidence/patrol-800/course.jpg) |

The first two rows use separate live starts, so elapsed seconds can differ. An independent playthrough found Orders partly obscured the initial East exit. The check now reserves 60 px right of center at launch. It does not guarantee marker visibility after panning. The first Broken convoy preview passed the box overlap check but text extended under the review dialog. The test now checks for overflow too. The [waypoint replay](evidence/patrol-800/waypoint.json) cancels and confirms a course, returns to Direct, switches between Manual and Auto and reaches the result at 10:56.

The [helm test](evidence/patrol-800/helm.json) covered six live keyboard paths plus 16 restored combinations at 800 and 899 px, 100% and 120% text, both views, 00:00 and 06:55. The [camera test](evidence/patrol-800/camera.json) checked hold continuity from 1100 down to 799 and back. The [compact replay](evidence/patrol-800/replay.json) used Settings to change scale and checked controls in both views. These are scripted Chromium checks on Linux. Open panels can still hide chart details. Human recognition and M2 performance remain unverified.

The [crew resize replay](evidence/patrol-800/crew.json) keeps Skip focused at 899 and 800 px. Space saves the patch and leaves the clock paused at 03:03. Stations receives focus. At 799 px Pause receives focus instead.

### Reproduction

Use an offline build of 0f8e0b3 for the baseline and a fresh copy of the current build for the other commands.

```sh
BUILD=/tmp/0f8e0b3.html OUT=results/old-800 node tools/patrol-compact.mjs --small --baseline
npm run build && npm run offline
OUT=results/new-800 node tools/patrol-compact.mjs --small
WIDTH=800 node tools/convoy-waypoint.mjs
WIDTHS=800,899 LIVE_WIDTH=800 node tools/shell-input.mjs
node tools/patrol-dom.mjs
node tools/convoy-orders.mjs
node tools/crew-resize.mjs
node tools/crew-expiry.mjs --resize-only
node tools/photo-return.mjs
node tools/watch-pair-scale.mjs --short
```
