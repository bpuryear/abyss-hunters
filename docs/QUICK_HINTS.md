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

## Replay requested on a paused chart

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) found a case the title replay missed. After opening Orders, return to the paused chart. Use Escape → Settings → Help → Replay Quick tips. Escape twice, press V and resume. The pause toggle used to mark Pause complete even as the clock started.

The [1280 × 720 baseline](evidence/quick-hints/paused-before.json) at 66e2653 lost the lesson on the first live frame and the next Quick departure. All three inputs reproduced the loss, including [Pause remapped to F](evidence/quick-hints/remapped-before.jpg). To reproduce the failure, run `BUILD=/tmp/replay-baseline.html OUT=/tmp/tips-pre node tools/quick-hints.mjs` with that version's offline build. The nine failed checks cover the prompt, completion flag and reload for each input.

An [independent 960 × 600 replay](evidence/quick-hints/paused-narrow.json) at 120% checked both chart and exterior. Closing the menu on the paused chart returned focus to Hunt Petrel. Space started the clock with the lesson pending. On a second replay the [exterior Resume button](evidence/quick-hints/pointer-narrow.jpg) retained focus. Reload and another Quick departure kept Pause pending until a real pause. Helm orders remained 036° / 9 kn / 38 m.

The [candidate](evidence/quick-hints/paused-after.json) passed all three routes. Space, pointer Resume and [remapped F](evidence/quick-hints/remapped-after.jpg) left Pause pending. A real pause retired it. Resuming again kept Chart next. Dismissal survived reload. No monitored checkpoint writes occurred. Run `OUT=/tmp/tips-after node tools/quick-hints.mjs` against the new offline build.

[Caption replay](evidence/quick-hints/paused-caption.json) deliberately confirms a chart heading to generate a real crew acknowledgment. On resume [the caption took priority](evidence/quick-hints/caption.jpg) and [Pause appeared when it cleared](evidence/quick-hints/caption-clear.jpg). Run `OUT=/tmp/tips-caption node tools/quick-hints.mjs --caption`. This exercises one crew message. Unaided discovery of Orders and other alerts remain untested here.
