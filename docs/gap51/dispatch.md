# Different orders on the same sea

**A change of orders now changes which voyage succeeds.** In the 0.100 [opening audit](priorities.md), 96 starts per mode gave us one assignment per mode. The original crossing remains available. Two optional navigation patrols put the captain on the same chart with a different responsibility. A third option withholds the outcome of the dispatch until the clock reaches one minute.

The trial takes one idea from each reference study. The [Cold Waters review](cold-waters.md) describes variation in what happens after departure. The [Sea Power study](sea-power.md) asks whether players can follow an evolving situation across stations. This build tests a change of orders and the continuity of its presentation. Neither reference game was played head to head.

## Play the comparison

1. Open **Plan battle → Convoy crossing**. Select [Sealed orders](../evidence/core101/1280-sealed-plan.png), **Auto** and **Outer reach**. The chart starts paused. Use Random for an unfamiliar encounter. The same number always gets the same dispatch.
2. Inspect [the blue circle](../evidence/core101/1280-sealed-chart.png). Its centre stays where Sable started. A marker in the planner shows where the current helm orders would put you at 03:00.
3. Press **N** to advance to the next report. The clock pauses at 01:00. [Watch relief](../evidence/core101/1280-relief-dispatch.png) requires Sable within 900 m at 03:00, including the edge. [Early recall](../evidence/core101/1280-recall-dispatch.png) cancels that order and requires Sable beyond 900 m at the same time. Both let you choose either return passage afterward.
4. On encounter 1987, continuing straight at the starting auto setting produces [a missed handover](../evidence/core101/1280-sealed-missed.png). Select the 01:00 dispatch in the log and retry that second. Try slowing down, then restore speed after 03:00. Complete twelve consecutive seconds inside an open return circle before 22:00.

At 01:00 in encounter 1987 the [briefing](../evidence/core101/views/revised.jpg), [exterior](../evidence/core101/views/exterior.jpg) and [chart](../evidence/core101/views/chart.jpg) all reported 454 m from the start and a requirement to remain within 900 m at 03:00.

Watch relief and Early recall expose the order in advance for practice. Sealed orders draws from those same two assignments. All three are navigation exercises. Standard crossing retains the original encounter rules.

## Does the change matter?

The [first test](../evidence/core101/matched.json) compared three briefs, two policies and 96 seeds. At departure the script checked vessel positions, weather, route and helm. At 01:00 and 03:00 it checked that the boat and weather still matched across briefs for the same policy.

| Policy on automatic helm | Watch relief | Early recall |
|---|---:|---:|
| Continue at 16 kn | 0 of 96 finished | 96 of 96 finished |
| Stop at departure, resume at 03:00 | 94 of 96 finished | 0 of 96 finished |

All 96 waiting boats satisfied the handover. Two missed the end of the voyage. Neither navigation-only script completed Standard crossing, which has a separate required objective. The standard control checks geometry and demonstrates the narrower scope of the exercise. It tells us little about comparative difficulty.

## A single rule still wins too often

In [288 sealed runs](../evidence/core101/sealed.json), the same 96 seeds generated 47 recalls and 49 confirmations. Sailing straight won 47. Waiting from departure won 48. Sailing initially, stopping for a confirmed handover and resuming at 03:00 won all 96. The script read the dispatch at 01:00 and never inspected future state.

A second agent ran [1,152 more trials](../evidence/core101/replication.json) on seeds 50001–50096. The response rule won all 96 with automatic helm on each passage. With manual helm it won 14 on North and zero on Outer. Manual starts at 9 kn and the script never steered. The manual scores expose the limitations of a speed-only script. They provide no estimate of human performance.

**Next decision.** Keep the reproducible practice cases. Before expanding this into a campaign, give the relief vessel an independent arrival schedule. Compare two situations where the captain receives the same initial order but faces different consequences for waiting. Keep the current rule as a benchmark and measure waiting, success and player explanations separately. One binary interruption cannot establish lasting replayability.
