# The next decision for Project Abyss

**0.96 findings** · The [0.97 comparison](routing.md) now covers the scripted portion of the first priority below. The waiting criterion failed. Human evaluation remains open.

**Test whether the player changes course for a reason they can explain.** Forty-five version increments after our first study, Abyss gives the captain more control over a journey. The original automated crew still gets exactly the same results in Open ocean. The next investment should go into how an encounter unfolds.

The [Cold Waters study](cold-waters.md) makes the case for varied assignments and consequential decisions. The [Sea Power study](sea-power.md) shows why the chart and the scene need to agree while a player inspects a changing situation. For Abyss the common test is one boat, one journey and one credible reason to revise a plan. Fleet command and more campaign content can wait.

## What the new build changes

Choose [Convoy crossing · Random](../evidence/core96/selected.png). It opens a [paused chart](../evidence/core96/chart.png) with a new encounter number, standard crew and Outer reach selected. The departure uses automatic helm. The number can be entered in Plan battle to revisit a situation. **Space** begins the clock. **N** runs to the next event. A civilian delay can affect the return. Open ocean remains the default for a repeatable start. The crossing simulation was already available through the planner.

An early reviewer read the initial route as a change they had made and saw two unexplained distances. The final opening names the selected passage and labels the distance to its centre. ETA refers to entering the circle. A ship in the roster has its own distance.

## What 3,072 replayed encounters tell us

Running the same six scripted policies against the same 256 seeds and two routes produced a [summary](../evidence/core96/decision-gap.json) identical to the [0.51 baseline](../evidence/gap51/decision-gap.json). The three crew allocations produced identical aggregate win counts within each assistance setting.

| Open ocean, standard crew | Result | Interpretation |
|---|---:|---|
| Automatic patch | 498 wins in 512 | Only fourteen losses leave little room to show an advantage through wins alone. |
| No automatic patch | 145 wins in 512 | This script leaves the incident unattended. A human taking manual control could do much better. |
| First objective | 3,072 of 3,072 across all policies | The opening did little to separate these runs. |
| Median successful times with automatic patch | 01:12 first objective, 17:02 finish | Look for meaningful decisions during the return. The two medians describe simulated time. |

New [pump choices](../evidence/core95/narrow/workshop.png) and [course reviews](../evidence/core92/preview.png) give a player ways to intervene that this old script never uses. Equal summaries do not establish that those choices lack value. They show how much of the added depth a successful script can ignore.

## Which world should a new player see?

These are 128 passive starts per column using identical seeds 0–127. The first two use the same opening passage. The last changes only the passage in Convoy crossing. Entries count runs where at least one civilian displayed the named activity. Several can occur during a single run.

| Observation | Open ocean · North | Crossing · North | Crossing · Outer |
|---|---:|---:|---:|
| Engine trouble | 128 | 59 | 59 |
| Waiting | 128 | 90 | 90 |
| Regrouping | 128 | 59 | 59 |
| Heavy seas | 0 | 42 | 42 |
| Yielding | 0 | 20 | 20 |
| Closest horizontal separation from Sable | 11.26 km | 3.71 km | 27 m |

[Open ocean](../evidence/core96/ocean.json) reproduces the original result exactly. [Crossing North](../evidence/core96/crossing.json) already has more variation. [Crossing Outer](../evidence/core96/outer.json) brings the player much closer. The 27 m extreme is horizontal centre distance to Puffin at 12:46 on seed 17, with Sable at 38 m depth. It warrants a visual scale check. This metric alone cannot establish physical contact. None of the passive runs lasted to the deadline. They ended between 12:15 and 16:15.

## Release priorities

| Order | Player problem | Test and decision |
|---|---|---|
| 1 · Encounter | Is routing a decision or a solved opening? | Compare fixed North, fixed Outer and one allowed revision after a civilian report. Match seeds, crew, clock and assistance. Publish paired outcomes and waiting time. Keep the current default until both fixed routes have unique wins and the revision passes the roadmap gate. |
| 2 · Interface | Can someone tell where Sable is going and what to do next? | On a muted departure ask for the current objective, chosen passage, actual and ordered speeds, and meaning of both distances. Record errors before offering help. Run with the helm compact and another ship selected. |
| 3 · Debrief | The log records events but gives limited help explaining a choice. | Connect a report, a changed order and its consequence on one timeline. Ask independent players to explain a setback without reading the implementation. |
| 4 · World | More variation in one incident can still feel like one mission. | Prototype three assignments with distinct constraints on existing geography. Keep only versions that produce different decisions under comparable starting conditions. |
| Parallel · Art and performance | A still frame cannot establish motion, scale or frame time. | Capture the same crossings in motion with matched cameras, including seed 17. Measure sustained High on the target M2 before committing to more asset density. |
| Deferred · Campaign | A larger map multiplies repetitive encounters. | Revisit linked deployments after the encounter and debrief tests succeed. |

Use the [detailed roadmap](roadmap.md) for acceptance criteria, baseline weaknesses and release history. The genre evidence comes from manuals, reviews and screenshots, with source limitations in the individual chapters. There is no paired current retail playtest, blinded competitive win or verified M2 performance result here.
