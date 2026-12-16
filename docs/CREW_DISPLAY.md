# #102 · Reading a missed crew decision at 32×

In Training → Crew, close the sheet and resume. Leave the decision alone. At 03:14 press T five times. On [3d65cd5](evidence/crew-display/before.json), a single 250 ms frame reached [03:22](evidence/crew-display/before.jpg) without displaying the 03:15 closure. A 500 ms frame reached 03:30 with the same loss. Two 16 ms frames showed the closure, but the six simulation seconds available to read it lasted only 187.5 ms at 32×.

The HUD now holds the current incident's closure in memory for two seconds of active display time, starting with the first refresh after the event. The regular six simulation seconds still apply if longer. A newer incident takes precedence. Starting or loading a patrol discards the timer. The Watch record and game speed are unchanged.

## What the replay measures

* The [chart at 960×600 and 120%](evidence/crew-display/chart-250-first.jpg) and [exterior at 1280×720 and 100%](evidence/crew-display/exterior-250-first.jpg) show the closure on the first eligible frame after a 250 or 500 ms gap. The crew line and water warning occupy separate rectangles. Neither decision button returns.
* The [timing replay](evidence/crew-display/timing.json) pauses for three seconds after the first sample. It then runs 750 ms at 32× and switches to 8× so the drill stays playable. Samples check the message at 1,970 ms of running time and its absence at 2,130 ms. At steady 1× the last visible sample is 03:20 and the line clears at 03:21. Extra chart runs cover accelerating immediately after closure and returning from a narrower view.
* The [03:22 save](evidence/crew-display/reload.json) matches the [original journal](evidence/crew-display/reload-before.json). Reload starts paused without the temporary message. Watch shows 03:15 and 01:51 once each. [Patch and Skip](evidence/crew-display/choices.json) check for transient false closures and search for duplicates after a decision.
* Production and offline builds succeeded and 1,381 tests passed.

## Reproduce

Use Chromium and the offline build. For comparison, build 3d65cd5 separately with the same commands and copy dist/Abyss.html to /tmp/crew-before.html. Run the replay tools from the candidate revision.

```sh
npm run build && npm run offline
BUILD=/tmp/crew-before.html OUT=results/crew-before node tools/crew-expiry.mjs --baseline
BUILD=/tmp/crew-before.html OUT=results/reload-before node tools/crew-expiry-reload.mjs --baseline
node tools/crew-expiry.mjs
node tools/crew-expiry-reload.mjs
node tools/crew-expiry-choices.mjs
npm test
```

These are controlled frame schedules on Linux. They do not measure how often stalls occur, player comprehension or Mac performance. For the weekly study, ask what changed and whether the player can still act before they open Watch.
