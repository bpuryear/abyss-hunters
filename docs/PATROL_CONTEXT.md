# Patrol context

## Returning early · [#2](https://github.com/bpuryear/abyss-hunters/issues/2)

Entering the selected exit before finishing a long patrol assignment replaced the deadline with a reminder. The task now keeps the deadline. The exit row distinguishes location from the required hold. A reviewer found “Inside · 12 s” ambiguous, so the row names the hold explicitly. Actual progress appears only when it starts. The early-arrival test changes exits without moving the helm controls.

## Continuing with work pending · [#6](https://github.com/bpuryear/abyss-hunters/issues/6)

The assignment clock used to vanish from Continue whenever crew work was in progress. The local deadline or outcome now moves to the traffic line while work is pending. [West selected with a report pending](evidence/patrol-context/west.jpg) shows the 22:00 assignment deadline and the separate East closure. Replaying a saved patrol at 21:59 and 22:00 checks both sides of expiry.

## Flooding · [#37](https://github.com/bpuryear/abyss-hunters/issues/37)

The damage panel showed falling water, but sealing a leak could still leave much of the boat flooded. The forecast now includes the limiting speed after the displayed interval when a restriction applies or clears. In the [paused 11:00 example](evidence/patrol-context/damage.jpg), running pumps limits the boat to 4 kn. Repairing Drive seals the leak but remaining water limits the boat to 6 kn. This is the projected maximum. The captain still controls the speed order.

## Port service · [#7](https://github.com/bpuryear/abyss-hunters/issues/7)

Bergen’s activity history now records elapsed port holds and engine trouble. The elapsed time stops on a change of activity. A period of yielding is counted separately. The replay test checks a 121-second port hold and 201 seconds of engine trouble, including a save while each delay is in progress.

## Checks and comparison · [#8](https://github.com/bpuryear/abyss-hunters/issues/8)

Run `npm test`, `npm run build`, `npm run offline`, `node tools/patrol-context.mjs` and `node tools/continue-comparison.mjs`. The latter creates eight counterbalanced sets for future readers. Only the test page changes the selected exit’s emphasis. [Six Chromium pairs](evidence/patrol-context/continue.json) at 1280 × 720 preserved the visible wording and button positions. The last two check larger text with three jobs and with simultaneous repair, pending report and assignment deadline. These internal trials do not establish comprehension or competitive preference.

[Browser results](evidence/patrol-context/report.json) cover early arrival in three views, damage forecasts and traffic history.
