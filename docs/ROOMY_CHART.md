# More chart space with O and H

For [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#2](https://github.com/bpuryear/abyss-hunters/issues/2), open the 03:24 regional restore, fold the sidebar with O and select compact helm with H. From 1150 px the objective sits beside the watch when the hull is clear. The hull panel still shows Sound and Dry. Active crew calls, faults and guide controls keep their own rows.

[Before at 6db0627](evidence/roomy-chart/before.jpg) · [After](evidence/roomy-chart/after.jpg) · [Active crew call](evidence/roomy-chart/crew.jpg)

| 1280 × 720 | Earlier | Revised |
| --- | ---: | ---: |
| Chart height | 522 px | 564 px |
| Viewport clear of DOM panels at 100% | 70.05% | 75.88% |
| Viewport clear of DOM panels at 120% | 69.80% | 75.64% |

[Baseline](evidence/roomy-chart/before.json) and [candidate](evidence/roomy-chart/after.json) summarize 12 paused Chromium runs each. Subtract the union of floating panel rectangles from the map and divide by viewport area. Canvas symbols, compass and legend are excluded from this occlusion calculation. The chart shows less horizontal distance at the same scale setting as the map grows taller. The expanded default remains below target.

At 1150, 1151, 1152, 1280, 1440 and 1920 × 720 at both text sizes, seven vessels, Skeld and Sable had clear label centers. No enabled control center failed. At 1280 and 100%, V → K → Escape → V retained camera selection, clock, rate, orders, scale and caption positions. O and H restored original map dimensions and the manual save stayed unchanged. These checks do not establish full glyph separation or five simultaneous notices.

A blinded Astra reader preferred the old layout over a first attempt that compressed all rows. A different reader given the final pair at 1150 and 120% preferred the highlighted objective and chart spacing but missed the explicit all-clear message. Both exit durations still lack the word “hold”. Human comprehension remains unmeasured.

[Independent warning replays](evidence/roomy-chart/warnings.json) retained the 32 px dispatch row for Contained, Critical and Leaking at 1280. All 83 enabled control centers passed across the three compact states. The active crew row reported 2 px vertical overflow in all layouts with no visible text loss. The historical layout178 replay timed out before and after at the Exterior focus assertion. The corner HUD hides Exterior and focuses Chart as its return action.

```sh
npm run build && npm run offline
BUILD=/path/to/6db0627.html OUT=/tmp/before node tools/roomy-chart.mjs --baseline
OUT=/tmp/after node tools/roomy-chart.mjs
```
