# Reading a leak from the exterior · 0.214

The same warning and stream used to accompany rising water and a repair holding the boat dry. Touching bottom could leave a leak, then the game announced containment as soon as scraping stopped. The log now names the hazard that ended. A patch names the affected section, including when other leaks remain.

The watch now identifies the leak, water trend, crew task and handling restriction. The crew can stabilize a failed section without fully restoring it. If a pump keeps water level steady the leak is still open. High or critical water retains its warning. A recent seal gets a 12-second confirmation unless ongoing leaks, structural danger or active environmental damage take precedence.

We considered changing only the watch label and suppressing the entire plume at zero water. That would hide the remaining leak. Instead each new bubble sample uses the current flow and the progress of work in its section. Old bubbles keep their original intensity. After closure the last bubbles drift away and the scar remains. Controls and simulation rates are unchanged.

## Matched browser comparison

| Time | 0.213 | 0.214 | What to look for |
| --- | --- | --- | --- |
| 06:55 | [Leak](evidence/core214/before/leak.jpg) | [Leak](evidence/core214/play/leak.jpg) | Rising water at zero displayed volume, drive speed limited |
| 07:25 | [Repair](evidence/core214/before/repair.jpg) | [Repair](evidence/core214/play/repair.jpg) | Reduced stream, still restricted, 30 seconds left |
| 07:25 | [Full HUD](evidence/core214/before/repair-full.jpg) | [Full HUD](evidence/core214/play/repair-full.jpg) | Same state in both layouts |
| 07:55 | [Closure](evidence/core214/before/sealed.jpg) | [Closure](evidence/core214/play/sealed.jpg) | Repair complete, earlier bubbles dissipating |
| 08:05 | [Settled](evidence/core214/before/settled.jpg) | [Settled](evidence/core214/play/settled.jpg) | Quiet scar, helm available |

Chromium at 1280 × 720 restored a checkpoint per phase. A separate [continuous recovery run](evidence/core214/recovery/report.json) exercised saving, reloading, unlocking the helm and ordering speed directly. The [first full view](evidence/core214/first/repair-full.jpg) showed three names for the same held leak. Independent review caught that disagreement. All three now use “Contained” while the underlying leak stays open. The reduced stream can be hard to see against bright water. The watch still carries the state with no need to interpret particles. More text in the watch is a cost. This was internal review, with no blinded usability result.

## Deformation cost

The renderer used to restore and traverse the entire boat each time a dent moved. It now indexes affected vertices once per section, shares work across exact matches, and visits only changing sections. The intervals do not overlap. No mesh or material changes were required. Across 18 frames per hull, positions and normals matched the 0.213 buffers byte for byte on this runtime. The baseline comparison is opt-in so deliberate art changes can pass the default check for history-independent deformation.

| Player model | Previous p95 ms | Revised p95 ms |
| --- | ---: | ---: |
| T class | 2.851 | 0.034 |
| Gato class | 2.716 | 0.055 |
| Trafalgar | 2.699 | 0.191 |
| E class | 0.937 | 0.094 |

The [paired benchmark](evidence/core214/cpu.json) alternates versions for 600 warm updates each per model on a shared Linux host. Worst revised warm update was 5.29 ms. Worst first contact was 4.59 ms. These times exclude graphics uploads, which still dirty both entire attributes during motion. No M2, GPU or frame rate result.

## Run again

Use Node 24 and Chromium. Baseline comparisons use the prior release files next to the repository.

```sh
npm test -- --test-concurrency=4
CHECK_HULL_213=1 node --test grounding-equivalence214.test.js
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.213.0.html node tools/repair214.mjs
node tools/repair214.mjs
OUT=docs/evidence/core214/recovery node tools/recovery211.mjs
node tools/flex214.mjs
```

[Baseline](evidence/core214/before/report.json) and [release](evidence/core214/play/report.json) counts of visible DOM words went from 221 to 224 during the active incident, 116 to 120 during the repair and 118 to 120 at both later samples. Independent review found the final labels consistent without clipping. The full layout still repeats a prior incident. The suite passed 1,090 tests, both browser runs passed against the same artifact and the standalone check made zero external requests.
