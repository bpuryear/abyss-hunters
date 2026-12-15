# Watch reports during accelerated play · 0.168

In a new **Open ocean** session, choose a station, then press **N** or **Next event**. The game runs to the next event, including a report arriving or expiring. If something else interrupts first, press N again. Ordinary play and manual speed controls still advance continuously. A second press of N while seeking cancels the run.

Each temporary contact has its own countdown. Its last 30 seconds are underlined. Public traffic has no countdown. The four station buttons disable while a report is in progress or all contacts are current. **K** opens the Watch log for the patrol timeline and depth at each event. **Contact log** opens the recorded positions and their station history.

## What changed in play

In the [0.167 baseline](evidence/core168/before/report.json), players who requested a report at departure and used Next event advanced to 02:12. That skipped the delivery at 00:12 and consumed two of the three minutes available to review it. A single countdown in the station message could also appear to refer to the latest contact when it belonged to another ship.

The [same departure](evidence/core168/seek/report.json) now stops on delivery at 00:12. A second request stops at 00:24. [Both countdowns](evidence/core168/seek/Sonar.jpg) show the correct time left. The next stop remains the convoy incident at 02:12. The two entries expire at 03:12 and 03:24. The [Watch log](evidence/core168/seek/watchLog.jpg) records the complete sequence. Pressing Enter on the first report reviews 00:12 without moving the patrol clock from 03:24.

The game checks timestamps in the written history because a renewal can preserve the message, selected roster count and contact name. On coincident events, an urgent patrol event can take precedence in the pause message. Both events remain in the Watch log. Up to 32 patrol entries and 64 reports with their elapsed expiries are combined when opening the log. Saved journals remain unchanged. The existing fictional card draws, report durations and older patrol rules are unchanged. This release does not model physical sensors.

## Reproduction

Run from the project directory with Node and Chromium installed. The browser tests use a controlled clock. Desktop capture sizes are 1280 × 720 and 1152 × 720. Machine performance and comparative user testing remain unverified.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.167.0.html OUT=docs/evidence/core168/before node tools/seek168.mjs
node tools/seek168.mjs
CHECK_TIMERS=1 CHECK_HELM=1 OUT=docs/evidence/core168/watch node tools/watch164.mjs
CHECK_TIMERS=1 WIDTH=1280 HEIGHT=720 OUT=docs/evidence/core168/roster node tools/watch164.mjs
OUT=docs/evidence/core168/history node tools/history167.mjs
```
