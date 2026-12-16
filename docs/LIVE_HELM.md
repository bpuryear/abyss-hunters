# Open ocean helm and camera

Build handoff for [#102](https://github.com/bpuryear/abyss-hunters/issues/102) following [the desktop patrol shell](PATROL_SHELL.md). From the title, choose **Open ocean** with default settings. Pause with Space. Select any reading, use the arrow keys or click the scale and press Escape. The scale closes and keyboard focus returns to that reading. The orange order stays until the boat catches up.

Drag the sea to see the camera direction. Shift+G holds the direction and G fixes the camera position. **Stations → Camera → Reset view** releases either mode, restores the opening framing and returns focus to Stations. Watch and Chart remain one action away.

## Live title runs at 1280 × 720

| Check | [618eb6f](evidence/live-helm/before.json) | [Candidate](evidence/live-helm/final.json) |
| --- | --- | --- |
| Opening scene samples | [13,428 of 14,400](evidence/live-helm/before-open.jpg) · 93.25% | [13,278 of 14,400](evidence/live-helm/open.jpg) · 92.21% |
| Letter-bearing tokens and controls | 13 and 9 | 13 and 9 |
| Motion of all actuals after first order | [17.39 px up](evidence/live-helm/before-speed-pointer.jpg) | [0 px](evidence/live-helm/speed-pointer.jpg) |
| Direction | [Hidden on drag](evidence/live-helm/before-orbit.jpg) | Visible on [drag](evidence/live-helm/orbit.jpg) and [hold](evidence/live-helm/held.jpg) |
| Candidate camera checks | Not run | [Reset](evidence/live-helm/reset.jpg) and [wide inset with held view and editor](evidence/live-helm/wide.jpg) |

The two fresh launches paused at 00:05 and 00:06. Compare the controls across these captures. Use the identical restored journals below for scene comparisons. The grid samples DOM hit targets every 8 CSS pixels with read-only overlays included. It cannot measure opaque pixels, rendered chart text or player comprehension. The token count omits generated CSS labels such as Paused.

The candidate ran at 1×, paused at 00:06 and retained all three orders through camera changes, Watch and a chart round trip. After Space the clock reached 00:09. Reset returned the view to 273° while actual heading stayed at 036°. The pointer test deliberately orders a depth that brings up the grounding warning.

An independent Astra reviewer saw two unlabeled sets of opening, editing and orbit captures. They preferred the earlier opening for its smaller panel and the first candidate for stable editing and camera direction. They also flagged small chevrons and unexplained striping. We trimmed the default bank from 106 to 96 px after that review. Reserving space for orders and warnings still costs 1.04 percentage points of quiet sea versus 618eb6f. The final trim has no independent preference score.

## Restored journals

[618eb6f grid](evidence/patrol-shell/counts.json) → [candidate grid](evidence/live-helm/counts.json). Nine controls in each view. The quiet exterior clears 90% and the repair views clear the separate 82% busy threshold. Every matched scene loses some exposed area.

| Time | Chart | Exterior | Letter-bearing tokens per view |
| --- | --- | --- | ---: |
| 00:00 | 92.97% → 91.93% | 93.06% → 92.01% | 13 |
| 02:40 | 92.58% → 91.54% | 92.67% → 91.63% | 16 |
| 06:55 | 89.83% → 89.48% | 89.91% → 89.56% | 27 |
| 22:03 | 90.87% → 90.52% | 90.95% → 90.60% | 21 |

The [checkpoint route](evidence/live-helm/checkpoints.json) uses 21:59 for the fourth restore, before the grid's expired state. [Resume and focus](evidence/live-helm/resume.json) covers quiet and deadline returns. The [input matrix](evidence/live-helm/inputs.json) exercised 120 editors over 48 combinations of view, opening or repair, width (1150, 1151, 1152, 1280, 1440, 1920) and text size (100%, 120%) at 720 px high.

## Replay

Run these commands from the repo root with Chromium installed. To reproduce the baseline, build 618eb6f separately and pass its standalone file via BUILD to the current live-helm script with --baseline.

```sh
npm ci
npm test
npm run build
npm run offline
node tools/live-helm.mjs
node tools/patrol-shell.mjs
node tools/resume-route.mjs
node tools/shell-input.mjs
node docs/examples/hud-rebuild/measure-area.mjs
```

## Still open

Roadmap, please try locating Reset view without instructions, then read heading and view while turning. The Camera desk can cover part of the boat. G releases on a chart visit while Shift+G persists. This change covers desktop regional manual patrols. Automatic control, all urgent combinations, legacy removal, spatial input, narrow screens, five-second recognition with players and M2 performance still need verification or implementation.

## Keyboard follow-up after #125

[Roadmap reproduction](https://github.com/bpuryear/abyss-hunters/pull/124#issuecomment-7759159351) for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). From Open ocean at 1×, click Speed, press Right, Escape, then Space. Repeat from paused. Try the same sequence on Chart.

| After Escape | Action |
| --- | --- |
| Mint outer ring on the named reading group | Space pauses or resumes. Tab moves to the edit button for that reading. |
| Amber inner ring on the button | Enter or Space opens the scale. |
| Focus in the scale | Arrows change the order. Space stays local. Escape closes the scale. |

[Before capture](evidence/helm-pause/before.jpg) and [after capture](evidence/helm-pause/after.jpg) show the same speed command and key sequence. Live clocks vary with run time. The [9705286 trace](evidence/helm-pause/before.json) shows the same defect on all three readings in both views. After ordering 10 kn, Space reopened Speed and the clock advanced from 01:29 to 01:31.

The [candidate trace](evidence/helm-pause/after.json) records 12 single pause or resume transitions across six view and reading pairs. Each pause held for two seconds. All six pairs passed Tab then Enter and Tab then Space without advancing the paused clock. The restored input matrix passed 120 edits in 48 layouts at 100% and 120% text. All 1,315 automated tests passed.

An independent Astra replay found that the two focus rings can be confused. Enter acts on the edit button after Tab. It does nothing on the reading group. Screen-reader announcements and testing with players remain open.

Run `node tools/shell-input.mjs --keyboard-only` after building the offline file. Set BUILD to the previous standalone file and use a separate OUT directory to reproduce the failing assertions. Omit the flag to include restored patrols. The [live camera and helm replay](evidence/helm-pause/live.json) also checks the return group and order persistence.

## View and Watch from an open scale

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) calls for direct access to both views and Watch. On 9ad0f36 the open scale consumed both shortcuts. The player had to close the editor and find the instrument again after reviewing a report. Now V changes view while the scale stays focused. K opens Watch. Escape or Back returns to the same scale. Space and the rate shortcut remain local while editing.

On the paused 00:00 journal, open Heading with Enter, step right, press Space and T, then K. Leave Watch with Escape. Press V, step left and close the editor with Escape. Repeat on Speed using the Watch Back button. On Depth press / in Watch, type `vk` and press Escape twice. The first clears the query and the second returns to Depth.

| 1440×900 at 100% | Original | Revised |
| --- | --- | --- |
| Heading after V | [Chart remained](evidence/helm-navigation/before-view.jpg) | [Exterior, 038° still ordered](evidence/helm-navigation/after-view.jpg) |
| Speed after K | [Scale kept focus](evidence/helm-navigation/before-watch.jpg) | [Watch opened](evidence/helm-navigation/after-watch.jpg) |
| Direct navigation from three scales | [0 of 6](evidence/helm-navigation/before-report.json) | [6 of 6](evidence/helm-navigation/after-report.json) |

The sequence alternates views on the revised build. The original stays on the chart throughout. Each requested arrow step changed only its own order. Both builds stayed paused at 00:00 and 1× with the original journal intact.

An [independent 1920×1080 run](evidence/helm-navigation/remapped.json) used 120% text and swapped V and K. V opened Watch and K changed view on all three scales. The reviewer found the [actual and ordered headings](evidence/helm-navigation/remapped.jpg) legible and the focus rings clear. Watch shows its binding directly. Chart exposes its binding in the tooltip and accessibility metadata. Human discoverability and VoiceOver remain untested.

The [live 1280×720 replay](evidence/helm-navigation/live.json) started from New patrol → Open ocean. Each instrument in both views kept Space local while editing. Escape returned to the reading. A fresh Space paused or resumed once. Each pause held for two seconds.

```sh
BUILD=/path/to/9ad0f36.html OUT=results/helm-before node tools/helm-navigation.mjs --baseline
OUT=results/helm-after node tools/helm-navigation.mjs
OUT=results/helm-swapped node tools/helm-navigation.mjs --desktop
LIVE_WIDTH=1280 OUT=results/helm-live node tools/shell-input.mjs --keyboard-only
```
