# 0.187 · Save the last completed chart line

Regional Open ocean lost a measured span whenever the player continued a battle. Putting the points into the simulation journal would have required changing the replay format for a purely visual annotation. Instead, the optional chart record stores both the inspected vessel and the last two completed world points. It must match the full primary journal. The journal and its checksum stay unchanged.

Choose **Save battle** while measuring to keep the last completed line. An unfinished replacement is discarded on reload. **Continue battle** opens paused with measurement mode off. To remove a saved line, choose **Clear** and save again. Starting a new battle resets the tool. Pan and zoom are still session settings.

## Comparison

At 1440 × 900, save with a 13.22 km line and one point of a replacement. Compare [0.186 after Continue](evidence/core187/before/restored.jpg) with [0.187 after Continue](evidence/core187/play/restored.jpg) and [after clearing and resaving](evidence/core187/play/resaved.jpg).

## Failure cases

An independent review flagged identical journals in different tabs, loss of old vessel preferences and storage errors. Replacement now checks the optional record again inside the save lock. The confirmation compares the old and current line lengths. Earlier vessel-only records still work. Invalid points cannot change orders or invalidate the battle. A recovered backup ignores the primary chart record. Optional storage can fail independently, in which case a warning lets the player resume or complete a requested departure.

## Reproduce

Run `npm test`, `npm run build` and `npm run offline`. With Chromium installed run the following separately.

- `BUILD=../Abyss-0.186.0.html node tools/save187.mjs` captures the earlier behavior.
- `node tools/save187.mjs` checks reload, clearing and storage failure.
- `node tools/upgrade187.mjs` continues an actual 0.186 checkpoint from the previous build and checks restart.
- `node tools/stale187.mjs` races two replacement dialogs with identical journals.
- `node tools/standalone.js` checks offline startup.
