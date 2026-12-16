# Compact exit caption and Watch return

Build owns the chart and exterior inset under [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#2](https://github.com/bpuryear/abyss-hunters/issues/2). A reviewer of the [first comparison](RESUME_ROUTE.md) saw marks over East exit. At 21:59 the fixed label row crossed three separate convoy symbols. At a narrower width the old 32 px threshold hid the caption even with ample space above.

The inset draws the symbols first and tests rows around the exit against the plotted markers and labels. The distance uses the same units and rounding. Changing the zoom or moving the markers would have changed the player's spatial reference. In a fully occupied inset the caption can still overlap when no candidate row fits.

| 21:59 viewport | Previous | Revised | Revised minimum clearance |
| --- | --- | --- | ---: |
| 1280×720 | [Three overlaps](evidence/crossing-watch/before-1280.png) | [East exit](evidence/crossing-watch/after-1280.png) | 6.60 px |
| 1152×720 | [Missing](evidence/crossing-watch/before-1152.png) | [East exit](evidence/crossing-watch/after-1152.png) | 9.34 px |

[Before](evidence/crossing-watch/before.json) · [After](evidence/crossing-watch/after.json). The quiet 00:00 control kept 6.39 km visible at both widths. The test measures the outlined text rectangle against the drawn vessel circles. A blinded Astra reader preferred the revised 1280 capture and missed the absent caption in the smaller baseline. Both the recorded canvas data and saved image confirm it was absent. The reader also flagged the tight cyan group and the lack of a leader to the exit.

## Public patrol at 03:24

[Chart](evidence/crossing-watch/1280-chart.jpg) · [Watch](evidence/crossing-watch/1280-watch.jpg) · [Following Puffin](evidence/crossing-watch/1280-following.jpg) · [Replay results](evidence/crossing-watch/patrol.json)

At 1440×900 and 1280×720 the paused chart drew Sable plus eight public names. Seven were vessels and one was a site. Click Puffin, inspect the tug and go back. Press V, K, Escape, V. Watch retained five prior reports. Puffin returned to the same canvas position and inspection left the camera on Sable. Follow Puffin explicitly, open and close Watch and press I to check the camera. Home restored Sable. Orders, paused time, rate and manual journal stayed unchanged.

The five reports arrived at different times. This checks a paused patrol and complements the [synthetic crossing](CHART_CAPTION_HITS.md). A moving eight-vessel crossing with five concurrent alerts, human response times and missed warnings remain unmeasured.

## Reproduction

Use Linux Chromium, `npm ci`, `npm test`, `npm run build` and `npm run offline`. Reports include the SHA-256 of each offline file. The inset test runs quiet then busy, wider then narrower.

- `BUILD=/path/to/65c2254.html OUT=results/inset-before node tools/inset-exit.mjs --baseline`
- `OUT=results/inset-after node tools/inset-exit.mjs`
- `OUT=results/crossing-watch node tools/crossing-watch.mjs`
- `OUT=results/linked node tools/linked220.mjs` and `OUT=results/route node tools/resume-route.mjs` check the forecast and recovery paths.
