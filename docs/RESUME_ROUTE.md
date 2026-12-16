# Resume to Watch and back

Build owns chart and compact exterior navigation in [#102](https://github.com/bpuryear/abyss-hunters/issues/102) with [#2](https://github.com/bpuryear/abyss-hunters/issues/2). This check follows the [#103 title comparison](TAB_DEADLINE.md). It covers the first route and keyboard return point. Layout alternatives, selection in dense traffic and player trials are still open.

| Long patrol | Before at ed406f1 | Candidate |
| --- | --- | --- |
| 00:00 | [Quiet exterior](evidence/resume-route/before-quiet.jpg) | [Quiet exterior](evidence/resume-route/after-quiet.jpg) |
| 21:59 | [Report due in 12s](evidence/resume-route/before-busy.jpg) | [Report due in 12s](evidence/resume-route/after-busy.jpg) |
| Focus and journal | [1280×720 baseline](evidence/resume-route/before.json) | [1280×720 replay](evidence/resume-route/after.json) |

Run `npm run build && npm run offline && node tools/resume-route.mjs`. Pass `BUILD=/path/to/previous.html OUT=results/old node tools/resume-route.mjs --baseline` for the previous build. The script creates a real interruption with one changed speed order and checks the recorded inputs after a second reload. Use WIDTH and HEIGHT for other viewports. Reports include the artifact hash. Captures used Linux Chromium, quiet then busy, baseline then candidate.

Keyboard sequence from Resume tab is Enter, V, K, Escape, V. In both earlier runs the browser lost focus on Resume and had no focused control on exterior entry. The baseline script focused Chart manually before K to isolate the dialog. The new path keeps Chart focused in both views, moves focus to Watch's time control, and returns focus to Chart. This keeps the return action available even though the compact exterior hides the Exterior button. The separate pointer pass opens Watch from its new visible button.

The [live 1152×720 turn](evidence/resume-route/turn.json) used `node tools/hold-view.mjs`. A 20.1° heading change held the displayed bearing at 274°. After a manual camera change and rejoining Sable, a chart round trip kept compass hold. Fresh tab recovery clears it. A fixed camera pass still ends on leaving the exterior.

An independent Astra reader compared unlabeled 1280×720 captures before the compass retention change. They located Watch and focus in the revised version and read the task and clock in both. They flagged the inset East exit caption near the symbols. Patrol remaining is explicit on Resume and must be calculated on the exterior. Player task times, missed warnings and human input errors remain unmeasured. Automated input checks do not establish a human preference.

The additional [1152×720](evidence/resume-route/1152.json) and [1440×900](evidence/resume-route/1440.json) runs also passed on the same offline build. All six sessions retained orders, actual values, paused time, rate and exit through the route and contained only the expected speed input on reload.

## Eight labels and five messages

Run `OUT=results/crossing-labels node tools/crossing-labels.mjs`. This is an isolated canvas test of the real label painter. A fixed 760×460 viewport uses measured IBM Plex Mono text. Two of eight marks cross over 61 frames. Five synthetic message rectangles appear one at a time. The 125% and 150% trials enlarge the test font only. [Full data](evidence/resume-route/report.json) · [150% crossing](evidence/resume-route/messages-150.png)

| Text | Flips without messages | Flips with messages | Missing caption frames with messages | Overlapping hit-box pairs summed over frames with messages |
| --- | ---: | ---: | ---: | ---: |
| 100% | 6 | 8 | 0 | 7 |
| 125% | 4 | 8 | 0 | 8 |
| 150% | 7 | 16 | 1 | 9 |

No text overlapped and no marker moved in this isolated test. WEST STAR disappeared at frame 59 with five messages at 150%. The selected caption switched sides at the crossing. Hit-box intersections indicate ambiguity. Confirm actual input errors separately in the running game.
