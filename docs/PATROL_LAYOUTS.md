# Long patrol layout comparison (archived)

These settings were retired. Replay the experiment at [9f1ca13](https://github.com/bpuryear/abyss-hunters/commit/9f1ca13). For the current game see [Patrol controls](PATROL_DOM.md).

For [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#2](https://github.com/bpuryear/abyss-hunters/issues/2), choose **Settings → Long patrol layout**. Click the current task to read the briefing. Conditions toggles independently on the corner HUD. The folded chart and full exterior use the top strip when the side panel is unavailable. Standard remains the default.

At 21:59 the existing HUD makes a player subtract elapsed time from the patrol limit. Both candidates show **Assignment due 22:00 · in 1s**, **Report in 12s**, **Patrol · 98:01 left** and the clock state. The countdown appears in the final minute. At expiry the task changes to optional return and the deadline changes to Free patrol. The return strip keeps the selected exit and the comparison action.

| 1280 × 720, 100% | Standard | Across top | Beside view |
| --- | --- | --- | --- |
| 21:59 chart | [976 × 510](evidence/patrol-layouts/standard-busy-chart.jpg) | [976 × 471](evidence/patrol-layouts/strip-busy-chart.jpg) | [976 × 510](evidence/patrol-layouts/side-busy-chart.jpg) |
| 00:00 exterior | [Full height](evidence/patrol-layouts/standard-quiet-exterior.jpg) | [Shorter view](evidence/patrol-layouts/strip-quiet-exterior.jpg) | [Taller panel](evidence/patrol-layouts/side-quiet-exterior.jpg) |

The [footage study](COLD_WATERS_FIELD_NOTES.md#chart-and-exterior) motivated comparing chart area and quiet exterior obstruction separately. An independent Astra reviewer saw six lettered stills from the first working comparison (A beside, B standard, C across). Busy chart ranked A, C, B for grouping. Quiet exterior ranked B, A, C for open space. They missed the immediate deadline without arithmetic. The final captures above include the added countdown. These rankings apply to the earlier stills only.

An independent running replay at 1152 × 720 and 120% found that changing layouts after pausing at expiry left the old layout visible. The setting now refreshes immediately. The replay checks each switch and opens Contact log after each. The [compact view](evidence/patrol-layouts/side-busy-exterior.jpg) shows the deadline with enlarged text.

## Replay

Base 6e6fa74. Linux Chromium with software rendering. Each report records the offline file hash, browser, order, viewport, clock, helm, geometry and focus. Run after `npm ci && npm run build && npm run offline`.

```sh
OUT=results/layouts node tools/patrol-layouts.mjs
WIDTH=1152 HEIGHT=720 SCALE=120 CASE=busy OUT=results/small node tools/patrol-layouts.mjs
WIDTH=1440 HEIGHT=900 SCALE=120 CASE=busy OUT=results/large node tools/patrol-layouts.mjs
RECOVERY=1 OUT=results/recovery node tools/patrol-layouts.mjs
```

The main route restores a manual journal, checks the briefing on both alternatives, folds and reopens the chart, switches to exterior, opens Watch, closes it and returns. The busy side run then advances across expiry. Recovery uses a damaged primary and intact backup, changes the ordered speed by one knot and reloads to create a distinct Resume tab.

Human comprehension time, missed warnings, input errors, the simultaneous moving crossing and five-message case, 150% text, damaged layouts and Mac performance remain unverified. Keep both issues open.

## Results

All 15 routes passed on the same build. The [nine standard-size runs](evidence/patrol-layouts/1280.json) covered all three saves in each layout. At 120%, [1152 × 720](evidence/patrol-layouts/1152.json) and [1440 × 900](evidence/patrol-layouts/1440.json) each covered the three 21:59 variants. The top strip cost 46 pixels of chart height at both enlarged sizes. The side layout preserved chart dimensions. All three running tests paused at 22:00 and verified the three settings changes with the clock still held.

All nine [backup and Resume tab pairs](evidence/patrol-layouts/recovery.json) preserved the clock and displayed identical task text while the tab carried the changed speed. The manual journal and its backup stayed untouched. The production and offline builds and 1,310 Node tests passed.
