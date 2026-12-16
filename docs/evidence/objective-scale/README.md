# Regional chart text size

[Issue #2](https://github.com/bpuryear/abyss-hunters/issues/2) · [Review of #35](https://github.com/bpuryear/abyss-hunters/pull/35#issuecomment-7751856995)

The objective used a fixed pixel size. Following the root font preserves the 16 px default and lets players enlarge the objective and its deadline in Settings. The Watch buttons still use 13 px text.

Run `npm run offline` and `node tools/objective-scale.mjs`. The [baseline](objective-before/report.json) used 8beb1bb and the [new build](objective-after/report.json) restored the same patrol at 12:15. At 1152 × 720 and 1440 × 900 the 100% and 120% settings produced 16 and 19.2 px respectively. Previously both settings produced 16 px. The 22:00 assignment deadline and 120:00 patrol limit fit. All Watch controls remained reachable and Contact log opened.

[Before at 120%](objective-before/1152-120.jpg) · [After at 120%](objective-after/1152-120.jpg)

Also rerun `tools/compare208.mjs` and `tools/scroll210.mjs` with OUT set to temporary directories. [Neutral focus on both dialogs](comparison.json) and [keyboard scrolling](scroll.json) passed. These checks establish layout and interaction in Chromium. Human reading speed is unmeasured.
