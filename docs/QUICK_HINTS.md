# Quick patrol guidance

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) requests dismissible first-use guidance that players can replay. Compare [the prior Quick launch](evidence/quick-hints/before.jpg) with [the new prompt](evidence/quick-hints/first.jpg). Both start live. The prompt uses the existing status area and yields to reports, captions, open stations and chart keyboard navigation.

## What the player does

1. Choose New patrol → Quick. Press the displayed pause key. [The next prompt](evidence/quick-hints/paused.jpg) shows the bound Chart key.
2. Open Chart. [The Orders prompt](evidence/quick-hints/chart.jpg) uses the current task name. Tab to the map and [Enter · Chart names](evidence/quick-hints/map-focus.jpg) takes priority. Close the list with Escape.
3. Select the task or use Stations → Orders. Completed actions retire individually. Dismiss retires the whole sequence. Settings → Help → Replay Quick tips clears progress for the current or next Quick patrol.

Progress is local to the browser. If storage fails, it lasts only in this tab. The guidance runs in the responsive patrol interface at widths of 960 px and up. It does not activate on a restored journal, Custom launch or restart. It has no timer and stays available until the player acts or dismisses it.

## Checks

[Baseline](evidence/quick-hints/before.json) and [candidate](evidence/quick-hints/report.json) use Chromium at 1280 × 720. The replay follows the keyboard path, compares the paused clock and helm on Chart, opens Orders, reloads after completion, replays from Help and reloads after dismissal. It monitors checkpoint writes through navigation.

The first candidate passed [23 keyboard stops](evidence/quick-hints/settings.json) and [30 layouts](evidence/quick-hints/widths.json) in Settings. Independent review at 960 × 600 with 120% text found the original instruction “Select the task” ambiguous. The revision names the actual task and preserves the chart names shortcut when the chart has keyboard focus.

The first chart focus fix hid the whole prompt, skipping Dismiss on forward Tab. The final version changes only the text. [Tab reaches Dismiss](evidence/quick-hints/after-map.jpg) and Shift+Tab returns to Chart. Independent retesting at 960 × 600 and 120% with remapped shortcuts confirmed that Space dismissed the prompt, focused Pause and held the clock at 00:02. The task name fit on two lines. The [restored chart replay](evidence/quick-hints/chart.json) passed at 100% and 120%.

Before the final chart focus change, the [live helm replay](evidence/quick-hints/live.json) measured 10 controls, 18 Latin text tokens and 91.27% exposed sea using an 8 px hit-test grid with the Chart tip present. This measure excludes canvas content and CSS-generated text. The unit suite passed 1,336 tests. The production and offline builds succeeded. Physical Mac performance, screen-reader output and effectiveness for first-time human players remain unverified.

## Reproduction

Save the standalone build from d2f74c4 as /tmp/hints-before.html.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/hints-before.html OUT=/tmp/before node tools/quick-hints.mjs --baseline
OUT=/tmp/after node tools/quick-hints.mjs
OUT=/tmp/live node tools/live-helm.mjs
OUT=/tmp/chart node tools/chart-keys.mjs
OUT=/tmp/sections node tools/settings-sections.mjs
REPORT=/tmp/widths.json node tools/settings-widths.mjs
```
