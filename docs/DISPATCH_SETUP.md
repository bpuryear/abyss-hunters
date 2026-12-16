# #102 · Dispatch before Start

Training → Dispatch opens Watch relief at 01:30. Select an order to see whether it meets the 03:00 assignment. Start paused now takes one extra action. Moving the time or changing the assignment clears the selection. Escape and Back to training cancel. Pilot transfer still has its own watch identifiers and now focuses Back on entry.

## Replay

Compare [before](evidence/dispatch-setup/before.jpg) with [opening](evidence/dispatch-setup/960-opening.jpg), [selection](evidence/dispatch-setup/960-ready.jpg) and [paused patrol](evidence/dispatch-setup/960-launch.jpg). Try Stop engines at 01:36 and 01:37 for both assignments. Watch relief changes from Pass to Miss and Early recall reverses it. Ask a new player which action starts the patrol and which side of 900 m counts.

## Evidence from offline Chromium

* [Before on f36fef3](evidence/dispatch-setup/before.json) overflowed by 97 px at 960×600 with 120% text. [Keyboard replay](evidence/dispatch-setup/setup.json) found no clipped controls there or at 1280×720 with 100% text. Independent review found that the rows looked static and the briefing time looked like the order time. The replay includes the revised choice marks and separate time labels.
* [366 comparisons](evidence/dispatch-setup/sweep.json) used keyboard slider changes and synthetic row clicks. For each displayed forecast a separate Node run advanced the game to 03:00. Distance, hull, kits and outcome matched for both assignments, all three orders and every second from 01:00 through 02:00. 183 orders met their assignment.
* All six 01:30 pointer launches saved and reloaded in Chromium. The stored journals matched across [before](evidence/dispatch-setup/saves-before.json) and [after](evidence/dispatch-setup/saves.json). Node advanced decoded copies to 03:00. One [live browser replay](evidence/dispatch-setup/live.json) ran Watch relief with Repair hull to [03:00](evidence/dispatch-setup/after.jpg) using a controlled clock.
* 1,381 tests passed. Human comprehension, screen reader behavior and Mac performance remain unmeasured.

## Repeat

Use Node and Chromium with dependencies installed. Build f36fef3 separately with the same build commands and copy its dist/Abyss.html to /tmp/dispatch-old.html for the first two browser comparisons. Run these from the candidate checkout.

```sh
npm run build && npm run offline
BUILD=/tmp/dispatch-old.html OUT=results/dispatch-old node tools/dispatch-setup.mjs --baseline
BUILD=/tmp/dispatch-old.html OUT=results/dispatch-save-old node tools/dispatch-save.mjs --baseline
node tools/dispatch-setup.mjs
node tools/dispatch-save.mjs
node tools/dispatch-sweep.mjs
OUT=results/dispatch-live node tools/dispatch133.mjs
npm test
```
