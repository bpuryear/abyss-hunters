# Crossing chart captions · #102 and #2

Build owns chart interaction. [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#2](https://github.com/bpuryear/abyss-hunters/issues/2) call for readable crossings and preserving orders. See the [#8 research question](COLD_WATERS_FIELD_NOTES.md#L129) and [initial route tests](RESUME_ROUTE.md). The main chart previously shifted a traffic symbol 46 pixels when vessels converged. Its caption layout also allowed 20 px rows with 2 px clearance to compete for a 24 px click area.

The full chart now keeps the marker at the reported position. Each contact can reuse its last caption offset at the same scale if it still fits. The exterior inset and planning overlay do not write to that history. Replaying a journal creates new contacts. Extra vertical candidates and clearance give neighboring captions separate click areas.

## Results for the five-message fixture

| Synthetic text size | Side flips before → after | Offset jumps of 20 px or more | Hit-box intersections | Missing caption frames |
| --- | ---: | ---: | ---: | ---: |
| 100% | 8 → 0 | 52 → 34 | 7 → 0 | 0 → 0 |
| 125% | 8 → 0 | 59 → 35 | 8 → 0 | 0 → 0 |
| 150% | 16 → 1 | 63 → 28 | 9 → 0 | 1 → 0 |

[Baseline data](evidence/resume-route/report.json) · [Candidate data](evidence/chart-caption-hits/report.json) · [Before](evidence/resume-route/messages-150.png) · [After](evidence/chart-caption-hits/messages-150.png)

Run `OUT=results/crossing-labels node tools/crossing-labels.mjs` at 2b564bd and again on this branch. Chromium on Linux, 760×460 canvas, 61 frames per run. The benchmark uses the real painter, eight synthetic labels and reserved message areas. Controls without messages precede those with messages. No selected caption flipped. Reserving more space alone left 16 flips at 150%. Retaining only the selected offset left 13.

**Remaining loss.** An independent Astra reader preferred the older 150% still for the shorter North Sound leader. Both stills leave the exact crossing ambiguous and the West Star line passes through the end of Marsh Light. The candidate improves continuity, with a cost in leader length. The canvas benchmark does not exercise the complete interface at enlarged sizes.

## Input checks

After `npm run build && npm run offline`, run these from the repository root with a separate OUT directory for each browser check. Offline file SHA-256 is `0f839126bbd377901a2cef4626ff921abaa33b9133eefaf0644e367c789e4a5f`.

- `node --test chart-labels.test.js` sends pointer presses to both ends of two names with coincident markers and checks their identities and absence of helm commands.
- `node tools/labels37.mjs` exercises five names at three zoom levels, clicking each name at the start, middle and end. [45 successful clicks](evidence/chart-caption-hits/labels.json) at 1280×720 with zero heading changes.
- `node tools/linked220.mjs` checks the [linked forecast](evidence/chart-caption-hits/forecast.json) from +0:35 on hover to +0:36 by keyboard.

The five-name game replay and eight-name canvas stress test answer different questions. Combined live traffic and message trials, human timing and warning recognition are still open.

The [1280×720 Resume route](evidence/chart-caption-hits/route.json) also retained both input journals, focus and clocks on this build.

## Leader clearance after the #108 review

The [roadmap measurement](https://github.com/bpuryear/abyss-hunters/pull/108#issuecomment-7758051285) reproduced on 0a83829. At simulated 150%, West Star crossed the outlined Marsh Light text rectangle in 53 of 61 frames with and without messages. Worst sampled length was 19.75 CSS pixels. The old score tested proximity to a label's centre and missed crossings near its ends. A later name could also cover an earlier line.

The new placement score checks line segments against padded rectangles in both directions. A blocked caption tries nearby offsets before switching rows. If ordinary slots fail, an existing caption can move directly above or below its marker. The test independently samples every leader at 0.25 CSS pixel intervals, omitting the first 12 pixels and last three as in the painter. The table counts frames with **any** line entering other text, including pairs beyond West Star. Offset travel sums the distance captions moved relative to their own markers.

| Messages | Text | Frames with crossings | Jumps ≥20 px | All offset changes | Travel in px |
| --- | --- | --- | --- | --- | --- |
| None | 100% | 11 → 0 | 24 → 4 | 29 → 61 | 965 → 714 |
| None | 125% | 11 → 0 | 24 → 4 | 29 → 61 | 965 → 714 |
| None | 150% | 61 → 0 | 24 → 5 | 29 → 61 | 1117 → 787 |
| Five | 100% | 34 → 0 | 34 → 10 | 40 → 64 | 1564 → 1241 |
| Five | 125% | 34 → 0 | 35 → 9 | 41 → 64 | 1605 → 1253 |
| Five | 150% | 61 → 0 | 28 → 10 | 32 → 67 | 1697 → 1464 |

[Before data](evidence/leader-clearance/before.json) · [After data](evidence/leader-clearance/after.json) · [Old frame 30](evidence/chart-caption-hits/messages-150.png) · [New frame 30](evidence/leader-clearance/messages-150.png)

All six synthetic runs retained all names with zero side flips, marker displacements, text overlaps or hit overlaps. Smaller movements became more frequent. An independent Astra reader preferred X (new) to Y (old) for shorter Kite 7 and Grey Tern lines. West Star remains the weakest. Its line crosses Marsh Light's line in X, and the two central markers still coincide. Perceived jitter, live message traffic, human recognition and frame cost on the target Mac remain open.

```sh
git show 0a83829:chart-labels.js > /tmp/previous-labels.js
SOURCE=/tmp/previous-labels.js OUT=results/before-leaders node tools/crossing-labels.mjs --baseline
OUT=results/after-leaders node tools/crossing-labels.mjs
node --test chart-labels.test.js
```

The offline build `724db874a1ef18206a30baed6768826bb5551d62b3eb6ae06b77c7cb1a169844` passed the separate [45-click test](evidence/leader-clearance/labels.json) with no misses or heading changes and the [linked forecast replay](evidence/leader-clearance/forecast.json). The six chart label tests include the coincident-marker control and a new regression for an existing vertical line.

## Distance on selection

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for the full chart to omit distances from unselected names. The 03:24 journal starts with Hunt Petrel assigned and no contact selected. The diamond stays beside Petrel throughout. Selecting a different name changes the distance shown without changing the assignment.

[Previous chart](evidence/selected-range/before.jpg) · [No selection](evidence/selected-range/start.jpg) · [Petrel selected after returning from exterior](evidence/selected-range/back.jpg)

Independent review of the two unlabeled starting views favored the shorter names for finding Petrel and the previous chart for comparing distances. Seeing Petrel’s distance now takes a selection even though it is the assignment. The meaning of the diamond was unclear to the reviewer. This comparison covers two versions of this game and provides no genre ranking.

Replay the same journal in Chromium with 1280 × 720 at 100% text and device scale 1, then 1152 × 720 at 120% text and device scale 2. Use the standalone from ac18c51 as the reference. Its report records the old behavior as a failure of the new requirement.

```sh
npm run build && npm run offline
BUILD=/tmp/range-before.html OUT=/tmp/range-old node tools/selected-range.mjs --baseline
OUT=/tmp/range-new node tools/selected-range.mjs
OUT=/tmp/range-overlay node tools/overlay-chart.mjs
node --test chart-labels.test.js
```

At both sizes, the [reference](evidence/selected-range/before.json) showed five distances throughout. The [new replay](evidence/selected-range/after.json) showed zero initially and exactly one after each click. Tern, Skeld, Kelda, Royal Viking Star and Petrel retained their previous readings of 13.9, 15.3, 16.9, 6.5 and 12.8 km respectively. After V twice, Petrel was still selected. All eight names remained drawn and the clock, pause, rate and helm orders stayed fixed.

The separate overlay replay opened Puffin after panning with Stations open at all four combinations of text scale and device scale. It recorded no panel intersections. With Petrel and Royal Viking Star placed at one point, the unit test clicked both ends of each caption before selection, after each selection and after clearing. This checks a stationary pair. Moving groups and the keyboard list remain open.

## West Star at the chart margin

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) asks whether a player can follow West Star and distinguish coincident names in motion. The previous test measured lines crossing **text**. It missed lines crossing **each other**. In the [reference frame](evidence/leader-edges/before.png), West Star’s line cuts across the line from Marsh Light. At 150% synthetic text size the preferred left position missed the margin by 5.8 CSS pixels. The painter now tries the margin when the shortfall is smaller than the normal gap from the symbol. Existing checks still reserve symbols, text, click areas and panels.

[Revised frame](evidence/leader-edges/after.png) · [Before totals](evidence/leader-edges/before.json) · [After totals](evidence/leader-edges/after.json)

| Messages | Text | Intersecting pairs across frames | Frames affected out of 61 | Pairs involving West Star | Offset jumps ≥20 px |
| --- | --- | ---: | ---: | ---: | ---: |
| None | 100% | 31 → 31 | 25 → 25 | 0 → 0 | 4 → 4 |
| None | 125% | 31 → 31 | 25 → 25 | 0 → 0 | 4 → 4 |
| None | 150% | 98 → 31 | 61 → 25 | 67 → 0 | 5 → 4 |
| Five | 100% | 24 → 24 | 17 → 17 | 0 → 0 | 10 → 10 |
| Five | 125% | 24 → 24 | 17 → 17 | 0 → 0 | 9 → 9 |
| Five | 150% | 86 → 20 | 61 → 17 | 66 → 1 | 10 → 9 |

Each unordered pair counts once per frame if the visible centerlines intersect, including endpoint touches and collinear overlap. Stroke thickness is excluded. The six runs retained every name, with no symbol displacement, caption side flips, text collisions, overlapping click boxes or leaders crossing other text. West Star still crossed Grey Tern at frame 60 with messages at 150%. Other pairs account for another 160 intersections. Small movements increased in the 150% control, with 64 offset changes versus 61. A separate trial penalizing intersecting lines increased jumps in the controls and was discarded.

An independent reviewer preferred the revised unlabeled frame for matching the two names to their markers. Marsh Light's short line still looked faint. This is a synthetic stress test at fixed zoom with eight long captions. The two central markers coincide at frame 30. The full game uses different distances and type sizing. Clickable groups and live player recognition remain open.

```sh
git show 4ec28e9:chart-labels.js > /tmp/lines-before.js
SOURCE=/tmp/lines-before.js OUT=/tmp/lines-old node tools/crossing-labels.mjs --baseline
OUT=/tmp/lines-new node tools/crossing-labels.mjs
node --test chart-labels.test.js
```

The linked totals retain the West Star frame numbers. The commands also generate the full frame records.

### Moving West Star

The original fixture keeps West Star fixed while Kite 7 and Grey Tern cross. Add `--drift` to both benchmark commands to move West Star from (282, 236) to (302, 246) over the same interval. Against the [matching moving baseline](evidence/leader-edges/moving-before.json), [West Star intersections](evidence/leader-edges/moving-after.json) fell from 124 to nine, all with Grey Tern. West Star no longer switched sides. Marsh Light still switched once in each 150% run, and Grey Tern switched once with five messages at 100%. The moving check compares jumps and flips with its own baseline. It also checks that West Star never flips or crosses Marsh Light. The one-intersection limit from the fixed West Star fixture would fail on this path.

The standalone build `a407fd5a95cbf4a3355bfa45cf160a16466779f9eb550133cdf0ee2a8d4491aa` passed `node tools/selected-range.mjs` at both sizes and `node tools/overlay-chart.mjs` at four display settings. These replays cover real chart clicks and repositioning near an open station. They use different vessels from the synthetic crossing.

## Choosing overlapping markers

For [#102](https://github.com/bpuryear/abyss-hunters/issues/102), resume at 03:24 and zoom out twice. Compare [the previous view](evidence/chart-groups/before.jpg) with [the count](evidence/chart-groups/1152-zoom.jpg). Click the count to [choose between two reports](evidence/chart-groups/1152-names.jpg), or focus the map and press Enter for [group shortcuts and the full roster](evidence/chart-groups/1152-shortcuts.jpg). Use the arrows and Enter to [pick a row](evidence/chart-groups/1152-traffic.jpg). Escape or a click on water returns focus to the chart. Dragging the count pans.

The full patrol chart groups connected small markers whose centers are less than 14 CSS pixels apart. This keeps individual names at the starting zoom in this replay. The count costs some detail at a glance, including Fjord’s Solo status. The chooser keeps the membership from opening time while filtering expired contacts. Crowded captions with separated markers still use the full roster. Measurement, planning, paired and physical views keep their existing labels.

Run after building each offline file with `npm run build && npm run offline`. Save the ade88cc file separately before building the candidate.

```sh
BUILD=/tmp/groups-before.html OUT=/tmp/groups-old node tools/chart-groups.mjs --baseline
OUT=/tmp/groups-final node tools/chart-groups.mjs
```

[Baseline](evidence/chart-groups/before.json) lacked a count. [Candidate](evidence/chart-groups/after.json) passed both 1280 at 100% and 1152 at 120% in Chromium. Independent play exposed a water click passing through to the helm. After the input fix, [12 independent dismissals](evidence/chart-groups/independent.json) across both widths, paused and running, kept 036/0/38 and returned focus to the chart. The separate roster replay covered Petrel expiring at 04:12 in the full list. See the group expiry replay below. Unaided player discovery remains unverified.

## Report expiry inside a group

The 04:06 save from the roster replay also exercises [#102](https://github.com/bpuryear/abyss-hunters/issues/102) with two names sharing a shortcut. Temporarily shorten the window to 280 CSS pixels, zoom out three steps, press Enter on the chart and restore 720 pixels before opening Petrel and Skeld. No positions or expiry times are injected. This is a resize stress case. At 720 pixels throughout, these two markers remain separate.

With the ca8028d offline build saved separately, run the same paths on both files.

```sh
BUILD=/tmp/expiry-before.html OUT=/tmp/expiry-old node tools/roster-focus.mjs --group --baseline
OUT=/tmp/expiry-final node tools/roster-focus.mjs --group
```

Compare [before](evidence/chart-expiry/before.json) and [after](evidence/chart-expiry/after.json). The replay checks text bounds relative to each shortcut, the rows before and after 04:12, keyboard focus by button identity, the next arrow step, Escape, the restored roster and unchanged orders. The 1280 run focuses Petrel at 100% scale and DPR 1. The 1152 run focuses Skeld at 120% and DPR 2.

The four-name shortcut [overflowed its button](evidence/chart-expiry/before.jpg) by 7.05 and 13.66 CSS pixels. Sizing rows to their content left [7.05 and 7.66 pixels of clearance](evidence/chart-expiry/after.jpg). At 04:12 the heading now reads “1 name left”. [Petrel’s removal](evidence/chart-expiry/PETREL-expired.jpg) moved focus to Close, while [Skeld retained focus](evidence/chart-expiry/SKELD-expired.jpg) on the same button. Both runs kept 036/0/38 at 1×.

The open chooser retains the groups from when Enter was pressed. After resizing, they can differ from the new chart counts. This keeps the action under the player's finger stable. Escape and Enter rebuild the groups from the current view. The 280-pixel window cannot fit the entire header and list together. The two runs exercise one surviving row, leaving an empty group untested.

## Stable choices after resize

[Roadmap’s #102 handoff](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7761265473) asked Build to keep an open shortcut stable even when the marks separate. The title now uses the number of names from the chart. No changes to marker positions, camera or save format.

- At 03:24, zoom out twice and press Enter. Increase height from 720 to 900 while focused on Royal Viking Star and Fjord. The chart separates the markers. Enter still opens [the original two names](evidence/chart-resize/1152-pair.jpg). Escape and Enter rebuild the list without that shortcut.
- Focus Fjord in the separate list and shrink to 720. [Focus stays on Fjord](evidence/chart-resize/1152-reduced.jpg) even though the count is back. Enter opens Fjord’s report. Reopen the list to see the two-name shortcut again.
- The [prior replay](evidence/chart-resize/old.json) showed the misleading heading at both widths. The [new replay](evidence/chart-resize/final.json) verified the focused DOM node, report identity, clock, orders and manual journal at 1280 / 100% / DPR 1 and 1152 / 120% / DPR 2.
- In the [extended expiry replay](evidence/chart-resize/expiry.json), Petrel expired at 04:12. Five T presses took the clock to 32×. At the 06:24 sample, [No names left](evidence/chart-resize/SKELD-empty.jpg) had no actionable rows and focus was on Close. Escape returned to the chart. Reopening restored Traffic and three current reports. The sampled time can vary with rendering.

### Finding Fjord after Watch

After Escape the [separate caption](evidence/chart-resize/1152-separate-return.jpg) reads “FJORD · Solo”. At two zoom steps out the same answer takes two clicks, first “2 names” then “Fjord · Report”. The [report row](evidence/chart-resize/1152-grouped-answer.jpg) reads “Sailing independently”. No additional zoom was required.

| Automated replay | Width | Separate | Grouped |
| --- | ---: | ---: | ---: |
| [Independent on 2a31983](evidence/chart-resize/independent.json) | 1280 | 105 ms | 484 ms |
| Independent on 2a31983 | 1152 | 139 ms | 448 ms |
| [Candidate](evidence/chart-resize/status.json) | 1280 | 77 ms | 324 ms |
| Candidate | 1152 | 149 ms | 291 ms |

Medians of three scripted trials per view from Escape to displayed answer, after a screenshot warmup. These runs always tried separate first and knew the click positions. Browser automation, frame waits and machine load affect the timings. They establish the extra inputs. They cannot establish human discovery time, the value of the wording change, or a speed improvement between builds.

Save the 2a31983 standalone as /tmp/resize-before.html before rebuilding. Use the current scripts for both files.

```sh
BUILD=/tmp/resize-before.html OUT=/tmp/resize-old node tools/chart-groups.mjs --resize --baseline
OUT=/tmp/resize-final node tools/chart-groups.mjs --resize
OUT=/tmp/resize-normal node tools/chart-groups.mjs
OUT=/tmp/resize-expiry node tools/roster-focus.mjs --group
OUT=/tmp/resize-status node tools/chart-groups.mjs --status
```

## Crossings between visible lines

At frame 57, follow Grey Tern from the lower left marker. In [1deaf46](evidence/leader-pairs/before.png) its line crosses the one from Marsh Light. In the [new frame](evidence/leader-pairs/after.png) Marsh Light moves slightly down and right. The two strokes still come very close. Placement now checks the same trimmed segments the chart draws. A fresh caption can take the other side. A moving caption gets a smaller penalty to avoid switching sides repeatedly.

[Chromium measurements](evidence/leader-pairs/comparison.json) count each intersecting pair once per frame, including endpoint contact. Each row covers six synthetic runs of 61 frames at 100%, 125% and 150% canvas text with and without five accumulating messages.

| West Star | Pairs before → after | Frames affected | Moves | Travel in px | Jumps ≥20 px |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fixed | 161 → 157 | 126 → 126 | 375 → 375 | 6058 → 6058 | 40 → 40 |
| Drifting | 160 → 158 | 145 → 143 | 410 → 410 | 6634 → 6634 | 36 → 36 |

Ten crossings involving West Star remain. No caption disappeared, overlapped another click target or moved a marker. The independent reviewer suggested reversing motion at the symbol gap and checking small repeated movements. The unit test uses that reversal. The replay now checks move count and total travel. A stronger penalty added three large jumps in each fixed control run and was discarded.

In a separate paused game at 03:24, click a civilian, use V, K, select 00:12, Escape, V, follow the same name, then inspect with I and return with Home. [Before](evidence/leader-pairs/play-before.json) and [after](evidence/leader-pairs/play-after.json) at 1440×900 and 1280×720 preserved the clock, orders and save. [Keyboard replay](evidence/leader-pairs/keyboard.json) used Tab, Enter, ArrowDown, Enter and Escape at 1280×720 and 1152×720. These checks establish interaction continuity. They cannot establish recognition in motion or Mac frame time.

```sh
git show 1deaf46:chart-labels.js >/tmp/labels-before.js
SOURCE=/tmp/labels-before.js OUT=results/previous node tools/crossing-labels.mjs --baseline
SOURCE=/tmp/labels-before.js OUT=results/previous-drift node tools/crossing-labels.mjs --baseline --drift
node tools/crossing-labels.mjs
OUT=results/moving node tools/crossing-labels.mjs --drift
npm run build && npm run offline
node tools/crossing-watch.mjs
node tools/chart-names.mjs
npm test
```

## West Star and Grey Tern

Trace the two lines above the West Star distance at frame 58 in the drifting replay with five messages and synthetic 150% text. [Before on b59b1b6](evidence/west-star/before.png) · [After](evidence/west-star/after.png). An independent reader found the old junction looked like one forked marker and could follow both new lines. Grey Tern still passes close to the distance. Recognition during motion needs a player test.

After placing the names, the painter can move a crossing line's endpoint along its own caption edge. It checks intervening markers, heading ticks, other lines, captions and reserved areas. It keeps the original route if it cannot find a clear alternative. A heading tick or opaque panel blocks the change in the unit test.

[Paired metrics](evidence/west-star/metrics.json) cover 732 frames in twelve runs. Each geometry hash covers all marker centers, text boxes and click targets for one run. All twelve matched. The replay now records actual canvas strokes, counting the colored centerline once and excluding its thicker outline. The new instrument reproduced all baseline intersection counts.

| Metric | b59b1b6 | Candidate |
| --- | ---: | ---: |
| Pairs crossing, summed over frames | 315 | 268 |
| Frames with crossings | 269 | 240 |
| Crossings involving West Star | 10 | 0 |
| Lines entering another caption's ink bounds | 0 | 0 |
| Caption moves | 785 | 785 |
| Caption offset travel in px | 12,692 | 12,692 |
| Line endpoint travel in px | 14,450 | 17,198 |

**Cost.** The 45 rerouted strokes added 68.5 px on average and up to 122.1 px. Endpoint travel rose 19%. This could distract players as the scene changes. The synthetic markers have no heading ticks. In the actual game those ticks can prevent a reroute. The [paused game replay](evidence/west-star/play.json) and [keyboard checks](evidence/west-star/keyboard.json) repeat the 03:24 steps above. They verify interaction separately from the synthetic motion test.

```sh
git show b59b1b6:chart-labels.js >/tmp/west-before.js
SOURCE=/tmp/west-before.js OUT=results/west-before node tools/crossing-labels.mjs --baseline
SOURCE=/tmp/west-before.js OUT=results/west-before-moving node tools/crossing-labels.mjs --baseline --drift
OUT=results/west node tools/crossing-labels.mjs
OUT=results/west-moving node tools/crossing-labels.mjs --drift
npm run build && npm run offline
node tools/crossing-watch.mjs
node tools/chart-names.mjs
npm test
```

## Marsh Light and Grey Tern

[Roadmap follow-up for #102 and #2](https://github.com/bpuryear/abyss-hunters/issues/2) · [Measured pairs and frame traces](evidence/marsh-light/metrics.json) · [Chart replay](evidence/marsh-light/play.json) · [Keyboard replay](evidence/marsh-light/keys.json)

At frame 57 with five messages and 125% synthetic text, the line to Marsh Light visually joined Grey Tern’s even though their centerlines missed by 0.0048 CSS px. The painter now leaves up to two more pixels at the marker and six at the caption, retaining at least 75% of each stroke. This leaves 5.44 px between those centerlines in both runs. Compare [fixed before](evidence/marsh-light/fixed-before.png) and [fixed after](evidence/marsh-light/fixed-after.png), then [drifting before](evidence/marsh-light/drift-before.png) and [drifting after](evidence/marsh-light/drift-after.png).

Across 732 synthetic frames the instrument counts each unordered pair once per frame. For disjoint lines it takes the shortest of four distances from an endpoint to the opposite segment. The subpixel column excludes intersections. Outlines and antialiasing can still touch at larger distances.

| Version | Intersections | Additional pairs under 1 px | West Star intersections | Endpoint travel in px | Caption jumps ≥20 px |
| --- | ---: | ---: | ---: | ---: | ---: |
| b59b1b6 (prev) | 315 | 25 | 10 | 14,450 | 76 |
| 5c7239f (old) | 268 | 26 | 0 | 17,198 | 76 |
| Shorter strokes (final) | 190 | 15 | 0 | 16,403 | 76 |

All twelve geometry hashes matched main. No run added intersections, endpoint travel or caption jumps. No endpoint traveled ≥50 px out and back within 10 px of its original position on consecutive steps. Three individual runs added subpixel pairs. The initial four-pixel caption trim alone increased the total to 34 and was rejected.

A masked agent read frames 45–60 in order for each shuffled build and identified Marsh Light at (329, 295) and Grey Tern at (272, 274) in both frame 57 captures. The reader slightly preferred A, the shorter strokes. Frame 46 and frames 52–55 remained ambiguous. These observations do not establish human recognition or timing. In the separate 03:24 game replay, select a civilian, press V and K, inspect 00:12, Escape, V and follow the same name. Tab, Enter, ArrowDown and Enter select from Names. The journal and orders stayed intact.

### Player pointing study

Generate the offline study from the repository root. Use the same browser and fonts for both builds.

```sh
mkdir -p results
git show 5c7239f:chart-labels.js > results/main-labels.js
SOURCE=results/main-labels.js OUT=results/old-fixed node tools/crossing-labels.mjs --baseline
SOURCE=results/main-labels.js OUT=results/old-drift node tools/crossing-labels.mjs --baseline --drift
OUT=results/new-fixed node tools/crossing-labels.mjs
OUT=results/new-drift node tools/crossing-labels.mjs --drift
node tools/trace-study.mjs results/old-fixed results/old-drift results/new-fixed results/new-drift > results/trace.html
node tools/trace-study-check.mjs
npm run build && npm run offline
node tools/crossing-watch.mjs
node tools/chart-names.mjs
npm test
```

Open results/trace.html at 100% with a pointer and at least 760 px of space. Reload for each player. Build order is randomized. Each build presents fixed then drifting clips, Marsh Light then Grey Tern. Keep the pointer outside the chart until prompted. Point to the dot, hold briefly and click once. Save results after eight trials. No results leave the device.

Frames 45–60 run in order at 200 ms each. The cue starts at frame 57. The first point is the start of a 150 ms dwell within 3 px. A click without a dwell is flagged with held=false. The nearest dot within 12 px counts, with first-point and click errors and elapsed milliseconds recorded separately. The scripted check deliberately misses then corrects all eight clicks. **No human trials have been recorded.** Roadmap should compare matched first-point errors and times by target, motion and order, flag trials without a dwell, and reject the adjustment if errors persist or tracing slows.

## Which ship am I inspecting during the attack?

[Cold Waters at 08:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=480s) packs six names on one local chart, as recorded in [the field notes](COLD_WATERS_FIELD_NOTES.md). In Abyss, the civilian group above Sable had four names, three jobs and an exit nearby. Cutting the status text would remove clues about which ships were waiting or moving independently. The inspected contact now uses dark lettering on the cream of its selection brackets. Only the selected row gets the backing in a group. The camera subject, objective and weapon destination cannot assign the highlight.

[Before](evidence/chart-inspection/before.jpg) · [Inspecting Royal Viking Star](evidence/chart-inspection/1440-traffic.jpg) · [Back on Kelda](evidence/chart-inspection/1920-target.jpg) · [Continue after expiry](evidence/chart-inspection/1920-restored.jpg)

Two independent Astra 6.3 readers each saw one full chart. The previous reader noticed the torpedo first and found Fjord’s leader hard to follow. The new reader noticed the inspected ship first. Both identified Sable, Royal Viking Star and the shot toward Kelda. Both questioned why the torpedo icon was offset from the dashed line. The new reader also questioned whether the chart timer meant impact or report. The banner specifies report. No human speed or accuracy gain is established.

- [Before](evidence/chart-inspection/before.json) and [after](evidence/chart-inspection/after.json) matched on both save hashes and ten paired chart samples for captured label text, positions, widths, selections, orders and time. Three name clicks at 03:11 changed inspection only. Kelda’s track expired at 03:12. The traffic selection persisted through Continue.
- [Eight names](evidence/chart-inspection/eight.json) stayed available through five selections per size and an exterior round trip. [Kelda selected](evidence/chart-inspection/1440-KELDA.jpg). The 1440×900 run used 120% through Settings and 1920×1080 used 100% at double pixel density. Settings currently tops out at 120%. An initial attempt to select 150% there timed out. The combat and grouped tests use a saved 150% preference at 1920×1080 as a stress test, and 120% at 1440×900.
- [Six zoom steps](evidence/chart-inspection/dense.json) across the two sizes preserved the wreck and hit areas. Clicking the wreck in the [grouped caption](evidence/chart-inspection/1920-zoom3.jpg) opened Names with Tern still selected. The chart suite passed 82 tests. The eight-name run is separate from the synthetic crossing with five messages.

Build cb8be76e separately for the control. Run the revised scripts from the current checkout.

```sh
npm run build && npm run offline
BUILD=/path/to/control/dist/Abyss.html OUT=results/inspection-before node tools/chart-inspection.mjs --baseline
OUT=results/inspection-after node tools/chart-inspection.mjs
OUT=results/inspection-eight node tools/selected-range.mjs
OUT=results/inspection-dense node tools/wreck-label.mjs --dense
node --test --test-concurrency=2 chart*.test.js split-chart198.test.js shuttle-chart.test.js civilian-report.test.js
```
