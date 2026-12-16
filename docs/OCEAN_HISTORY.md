# Open ocean crossings · #102

Versions 13–15 and 20–30 restore in the patrol shell. A manual starting order on these older charts still allows switching to Auto, W1 and Direct. Sealed watches in version 15 and the later manual-only patrols retain their own controls.

| Keyboard replay | Evidence |
| --- | --- |
| Continue v22 at 00:01 with W1 brake | [17031ee](evidence/ocean-history/before.jpg) · [Revised](evidence/ocean-history/22-restore.jpg) |
| Enter on the task at 960×540 with 120% text | [First attempt](evidence/ocean-history/clipped.jpg) cut off the alternate exit. [Both rows now fit](evidence/ocean-history/22-orders.jpg). |
| Escape, Q, Escape, V twice | [Compare 210 s and 12 s](evidence/ocean-history/22-review.jpg). The [exterior](evidence/ocean-history/22-exterior.jpg) keeps the brake order. |
| Continue v30 at 900×540 with 120% text | [Previous](evidence/ocean-history/regional-before.jpg) · [Manual opening](evidence/ocean-history/restore.jpg) |
| Stations → Contacts → Visual | [Request](evidence/ocean-history/pending.jpg). Close retains focus while choices are disabled. |
| Escape, N, reopen Contacts | [Previous overrun](evidence/ocean-history/overrun.jpg) reached 00:35 and was still running. [Delivery](evidence/ocean-history/read.jpg) now pauses at 00:12. |
| Select the new row, Escape, task → Auto, N | [Expiry](evidence/ocean-history/expired.jpg) pauses at 03:12 and the row disappears. |

An independent reader flagged disabled buttons losing focus. The play agent reproduced 23 px of overflow in Orders on both archived crossings. The desk now uses available space above the view buttons and still reserves the height of active messages. It may scroll for longer orders. [Baseline](evidence/ocean-history/before.json) and [revised](evidence/ocean-history/after.json) cover v14 and v22 with opposite hold lengths. [Regional replay](evidence/ocean-history/regional.json) covers v30. Linux [pilot regression checks](evidence/ocean-history/pilot.json) also passed at 900 px. The browser fixtures used Linux Chromium and controlled time.

Unit tests re-encode all 14 versions with both crew settings and check manual departure, W1 brake, exit switching and holds. Separate tests cover simultaneous expiry and renewal. Remaining #102 checks include human comparisons, spoken output and M2 performance.

## Replay

Build 17031ee separately and copy its offline file to /tmp/ph4.html. Run these commands from this checkout.

```sh
npm run build
npm run offline
BUILD=/tmp/ph4.html OUT=results/crossings-before node tools/ocean-history.mjs --baseline
OUT=results/crossings-after node tools/ocean-history.mjs
BUILD=/tmp/ph4.html OUT=results/regional-before node tools/ocean-watch-history.mjs --baseline
OUT=results/regional-after node tools/ocean-watch-history.mjs
```
