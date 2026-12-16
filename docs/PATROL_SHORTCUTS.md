# Patrol shortcuts

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for remapping, conflict recovery, defaults and accurate prompts. Compare [before](evidence/shortcuts/before.jpg) and [after](evidence/shortcuts/title.jpg) at 960 × 600.

From the title or Pause, open Settings and select Controls. Tab to Pause, Change view, Watch log or Cycle time. Select a key, then tab to Apply key. If another action uses it, the [swap prompt](evidence/shortcuts/conflict.jpg) names both actions. Cancel or Escape restores the previous value. Space stays available to Pause and native activation. To free a busy key for Pause when it still uses Space, move the other action first. Restore default keys resets these four shortcuts together.

## Player checks

- [Baseline](evidence/shortcuts/before.json) and [candidate](evidence/shortcuts/report.json) used the same 03:24 save in Chromium 156. Canceling the K conflict left storage unchanged. A confirmed swap gave K to Change view and V to Watch. A cycled the time rate and F paused play. [The new keys](evidence/shortcuts/changed.jpg) persisted after reload. The [continue hint](evidence/shortcuts/title-hint.jpg), Watch button, tooltips and accessibility shortcut attributes reflected the changes.
- [Watch search](evidence/shortcuts/first-search.jpg) accepted the literal query `vkaf t` while patrol shortcuts stayed idle. Back on the chart, K switched views, A advanced 1× to 2× and F resumed and paused play. Reset from Pause restored V, K, T and Space. T advanced 2× to 4×. The saved journal remained byte-identical.
- Independent testing at 800 × 480 found that arrow navigation saved intermediate choices. We moved writes behind Apply or Swap. The keyboard retest passed. A native dropdown can take the first Escape to close its list. The next Escape discards the preview. The automated check moves through four keys into a conflict and verifies that cancellation leaves storage unchanged.

The [layout check](evidence/shortcuts/widths.json) covered 30 viewport and scale combinations, including both conflict buttons and focus return after Cancel. The [Settings replay](evidence/shortcuts/sections.json) traversed 22 keyboard stops. The [chart replay](evidence/shortcuts/chart.json) verified default navigation at 100% and 120%. The [helm replay](evidence/shortcuts/helm.json) checked all three readings in Chart and Exterior. All 1,334 unit tests and both builds passed.

The choices use physical keyboard codes with US labels. Station commands, Escape, Home, helm and chart editing remain fixed. O and H stay reserved. Browser keyboard layout translation, physical M2 testing and screen-reader output remain unverified.

## Reproduction

Save the standalone build from 65e0c48 at /tmp/keys-before.html.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/keys-before.html OUT=/tmp/before node tools/remap-keys.mjs --baseline
OUT=/tmp/after node tools/remap-keys.mjs
REPORT=/tmp/widths.json node tools/settings-widths.mjs
OUT=/tmp/sections node tools/settings-sections.mjs
OUT=/tmp/chart node tools/chart-keys.mjs
OUT=/tmp/helm node tools/shell-input.mjs --keyboard-only
```

## Holding Escape during a shortcut conflict

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [Before on bd3134f](evidence/escape-repeat/before.json) · [After](evidence/escape-repeat/after.json)

Open Settings → Controls. Change view from V to K, already used by Watch. Hold Escape while the swap is pending. The first keydown discards the proposal and restores focus to Change view with V selected. Further keydowns from the same press leave Settings open. From a live patrol, release and press Escape once to return to Pause. A separate press resumes play.

| Held Escape in Chromium | Previous | Revised |
| --- | --- | --- |
| Title settings | [Closed Settings](evidence/escape-repeat/title-before.jpg) | [Change view focused](evidence/escape-repeat/title.jpg) |
| Patrol settings at 03:25 | [Resumed to 03:27](evidence/escape-repeat/patrol-before.jpg) | [Still 03:25](evidence/escape-repeat/patrol.jpg) |

The 960×600 replay started with a 03:24 journal and advanced one second before opening Pause. It sent four repeats and advanced browser time by two seconds. The binding, manual journal and helm orders stayed unchanged. Chromium delivered a non-cancelable dialog cancel on the old path. Suppressing repeats alone left a separate problem on the next fresh press.

An [independent first pass](evidence/escape-repeat/first-pass.json) also resumed live play while backing out of Leave after Save / Load. Nested pause pages now handle Escape before native cancellation. In the [live Quick replay](evidence/escape-repeat/live.json), six repeats per hold left the clock at 00:04 through Settings, Save / Load and [Leave](evidence/escape-repeat/quit-hold.jpg). A fresh press from Pause resumed to 00:06. These checks use Linux Chromium with browser-generated keyboard repeats. Physical keyboards, native select popups on other platforms and Mac accessibility remain unverified.

```sh
BUILD=/tmp/bd3134f.html OUT=results/escape-before node tools/escape-repeat.mjs --baseline
npm run build && npm run offline
OUT=results/escape-after node tools/escape-repeat.mjs
node tools/remap-keys.mjs
node tools/watch-search.mjs
node tools/pause-recovery.mjs
node tools/pause-patrol.mjs
node tools/settings-sections.mjs
```
