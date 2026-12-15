# How much does one decision buy?

On departure #512345115 the port moved its pilot at 10:43. Sable could keep Outer or turn back to North. [Stay](../evidence/core132/new/stay.jpg) and the final hold reaches 122 of 210 seconds. [Switch](../evidence/core132/new/switch.jpg) and North clears at 21:17 with 43 seconds left.

In the [old debrief](../evidence/core132/old/switch.jpg), the log put the captain’s choice before the same-second event that prompted it. It also gave two hold lengths without naming their passage. Both records now put the event first and identify the passage being compared. Compare the [old](../evidence/core132/old/switch.json) and [new](../evidence/core132/new/switch.json) records from the same saved orders.

An independent reader preferred the [first revision](../evidence/core132/first/switch.jpg) but believed Outer stayed at 210 seconds. It had increased from 12 seconds. The revised log gives both changes explicitly. A second independent reader recovered both correctly but could only infer where the pilot went and why the port needed to reassign anyone. These are agent readings of stills, with no human comparison. The [live report](../evidence/core132/report/returned.jpg) now identifies Outer as the alternate on the title departure with North selected.

## The exceptional case

The earlier 192 returns reproduced the archived results row for row. A separate run reproduced all 96 fresh natural departures in [the trial data](../evidence/core132/watch.json). Each began with Auto steering to the passage staffed for a 12-second hold. At 01:00 the script stopped for relief or continued on recall. At 03:00 the completed assignment was the common starting state for each return comparison.

| Return policy | Cleared out of 96 |
|---|---:|
| Always North | 81 |
| Always Outer | 82 |
| Keep initial passage | 92 |
| Follow every transfer | 91 |
| Switch only if current hold is impossible and the other passage has a projected finish | 94 |

Fourteen departures required North and fifteen required Outer when choosing once at 03:00. Both worked on 67. Eighteen transfers occurred. The conditional rule changed course just twice, saving both. Two losses remained. A different opening can reward a different route even when little attention is required later.

## Change the appointment alone

Clone each departure before the first tick. Set Fjord’s appointment to 11:00 in one clone and 17:00 in the other. Keep geography, weather, orders and all other initial state identical. In each pair the branch with the natural time had to reproduce both original fixed-route results exactly.

| Fixed route | Only early succeeds | Only late succeeds |
|---|---:|---:|
| North | 7 | 5 |
| Outer | 6 | 5 |

Only four seeds reversed which passage alone could succeed. These were 512345082, 512345109, 512345211 and 512345241. The appointments are synthetic comparisons. A player cannot set them. This misses the proposed ten-per-branch threshold. Expanding the number of pilot schedules has low priority.

## Move the next test earlier

The 01:00 message already matters. Across both appointment variants an unconditional stop at 01:00 or 01:30 completed 55 assignments out of 96. Waiting until 02:00 or 02:30 to stop or continuing to 03:00 completed 41. Responding to the dispatch cleared all 96. This measures two scripted responses to explicit instructions. It leaves open whether the player ever needs to weigh competing priorities before returning.

Keep these tests as regression checks. In the next comparison hold the assignment fixed and vary a machinery interruption and an order revision independently. Score crew availability, assignment credit and hull condition at the assignment deadline. Only then score the passage. Include standard departures outside Sealed watches. The [Cold Waters](cold-waters.md) and [Sea Power](sea-power.md) studies motivate this change in focus. They supply no benchmark for the numerical thresholds.

Run `node tools/watch132.mjs` for the simulation. Run `BASELINE=1 node tools/review132.mjs` with the adjacent 0.131 standalone file, then `node tools/review132.mjs` with the current offline build. The browser restores one second before each ending and plays the final tick. The script asserts log order and checks horizontal overflow at 1280 × 720.
