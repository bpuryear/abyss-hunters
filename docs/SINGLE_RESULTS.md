# Single battle results · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

Can I tell what happened before touching the timeline, then go back one second without changing a save?

The first screen names the outcome, cause, remaining resources and assignment and exit results separately. A safe return can still mean an abandoned assignment. Single battles leave the campaign unchanged. The Review control opens the chart, mission and crew records, watch log and second-by-second retry. The final cause stays visible while scrubbing. Escape stops playback and returns to the summary. Reopening keeps the selection.

## Replay evidence

Linux Chromium 156, offline HTML. The [baseline](evidence/single-results/before.json) at c351e38 opened on a button with chronology already expanded. The [crew result before](evidence/single-results/crew-before.jpg) and [after](evidence/single-results/crew-result.jpg) show the same 04:21 loss. The first revision clipped the focused Retry button or the heading at 960×600 and 120% text. Moving the route and duration into the disclosure heading freed room for the controls.

| Case | What to check |
| --- | --- |
| [Crew and Long patrol](evidence/single-results/retry.json) | Neutral title focus, no initial or expanded overflow at 960×600 and 120%. Select [04:20](evidence/single-results/crew-selection.jpg) or 119:59, close, reopen, retry paused and restart at 00:00. Stored values stay identical. The [two-hour result](evidence/single-results/long-result.jpg) separates the 22:00 assignment expiry from the final timeout. |
| [Storm before](evidence/single-results/storm-before.json) and [after](evidence/single-results/storm.json) | Keep 07:03 storm loss visible during review. Retry 07:01 paused. Check manual and campaign values at 960×600 with 120% text and at 1152×720 and 1440×900 with default text. |
| [Interrupted hold](evidence/single-results/hold.json) | Timeout and successful return at 960×600 and 120%. Replay 16:11 to the eight seconds lost at 16:16. Pause, resume and close during playback. Check that time stays put while closed. |
| [Crew transfer](evidence/single-results/crew.json) | At 1280×720 switch between Mission and Crew at 03:19. Select 03:03 and retry before Stores. Workshop is still active and the manual journal is intact. |

Candidate three exposed an intermittent failure at 1152×720. The slider was visible before the browser delivered the disclosure event. Two immediate left arrows produced no announced time. The final build binds the controls when the open attribute changes. Three consecutive storm runs across the three sizes produced byte-identical reports without any extra delay. [Keyboard focus at 07:01](evidence/single-results/storm-focus.jpg).

The eight deadline fixtures include a one-second wait in a closed exit. The old script expected only the traffic event. It now verifies the wait and traffic together and still requires the exact timestamp and 11 seconds lost.

## Reproduce

Use the c351e38 offline build for the two baseline runs. The reports include build hashes. Set CHROME to override /usr/bin/chromium.

```sh
npm test
node tools/deadline-check.mjs
npm run build
npm run offline
for test in single-debrief loss-review
do
  BUILD=/tmp/single-before.html OUT=results/$test-before node tools/$test.mjs --baseline
  OUT=results/$test node tools/$test.mjs
done
WIDTH=960 HEIGHT=600 OUT=results/hold node tools/hold85.mjs
OUT=results/crew node tools/review109.mjs
```

The two-hour case starts from a stored journal. It provides no continuous runtime or hardware performance measurement. Historical browser scripts that wait for a visible timeline on arrival now need to open Review. First-time human comprehension and M2 performance remain untested.

## Pilot transfer and an outstanding clock defect

Independent run on the third candidate, build hash 7bb69ba6b32899320fc6b75f5ceaab8442210fb29c2395644df4e79dea1ca5e8. At 960×600 with 120% text, use New patrol, Training, Dispatch, Pilot transfer, Watch A. Stay east and resume at 32×. The [21:44 win](evidence/single-results/pilot-win.jpg) gave four choices. Open Review, go to the start on the slider and Tab to [Retry](evidence/single-results/pilot-retry.jpg). The heading and focus ring remained visible. Close Review and choose Other watch. Watch B opened paused at 10:43 with an ETA of 20:07. Storage held only options.

The older [chart at departure](evidence/single-results/pilot-clock.jpg) displays only a slash where the clock belongs, even though the element contains 10:43 / 22:00. The full-width toolbar and sidebar still appear on this drill. The result screen change leaves that in-play #102 defect open.
