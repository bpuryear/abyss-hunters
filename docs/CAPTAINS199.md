# 0.199 · Keep the appointment or stay together?

The [independent groups roadmap](https://github.com/bpuryear/abyss-hunters/issues/4) asks whether captains with different priorities make recognizably different choices. Previously Fjord always left when a delay put its pilot appointment at risk. On new regional departures some captains now keep station with Bergen and accept a late arrival. Others leave as before. The departure seed determines the priority. Players see the public decision once the delay and separation warrant it. There is no new player order.

A waiting captain stays in formation through recovery. The ship can keep moving at a reduced speed. If Fjord reaches the pilot alone the existing rule can swap the exit waits. A captain that stays with the convoy keeps the existing allocation.

## Same circumstances, different choices

The [paired measurements](evidence/core199/journeys.json) vary only the captain’s priority within each pair. The simulated controls use a cloned departure. Both regions share the same civilian lane. Twelve runs covered 800 game seconds each across the Norwegian Sea and Western Pacific.

| Departure | Decision | Pilot arrival, schedule first | Pilot arrival, stay together | Effect on Sable |
|---|---|---|---|---|
| 5 · berth closed | 02:00 | 09:34 | 11:04 | Leaving moves the 12 s wait from West to East. |
| 61 · engine trouble | 03:35 | 09:38 | 11:35 | Leaving moves the 12 s wait from East to West. |
| 28 · berth closed | No appointment pressure | 12:59 | 12:59 | No change to exit waits. |

Fjord’s pilot appointment was 11:00 in the first two cases and 17:00 in the third. At 02:50 in departure 5, the independent ship made 9.54 kn over ground. The waiting ship made 4.80 kn. Preference alone never triggers a split.

## What the player saw

The browser compared the same departure 5 on 0.198 and 0.199 at 1152 × 720. At 01:04 the [old](evidence/core199/before/closed.jpg) and [new](evidence/core199/play/closed.jpg) charts were byte-identical. At 02:40 the lead ship’s actual ground speed and activity differed. The [watch log](evidence/core199/play/watch.jpg) recorded the choice at 02:00. Orders stayed at 036°, 9 kn and 38 m.

Two independent AI readers reviewed the [solo](evidence/core199/before/detail.jpg) and [waiting](evidence/core199/first.jpg) panels in opposite orders without version labels. Both identified the appointment versus convoy tradeoff. Both saw why they might prefer different exits. One initially mistook projected waits for the current ones. The [revised panel](evidence/core199/play/detail.jpg) explicitly labels current waits. A separate [solo check](evidence/core199/solo/report.json) covers the conditional change. These are internal observations, with human comprehension still open.

Regional journals 43–46 reconstruct the decision from departure and time. Checks before and after the decision compare state through 665 seconds in all four regions. Frozen versions 39–42 retain the solo decision for departure 5.

## Reproduce

Build the offline file and put the previous standalone beside the checkout.

```
WRITE_JOURNEYS=1 node --test captain-journey199.test.js
node --test captain-replay199.test.js convoy-impact.test.js
BUILD=../Abyss-0.198.0.html node tools/captain199.mjs
node tools/captain199.mjs
node tools/solo199.mjs
OUT=/tmp/save199 node tools/save187.mjs
```

[Earlier browser results](evidence/core199/before/report.json) · [Revised results](evidence/core199/play/report.json)

## Reading the result in Convoy and Compare exits

On the [earlier comparison](evidence/pilot-outcome/before.jpg), the player could see East 210 s and West 12 s without learning why the waits had reversed. In the Norwegian Sea test, Fjord sailed alone at 03:26 and arrived at 11:08 for an 11:00 appointment. On this patrol the pilot still moved. On a watch with a deadline, a late arrival leaves the waits unchanged. Applying the deadline to every patrol would have changed the simulation.

The [Convoy report](evidence/pilot-outcome/1152-convoy.jpg) and [exit comparison](evidence/pilot-outcome/1152-compare.jpg) now share a dated explanation drawn from public events. An independent reader found the appointment time alone ambiguous, so Convoy now distinguishes a deadline from a scheduled time without a cutoff. The comparison uses extra vertical space. Booked exits retain their existing terms.

Run tools/pilot-outcome.mjs with Node against the offline build. The [before](evidence/pilot-outcome/before.json) and [after](evidence/pilot-outcome/after.json) runs at 1152 × 720 and 1440 × 900 restore the same journal and check both dialogs, button access, clock and manual orders. [Simulation tests](../pilot-outcome.test.js) also cover a missed watch deadline, staying with Bergen, both booking cases and a synthetic wait already in progress. Those cases still need separate human playtests.
