# 0.208 · Compare the cost of both exits

Open Q on a regional patrol with a booking offer. Each row shows the wait now and the wait after booking the currently selected exit. The column names that exit. The buttons keep the current choice, select the other exit or book the selected exit. During a repair the selection stays locked. Opening the dialog makes no booking.

In scenario 7 at 02:40, booking East changes East from 210 to 90 seconds and West from 12 to 210. Selecting West instead leaves the booking open. Booking West would raise its wait from 12 to 90 seconds. The times apply inside each exit. Traffic can still delay arrival.

## Verification

- [Before](evidence/core208/before/regular-1152.jpg) · At 1152 × 720, the 0.207 panel overflowed by 25 pixels and the fixed footer covered the last explanation.
- [After](evidence/core208/play/regular-1152.jpg) · Only the forecast area scrolls on longer reports. The buttons occupy a separate row. A common deadline warning replaces two identical warnings when current orders reach neither exit.
- [During repair](evidence/core208/play/repair-1152.jpg) · Both waits are visible and exit selection is unavailable. A restored booking retains its original waits.
- [Baseline](evidence/core208/before/report.json) and [comparison](evidence/core208/play/report.json) use the same two journals at 1152 × 720 and 1440 × 900. The checks measure overflow, footer and button overlap, hit testing, initial focus and unchanged orders after Enter, Space and Escape. [Booking replay](evidence/core208/booking/report.json) checks explicit selection, the save and the restored state.

The [pilot exercise](evidence/core208/transfer.json) also checks the keyboard path when booking is unavailable. The old browser test assumed selecting West would steer automatically and expected 21:57. Selection alone preserved heading and timed out at 22:00. The revised test checks that unchanged heading first, then uses a separate keyboard order on the helm. Watch A completed at 21:44 by staying on course. Watch B completed at 21:59 after the manual turn. The two opposite choices timed out. No movement rules changed.

This implements the booking comparison from [the interface study](https://github.com/bpuryear/abyss-hunters/pull/29). The wider panel covers a little more of the inactive chart while open. Other states with long forecasts can require scrolling. Human comprehension and M2 performance remain unverified. A separate Node profiling pass found that long patrols spend additional time projecting the new tug route when Q opens. The projection still runs synchronously.

## Reproduce

Place the 0.207 standalone build alongside the checkout. Run the following from the repository root with Chromium installed.

```sh
npm ci
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.207.0.html OUT=/tmp/old-comparison node tools/compare208.mjs
OUT=/tmp/new-comparison node tools/compare208.mjs
OUT=/tmp/booking-check node tools/booking203.mjs
node tools/transfer136.mjs
```
