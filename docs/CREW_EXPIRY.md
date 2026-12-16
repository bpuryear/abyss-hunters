# Crew decision history · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## What happened at 03:15?

New patrol → Training → Crew drill → Escape. Resume from 03:03 and let the decision run out. On the [previous chart](evidence/crew-expiry/before.jpg) both buttons disappeared without explanation. Now the [chart](evidence/crew-expiry/chart-expired.jpg) and [exterior](evidence/crew-expiry/exterior-expired.jpg) show “Drive patch window closed” in place of the buttons. The water warning stays active. At 03:21 the notice clears.

Press K, then / and search for `patch window closed`. The drill includes two separate incidents, at 01:33 and 02:57. Each has an 18-second window. The [Watch result](evidence/crew-expiry/chart-review.jpg) shows 03:15 and 01:51 in that order. Select the first row. Review reads 03:15, the header says 00:06 earlier, and the paused time remains 03:21. Latest clears the filter and returns to 03:21. Escape returns to play.

[Previous run](evidence/crew-expiry/before.json) · [Revised run](evidence/crew-expiry/replay.json). Chromium used the 960×600 chart at 120% and the 1280×720 exterior at 100%, advancing the browser clock under test control. Both retained the helm orders and saved data.

## Review findings

The first implementation [put the matches behind Back](evidence/crew-expiry/covered.jpg). Even though Enter worked, the compact row failed the pointer hit test. Scrolling the history on search focus fixed the hit but pushed the age of the selected record offscreen. The final layout keeps that header visible while scrolling the crew record. At 960×600 the depth graph scrolls out of view to make room for the results. Scroll back up to see it.

Independent review found the live notice small and separated from the water warning. Recognition by unfamiliar players and screen-reader announcements remain unverified.

## Save and replay

A review frame captures the event only if the choice was still pending after the last second’s inputs. Live play and journal reconstruction sample the same boundary. Opening Watch merges the timestamped events into the displayed history. It leaves the simulation log and save format unchanged.

| Decision at 03:03 | Watch after restoring 03:16 | Live notice at 03:16 |
| --- | --- | --- |
| No response | 03:15, 01:51 | Drive patch window closed |
| Skip | 01:51 | None |
| Patch | 01:51 | Patch work in progress |

[Previous saves](evidence/crew-expiry/saves-before.json) · [Revised saves](evidence/crew-expiry/saves.json). Each manual journal matched its previous bytes. Unit tests also cover the last possible input at 03:14, a new incident displacing an old notice and a boat without kits. The timeout regression checks the visibility of the actual buttons separately from the notice that replaces them.

Production and offline builds passed, as did 1,381 automated tests, seven keyboard timeout cases and four existing Watch search replays.

## Reproduce

Use the offline build from 006755a as /tmp/expiry-before.html. From the revised checkout with Chromium and npm dependencies installed, run

```sh
npm run build && npm run offline
for test in crew-expiry crew-expiry-save; do
  BUILD=/tmp/expiry-before.html OUT=results/$test-before node tools/$test.mjs --baseline
  OUT=results/$test-after node tools/$test.mjs
done
node tools/crew-timeout.mjs
node tools/watch-search.mjs
npm test
```
