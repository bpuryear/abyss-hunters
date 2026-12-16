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

## Following a public contact from the exterior

[Art PR #203](https://github.com/bpuryear/abyss-hunters/pull/203) identified a missing import. The same fault affected existing ships on main. On the 03:24 journal, press V and open Stations → Contacts. Select Kelda or Traffic. On [4ea60cf](evidence/contact-camera/before.json) all three desktop runs raised `status is not a function`. The camera could move while the label still belonged to Sable. The clock showed a second time because the refresh stopped halfway through.

The exterior now uses the same status function as the roster. The observation check still runs first. Press Escape, then V twice. The subject should survive the round trip. Press Home to return the camera to Sable while retaining the selected row.

| 1440×900, 120% text | Original | Revised |
| --- | --- | --- |
| Traffic selected | [Missing subject label](evidence/contact-camera/before.jpg) | [Royal Viking Star](evidence/contact-camera/after.jpg) |

Independent review called out the difference between the selected contact and the current camera subject. At 1280×720, reselect Kelda and leave focus on its row. Use Next event through 04:36. [When the report expires](evidence/contact-camera/expired.jpg), the camera returns to Sable, selection clears and focus moves to Close. The [desktop replay](evidence/contact-camera/after.json) compares the clock, orders and stored journal and repeats the Kelda round trip at 1920×1080.

```sh
BUILD=/tmp/4ea60cf.html OUT=results/camera-before node tools/contact-camera.mjs --baseline
npm run build && npm run offline
OUT=results/camera-after node tools/contact-camera.mjs
npm test
```

The [independent pointer replay](evidence/contact-camera/pointer.json) selected Traffic and entered Photo. [Returning](evidence/contact-camera/photo-return.jpg) restored the Royal Viking Star view and Stations focus. At 1440×900 with 120% text, the observation-only note at the bottom of Contacts still requires scrolling to read in full. These Linux Chromium runs cover existing vessels. They do not validate the new roster in #203, same-tick report renewal in the camera, or M2 performance.

## Observation-only traffic

The independent pointer replay for [#205](https://github.com/bpuryear/abyss-hunters/pull/205) found that selecting Traffic could leave its explanation below the scroll boundary. In [#102](https://github.com/bpuryear/abyss-hunters/issues/102), Contacts now shows “Observation only” beside Traffic, where timed reports show their countdown. The vessel and distance share the second line. Pending status stays separate.

| Paused at 03:24 | [82374f3](evidence/traffic-note/before.json) | [Updated Contacts](evidence/traffic-note/after.json) |
| --- | --- | --- |
| 1280×720, 100% | [Outside the chart list viewport](evidence/traffic-note/before-chart.jpg) | [Visible on the focused row](evidence/traffic-note/after-chart.jpg) |
| 1440×900, 120% | [Clipped in exterior view](evidence/traffic-note/before-exterior.jpg) | [Visible above camera controls](evidence/traffic-note/after-exterior.jpg) |
| 1920×1080, 120% | Visible below the list in both views | Visible in the row in both views |

Open Stations → Contacts, select Kelda and Tab to Traffic. Press Enter or Space on the chart. Escape returns focus to Stations. Switch with V and repeat using the pointer on the explanation. The baseline click used the row itself. The explanation was fully visible in 2 of 6 cases before and 6 of 6 after. All four report clocks, paused time, helm orders and the saved journal stayed unchanged. Independent review requested a check for duplicate announcements. Chromium exposed the phrase once in the button name in all six runs. This checks the accessibility tree only. Actual speech, human recognition time and M2 performance remain unverified for this change.

```sh
BUILD=/tmp/82374f3.html OUT=results/traffic-before node tools/traffic-note.mjs --baseline
npm run build && npm run offline
OUT=results/traffic-after node tools/traffic-note.mjs
OUT=results/traffic-rows node tools/contact-rows.mjs --widths
npm test
```

The [desktop keyboard sweep](evidence/traffic-note/rows.json) checked all five rows at each resolution at 100% and 120% text. All 30 focus rings fit and adjacent fields had 12 CSS pixels of separation. The [independent exterior replay](evidence/traffic-note/expiry.json) selected Traffic at 1440×900 with 120% text, pressed T five times and used N for Next event. When Petrel disappeared at 04:12, Traffic kept selection, keyboard focus and its visible explanation.
