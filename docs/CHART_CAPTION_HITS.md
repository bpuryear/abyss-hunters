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
