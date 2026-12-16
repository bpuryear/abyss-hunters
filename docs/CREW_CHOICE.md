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
