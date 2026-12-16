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

Start Open ocean, press Space, then V. At 800×600 with 120% text the previous exterior put Pause, Next event and rate beyond the window edge. Chart also lost Next event and rate. The main patrol layout now stays in place at widths from 800 through 899 CSS pixels. Next event is available from the rate control. The [760 px follow-up](#patrol-controls-at-760799-px) extends this range.

| 800×600 at 120% | Previous | Revised |
| --- | --- | --- |
| Exterior | [Time controls off-screen](evidence/patrol-800/before-sea.jpg) | [Pause and rate](evidence/patrol-800/sea.jpg) |
| Chart | [Old dashboard](evidence/patrol-800/before-chart.jpg) | [Stations open](evidence/patrol-800/stations.jpg) |
| Orders | [First pass](evidence/patrol-800/orders-first.jpg) | [Narrower panel](evidence/patrol-800/orders.jpg) |
| Broken convoy | [First preview](evidence/patrol-800/course-first.jpg) | [Track key above helm](evidence/patrol-800/course.jpg) |

The first two rows use separate live starts, so elapsed seconds can differ. An independent playthrough found Orders partly obscured the initial East exit. The check now reserves 60 px right of center at launch. It does not guarantee marker visibility after panning. The first Broken convoy preview passed the box overlap check but text extended under the review dialog. The test now checks for overflow too. The [waypoint replay](evidence/patrol-800/waypoint.json) cancels and confirms a course, returns to Direct, switches between Manual and Auto and reaches the result at 10:56.

The [helm test](evidence/patrol-800/helm.json) covered six live keyboard paths plus 16 restored combinations at 800 and 899 px, 100% and 120% text, both views, 00:00 and 06:55. The [camera test](evidence/patrol-800/camera.json) checked hold continuity from 1100 down to 799 and back. The [compact replay](evidence/patrol-800/replay.json) used Settings to change scale and checked controls in both views. These are scripted Chromium checks on Linux. Open panels can still hide chart details. Human recognition and M2 performance remain unverified.

The [crew resize replay](evidence/patrol-800/crew.json) keeps Skip focused at 899 and 800 px. Space saves the patch and leaves the clock paused at 03:03. Stations receives focus. At 799 px this earlier build returned focus to Pause. See the newer boundary below.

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

## Patrol controls at 760–799 px

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [0654815 baseline](evidence/patrol-760/before.json)

Start Open ocean at 760×600 with 120% text. Press Space, V, then Enter on Stations. Escape returns to Stations. Open Orders from the task. Repeat at 768×720 with 120% text and 799×720 with 100%. The old exterior lost Pause at both larger text settings and rate at all three widths. Next event remains available through the rate control. Windows below 760 px still use the legacy dashboard.

| Check | Baseline or first pass | Revised |
| --- | --- | --- |
| Live Open ocean | [0654815 exterior](evidence/patrol-760/before-sea.jpg) | [Exterior](evidence/patrol-760/sea.jpg) |
| Chart | [0654815 chart](evidence/patrol-760/before-chart.jpg) | [Chart](evidence/patrol-760/chart.jpg) |
| Broken convoy at 03:30 | [Clock hides reservation](evidence/patrol-760/booking-first.jpg) | [Deadline and reservation](evidence/patrol-760/booking.jpg) |
| Crew drill at 03:03 | [Prompt covers exit](evidence/patrol-760/crew-first.jpg) | [Focused Skip](evidence/patrol-760/crew.jpg) |
| Press Y at 00:18 | [Forecast cuts off warning](evidence/patrol-760/profile-first.jpg) | [Grounding warning](evidence/patrol-760/profile.jpg) |

Live launches can differ by a few seconds. Independent keyboard play found the prompt covered part of the East exit and the exterior warning stranded “kn” on a line by itself. A narrower prompt and balanced warning text address both. On short screens the last Stations row can still need scrolling. Tab brings Patrol menu into view. Panels can cover other markers after panning. These Linux Chromium tests do not measure player recognition or Mac performance.

The [forecast replay](evidence/patrol-760/profile.json) measures the warning on three sides. At 760 px with Y open it cleared both upper controls by 12 px and the profile by 25.7 px. [Repeating the independent path](evidence/patrol-760/independent-path.json) kept the clock at 03:03 until deliberate resume, returned focus from Watch to Stations and preserved the orders and journal. [Exterior after resume](evidence/patrol-760/warning.jpg).

The [first pass](evidence/patrol-760/first-pass.json) includes the 06:55 camera hold, the short Watch replay, accelerated expiry across the layout boundary and Photo return. Those checks preceded the wrapping and grounding warning changes. The [focused resize](evidence/patrol-760/resize.json) repeated after the wrapping fix. Tab from Patch to Skip, narrow to 760 px, then press Space. Stations takes focus at 760 px. Pause takes focus in the legacy layout at 759 px.

All 18 [Open ocean stages](evidence/patrol-760/after.json) passed. The [booking replay](evidence/patrol-760/booking.json) measured a 45.6 px gap beside the timer at 760 px. [Review course](evidence/patrol-760/course.jpg) kept the track key above the helm. The [course replay](evidence/patrol-760/course.json) canceled and placed a waypoint, switched guidance, booked the arrival and reached the result at 10:56. The [helm replay](evidence/patrol-760/helm.json) covers six live keyboard paths and sixteen restored combinations across both views at 760 and 799 px.

### Reproduce the compact window tests

Use the offline build from 0654815 at /tmp/patrol-before.html for the first command.

```sh
BUILD=/tmp/patrol-before.html OUT=results/old-760 node tools/patrol-compact.mjs --compact --baseline
npm run build && npm run offline
OUT=results/new-760 node tools/patrol-compact.mjs --compact
WIDTHS=760,799 LIVE_WIDTH=760 node tools/shell-input.mjs
node tools/convoy-orders.mjs
WIDTH=760 node tools/convoy-waypoint.mjs
node tools/profile-keys.mjs
node tools/patrol-dom.mjs
node tools/crew-resize.mjs
node tools/crew-expiry.mjs --resize-only
node tools/photo-return.mjs
node tools/watch-pair-scale.mjs --short
npm test
```
