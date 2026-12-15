# A fixed wait or a chance at a shorter one

[The contributor’s study](https://github.com/bpuryear/abyss-hunters/pull/24) asks what the captain can decide while a report is pending. This experiment uses the existing port, pilot and civilian schedules. It adds no mandatory interruption.

Open **Scenario setup**, choose a regional Open ocean start with unequal waits, and press **Q**. The quick start has two short waits, so there is nothing to reserve there. Try scenario ID 7 in the Norwegian Sea. In eligible starts, the port offers a one-time reservation before Fjord arrives or until five minutes before its pilot appointment, whichever comes first.

- **Keep** leaves the current plan alone. Normal civilian events can still change the posted holds.
- **Select** changes the return exit. Manual helm orders stay as set.
- **Book** fixes the selected exit at 90 seconds and the other at 210 seconds for this patrol. Both waits remain attached to their exits if you switch. You give up the chance of a 12-second hold. Traffic can still interrupt a hold.

During repair the same shortcut opens a [limited port view](evidence/core203/play/busy-comparison.jpg). You can agree to the waits while the crew works. Exit switching stays locked. Letting the offer expire leaves the boat underway. The existing overall battle limit still applies.

## The consequence

On departure 7, East required 210 seconds and West 12 at 02:40. With no booking, Fjord arrived alone at 09:19 and East dropped to 12. Booking East fixed it at 90, costing 78 seconds in this case. On departure 28 the convoy stayed together. Booking East instead saved 120 seconds of required hold. These differences measure the required uninterrupted hold. Actual arrival times depend on the voyage.

The [simulation checks](../booking203.test.js) compare booked and quiet paths, two reloads, both exits and all four regions. On departure 10 the port closed at 09:26 upon arrival ahead of the 12:00 cutoff. Tests also cover expiry at both scheduled cutoffs, a hold already underway, malformed orders, repeat booking and older rules. Existing journals without the new order retain their prior outcome. New bookings require a current reader.

## Evidence

Compare the [previous screen](evidence/core203/before/comparison.jpg), [first revision](evidence/core203/first.jpg) and [current screen](evidence/core203/play/comparison.jpg). An independent AI reader could not explain what caused a transfer or whether the reservation forced a route. A second reader of the revision identified the deadline, binding terms and ability to switch but still wanted an explicit statement about the automatic swap. The final copy now says both waits are final even if Fjord arrives solo. The [reloaded comparison](evidence/core203/play/restored.jpg) removes the conditional forecast after booking. No human or cross-game trial.

The [baseline](evidence/core203/before/report.json) and [candidate](evidence/core203/play/report.json) use Chromium at 1152 × 720. The candidate checks keeping the plan, booking, replacing the save and reloading. The setup starts from a replayed journal. Helm orders, pending work and elapsed time are checked separately from the waits.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.202.0.html node tools/booking203.mjs
node tools/booking203.mjs
```
