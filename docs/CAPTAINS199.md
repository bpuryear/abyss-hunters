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

## Paired departures with and without a berth closure

[Issue #4](https://github.com/bpuryear/abyss-hunters/issues/4) asks whether independent traffic can change a captain’s plans. In a matched departure, the same disruption produced a **198-second difference in the wait at each exit**. With the berth open, changing the captain’s priority had no observable effect.

For a blind repeat, give readers only the [public reports](evidence/captains4/reports.txt). The [answer key](evidence/captains4/key.txt) records the departure conditions, times in seconds, travel and build hash. Chromium read the Norwegian Sea Convoy panel at 1440 × 900 with the boat ordered stopped. Each case shows the roster and Fjord’s report at 02:50 and 11:40. The roster’s line breaks were normalized for reading. No private priority was added to the UI.

| Run | Bergen’s berth | Fjord’s action | Pilot arrival | Final East / West wait |
|---|---|---|---|---|
| A | Closed 01:00–03:00 | Stayed with Bergen at 02:00 | 11:04 | 210 s / 12 s |
| B | Closed 01:00–03:00 | Left at 02:00 | 09:34 | 12 s / 210 s |
| C | Open | Remained in formation | 09:34 | 210 s / 12 s |
| D | Open | Remained in formation | 09:34 | 210 s / 12 s |

Bergen resumed movement at 03:01. The 11:00 appointment had no cutoff in these runs. B and C arrived at the same time. Only B arrived independently and moved the pilot.

### What readers understood

Two independent AI readers saw only the anonymized report file. Both recognized that Fjord waited in A and left in B. Both would reconsider West after the swap and choose East only if reaching it cost less than 198 extra seconds. They found C and D indistinguishable and saw no reason to change course. Neither could recover the cause or exact end of the port hold from those snapshots, or read numerical waits for the quiet pair. A useful next comparison would show the dated reopening and the current waits in the same report.

Both readers saw the same order. They described hypothetical decisions. No human playtest, actual course change or chart usability measurement was involved.

### Simulation and reload checks

On revision 574d0c8, seed 5 in regional Long patrol, the Western Pacific and Norwegian Sea shared the same civilian route. The two integrations produced the same timings. Each trial checked all three ships’ positions, heading, speed, activity, decision and arrival every second through 13:20. The detached simulation used scheduled traffic alone. With Sable present, a zero-speed order allowed 312 m of drift from departure and the moving boat ended 3,932 m away. Civilian motion agreed across all three conditions. No proximity effect appeared in this sample.

Both player runs saved at 01:30 and resumed under the same conditions. The restored states matched their uninterrupted counterparts through 13:20. A used the stock departure. B–D controlled only the captain priority and berth closure at initialization in memory. The journal stores the seed, so these experimental variants require the same controls on replay. Separate stock tests cover both natural decisions and older regional journals. This study stops at the pilot outcome. It does not test a friendly crew accepting a request or a later patrol.

Run from the repository root with Node 24 and Chromium. Set CHROME if Chromium is elsewhere. The script checks the two departure expressions before substituting them in the offline build. Review those checks if the bundler changes.

```sh
npm run offline
node --test captain-journey199.test.js captain-replay199.test.js port-journey197.test.js
node tools/captains4.mjs
diff docs/evidence/captains4/reports.txt results/captains4/reports.txt
```
