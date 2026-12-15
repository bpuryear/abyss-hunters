# What can the captain still save?

At 02:59 in Sealed watch #9 the boat is sound and too close to the start. The recall requires Sable beyond 900 metres at 03:00. On manual helm she will reach only 834 metres. A speed order takes time to change the boat’s motion. There is one second left.

Compare the [earlier chart](../evidence/core124/old/station.jpg) and [earlier result](../evidence/core124/old/result.jpg) with the [new chart](../evidence/core124/play/station.jpg) and [station orders](../evidence/core124/play/review.jpg). Press **W** between dispatch at 01:00 and the check at 03:00. The estimate uses the exact second of the check. It includes changes in speed, existing repairs and the current helm. New damage can invalidate it.

## Three outcomes for one boat

* React at 01:00. Auto to North at 16 knots earns the assignment and clears the passage at 15:08.
* Ignore recall. The patrol ends at 03:00 with the boat still in the circle.
* [Give the watch to shore](../evidence/core124/play/handover.jpg) at 02:59. The pilot who handled short clearances now covers the watch. Either passage takes 210 uninterrupted seconds. You retain control. Order Auto to North at 16 knots and [bring Sable back at 19:13](../evidence/core124/play/result.jpg). The assignment remains a loss. The log lets you [retry before the decision](../evidence/core124/play/retry.jpg).

The [Cold Waters study](cold-waters.md) raises the question of withdrawing from an unfavorable situation. The [Sea Power study](sea-power.md) asks how delegated work affects other commitments. This is an original rule for one standalone mode. There is no campaign reward for returning after a handover. A player who cares only about winning may still prefer an immediate retry.

The [early decision](../evidence/core124/early/review.jpg) offers a separate way to meet Recall. At 01:00 the browser test changed manual speed to 16 knots and [passed the check](../evidence/core124/early/passed.jpg). This [short replay](../evidence/core124/early/live.json) ends at 03:00. The 15:08 completion above used Auto in the simulation. The [late comparison](../evidence/core124/play/compare.jpg) shows the cost of handing over before entering North.

## Repairs can change the answer

Compare [Recall](../evidence/core124/damage/watch-3.jpg) with [Relief](../evidence/core124/damage/watch-12.jpg). Both boats sustained damage in a gale. At 01:15, holding speed projects 1,459 metres at the check. Spending a kit and leaving the engines stopped projects 722 metres. One order requires being outside 900 metres, the other inside. Each choice passed exactly one of the two checks in simulation.

Stopping without repairing can also satisfy Relief. This test establishes the effect of the stop on the watch. It cannot prove that spending the kit is wise. [Damage checks](../evidence/core124/damage/damage.json).

## Branches and controls

Of the first 96 Sealed watches, 45 issued Recall. Manual starts with no changes missed all 45 checks. In the [matched trials](../evidence/core124/shore.json), acting at 01:00 won 41 complete missions. Giving up the watch at 02:59 and then trying both passages at 16 and 18 knots yielded at least one return in 36 departures. Nine had no return under those four orders. The 36 count uses hindsight. Always choosing North at 16 knots returned 32 boats. Handing over never earned a win.

**Earlier information does matter, though the overall task remains easy.** In the [192 departure replay](../evidence/core124/split.json), changing passages at convoy separation or assignment completion, whichever came later, rescued both prior losses. It also cost two previously successful departures. Both policies finished 190 of 192. In #300123219 the early switch worked at 04:39 and waiting until 10:43 left too little time. In #412345083, switching at 05:10 lost despite no subsequent pilot transfer. Staying cleared North at 17:47. The second sample had already been inspected in the [previous trial](helm-choice.md).

## Next test

Compare voluntary recovery, immediate retry and continued duty with a fixed time budget per player. Count boats brought home, full assignments, irreversible choices understood before clicking and players who voluntarily try another departure. If nobody values the boat once the assignment is lost, revisit the consequences and debrief before building more station screens.

Run `node tools/shore124.mjs` and `node tools/split124.mjs` for the two simulated samples. After packaging, run `node tools/damage124.mjs` and `node tools/shore-play124.mjs` (add EARLY=1 for the speed order). Compare the [earlier browser run](../evidence/core124/old/live.json) with [the revised run](../evidence/core124/play/live.json). The comparison covers scripted desktop use. The rival evidence comes from reviews and captures.
