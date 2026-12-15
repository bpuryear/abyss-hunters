# Seeing the departure

[Four seconds of gameplay](evidence/core179/play/departure.mp4) · [Cold Waters research and sandbox gaps](REFERENCE179.md)

The previous camera cut directly to a close-up in empty water. A player could miss the connection to Sable. Keeping a distant exterior orbit made the small subject hard to read. The new camera begins alongside the bow and follows the moving subject into the existing close-up. The same artwork now appears in free orbit during the event.

The inset, sidebar and routine exit information step out of the way during the dedicated camera shot. **O** toggles Details. **V** switches back to Chart and **Home** returns to Sable. Clock, pause, helm and urgent notices remain available. The chart stays a chart when the player is using it. The event camera respects the auto-camera preference on restore.

## Matched check

| Clock | 0.178 | 0.179 |
|---|---|---|
| 00:00 | [Already isolated](evidence/core179/before/0.jpg) | [Visible bow](evidence/core179/play/0.jpg) |
| 00:01 | [Close-up](evidence/core179/before/1.jpg) | [Separation](evidence/core179/play/1.jpg) |
| 00:02 | [Close-up](evidence/core179/before/2.jpg) | [Trailing bubbles](evidence/core179/play/2.jpg) |
| 00:04 | [Close-up](evidence/core179/before/4.jpg) | [Tracking view](evidence/core179/play/4.jpg) |

The [previous](evidence/core179/before/report.json) and [current](evidence/core179/play/report.json) builds replayed the opening of the same archived journal at 1280 × 720 in Chromium 156. The four-second movie contains 61 silent frames sampled at 15 fps with a controlled clock. This is a capture rate, not a performance measurement. The first frame is paused. O revealed and hid the inset and sidebar. V restored the initial chart layout. A separate tester started Coastal drill in the packaged game and observed the hull and growing trail in two live runs without console errors.

Independent review flagged bright square particles that covered the scene ahead. The replacement uses a small cloud of circular highlights at the hull and a wake that grows with elapsed time. The camera label still overlaps part of the sail at the opening angle. The bottom event strip reserves some unused space to avoid moving controls during play.

This animation uses a local art path relative to the visible hull. It does not depict a simulated world track. No combat rules, outcomes or save formats changed. Very shallow terrain, every possible orbit and every combination of simultaneous alerts have yet to be reviewed.

## Reproduce

Run from the repository root with the previous standalone next to the checkout. FFmpeg is needed for the movie.

```sh
npm test
npm run build && npm run offline && node tools/standalone.js
BUILD=../Abyss-0.178.0.html OUT=/tmp/previous-film node tools/film179.mjs
VIDEO=1 OUT=/tmp/current-film node tools/film179.mjs
```
