# Timed crew decisions · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## Space and Enter

New patrol → Training → Crew drill → Escape starts on the paused 03:03 chart. Open Stations, then use Shift+Tab from Close once for Skip or twice for Patch. With Stations closed, start on the Stations button and use Tab six times for Patch and seven times for Skip. On the exterior the closed path takes five and six presses.

The [previous build](evidence/crew-choice/before.jpg) resumed the clock on all four Space attempts and left the choice pending. Enter made the choice but dropped focus to the page in all four cases. The [revised build](evidence/crew-choice/patch.jpg) lets the button handle Space. Once the decision is made, Stations has visible focus. The clock stays paused, the requested heading, speed and depth remain 036°, 9 kn and 38 m, and the player can see the consequence.

[Previous activation replay](evidence/crew-choice/activation-before.json) · [Revised replay](evidence/crew-choice/activation.json). The eight cases alternate the initial Stations state across both keys, both choices and both views. These checks use Chromium at 960×600 and 120% text.

## Timeout during play

Run the clock from 03:03, focus a choice and let it expire. At 03:14 there is one second left. At 03:15 focus returns to Stations or, with a panel open, to Close. The game continues to 03:16 without changing helm orders or saved data. Focus stays on Rate or Support when that control was in use instead.

The first revision placed focus on Close even when it was above the visible area. A 960×480 replay scrolls Chart tools to the bottom and confirms the [focused button is visible](evidence/crew-choice/tools.jpg) after expiry. This test sets the scroll offset directly. Playwright advances the browser clock in one-second steps.

[Previous timeout replay](evidence/crew-choice/timeout-before.json) · [Revised replay](evidence/crew-choice/timeout.json). The baseline records focus without requiring the corrected destination.

## Held keys and recovery

The [save replay](evidence/crew-choice/save.json) sends three keydown events before release, saves from the pause menu, decodes the journal, reloads and continues. Each journal has one new input at second 183. Patch with Space matches J byte for byte, leaving one kit. Skip with Space matches Enter and retains both kits. The four widths are 1150, 1151, 1152 and 1920 at 720 px height and 120% text. This test sets initial focus directly to isolate repeat handling.

Independent review found that expiry leaves the current water warning visible without an explicit explanation that the choice has closed. This change covers the shared patrol layout at widths of at least 960 pixels. The narrower layout and screen-reader announcements remain unverified.

## Reproduce

Use the offline build from ec4fc24 as /tmp/choice-before.html. From the revised checkout with dependencies and Chromium installed, run

```sh
npm run build && npm run offline
for test in crew-choice crew-timeout; do
  BUILD=/tmp/choice-before.html OUT=results/$test-before node tools/$test.mjs --baseline
  OUT=results/$test-after node tools/$test.mjs
done
node tools/crew-choice-save.mjs
npm test
```

## Flooding after Skip

In Training → Crew drill, dismiss the opening sheet with Escape. Choose Skip with Enter at 03:03 or let eleven game seconds pass, pause and choose Skip with Space at 03:14. Skip keeps the patch available. The leak continues. On a31b33d the acknowledgment replaced the water warning in all eight paused checks. The new hint puts the live warning first and the acknowledgment below. The clock still shows Paused.

| Replay | Before | After |
| --- | --- | --- |
| 800×600 at 120%, chart, 03:14 | [Receipt alone](evidence/crew-warning/before-800-late-chart.jpg) | [22% rising and breach warning](evidence/crew-warning/after-800-late-chart.jpg) |
| 1280×720 at 100%, V for exterior, 03:03 | [Receipt alone](evidence/crew-warning/before-1280-early-exterior.jpg) | [17% rising](evidence/crew-warning/after-1280-early-exterior.jpg) |
| Stations → Chart tools → W1, 03:14 | [Placement alone](evidence/crew-warning/before-800-14-plot.jpg) | [Warning and placement](evidence/crew-warning/after-800-14-plot.jpg) |

[Baseline](evidence/crew-warning/before-report.json) and [candidate](evidence/crew-warning/after-report.json) cover both times and both views at each size. All eight candidate checks kept the warning and receipt on two lines clear of the helm, clock and Stations. Focus returned to Stations after Skip. Escape from placement restored the receipt. Space resumed play and cleared the receipt. Orders and storage stayed unchanged through the view checks. The unit test also checks both journal round trips.

An independent agent tried Stations, resizing, Tab, Shift+Tab, K, Escape and Space on the first fix. [Rerunning that path on the final build](evidence/crew-warning/independent-path.json) showed 8 px clearance with Stations open at 800×600 and 960×540. The last menu rows needed scrolling but Tab reached Patrol menu. The reviewer flagged possible confusion between “Patch saved” and a journal save. This change keeps the established wording. Linux Chromium with a controlled clock does not measure human recognition or Mac performance.

Build the baseline separately from a31b33d and keep its offline file at /tmp/crew-before.html. On the candidate run

```sh
npm run build && npm run offline
BUILD=/tmp/crew-before.html OUT=results/crew-warning-before node tools/crew-warning.mjs --baseline
node tools/crew-warning.mjs
node tools/crew-expiry-choices.mjs
node tools/crew-expiry-save.mjs
WIDTH=800 node tools/convoy-waypoint.mjs
npm test
```
