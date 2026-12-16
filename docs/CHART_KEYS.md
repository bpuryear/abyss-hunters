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

## Choosing chart names

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires a keyboard route to contacts even when names collide. On the full patrol chart, Tab from rate to the chart and press Enter. Up and Down wrap through the public contact list and convoy reports. Tab works too. Enter selects a contact or opens the named civilian report. Escape returns to the chart without changing the selection. Reopening the list focuses the selected contact. In Measure, Enter still places a mark.

[Focused chart](evidence/chart-keys/names-focus.jpg) · [Chart names at 120%](evidence/chart-keys/names-open.jpg) · [After selecting traffic](evidence/chart-keys/names-traffic.jpg)

The [reference at 8863188](evidence/chart-keys/names-before.json) left focus on the map when Enter was pressed. The [keyboard replay](../tools/chart-names.mjs) restores the 03:24 journal at 1280 × 720 with 100% text and 1152 × 720 with 120% text and double pixel density. It checks all eight rows for a visible focus ring and an unobstructed center as focus moves, including both ends of the Royal Viking Star text. The chart and the list use the same public roster. The list stays available even when a contact's caption loses its place on the canvas.

```sh
npm run build && npm run offline
BUILD=/tmp/names-before.html OUT=/tmp/names-old node tools/chart-names.mjs --baseline
OUT=/tmp/names-new node tools/chart-names.mjs
OUT=/tmp/chart-nav node tools/chart-keys.mjs
OUT=/tmp/chart-ruler node tools/ruler-keys.mjs
```

Independent review distinguished the gold focus outline from the mint selection stripe. The reviewer found no clue on the chart for opening the list. The revised chart borrows the empty hint area while it has keyboard focus. The desk can still obscure symbols near the right edge, and Royal Viking Star appears after the word Traffic. This test does not establish how quickly a new player can find the list. Grouping colliding names under a clickable count and testing West Star in motion remain open.

Both [03:24 runs](evidence/chart-keys/names-after.json) selected Petrel, cancelled a change, selected Royal Viking Star and kept the selection after switching views with the list open. Closing Puffin’s report returned focus to the map. Pressing the mouse on open water, holding Enter through a repeat, cancelling and releasing the mouse left all orders unchanged. The clock stayed paused at 1×.

The [running checks](evidence/chart-keys/names-live.json) used Open ocean → V and a resumed 00:00 journal from the opening patrol fixture. Tab to the map, hold Enter, press Up and wait two seconds. Both lists contained only Royal Viking Star and the three civilian reports. Focus stayed on Puffin as the clock advanced. Escape returned to the map. Enter, Tab, Enter opened Fjord’s report. This checks a fixed public roster. Focus behavior when a report expires during navigation and screen reader output remain unverified.

## Keeping focus when reports change

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires keyboard controls to keep focus through live updates. On e259947 the roster replaced every button when one public report expired. At 04:12, focus fell to the document body whether the player had highlighted Petrel, whose row expired, or Kelda, whose row remained. Down no longer moved to a name.

The roster now matches rows by public ID. A retained button stays connected. When the focused row disappears, focus moves to Close in the station so a subsequent Enter cannot choose another contact. Outside the station, focus goes to the chart or its view switch. The latter two fallbacks have unit coverage only.

[Before expiry fix](evidence/chart-keys/expiry-before.jpg) · [Kelda retains focus](evidence/chart-keys/expiry-kept.jpg) · [Close after Petrel expires](evidence/chart-keys/expiry-close.jpg)

Run the [live replay](../tools/roster-focus.mjs) from a 04:06 save at 1×. The baseline uses the offline build from e259947 and records the lost focus as a failed check.

```sh
npm run build && npm run offline
BUILD=/tmp/roster-before.html OUT=/tmp/roster-old node tools/roster-focus.mjs --baseline
OUT=/tmp/roster-new node tools/roster-focus.mjs
OUT=/tmp/roster-contacts node tools/roster-focus.mjs --contacts
node --test theatre-ui-mutations.test.js watch-view.test.js
```

The [old build](evidence/chart-keys/expiry-before.json) failed both keyboard routes. In [Chart names](evidence/chart-keys/expiry-names.json), Down from Close reached Kelda. Down from the retained Kelda row reached Skeld. Escape returned to the chart. In [Stations → Contacts](evidence/chart-keys/expiry-contacts.json), the [Traffic row](evidence/chart-keys/expiry-traffic.jpg) stayed connected and focused, and the expired focus went to Close. Escape returned to Stations. All four runs checked the focus outline against the scrolling bounds, the center against the visible element, and the running clock, rate and orders. The Contacts panel still crowds adjacent text at 120% scale. Reappearance and reorder have unit coverage only.

## Reading the Contacts station

For [#102](https://github.com/bpuryear/abyss-hunters/issues/102), restore 03:24, open Stations → Contacts and Tab through the five public contacts to Traffic. On 1270bd3 the buttons took 117–191 of the 314 available CSS pixels. The two columns touched. At 120% text the last Tab also scrolled part of Close outside the station.

[Previous Traffic row](evidence/contact-rows/before.jpg) · [New Traffic row](evidence/contact-rows/after.jpg) · [Heading and list](evidence/contact-rows/top.jpg)

Names and descriptions now align on the left. Each timed row places its countdown beside the name with “left” after the time, and the distance below. The list scrolls underneath a fixed heading where height permits. The [paired runs](evidence/contact-rows/after.json) used the full 314 px with a 12 px column gap. The tradeoff is more scrolling. At 1152 × 720 with 120% text, reaching Traffic moved the inner scroller 161 px. The [original](evidence/contact-rows/before.json) moved the entire station 25 px. Both were keyboard runs. Independent visual review preferred the new time labels and found the old countdown weight stronger.

The [04:12 live replay](evidence/contact-rows/expiry.json) checked both the expiring row and a surviving row against the new scroll boundary. The [independent keyboard checks](evidence/contact-rows/other-sizes.json) at 960 × 600 with 120% text and 1280 × 720 with 90% text reached all nine enabled controls, selected Traffic with Enter and returned to Stations with Escape. Partially visible unfocused rows remain possible at the scroll edges.

```sh
npm run build && npm run offline
BUILD=/tmp/contacts-before.html OUT=/tmp/contacts-old node tools/contact-rows.mjs --baseline
OUT=/tmp/contacts-new node tools/contact-rows.mjs
OUT=/tmp/contacts-widths node tools/contact-rows.mjs --widths
OUT=/tmp/contacts-live node tools/roster-focus.mjs --contacts
```

The [width sweep](evidence/contact-rows/widths.json) covered 1150, 1151, 1152, 1280, 1440 and 1920 px at 720 px height. Each width ran with 100% text at device scale 1 and 120% at device scale 2. All 60 focused rows passed the width, spacing, overflow, focus and Close checks. This is a Chromium layout test. Native Mac rendering, other aspect ratios and human reading speed remain unverified.

## Inspecting depth without moving the chart

[Before](evidence/profile-keys/before.jpg) · [Forecast focused](evidence/profile-keys/open.jpg) · [One second ahead](evidence/profile-keys/right.jpg) · [After Space on Close](evidence/profile-keys/closed.jpg)

On ff99145, Y opened the depth forecast with focus still on the chart. Home centered the boat and Right panned the map. The cursor stayed at +0:46. An independent keyboard replay also found that Space on either forecast button resumed play. The existing drift check explicitly focused the graph before pressing Home, so it missed the handoff.

Restore the paused 00:18 journal in [the replay](../tools/profile-keys.mjs). Tab from rate to the chart, pan right, press Y, Home and Right. The orange outline follows the graph. Home selects Now and Right selects +0:01. Y returns to the chart. Open Stations → Chart tools → Profile with Enter. Shift+Tab twice and Space track the first hazard. Shift+Tab and Space close the forecast and return to Stations. Escape closes the forecast while focus is inside. Outside it, Escape retains the surrounding view's behavior.

At 960 × 540 with 120% text the task overlapped the warning by 25.6 CSS pixels. The warning now wraps between the measured corners with 12 pixels clear on each side. Independent review caught the [first revision](evidence/profile-keys/first.jpg) covering the scale and a [second revision](evidence/profile-keys/second.jpg) covering the boat. Short charts now place the forecast under the top controls. This can still cover other chart symbols. Close the forecast to see the full chart. Arbitrary panning can also put Sable behind a panel.

[Baseline replay](evidence/profile-keys/before.json) · [Updated replay](evidence/profile-keys/after.json) · [Drift and grounding](evidence/profile-keys/drift.json) · [Chart navigation](evidence/profile-keys/chart.json)

The final run covered 900 × 600, 960 × 540, 1152 × 720 and 1440 × 900 at 120%, plus 1280 × 720 at 100%. All five retained the paused 00:18 clock, 036° / 0 kn / 220 m orders, original journal, chart scale and boat position. The smallest clearance from the open forecast was 30.2 px for Sable's ring and 10 px for the ruler.

The probe reads the drawn scale, Sable's ring and panel geometry. Its gaps are signed distances along the measured axis. A negative gap indicates overlap. The baseline uses direct focus on Close to isolate Space after the initial focus failure. The revised keyboard route reaches both buttons by Shift+Tab. The separate pointer pass clicks Profile and Close. These controlled Linux Chromium tests do not measure native Mac rendering or player reaction time.

```sh
npm run build && npm run offline
BUILD=/tmp/before.html OUT=results/profile-old node tools/profile-keys.mjs --baseline
OUT=results/profile-new node tools/profile-keys.mjs
OUT=results/profile-drift node tools/drift-status.mjs
OUT=results/profile-chart node tools/chart-keys.mjs
```

## Releasing a chart press after a shortcut

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires pointer cancellation and no accidental orders. At 00:18 on 555aae0, pressing on open water while paused, pressing Space and then releasing the mouse ordered 086° immediately. An independent run at a different chart point ordered 093°. In both runs, pressing Space alone kept the original 036° order until release.

The chart now drops the pending press when it loses focus, a dialog opens, the document becomes hidden or a release would mean a different action. A normal redraw leaves the press intact. A new press is required to steer after resuming.

| While holding on the chart | Earlier release | Revised release |
| --- | --- | --- |
| Space | [086° ordered](evidence/chart-capture/before-resume.jpg) | [Still 036°, running](evidence/chart-capture/after-resume.jpg) |
| K | [Watch replaced by heading review](evidence/chart-capture/before-watch.jpg) | [Watch stays open](evidence/chart-capture/after-watch.jpg) |
| K, Escape | Heading review | Chart stays focused |
| Y | [Heading review covers the profile](evidence/chart-capture/before-forecast.jpg) | [Profile stays focused](evidence/chart-capture/after-forecast.jpg) |
| Y with forecast already open | Heading review | Forecast closes and chart stays focused |
| Escape while plotting W1 on the archived patrol | Heading review | Plotting ends with orders unchanged |

[Previous run](evidence/chart-capture/before.json) · [Revised run](evidence/chart-capture/after.json) · [Independent checks on the first revision](evidence/chart-capture/independent.json) · [First revision losses](evidence/chart-capture/first.json)

Independent review found that closing a forecast could leave focus on the chart. That bypassed the original focus-loss fix. The first revision still opened heading review on both widths in that direction. Y now releases capture explicitly. Changes to pause state are checked independently of the active tool.

The [replay](../tools/chart-capture.mjs) uses real Chromium pointer events at 78% across and 56% down the viewport. It checks capture before and after the shortcut, the resulting screen, heading, speed, depth, pause state, elapsed time, position of Sable's drawn ring and original save. The archived version 22 journal starts at 00:01. The independent run at (700, 330) on the 960 × 540 chart also checks an ordinary click and a fresh paused click after each interruption. A controlled clock isolates the release from subsequent boat movement. Touch and native Mac input remain untested.

```sh
npm run build && npm run offline
BUILD=/tmp/before.html OUT=results/held-old node tools/chart-capture.mjs --baseline
OUT=results/held-new node tools/chart-capture.mjs
node --test scene-bounds.test.js pointer152.test.js
node tools/chart-keys.mjs
node tools/ruler-keys.mjs
```
