# Watch · two reports at 00:36

Build owns Watch for [#22](https://github.com/bpuryear/abyss-hunters/issues/22) and the [#102 history comparison](https://github.com/bpuryear/abyss-hunters/issues/102). The previous controls announced two pressed buttons for a single review time. Picking a single winner would hide the other report's relationship to the sample. Both now jump to the same reading and the outline identifies keyboard focus.

[Before](evidence/watch-pair/before.jpg) · [After](evidence/watch-pair/after.jpg) · [Baseline data](evidence/watch-pair/before.json) · [Candidate data](evidence/watch-pair/after.json)

Run `npm run build && npm run offline && node tools/watch-pair.mjs`. For the old build use `BUILD=/path/to/previous.html node tools/watch-pair.mjs --baseline` with the offline output from e83cc2d. Continue at 01:07, K, focus Tern and press Enter, focus Petrel and press Space, then Latest and reload.

At 1152×720, 1280×720 and 1440×900 Chromium kept the list at 143.19 px. Two pressed controls became zero toggles. Both named buttons kept visible focus on activation. Latest cleared the count and highlights. Reload restored the same rows. An independent Astra reviewer given unlabeled 1280 captures preferred the new count and found the shared shading subtle. This comparison did not test speech output or human recognition.

The old build also crashed after 00:24 during the interruption in `node tools/seek168.mjs`. Resolving the convoy name from the current battle restored the path through 03:24 and keyboard review. In `node --test watch-change212.test.js`, Puffin and the West order retain 21:59 across reload at 22:01. The sampled gate changes at 22:00 alongside expiry. No journal migration.

## Short screens at 120% · #102

[Before](evidence/watch-short/before.jpg) · [After](evidence/watch-short/after.jpg) · [Cleared](evidence/watch-short/cleared.jpg)

At 900×480 the Back button covered the footer and part of the second 00:36 report. An independent reviewer caught the lost focus outline here and thought 960×540 fit. Corner hit tests found that the bottom of the second report was also clipped at 960×540. The first revision exposed both rows but clipped the search outline on the right. The final layout leaves room around the search field and reduces the plot height below 580 px without changing label size or the time scale.

Continue at 01:07. Press K, /, type 00:36 and press Enter. Tab to the second result and press Space. Both actions review the same second. Escape restores the list. Escape again returns to the paused chart. At 900×480 also resize to 900×720 and back, expand and collapse the plot, use End and click the plot at 00:36. Back must remain reachable.

[Before](evidence/watch-short/before.json) had 18 failed measurements across ten affected stages. [After](evidence/watch-short/after.json) had zero failures across 20 stages at 900×480, 960×540, 1024×600 and 1152×648. The four plot clicks selected the correct second while the live clock stayed at 01:07. Both report names, keyboard focus, result count, orders and journal were checked.

Both builds and 1,384 automated tests passed. The [two desktop sizes](evidence/watch-short/desktop.json) and [1280×720 crew replay](evidence/watch-short/crew-desktop.json) passed.

**At #179, resolved in the [Open ocean replay](ARCHIVE_OCEAN.md).** A separate crew replay at 960×540 still fails the clipping check [before](evidence/watch-short/crew-before.json) and [after](evidence/watch-short/crew-after.json). The older Open ocean checkpoint still uses the legacy toolbar. The test also flags the scrollable crew record. The 05:55 sample and 06:02 return match, but this does not pass the full #102 layout requirement. Linux Chromium only. Player recognition, screen-reader speech and M2 performance remain unmeasured.

Build 66b92a2 separately and keep the standalone HTML at /tmp/watch178.html. Run these commands from the new checkout. The 960 crew command reproduces the failure on 01c9e81.

```sh
npm run build
npm run offline
BUILD=/tmp/watch178.html OUT=results/pair-old node tools/watch-pair-scale.mjs --short --baseline
OUT=results/pair-short node tools/watch-pair-scale.mjs --short
OUT=results/pair-desktop node tools/watch-pair-scale.mjs
WIDTH=1280 OUT=results/crew-large node tools/crewdesk108.mjs
WIDTH=960 OUT=results/crew-small node tools/crewdesk108.mjs
npm test
```
