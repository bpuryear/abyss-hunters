# #102 · Keep the booking confirmation readable

At 03:30 in Broken Convoy, open Orders, choose Kelda orders and accept the watch. Keep Orders open and read the pilot reservation. Escape, open Stations and Tab to Patrol menu. Shrink from 1280×720 to 960×480. Press Enter, then Escape. Shift+Tab back to Close.

| Chromium at 120% text | f00ec45 | Updated |
| --- | --- | --- |
| Orders at 960×600 | [Before](evidence/station-clearance/Orders.jpg) | [After](evidence/station-clearance/orders-after.jpg) |
| Stations at 960×600 | [Before](evidence/station-clearance/Stations.jpg) | [After](evidence/station-clearance/stations-after.jpg) |
| Patrol menu after resize | [Before](evidence/station-clearance/shrink-before.jpg) | [After](evidence/station-clearance/shrink-after.jpg) |

## Results

The [baseline](evidence/station-clearance/before.json) had 36 overlaps and two additional gaps under 8 px. The [updated replay](evidence/station-clearance/clearance.json) measured at least 8 px between the message and the open panel in all 60 combinations of Orders, Stations and Time, ten viewport sizes from 900 to 1920 px wide, and 100% or 120% text. At 03:30 the paused clock, helm orders, keyboard focus and save remained intact. Two additional checks used Space on Pause to resume and pause while Orders stayed open. The panel returned to its original bottom offset when the message cleared.

[Independent keyboard play](evidence/station-clearance/navigation-before.json) found that keeping focus on the same button could leave it below the scrollable list after a resize. The [repeat](evidence/station-clearance/navigation.json) checked the focused button and Close, traversed Stations in both directions, opened Patrol menu and returned at three sizes. The panel scrolls to keep the focused control visible. More scrolling can be necessary on short screens.

The existing scene observer measures the message. Changing the panel size during resize notification produced an undelivered notification warning when the message cleared. Applying the measured height on the next animation frame removed the warning in the replay. The tests check settled layout and browser errors. They do not establish absence of a transient frame of overlap, general chart marker visibility, screen reader usability or Mac performance.

Production and offline builds and 1,381 tests passed. Additional replays cover [short station lists](evidence/station-clearance/stations-resize.json), [crew choices in both views](evidence/station-clearance/stations-crew.json), the [10:56 Broken Convoy result](evidence/station-clearance/convoy-waypoint.json) and [booking save and reload](evidence/station-clearance/convoy-orders.json).

## Reproduce

Build f00ec45 separately with the same commands, copy dist/Abyss.html to /tmp/space-old.html and run the following on this revision with Chromium.

```sh
npm run build && npm run offline
BUILD=/tmp/space-old.html OUT=results/space-before node tools/booking-clearance.mjs --baseline
BUILD=/tmp/space-old.html OUT=results/navigation-before node tools/station-message.mjs --baseline
node tools/booking-clearance.mjs
node tools/station-message.mjs
node tools/stations-resize.mjs
node tools/stations-crew.mjs
node tools/convoy-waypoint.mjs
node tools/convoy-orders.mjs
npm test
```
