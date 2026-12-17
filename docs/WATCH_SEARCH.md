# Find an earlier Watch report

Build owns Watch for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). Press K and then / or click Find report. Type part of a name, a source such as Visual, or a time. Combine terms in any order. Results stay newest first. Enter reviews the first match. Tab moves through individual results. Esc clears the search within Watch, and Latest clears it and returns the depth record to the live sample. Closing Watch discards the query.

Search covers retained reports and public schedule changes already linked to a delivery. A matching change appears at its original time for review. Clearing search restores the link under the delivery. The saved log stays unchanged.

## Finding the first Skeld entry at 03:24

[Original](evidence/watch-search/before.jpg) · [Name search](evidence/watch-search/1152-name.jpg) · [Time search](evidence/watch-search/1152-oldest.jpg) · [Empty results](evidence/watch-search/1152-none.jpg)

[Before](evidence/watch-search/before.json) and [after](evidence/watch-search/after.json) used the same [public patrol](CROSSING_WATCH.md) in Linux Chromium at 1152×720 then 1440×900. With the 908fbd9 build the forward keyboard path from the time slider took 11 Tabs and Enter. On the revised build, / followed by 00:12 and Enter reaches the report directly when the timestamp is known. Searching Skeld instead shows both reports and the intervening expiry. These are automated paths, without human task-time or preference measurements.

An independent Astra reviewer spotted the first candidate moving the search box when fewer rows matched. The list now keeps its opening height while filtering. Across eight captures per size the input stayed at y=362.06 and y=389.06 CSS px respectively. Another reader identified that newest-first ordering was unclear while typing. The filtered footer now states the order and how to clear the query. The panel still covers part of the chart and can be moved or expanded.

## Replay

Run `npm ci`, `npm test`, `npm run build` and `npm run offline`. Use a separate OUT directory for each browser script. The test reports include the SHA-256 of the standalone game.

- `BUILD=/path/to/908fbd9.html OUT=results/search-before node tools/watch-search.mjs --baseline` checks the original path.
- `OUT=results/search-after node tools/watch-search.mjs` checks five Visual reports, mixed case, no matches, shortcut isolation, clearing from the field and a result, focus, helm, rate and the manual journal.
- `OUT=results/search-pair node tools/watch-pair.mjs` checks the two 00:36 reports and their filtered count.
- `OUT=results/search-earlier node tools/earlier212.mjs` checks [the linked change](evidence/watch-search/earlier.json) at 119:59.
- `OUT=results/search-crew node tools/crewdesk108.mjs` checks the held crew record and clipping. `OUT=results/search-route node tools/crossing-watch.mjs` checks the camera and Watch return path.

## Interface size follow-up for #102

The [roadmap review of #111](https://github.com/bpuryear/abyss-hunters/pull/111#issuecomment-7758041078) reproduced fixed-size text. At 1152 × 720 and 1440 × 900, [main 9f1ca13](evidence/watch-scale/before.json) used 14 px for the input, 12 px for its count and 14 px for the report body at both settings. The comparison uses Settings → Interface size before continuing, then K and / on the 03:24 checkpoint. The [original view](evidence/watch-scale/before.jpg) shows five Visual matches at 120%.

Run `node tools/watch-search.mjs` against the new offline build. For 9f1ca13 use `BUILD=/path/to/old.html OUT=results/fixed node tools/watch-search.mjs --fixed-type`. That mode asserts the old failure. The older `--baseline` option is for the pre-search version.

The first relative-size change failed a second replay. After reviewing both 00:36 reports, clearing the filter brought back “Newest first” beside the longer heading. The field wrapped and moved 293.47 px left at both desktop sizes. Reducing the field share and spacing keeps that state on one line. Run `node tools/watch-pair-scale.mjs` to check both focus outlines, hit areas, clear and return. The smaller type elsewhere in the Watch panel still needs review. Human reading time and screen reader output remain unmeasured.

[Four search replays](evidence/watch-scale/after.json) measured 14 / 12 / 14 px at 100% and 16.8 / 14.4 / 16.8 px at 120% for field, count and row text. [Visual](evidence/watch-scale/1152-120-visual.jpg) returned five rows, Skeld three and 00:12 one. Enter on Skeld selected 03:24. With [zero matches](evidence/watch-scale/1152-120-none.jpg), Enter kept focus in the field and Escape restored all ten reports. The [failed wrap](evidence/watch-scale/wrapped.json) is retained alongside the [final pair replay](evidence/watch-scale/pair.json) and [cleared filter](evidence/watch-scale/pair.jpg). A 31% field also clipped the long unmatched query. The final 33% field uses tighter heading spacing and passed both replays.

## Historical review and return to play

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks players to distinguish the historical cursor from the active patrol. At 570e651 both the newest sample and an older one said “Review”. “Close” gave the playback state but omitted the return time. Compare the same [previous](evidence/watch-return/before.jpg) and [revised](evidence/watch-return/after.jpg) 00:12 report on the 03:24 patrol.

In Watch, Latest returns the cursor to **Now**. Selecting a past report gives its age in the header and its timestamp beside the sampled depth. The slider's accessible value includes both clocks. The bottom button names the patrol time and what happens on return. Escape clears a pending search first.

- [Before](evidence/watch-return/before.json) and [after](evidence/watch-return/after.json) at 1152 × 720 and 1440 × 900, 100% and 120%. At 00:12 the new header reads 03:12 earlier. Returning to Latest clears that cue. All four paused routes preserved the 03:24 patrol and original journal.
- [Running chart](evidence/watch-return/running.jpg) and [clock samples](evidence/watch-return/live.json). At 1280 × 720 the replay advanced to 03:26, selected 00:12 and held for two seconds of controlled browser time. Escape returned at 4×. In a separate run the return button continued Next event at 32×. Both advanced to 03:28 with the same helm orders. An independent Astra playtest supplied the initial reproduction.

Run `node tools/watch-search.mjs` after building the offline file. For the comparison use `BUILD=/path/to/570e651.html OUT=results/old-watch node tools/watch-search.mjs --before-return`. Run `node tools/watch-return.mjs` for the two accelerated paths. These checks verify visible and accessible labels, focus and clock behavior. Speech output and time to recognize the historical view remain open.

The [exterior review](evidence/watch-return/exterior.jpg) and [camera return](evidence/watch-return/exterior.json) used `node tools/crossing-watch.mjs`. At both widths the historical cursor left all eight public label centres unobstructed when the chart returned. Puffin retained its screen position. Only the explicit follow control changed the camera subject.

## Escape from Back and the dialog background · #102

At d3ed6c0, searching 00:12 at 4× and pressing Escape with Back focused immediately resumed play. Clicking the heading before Escape also dismissed the filtered history. Both focus targets were outside the section handling search shortcuts.

Reproduce from the 03:24 checkpoint with K, /, 00:12, Enter and Tab. The Back button has focus. Press / to edit the existing query or Escape to clear it. Keep the selected sample at 00:12 and the patrol at its original time. A separate Escape returns to play. Enter on Back is still a direct exit.

[Before](evidence/watch-escape/before.jpg) · [After](evidence/watch-escape/after.jpg) · [Cleared at 120%](evidence/watch-escape/cleared.jpg)

An independent replay at 1280×720 used a controlled clock. In the [previous build](evidence/watch-escape/live-before.json) the patrol advanced from 03:26 to 03:28 in 500 ms after the first Escape. The first revision held the clock but scrolled the selected report out of view. The [revised replay](evidence/watch-escape/live-after.json) checks the held time, result count and return to 4×. The paused comparison checks the selected row stays under the pointer hit test after clearing, plus repeated Escape keydown, explicit Back, restored focus, the next Orders screen and unchanged helm and journal. [Before](evidence/watch-escape/search-before.json) · [After](evidence/watch-escape/search-after.json)

Build the older standalone HTML at d3ed6c0 separately. Copy it to /tmp/watch177.html and run from the updated checkout.

```sh
npm run build
npm run offline
BUILD=/tmp/watch177.html OUT=results/back-before node tools/watch-search.mjs --before-back-keys
BUILD=/tmp/watch177.html OUT=results/live-before node tools/watch-back-live.mjs --baseline
node tools/watch-search.mjs
node tools/watch-back-live.mjs
node tools/watch-return.mjs
npm test
```

Both builds and 1,383 tests passed. All four paused cases (1152×720 and 1440×900 at 100% and 120%) kept the selected row visible. [4× and Next event](evidence/watch-escape/return.json) both returned at the held clock and advanced to 03:28. The baseline mode for watch-search asserts the old behavior. The live baseline records an expected loss. Linux Chromium only. No measurements of human recognition time, speech output or Mac performance.

## Finding a linked change at 119:59

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [Before on cbc95ab](evidence/late-watch/before.json) · [After](evidence/late-watch/after.json)

Resume the [stored 119:59 journal](evidence/watch-search/earlier.json). Change speed from 0 to 1 kn. Escape, then Tab from the rate control onto the chart. Press = and Right, V, K, / and search for **27:15 Puffin**. Press Enter.

| Watch search | Previous | Revised | Back on chart |
| --- | --- | --- | --- |
| 1280×720, 100% | [No matches](evidence/late-watch/1280-before.jpg) | [Review 27:15](evidence/late-watch/1280-after.jpg) | [119:59](evidence/late-watch/1280-return.jpg) |
| 960×540, 120% | [No matches](evidence/late-watch/960-before.jpg) | [Review 27:15](evidence/late-watch/960-after.jpg) | [119:59](evidence/late-watch/960-return.jpg) |

The original revision is 92:44 old. The original run retained 32 reports and one attached change. The Bergen approach below now brings this fixture to 34 searchable records. Search for **Cargo delivered** to review the delivery at 57:16. Searching **27:15 delivered** finds nothing because the timestamp and text belong to different events. Escape clears the query but keeps the selected depth sample. Latest returns to 119:59. Escape with no query closes Watch. V returns to the chart.

The test compares the paused chart canvas PNG hashes before and after the trip, checks map focus and all three orders, and compares the stored manual journal byte for byte. This exercises a late save. Continuous two-hour rendering, Mac performance and human search times remain unverified.

```sh
BUILD=/tmp/cbc95ab.html OUT=results/late-before node tools/late-watch-chart.mjs --baseline
npm run build && npm run offline
OUT=results/late-after node tools/late-watch-chart.mjs
OUT=results/late-delivery node tools/earlier212.mjs
OUT=results/late-search node tools/watch-search.mjs
```

The [independent compact replay](evidence/late-watch/first-pass.json) found that a first pass still buried the change when the delivery also matched. The [same replay on the revised build](evidence/late-watch/recheck.json) found seven Puffin results and three cargo results, including the 27:15 revision in both. The query temporarily replaces the matching disclosure with a chronological result. Clearing the query removes that temporary row, so the selected sample can remain visible in the graph without a highlighted report.

## Keyboard focus at the first and last crew changes

In the archived Open ocean save, press K with Watch focused. Tab to Previous. Press Enter three times to review 05:55, 05:53 and 04:15. Tab to Next and press Space twice to review 05:53 and 05:55. The last crew change still happened four seconds before the held patrol clock. Only Latest should return this review to 05:59.

| Endpoint | Main at `7a0867f` | Focus on review slider |
| --- | --- | --- |
| First at 04:15, 960×540, 120% | [Before](evidence/watch-crew-focus/960-prev-before.jpg) | [After](evidence/watch-crew-focus/960-prev-after.jpg) |
| Last at 05:55, 1280×720, 100% | [Before](evidence/watch-crew-focus/1280-next-before.jpg) | [After](evidence/watch-crew-focus/1280-next-after.jpg) |

[Baseline](evidence/watch-crew-focus/before.json) lost focus to the page body at all four endpoints and omitted the destination time from all ten accessible names. The baseline harness refocused the slider after recording each loss. [Replay](evidence/watch-crew-focus/after.json) checks the focused element, visible focus state and center hit at each step. On intermediate steps the same button remains focused. Independent review recommended the slider at either limit because repeated Enter on the opposite button could reverse the player's last action.

After the last change, press / and type **no-such-record**. Escape clears the empty search. Shift+Tab back to Latest, Enter, then Escape restores Watch focus. The script compares pause, clock, three orders and the saved journal after each crew jump and again on return.

```sh
BUILD=/tmp/7a0867f.html OUT=results/crew-before node tools/watch-crew-focus.mjs --baseline
npm run build && npm run offline
OUT=results/crew-after node tools/watch-crew-focus.mjs
# With Orca running on the same accessible Linux desktop
OUT=results/crew-speech node tools/watch-crew-focus.mjs --speech
```

Orca 48.1 on Linux with Chromium at 1152×720 used Enter on Watch. The [original speech log](evidence/watch-crew-focus/orca-before.json) omitted the destination on both buttons. In the [revised log](evidence/watch-crew-focus/orca-after.json), Orca announces “Previous crew change at 05:55” and “Next crew change at 05:53” on arrival. Both slider announcements give the reviewed time, age and held clock. The excerpts cover first Previous focus through the last Next activation.

Speech still repeats the time at both limits. On the way forward Orca announces the new Next destination before the selected sample. Independent review flagged that suppressing the whole readout while the slider is focused could also silence depth updates. The shipped change preserves the existing readout. Human comprehension, VoiceOver and NVDA remain unverified.

## Bergen approach in Watch

The [08:41 stop](PATROL_SHELL.md#alert-priority-during-chart-work) used to disappear from history. Watch now derives the approach from consecutive public samples. It reports proximity, without implying that the exit closed or the clock paused. Normal play and Next event produce the same entry. The original journal and rolling log stay unchanged.

At 08:10 search **08:41 Bergen**. No match should appear yet. Press Escape twice, then N. At the 08:41 stop press K, /, enter the same search and press Enter. After another eleven seconds, save from the pause menu, reload and repeat. Watch selects 08:41 and says the patrol is paused at 08:52.

| 1440×900, 120% | Before | After |
| --- | --- | --- |
| Search after reload | [No matches](evidence/bergen-watch/before.jpg) | [One report, 11 seconds earlier](evidence/bergen-watch/after.jpg) |

On [ca5837b](evidence/bergen-watch/before.json) the search missed all nine checks at or after the approach. The [revised replay](evidence/bergen-watch/after.json) found one result each time at 1280×720, 1440×900 and 1920×1080. All three early searches stayed empty. The [independent pointer replay](evidence/bergen-watch/pointer.json) returned to the [6.48 km measurement and water warning](evidence/bergen-watch/return.jpg) with map focus intact.

Independent review flagged false arrivals across missing samples. Tests cover that gap, an initially nearby vessel, departure and return, coincident crew reports, and replay of the exact 08:52 journal. The [119:59 save](evidence/bergen-watch/late.json) has a different approach at 07:56. Its 27:15 cargo revision and 57:16 delivery remain searchable. Both desktop return charts matched their panned canvas hashes. These are Linux Chromium replays, with no human find-time measurement.

```sh
BUILD=/tmp/ca5837b.html OUT=results/bergen-before node tools/bergen-watch.mjs --baseline
npm run build && npm run offline
node tools/bergen-watch.mjs
node tools/late-watch-chart.mjs
npm test
```

## Predicting the Watch exit

[Roadmap follow-up to #204](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7773907467) asked whether a player could tell what Back would do. The report describes 08:41. The boat is at 08:52. Latest returns to the newest sample inside Watch. Back leaves Watch. Keep the current Back wording and a single patrol clock pending player evidence.

### Shuffled predictions

The facilitator used the same 08:52 manual journal (checksum 63935589) for each trial. Two fresh Astra 6.3 readers saw one unlabelled capture each at 1440×900 with 120% text. Each prediction was entered before the replay left Watch. Neither reader saw the outcome or the other answer. [Responses and measured exits](evidence/watch-exit/predictions.json)

| Trial | Report | Boat | Predicted after 250 ms | Observed |
| --- | --- | --- | --- | --- |
| [A](evidence/watch-exit/A.jpg) | 08:41 | 08:52 | 09:00, moving at 32× time | 09:00 |
| [B](evidence/watch-exit/B.jpg) | 08:41 | 08:52 | 08:52, still paused | 08:52 |

Reader A noted that the arithmetic assumes minutes and seconds. Neither missed the exit mode. These are two model readings of still frames. They do not establish human recognition or interaction speed. If players identify both times but miss the rate, compare an action-first label on the existing button.

### Reproduction

Run the ordinary matrix for regression coverage. For a facilitated session use a fresh output directory for each participant. Show only the requested capture, ask the printed questions and enter the answer without identifying the mode. The runner waits for a prediction before advancing and writes both outcomes to report.json. The starting mode is randomized, so the letters can reverse.

```sh
npm run build && npm run offline
OUT=results/watch-exit node tools/bergen-watch.mjs
OUT=results/watch-reader-01 node tools/bergen-watch.mjs --study
```

### Regression results

[Chromium replay](evidence/watch-exit/replay.json) on 9c95349 at 1280×720 (100%), 1440×900 and 1920×1080 (120%). In all three paused runs, [Latest](evidence/watch-exit/latest.jpg) cleared the query, restored the original report rows in order, showed Now 08:52 and focused the slider. Enter on Back left the patrol paused.

Independent review found that testing Escape alone could miss a broken Back button. The final matrix also clicks Back directly with the search active. All 12 exits preserved orders and the exact manual journal. In all six keyboard cases the first Escape restored the list, left the 08:41 sample selected and held the patrol at 08:52 through 500 ms. The second Escape or a direct click returned at 08:52. Advancing the controlled clock by 250 ms yielded 09:00 in all six running cases and 08:52 in all six paused cases. Build, offline export and 1,403 unit tests passed. No production code changed.

## Held time and pending depth

[Roadmap #214](https://github.com/bpuryear/abyss-hunters/issues/214) follows first-use sessions on 745cd20. The comparison here uses 582d01f, which also includes the camera and helm fixes. Watch temporarily holds the patrol. The background clock retains elapsed time and the selected rate. Back says exactly what will happen. The pause control and Quick prompt return when Watch closes.

| Watch entry | Before | Revised | Clock after Back |
| --- | --- | --- | --- |
| Quick at 1× | [Running and Space to pause](evidence/watch-held/before-quick-held.jpg) | [Held at 00:01](evidence/watch-held/final-quick-held.jpg) | 00:02 after one second |
| Paused Bergen | Paused control behind Watch | Stay paused | 08:52 after one second |
| Bergen at 32× | Running | Resume at 32× | 09:00 after 250 ms |
| Next event | [Running and N to stop](evidence/watch-held/before-next-held.jpg) | [Water 19% rising](evidence/watch-held/final-next-held.jpg) | 09:00 after 250 ms, still seeking |

The [original clock run](evidence/watch-held/before-report.json) had six conflicting prompts or controls across four cases. In the [independent revised run](evidence/watch-held/final-report.json) none remained. Press K, wait one second, move Watch left, wait another second and use Back. Time stayed fixed inside Watch. Testing used controlled browser time, Quick at 1440×900 and Bergen at 1920×1080 with 120% text. Independent review caught a leftover outline above Stations in the first revision and verified its removal.

### Which depth belongs to which second?

Restore the 08:52 Bergen save with checksum 63935589. Open Depth, step right from 38 to 59, then Escape and K. The [previous Watch](evidence/watch-held/before-pending.jpg) said Ordered 38 m. The [revised Watch](evidence/watch-held/final-pending.jpg) says Pending 59 m. The graph describes its last recorded sample. Search for 08:41 Bergen and press Enter. That [earlier report](evidence/watch-held/earlier.jpg) retains its 38 m order. Latest clears the query and focuses the slider at 08:52 with the pending order.

Repeat at 80 m, reverse to 38 and set 80 again. Advance one second. At [08:53](evidence/watch-held/sample.jpg) the boat has reached 39 m and the graph records the 80 m order. Reloading the original manual save restores 38 m. The report count and manual bytes stayed unchanged during the paused edits. The new UI combines jumps that point to the same sample. Expand hides the side-switch button.

A version 9 save retained separate jumps to 01:01 and 01:45. An independent reviewer identified another case where hiding the document pauses the game during Watch. A synthetic visibility change left the original Back button promising to resume even though the patrol stayed paused. The revised button changes to Stay paused. Native tab switching remains unverified.

[Original depth replay](evidence/watch-held/depth-before.json) · [Revised depth replay](evidence/watch-held/depth-final.json). The two viewport and text settings were 1280×720 at 100% and 1440×900 at 120%. The recorded frames include actual speed only. Historical speed orders would require collecting the accepted target at sample time during play and journal reconstruction. Current orders cannot establish an earlier request.

Run with a saved 582d01f offline file and a current build. The checks use Linux Chromium. First-use player comparisons, screen reader playback and Mac performance remain open.

```sh
BUILD=/path/to/582d01f.html OUT=results/clock-before node tools/watch-held-clock.mjs --baseline
BUILD=/path/to/582d01f.html OUT=results/depth-before node tools/watch-depth.mjs --baseline
node tools/watch-held-clock.mjs
node tools/watch-depth.mjs
```

## Reports before crew

[#214](https://github.com/bpuryear/abyss-hunters/issues/214) · [Original](evidence/report-priority/before.jpg) · [Rejected columns](evidence/report-priority/grid.jpg) · [Revised](evidence/report-priority/open.jpg) · [07:30](evidence/report-priority/past.jpg)

At 08:52 with crew history available, Watch now opens with reports above the depth graph. The selected second, flooding and crew changes remain on the same screen. A wider two-column trial exposed six complete reports at 1280×720 with 120% text, but the reviewer lost both exits, Sable and part of the water warning. The same Astra reviewer confirmed the revised stack kept 07:13 readable. The shorter graph makes small changes harder to see and scrolling for older reports may be easy to miss.

| Viewport | Text | Complete rows on 4c877be | Revised |
| --- | --- | --- | --- |
| 1280×720 | 100% | 2 | 4 |
| 1280×720 | 120% | 1 | 3 |
| 1440×900 | 120% | 5 | 5 |
| 1920×1080 | 100% | 7 | 7 |

The keyboard path from the slider to search grew from three to seven forward Tabs in this save. The slash shortcut still takes one key. Keeping the timeline next to crew controls lets players reach previous and next changes without crossing a potentially long report list.

[Baseline data](evidence/report-priority/before.json) · [Revised data](evidence/report-priority/after.json). Build with `npm run build && npm run offline`, then run `node tools/report-priority.mjs`. For comparison use `BUILD=/path/to/4c877be.html OUT=results/before node tools/report-priority.mjs --baseline`. The script loads the same saved patrol in Linux Chromium and checks report rows at both edges by hit testing. Search 08:41 Bergen, clear with Escape, pick 07:30 (5% water versus 19% now), return to Latest and check both crew directions. The 1440×900 run also shrinks to 1280×720 and restores while filtered. These are scripted results and agent critique. Human timings and Mac testing remain open.

## Speed at the selected second

[#214](https://github.com/bpuryear/abyss-hunters/issues/214) · [Before](evidence/watch-speed/before.jpg) · [Pending](evidence/watch-speed/pending.jpg) · [Earlier](evidence/watch-speed/previous.jpg) · [Reload](evidence/watch-speed/reload.jpg)

Watch takes the speed target from the same simulation sample as actual speed. It omits a matching target. Inputs received at that second follow the sample, so the last reading can show a pending change. Earlier readings never consult the helm. The journal already records the inputs needed to reconstruct each target. The speed target is the current simulation order, which can also change automatically.

In Quick at 00:10, the boat was making 14.0 kn toward 24 kn. Changing the order to 16 while paused left actual speed unchanged. At 00:11 the reading showed 14.5 kn and Order 16 kn. Returning to 00:10 showed Order 24 kn. Saving and reloading preserved the 00:11 and 00:09 readings and produced an identical save on both builds. An archived v9 stop also reproduced the original journal byte for byte.

[Baseline](evidence/watch-speed/before.json) · [Revised](evidence/watch-speed/after.json). After building the offline HTML, run `node tools/watch-speed.mjs`. Repeat with `BUILD=/path/to/acd7af1.html OUT=results/speed-before node tools/watch-speed.mjs --baseline`. The scripted run used Linux Chromium at 1440×900 and 120% text. All nine readings fit on one line with at least 54 px before Latest. In a separate [1280×720 report](evidence/watch-speed/bergen.jpg), an independent Astra reader correctly read 5 kn actual and 9 kn ordered at 07:30, but noted the small type and implicit actual label. Human readability and Mac checks remain open.

## Keyboard focus after a replacement

[Roadmap’s #214 replay](https://github.com/bpuryear/abyss-hunters/pull/217#issuecomment-7779583632) starts with the 08:52 Bergen save. Order 59 m, run one second and pause. Change to 40 m, run another second and pause. In Watch step back to 08:53, Tab to **Replaced 08:54** and press Enter. Repeat with 50 m.

On 5ec9c1b all four jumps moved the reading to 08:54 but left focus on the document body. The [40 m jump](evidence/watch-replaced/1440-40-after.jpg) now focuses **Reached at first sample**. The [50 m jump](evidence/watch-replaced/1920-50-after.jpg) focuses **First sample** while **Not yet reached** is disabled. Each has one active destination. [Tab still reaches the previous crew change](evidence/watch-replaced/1440-40-tab.jpg). Escape leaves the clock paused at 08:54 with the original helm settings and unchanged save bytes.

[Baseline](evidence/watch-replaced/before.json) and [fixed replay](evidence/watch-replaced/after.json) cover 1440×900 at 120% and 1920×1080 at 100% in Linux Chromium. Run `npm run build && npm run offline && node tools/watch-replaced.mjs`. To compare, supply the earlier offline file via BUILD, a separate OUT directory and `--baseline`. The runner checks the visible outline after frame callbacks and the next control by element identity. Screen reader output and native Mac behavior remain untested.
