# 0.205 · Long patrol checkpoint performance

A patrol saved at 119:59 used to run the entire voyage again on Continue, even after the title screen had reconstructed it. Continue now takes that replay once, provided both storage strings are unchanged. It still reads chart annotations separately. Replacement dialogs use a private copy of the last validated boat and input journal. Changed journals must replay exactly before a write. No save format changed.

## Browser comparison

At 1152 × 720 in headless Chromium on shared Linux, the test opens a real localStorage checkpoint, sets a new speed with the helm button, confirms replacement and reloads. It checks the backup, exact new journal, manual control and paused chart. Each column uses a median across three fresh contexts. Click time ends at the first animation frame that observes the result. Initial load includes the title replay and is measured separately.

| Action | 0.204 ms | 0.205 ms |
|---|---:|---:|
| Initial page load | 1355 | 914 |
| Continue | 784 | 335 |
| Open replacement prompt | 450 | 9 |
| Confirm replacement | 976 | 210 |
| Reload page | 1202 | 1018 |
| Continue with saved order | 662 | 230 |

The [first baseline](evidence/core205/before/contended.json) overlapped the regression suite. The table uses the separate comparison runs.

Compare [0.204](evidence/core205/before/report.json) with [0.205](evidence/core205/play/report.json) and the [restored chart](evidence/core205/play/restored.jpg). Machine load affects these small samples. Cold starts and new journals still perform synchronous replay. These measurements do not establish M2 frame rate or two hours of continuous graphical stability.

## Correctness

- [Parity](evidence/core205/parity.json) compared the original and new decoders on a 376-frame busy save and a 7,200-frame patrol. State, orders, review frames, recent course, previous pose, damage history readings and emissions matched.
- [Two tabs](evidence/core205/stale.txt) changed the ruler while keeping the same journal. The stale write failed and the newest 24.47 km measurement survived.
- 1,040 Node tests passed, including altered live state, stale confirmations, backup role changes and independent replay history. Production, offline and standalone checks passed.

## Reproduce

Use Node 24, Chromium and a Git checkout containing the 0.204 merge. Put the previous standalone HTML beside the checkout. Run timings separately from CPU-intensive tests.

```sh
npm ci
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/parity205.mjs
node tools/stale187.mjs
BUILD=../Abyss-0.204.0.html node tools/replay205.mjs
node tools/replay205.mjs
```
