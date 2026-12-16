# #102 · Keyboard decisions across the 960 px boundary

[Roadmap reproduction on #168](https://github.com/bpuryear/abyss-hunters/pull/168#issuecomment-7767258617)

From Training → Crew drill, press Escape on the support sheet. At 03:03, Tab to Skip this breach. Shrink the window from 960 to 959 px while Skip has focus. Press Space. Look for “Patch saved for a later breach”, a paused clock and a visible focus outline on Pause. Repeat with Enter and with Patch once.

## Before and after

On [7f7e6ac](evidence/narrow-crew/before.json), Space resumed the clock with the [decision still pending](evidence/narrow-crew/before.jpg). Enter applied the choice and left focus on the page body. Each problem reproduced on both buttons at a fresh 959 px and after resizing.

A focused crew button now receives native Space activation at any width. If the focused choice disappears, the narrow layout returns focus to Pause. The wider layout keeps its Stations behavior.

Compare the [same Skip action after the fix](evidence/narrow-crew/after.jpg). The [keyboard runs](evidence/narrow-crew/keys.json) count native activations and check the outcome, orders, clock, storage and focus. They also exercise ordinary Space after clearing focus. The 960×600 controls use 120% text with the desk open and closed in chart and exterior views.

Independent review identified a missing check for the next keystroke on Pause itself. The independent [resize replay](evidence/narrow-crew/resize.json) covers 1280 → 959 and fresh 900 px. After Skip, Space resumes to 03:04 and Space again holds that time. Letting the choice expire at 03:15 also restores visible focus without pausing. Compare the [original results](evidence/narrow-crew/resize-before.json).

Production and offline builds succeeded. All 1,381 automated tests passed.

## Reproduce

Build 7f7e6ac separately using the same build commands and copy its dist/Abyss.html to /tmp/nkeys-old.html. Run the browser tools from this revision with Chromium installed.

```sh
npm run build && npm run offline
BUILD=/tmp/nkeys-old.html OUT=results/narrow-before node tools/crew-choice.mjs --baseline --narrow
BUILD=/tmp/nkeys-old.html OUT=results/resize-before node tools/crew-resize.mjs --baseline
node tools/crew-choice.mjs
node tools/crew-resize.mjs
npm test
```

## Remaining gaps

The legacy layout below 960 px still clips some edge content. At a fresh 959 px it took 28 Tab presses to reach Patch and 29 to reach Skip. The temporary closure message from #171 remains specific to the wider shell. These tests do not establish player recognition, screen reader behavior or Mac performance.
