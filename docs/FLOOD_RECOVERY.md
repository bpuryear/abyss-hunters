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

## Drain faster

[Damage and survival #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

On e83cc2d the pump became unavailable as soon as repairs sealed the leak. Automatically keeping the pumps on would impose a slowdown even on a captain racing to port. Regional single battles now offer **Drain faster** on the damage sheet and **B** at the helm. Powered drainage takes seven game units per second instead of four, uses no kit and limits speed to 4 kn. The original speed order stays in place. Stop early to return to passive drainage. The crew stops automatically when the last water clears, including when support finishes the job. An open leak at zero still needs pumping. Other speed restrictions still apply.

### Same grounding, two decisions

The Norwegian Sea boat starts at 12:15 with a sealed drive compartment, 45% water aboard and 23 kn ordered. The forecasts exclude new incidents. Travel is the length of the projected track over the next minute. The final speed cap can exceed actual speed.

| Order | Water at 13:15 | Travel by 13:15 | Dry |
| --- | --- | --- | --- |
| Keep orders | 5% | 492 m | 13:24 |
| Drain faster | 0% | 203 m | 12:55 |

[Previous damage screen](evidence/sealed-drain/before.jpg) · [Revised screen](evidence/sealed-drain/damage.jpg) · [1152 × 720](evidence/sealed-drain/compact.jpg) · [Automatic release](evidence/sealed-drain/dry.jpg)

An independent AI reader correctly identified the 289 m difference and the kit cost, but found “Water max” ambiguous. The comparison now says “Speed cap”. The sealed state remains in the compartment strip. The earlier dry time can leave more room for a second incident. Whether that benefit justifies the slower journey needs human playtesting.

In a separate comparison with 018° and 16 kn ordered at 12:15, [Compare exits](evidence/sealed-drain/routes.jpg) predicted East entry at 26:10 on passive drainage and 26:39 with pumps. Both simulation runs matched and completed the hold at 26:21 and 26:50 respectively. Both missed the assignment. The sheet hides hold completion while the exit remains locked.

### Reproduction

- Run `node --test sealed-drain.test.js` for distance, passage timing, a North Atlantic trim repair, a second leak, support work and journal replay through the final draw. The new start order has its own journal key so a previously rejected pump press stays inert.
- Run `npm run build && npm run offline` then `node tools/sealed-drain.mjs`. Repeat with `SMALL=1` or `--return` and distinct OUT directories. These Chromium runs use an isolated profile and controlled clock. They exercise the main deck button, B, Q, D, return to the helm and automatic release. The return variant changes helm orders for the preview and restores them before advancing. Only the simulation test runs all the way to port.
- Use `--baseline` with BUILD pointing at e83cc2d for the disabled button. Run `node tools/flood-play.mjs` for passive recovery. [Baseline](evidence/sealed-drain/before.json) · [Powered](evidence/sealed-drain/report.json) · [Compact](evidence/sealed-drain/compact.json) · [Return preview](evidence/sealed-drain/return.json) · [Passive](evidence/sealed-drain/passive.json).
