# Recovery after sealing a leak

[Survival #37](https://github.com/bpuryear/abyss-hunters/issues/37) · A full hull reading could coincide with hundreds of units of water and no restriction. The old drive limit disappeared on the final repair tick. A fixed delay would ignore the amount aboard and the player's choice to drain a compartment. Instead the helm reads the existing water ledger every simulated second.

On patrols with compartment strain, every full 2% of capacity costs one knot from the 28 kn maximum. The water limit bottoms out at 6 kn. This is a fictional tuning choice. Pumps, patching, drive damage, heat and hull condition can impose lower limits. Closing a leak leaves the remaining water in the simulation. The helm preserves the captain's speed order. A repair that stopped the boat still requires a separate speed order. Inspecting the damage sheet issues no commands.

## Matched replay

The [input journal](../tools/flood-play.mjs) records a Norwegian Sea grounding and delayed repair. At 12:00 the drive leak was sealed and the hull read 100%. Water remaining was 334 of 600 units. The player ordered 23 kn and saved at 12:15. The same inputs were replayed in the [earlier build](evidence/flood-recovery/before.json) at eea7de5 and [revised build](evidence/flood-recovery/after.json).

| Patrol time | Water | Former actual speed | Revised actual speed | Revised water limit |
| --- | --- | --- | --- | --- |
| 12:15 | 45% | 7.5 kn | 6 kn | 6 kn |
| 12:45 | 25% | 22.5 kn | 15 kn | 16 kn |
| 13:24 | Dry | 8 kn | 23 kn | None |

The old run overheated at 13:08 and paused. The test resumed it immediately. The slower recovery delays heating here. It can also cost distance early in a return. At 12:45 the displayed cap is for the next tick because the crew drains water after movement.

[Earlier chart](evidence/flood-recovery/before.jpg) · [Revised chart](evidence/flood-recovery/draining.jpg) · [Damage control](evidence/flood-recovery/damage.jpg) · [Dry boat](evidence/flood-recovery/dry.jpg)

Run `npm run offline` and `node tools/flood-play.mjs` in Chromium. For the old comparison set BEFORE=1 and BUILD to the previous offline HTML. The browser uses an isolated profile, restores a paused save, opens damage control and advances 69 seconds. The [regional tests](../flood-recovery.test.js) compare every projected and live step across a North Atlantic trim repair and Norwegian Sea drive repair. [Replay](../flood-replay.test.js) compares the complete restored state to uninterrupted play every second through drainage.

Independent review caught a potential conflict between a water limit and a lower pump limit. Damage control now names both when they differ. Two UI weaknesses remain. Draining can appear twice in the hull strip and a logged instruction can outlive the order it refers to. The flat 6 kn limit above 44% needs player feedback. Old journals may reconstruct different movement. Human decision quality, target Mac performance and long sessions remain unverified.

## Patrol shell replay for [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

At 12:45 on [920e64f](evidence/flood-shell/before.jpg) the helm and caption both said “Water max 16 kn”. A player had to open Damage to find the 25% remaining. The [revised chart](evidence/flood-shell/after.jpg) shows 15 kn actual, 23 kn ordered and a 16 kn limit beside a single drainage update. [Damage](evidence/flood-shell/damage.jpg) estimates when automatic drainage will finish at the current rate. New damage or crew orders can change that time. The original 12:00 report stays in history.

The limit clears at 13:21 with 1% still aboard. The [last wet second](evidence/flood-shell/residual.jpg) reads “<1%” at 13:23. At [13:24](evidence/flood-shell/dry.jpg) the caption returns to the route. The boat was already making 23 kn. No speed or water rules changed.

The [baseline](evidence/flood-shell/water184.json) missed the new caption check on all 69 wet samples. [1440×900 at 100%](evidence/flood-shell/large.json) and [960×540 at 120%](evidence/flood-shell/small.json) passed all 70 samples including dry. Continue the saved battle, press D, Escape, Space, wait 69 game seconds, then Space, D and Escape. The replay checks the journal, pause state, focus return, accessible speed value, order and cap. An independent Chromium run toggled V and opened Damage in both builds. At 12:45 the label went from [4.09 px past the divider](evidence/flood-shell/hs3-water.json) to [11.56 px inside](evidence/flood-shell/independent.json) in both views.

Independent review also reproduced a priority error in the first revision. While grounded with one second to go, 1% water displaced “Too little time to exit”. A [regression test](../flood-replay.test.js) now requires both warnings and keeps residual water in Orders. A second test checks that pumping through a live leak never promises automatic recovery.

Run after building the offline HTML. Use `--baseline` with `BUILD` set to the earlier patrol shell to collect misses. Linux Chromium uses a controlled clock. Human recognition, Mac performance and other simultaneous alerts remain separate checks.

```sh
node --test flood-replay.test.js patrol-task.test.js limit-review.test.js
OUT=results/flood-wide node tools/flood-play.mjs
WIDTH=960 HEIGHT=540 SCALE=120 OUT=results/flood-small node tools/flood-play.mjs
```
