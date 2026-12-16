# Pilot bookings in archived patrols · #102

The same West permit has different consequences at 01:00 and 02:00. The task now distinguishes station duty from departure, including when a journal resumes with the choice pending.

| At 960×540 with 120% text | Player check |
| --- | --- |
| [ccab1d3](evidence/pilot-history/before.jpg) → [revised](evidence/pilot-history/slot-offer.jpg) | At 01:00 the original focus was below the visible sheet. The heading, Inspect, both choices and the instruction to restart after relief now fit together. |
| [First chart](evidence/pilot-history/obstructed.jpg) → [revised](evidence/pilot-history/slot-booked.jpg) | The West receipt covered Sable and East read clear. Check the boat, Bergen’s line and both permit labels. The wider view groups the convoy at this zoom. |
| [Exchange decision](evidence/pilot-history/exchange-review.jpg) → [Orders](evidence/pilot-history/exchange-orders.jpg) | East moves from 16:45 to 14:45. Switch West to keep shore relief, Auto 16 kn and the 20:15 deadline. |

## Replay

1. Continue at 00:59. N opens the sheet. Enter on the heading must leave it unchanged. Escape to inspect. Space reopens the same decision. Tab to Book West and press Enter. The order drops to 0 kn while the boat slows. Confirm the 03:00 watch and Bergen progress. V twice must retain the orders.
2. Repeat with Exchange, choose East and advance with N to 02:00. Inspect and switch West. Check the permit lock in Orders. At [900×540](evidence/pilot-history/narrow.jpg), reopen each choice through the task and Orders instead of Space. Focus moves to Close when the booking button becomes disabled.

The independent play agent ran the [baseline](evidence/pilot-history/before.json) and initial candidate and flagged a duplicate exit name. An independent reader flagged the focus and lock risks. Build removed the repetition and replayed [960 px](evidence/pilot-history/after.json) and [900 px](evidence/pilot-history/orders-900.json). Both kept the stored journal intact. Unit tests re-encode the choices including both revised schedules and the West restart. Linux Chromium used controlled time. Actual speech, player comprehension and M2 performance remain unverified.

Build ccab1d3 separately and copy its offline file to /tmp/dh2.html. From this checkout run

```sh
npm run build
npm run offline
BUILD=/tmp/dh2.html OUT=results/pilot-old node tools/pilot-history.mjs --baseline
OUT=results/pilot-new node tools/pilot-history.mjs
WIDTH=900 HEIGHT=540 OUT=results/pilot-900 node tools/pilot-history.mjs --orders
```
