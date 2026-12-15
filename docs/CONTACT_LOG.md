# Open ocean · Contact log and exit wording

Start a new **Open ocean** patrol and choose a station in **Sable · Watch**. Let 12 game seconds pass, then open **Contact log**. The clock pauses. The log stores up to 64 crew reports, newest first. Each tab plots the latest written position per contact for that station. Select a row or marker to read the history across stations. A station tab also lets you request the next report and return to play. If you were paused, press Space to advance.

The chart shows a live track for three game minutes. The log keeps the original snapshot, even when the ship moves. A hollow marker and **Expired** identify an old entry. Selecting it never selects a live ship, changes the camera or issues orders. The map remains centred on Sable's present position.

These are fictional station cards. A seed determines which contact each station reports first. The stations share the same duration and all can finish the deck. The maps do not simulate physical sensors. Active contacts still have perfect live positions. Public traffic stays visible. Close symbols can overlap and the roster is the fallback. Repeated reports retain their times but only the latest position per contact appears on each tab. Regional journals 31–34 replay the log. Earlier saves retain their previous station choices and motion.

## Interface review

The [opening chart before edits](evidence/core166/before/chart.jpg) said “Clear now” beside a return circle while the status strip said “Hold locked”. The first message described traffic and the second described the objective. The [revised chart](evidence/core166/words/chart.jpg) labels the **East exit** and **West exit** by their relative positions and gives traffic its own line. Finish the objective and stay in the selected gold circle for 12 uninterrupted seconds. **Q** compares exits. Traffic or switching exits can restart the timer.

At 1280 × 720 the [opening brief](evidence/core166/words/brief.jpg) fell from 197 to 105 whitespace-separated tokens in the rendered text transcript. The [comparison](evidence/core166/words/routes.jpg) fell from 67 to 63. This compares the [early 166 build](evidence/core166/before/report.json) against the [final script](evidence/core166/words/report.json). It measures copy length, not comprehension. The wording pass targets the opening, brief, route comparison and chart of new standard regional games. Older assignments and some late event reports still use the previous names.

The [Cold Waters review study](gap51/cold-waters.md), [Sea Power screenshots](SEA_VISUALS.md) and [Silent Hunter IV review](SH4_REVIEW.md) informed the adjacent map and roster, explicit return condition and quick log access. The comparison used secondary sources. There was no fresh competitor video, blind evaluation or Mac benchmark.

## Reproduction

Run from the project directory with Chromium, Node, FFmpeg and the installed dependencies.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/log166.mjs
node tools/wording166.mjs
node tools/patrol166.mjs
CHECK_HELM=1 OUT=docs/evidence/core166/watch node tools/watch164.mjs
OUT=docs/evidence/core166/regions node tools/regions164.mjs
node tools/coast165.mjs
```

[Report test](evidence/core166/log/report.json) · [Radar](evidence/core166/log/radar.jpg) · [Sonar](evidence/core166/log/sonar.jpg) · [Mixed ages](evidence/core166/log/combined.jpg) · [Expiry](evidence/core166/log/expired.jpg)
