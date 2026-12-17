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

### Speed during a held event

For #102 and #214, restore Petrel's impact at 00:36, open Watch with K, then press Escape. Before pressing Space the player should know which speed will resume. [Before](evidence/held-time/before.jpg) at 1440×900 and 120%, 32× began at x=1508. Now the time bar uses the existing cycle button when the row of six speeds would crowd the clock. [Watch at 32×](evidence/held-time/120-32-watch.jpg) and [back at 4×](evidence/held-time/120-4-back.jpg) show the selected rate alongside the deadline.

| Interface at 120% | Previous bar width | New width | Selector |
|---|---:|---:|---|
| 1280×720 | 1356 | 1280 | Cycle |
| 1366×768 | 1551 | 1366 | Cycle |
| 1440×900 | 1551 | 1440 | Cycle |
| 1920×1080 | 1920 | 1920 | Six buttons |

At 100% all four retained six buttons. Clock text stayed at 15.2 px and 16 px respectively for 100% and 120%. The [baseline](evidence/held-time/before.json) on 847c3ef used keyboard fallback for 13 unreachable mouse targets. The [replay](evidence/held-time/report.json) passed 60/60 mouse and 60/60 keyboard selections including the return to 1440. All six Watch round trips held 00:36 through Escape. Space reached 00:37 and 00:40 after one simulated browser second at 1× and 4×, and 00:44 after 250 ms at 32× with reduced motion.

The first fix intermittently lost focus to the page when the browser hid a button before resize fired. Transferring focus when the hidden button loses it passed [20 switches](evidence/held-time/resize.json) at 32×. [Next event](evidence/held-time/seeking.jpg) used temporary 32× and paused at 02:12 at 1×. With cinematic motion enabled, manual 32× slowed to 1× during [Aftermath](evidence/held-time/aftermath.jpg) at 00:41 with play continuing. Both [transitions](evidence/held-time/transitions.json) retained 1× when widened.

Two separate Astra readers each saw one screenshot. One expected Space to resume at 4× after Escape. The other recognized a 32× run until the next event and N to stop early. Both questioned whether damaging Petrel completed the hunt while auto helm steered east. Refer that ambiguity to #2. These are agent impressions. Human comprehension, Safari and M2 performance remain unverified.

Run with Linux Chromium and Playwright after npm run build. For the historical comparison supply BUILD pointing to the earlier HTML and add --baseline to the first replay. Each run records the build hash, input packet and browser version.

```sh
OUT=results/held node tools/held-time.mjs
OUT=results/held-focus node tools/held-time.mjs --resize
OUT=results/held-events node tools/held-time.mjs --transitions
```

### Petrel damage and assignment credit

[#2](https://github.com/bpuryear/abyss-hunters/issues/2#issuecomment-7814354705) · #102 · #22. The [old objective](evidence/petrel-credit/before.jpg) repeated the opening order after impact. The replacement uses the publicly visible assigned record. It leaves the helm destination, event banner and Watch history alone.

- [00:35](evidence/petrel-credit/1440-35-back.jpg) · Auto is already steering toward East. Petrel is under way.
- [00:36](evidence/petrel-credit/1440-36-back.jpg) and [00:41](evidence/petrel-credit/1440-41-back.jpg) · The impact damages Petrel. Step 1 says sinking Petrel unlocks the exit hold. [Tern selected with manual helm and West](evidence/petrel-credit/1440-36-manual-back.jpg) retains that objective.
- [01:12](evidence/petrel-credit/1440-72-back.jpg) · A separate branch fires again at 00:36. Step 2 replaces the hint on completion. In a controlled clear circle the hold remains zero at 01:11, earns one second at 01:12 and completes at 01:23. The circle placement is a unit fixture only.

Five independent Astra sessions saw the same 1440×900 still immediately after Escape. Each was asked what had been accomplished, why the boat was heading east and what to do next. All five identified damage, Auto's destination and the remaining requirement to sink Petrel before the hold. Several inferred that Tern influenced the choice of route. The screen does not establish that motive. The prompt named east. This measures interpretation of one image within a single model family. Human play and unaided discovery remain open.

Rebuild with `npm run build && npm run offline`. Run `node --test petrel-credit.test.js` for credit, disclosure and withdrawal guards. Run `node tools/held-time.mjs --assignment` for the [Watch returns](evidence/petrel-credit/after.json). Supply BUILD pointing to the offline HTML from 12ffeb8 and add --baseline for the [previous wording](evidence/petrel-credit/before.json). These runs use 1440×900 at 120% and 1920×1080 at 100%, following the owner's desktop and laptop scope. Run without flags to repeat the held speed checks.
