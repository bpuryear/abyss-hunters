# Patrol chart and keyboard review · 0.210

The open chart previously showed the current task and a later exit as competing steps. The revised regional chart emphasizes the current assignment and its deadline. The selected lane carries Return, its hold duration and any booking. A waypoint can occupy that lane, so the sidebar retains the return terms in that case. The exterior keeps its two-line order. Entering a locked exit still reports Inside on the equal-hold routes.

Routine helm readings stay beside the controls. A repair shows the ordered speed and remaining lock time there, even with the sidebar folded. A queued restart retains its existing label. The healthy diagram collapses to Inspect hull. Damage restores the diagram, and its effects no longer repeat the water badge in the same panel.

The alternative of hiding the sidebar entirely would remove direct access to the watch list. This pass retains that access and leaves chart dimensions unchanged. It addresses part of [issue 2](https://github.com/bpuryear/abyss-hunters/issues/2) and the [contributor study](https://github.com/bpuryear/abyss-hunters/pull/29).

## Reproduce

Use Node 24 and Chromium with the previous offline build in the parent directory. The comparison measures rendered DOM text within visible bounds and excludes canvas labels and CSS-generated text. Counts alone cannot establish legibility or player comprehension.

```sh
npm test -- --test-concurrency=4
npm run build && npm run offline && node tools/standalone.js
BUILD=../Abyss-0.209.0.html node tools/quiet210.mjs
node tools/quiet210.mjs
OUT=docs/evidence/core210/agency node tools/agency210.mjs
node tools/scroll210.mjs
```

## Results

[Baseline](evidence/core210/before/report.json) and [candidate](evidence/core210/play/report.json) use identical paused saves at 1280 × 720. The repair fixture is before booking. Each row links to its new chart.

| State | Open chart | Folded | Exterior |
|---|---:|---:|---:|
| [Start](evidence/core210/play/quiet-chart.jpg) | 197 → 177 | 155 → 148 | 116 → 115 |
| [Repair](evidence/core210/play/repair-chart.jpg) | 211 → 201 | 159 → 156 | 205 → 208 |
| [Free patrol](evidence/core210/play/expired-chart.jpg) | 202 → 189 | 159 → 159 | 129 → 129 |

Independent review of the first pass found that folding hid the zero speed order under a generic lock. The final [folded repair](evidence/core210/play/repair-folded.jpg) shows actual 9 kn, ordered 0 kn and 60 s remaining. All four speed controls stayed disabled. The extra three words on the repair exterior are a tradeoff. That view still repeats several warnings. Free patrol still reports the same distance in metres and kilometres. This counting method includes numbers and differs from the contributor's letter-based inventory.

[Keyboard check](evidence/core210/scroll/report.json) covers the two concerns on PR 33. On a 1152 × 720 screen the heading takes focus first. Tab enters the overflowing readings and End scrolls 137 px. All three actions remain reachable in the same position. When the window grows enough for the entire forecast, the extra tab stop disappears. At 120% simulated text size, all three buttons remained unobstructed despite 363 px of overflow.

[Direct controls](evidence/core210/agency/report.json) cover manual helm changes, comparison, exit selection and chart measurement at 1152 × 720 and 1440 × 900. The controls stayed at 037°, 8 kn and 39 m. Human comprehension, blinded comparisons and M2 performance remain unverified.
