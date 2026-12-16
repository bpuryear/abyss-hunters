# Glass Tide and Sound Passage results

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for the result and cause, cost, confirmed effects and next choice before chronology. These two linked patrols now open on the heading. Review follows the actions in Tab order.

The result uses the simulation's final reason. The hull comparison starts at departure, so damage carried over from Glass Tide is visible before an immediate sailing. Repair kits count as spent when work starts. A rescue transfer by itself does not establish a safe return. Sound Passage shows the number of completed checks separately from the time required for each check.

[Review](evidence/passage-debrief/sound-win-review.jpg) holds recent observations and orders in the watch's original newest-first order. These missions retain up to 32 messages. Review omits the repeated result. No per-message clock is recorded in these modes.

## Five ending checks

The [baseline](evidence/passage-debrief/before.json) focused an action on entry and offered no expandable review. The [new replay](evidence/passage-debrief/report.json) loads a checkpoint one tick before each ending. Glass Tide uses synthetic rendezvous and timeout fixtures. Sound Passage reaches its checkpoints by stepping the simulation from those port orders. The browser runs the last tick, checks storage, opens and closes Review by keyboard and takes the listed action.

| Patrol | Result | Next choice exercised |
|---|---|---|
| [Glass Tide](evidence/passage-debrief/glass-win-result.jpg) | Recorder delivered at 33:01 | Review Sound Passage port service |
| [Glass Tide](evidence/passage-debrief/glass-loss-result.jpg) | Window closed at 45:00 | Restore 44:59 paused |
| [Sound Passage](evidence/passage-debrief/sound-win-result.jpg) | Orla escorted at 22:48 | Replay from 00:00 |
| [Sound Passage](evidence/passage-debrief/sound-loss-result.jpg) | Missed West at 14:19 | Reconsider departure |

The [roadmap tie case](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7763833049) starts with Refit, holds speed at zero through elapsed tick 247 and then follows the normal approach. At [12:19](evidence/passage-debrief/tie-loss-result.jpg) the first view names West, shows 59 of 60 seconds and puts Reconsider departure first. The escort deadline is still 35:00. The separate live schedule warning needs its own boundary checks.

Defeats were checked at 960 × 600 with 120% text and victories at 1280 × 720 with 100% text. For a save one second before defeat, replay or reconsidering departure comes first. Restoring that save may repeat the same outcome.

## Save boundaries

An earlier save must match the series and mission. For Sound Passage it must also match the prior arrival and departure choice. A restored patrol starts paused. Neither reviewing reports nor restoring the save writes the manual slots.

The [recovery replay](evidence/passage-debrief/recovery.json) uses a separate Glass Tide run without orders. Series 1987 loses the recorder at 23:05. Both a valid primary and a backup behind an unreadable primary restored 23:01. Changing the primary or [only the backup](evidence/passage-debrief/prior-only-after.jpg) in another tab disabled the stale action and focused Title screen. The title then showed the updated 18:20 checkpoint. History and both manual slots were unchanged by recovery.

These checks cover linked patrols. North Line, Breakwater, single battle review, durable careers, independent player comprehension and Mac performance remain outside this evidence.

## Reproduction

Use the offline build of a855c10 for the baseline and set CHROME if Chromium is outside /usr/bin/chromium.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/passage-before.html OUT=results/passage-old node tools/passage-debrief.mjs --baseline
node tools/passage-debrief.mjs
node tools/passage-recovery.mjs
```
