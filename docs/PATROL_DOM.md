# Patrol controls across chart and exterior

Build handoff for the [#102 presentation cleanup](https://github.com/bpuryear/abyss-hunters/issues/102). Compare 06011e4 with this build using the same 06:55 repair save. Continue battle, press V, K, Escape, Shift+G, V, V and Shift+G. The clock should remain paused, the journal unchanged and the camera held until the last key combination.

## Matched replay at 1280 × 720

| Measurement | [Before](evidence/patrol-dom/before.json) | [After](evidence/patrol-dom/after.json) |
| --- | ---: | ---: |
| Direct removals of eight tracked nodes on three view changes | 22 | 0 |
| Mutations of hidden objective, live leg paragraph and dispatch span | 21 | 0 |
| Standalone HTML bytes | 8,009,158 | 7,992,403 |

The observer tracks the battle panel, wake, cutaway, faults, log action, repair effect, detail order and outlook. Removals include reinsertion into the same parent. Other nodes can still change. All eight JPEG pairs were byte-identical in Chromium 156. [Watch](evidence/patrol-dom/watch.jpg) opened at 415 seconds. [Camera hold](evidence/patrol-dom/held.jpg) survived the chart trip. All [four checkpoint routes](evidence/patrol-dom/checkpoints.json) passed. These measurements do not establish an FPS improvement.

The build removes the strip and side experiment, corner bridge controls, camera ribbon mount and nested orders scroller. The four-corner patrol takes its assignment directly from the presentation code. It no longer reads it back from a hidden sidebar. The migration discards patrolLayout and fullExterior, preserving muted audio, text scale and the saved battle in the test.

## Narrow view

[Previous 960 px chart](evidence/patrol-dom/previous-960.jpg) · [Current 960 px chart](evidence/patrol-dom/narrow.jpg)

The four-corner layout now starts at 960 CSS px for regional single patrols. The repaired layout transfers focus from a disappearing hull control to Exterior. The camera stays held through 1100 → 960 → 959 → 960 → 1100. A first pass accidentally hid the booking timestamp below the breakpoint. The final replay checks it before opening Damage.

An independent Astra reader comparing unlabeled captures preferred the new view for the job, pause state, repair and next report. The old view exposed workshop time, traffic and water level directly. The new view puts Damage under Stations or D and support under Shift+D. Roadmap, please assess whether players can find them during a repair.

The [expanded sidebar test](evidence/patrol-dom/sidebar.json) used a separate 16:07 journal at 1152, 1280 and 1440 px. Scrolling 60 to 353 CSS pixels moved the damage controls by less than 0.1 px. The test changed crew priorities, resumed for one second and checked the chart return at 1280.

Below 960 px the older sidebar still has time-control clipping and chart scale overlap. Legacy nonregional and expanded layouts retain their own controls. Some nodes still move when entering those modes or opening a station. The watch line still supplies exceptional lane text. Spatial placement, further consolidation, human trials and Mac performance remain open.

The [input replay](evidence/patrol-dom/inputs.json) passed 180 editor checks across 72 layouts in the opening and repair states at 100% and 120% text. All six live keyboard cases and 1,315 automated tests passed.

## Reproduce

Run after npm ci, npm run build and npm run offline. To compare standalone files, set BUILD to the previous HTML file, supply a separate OUT directory and pass --baseline to patrol-dom.mjs.

```sh
npm test
node tools/patrol-dom.mjs
node tools/patrol-shell.mjs
WIDTHS=960,1099,1100,1150,1151,1152,1280,1440,1920 node tools/shell-input.mjs
STRICT=1 OUT=results/patrol-sidebar node tools/dock72.mjs
```
