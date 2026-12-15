# 0.186 · Manual chart ruler

Removing automatic waypoints in 0.185 left players estimating distance from the scale bar. A line anchored to Sable would change as she moved. Two fixed chart points let the player measure any span and return to it later in the session.

Open the local chart in regional Open ocean and choose **Measure**. Click twice. The distance is the straight-line span in the chart’s local metre coordinates. You can still pan and zoom. A third click begins a replacement line. **Done** or **Escape** discards an unfinished replacement and returns to ordinary chart clicks. **Clear** removes the line and exits measurement mode.

The tool has no vessel or order references. The input handler remembers whether measurement owned the press so a release after Escape cannot issue a heading. Leaving the local chart ends picking. The completed line survives a view change but stays out of the overview, inset and save journal.

## Visual comparison

At 1440 × 900 and 00:00, compare the [previous chart](evidence/core186/before/initial.jpg), [first pass](evidence/core186/review/completed.jpg) and [revised ruler](evidence/core186/play/completed.jpg). The first pass retained the steering hint. An independent reviewer also found the gold rings too similar to the exit and the readout too far away. The revised line has a separate violet color and uses the chart’s label placement logic. The toolbar still shows the distance if the caption cannot fit.

## Reproduce

Run `npm test`, `npm run build` and `npm run offline`. The browser scripts use Chromium. Set CHROME if the executable is outside /usr/bin/chromium.

- `node tools/baseline186.mjs` captures the previous version from ../Abyss-0.185.0.html.
- `node tools/measure186.mjs` checks the paused chart, zoom, replacement, Escape during a click and clearing. See the [order and clock readings](evidence/core186/play/report.json).
- `node tools/running186.mjs` checks live play at 1152 × 720, including view changes and control overlap.
- `node tools/standalone.js` checks offline startup.
