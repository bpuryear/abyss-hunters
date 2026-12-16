# Four-corner patrol HUD

[Run the live comparison with the original HUD](HUD_TRIAL.md) for the five-second read and paired hands-on tasks.

## Keeping a station open across views

Open Systems from Stations and press V. The same controls stay in place while the chart gives way to the exterior. Press V again to return. Orders works the same way whether opened from Stations or the task. Escape returns focus to the original opener. Clicking the view switch instead of pressing V keeps focus on the button for the return trip.

[Desktop replay and matched captures](#desktop-replay) cover the damaged patrol at 06:55. See [Patrol controls](PATROL_DOM.md) and [Open ocean](LIVE_HELM.md) for earlier changes.

## First release

Build owns the first playable slice of [#102](https://github.com/bpuryear/abyss-hunters/issues/102) on `build/hud-shell`. The comparison uses [the roadmap study](examples/hud-rebuild/README.md), [#2](https://github.com/bpuryear/abyss-hunters/issues/2) and the [#8](https://github.com/bpuryear/abyss-hunters/issues/8) scene measurements. The new default covers desktop regional single patrols from 1100 CSS pixels. The original journal format and simulation are unchanged.

## Play it

Continue battle. Select the task to check Orders, then Escape. Click Speed or Tab to the reading and press Enter. Right and Left change the order immediately. Escape closes the editor without reversing an order. Press V, K, Escape and V. The clock stays paused through this route. Space resumes, T advances the selected rate and N advances to the next event. The rate button opens the full choice list.

| Previously visible | Where to find it |
| --- | --- |
| Objective, deadline, patrol time left, route alternatives | Task → Orders, Q for comparison when available |
| Helm dials | Select Heading, Speed or Depth. A separate order appears during divergence. |
| History, contact reports and observation | Watch K for chronology. Stations → Contacts for the contact log, observations and selection. |
| Scale, center, measure and forecast | Stations → Chart tools, Y for profile, Home to return to Sable |
| Inset, camera hold, subject, photo and automatic cuts | V → Stations → Camera, Shift+G to hold, P for photo |
| Hull, bilge, heat, conditions and current | Stations → Systems. Damage D and support Shift+D retain their own reviews. |
| Briefing, inventory, listening and other stations | Stations, with U for listening and C for combat review |
| Save, settings, leave | Escape or Stations → Patrol menu |

O and H layout switching are retired in this shell. The station uses the existing controls. Their original locations are still used by other modes. Removing that dependency, the old presentation nodes and the older narrow layouts belongs to the next migration step.

## Matched restores

| Journal | Baseline at e37e5e6 | Candidate | What to check |
| --- | --- | --- | --- |
| 00:00 | [Chart](evidence/patrol-shell/before-opening-chart.jpg) | [Chart](evidence/patrol-shell/final-opening-chart.jpg) | Task and assignment deadline, one editable reading per axis |
| 02:40 | [Exterior](evidence/patrol-shell/before-regional-exterior.jpg) | [Exterior](evidence/patrol-shell/final-regional-exterior.jpg) | Report due in 11 seconds, previous log entry off the live display |
| 06:55 | [Exterior](evidence/patrol-shell/before-repair-exterior.jpg) | [Exterior](evidence/patrol-shell/final-repair-exterior.jpg) | East booked, 9 kn actual, 0 kn ordered, contained leak and 60 s repair |
| 21:59 | [Chart](evidence/patrol-shell/before-deadline-chart.jpg) | [Chart](evidence/patrol-shell/final-deadline-chart.jpg) | Assignment 0:01, report in 12 s, drift 0.9 kn and 98:01 left in Orders |

[Before](evidence/patrol-shell/before.json) and [after](evidence/patrol-shell/final.json) include browser version, bundle hashes, station text and state samples. The deadline replay starts its report at 21:59. The separate backup and tab recovery test starts it four seconds earlier and correctly reports eight seconds left on the manual save.

## Density at 1280 × 720

[Original grid](examples/hud-rebuild/counts.json) and [new grid](evidence/patrol-shell/counts.json) use 14,400 hit tests spaced 8 CSS pixels apart. Read-only overlays participate. The fraction hitting the scene canvas measures exposed area. Both chart and exterior use a 1280 × 720 stage. Canvas-drawn text and symbols count as scene area. This is not an opaque-pixel or label-collision measurement.

| Restore and view | Letter-bearing items | Controls | Exposed scene |
| --- | ---: | ---: | ---: |
| Quiet chart | 121 → 13 | 51 → 9 | 51.8% → 93.0% |
| Quiet exterior | 72 → 13 | 31 → 9 | 73.9% → 93.1% |
| Busy chart | 144 → 27 | 47 → 9 | 51.3% → 89.8% |
| Busy exterior | 98 → 27 | 32 → 9 | 70.3% → 89.9% |

The original letter-token rule now counts text under a transparent helm edit button as belonging to that button. Numeric tokens including times and unitless readings add six items at 00:00 and ten at 06:55. The CSS-generated Paused label adds one further visible word. All four samples clear the density thresholds even including those words. The first discarded version used top and bottom bars and measured 39 items, 29 controls and 81.4% exposed on the quiet chart.

[Input matrix](evidence/patrol-shell/inputs.json) covers chart and exterior at 1150, 1151, 1152, 1280, 1440 and 1920 × 720, 100% and 120%, with clear and repair states. It exercised 120 editors across 48 cases, including disabled speed checks and focus return. The first bar layout failed all 48 center checks for Full helm. The four-corner layout passed.

## Critique and limits

An independent Astra reader given only two unlabeled repair captures preferred the four corners for task, time and actual versus ordered speed. They missed explicit containment, support duration and obvious steering controls. The final revision added containment and an edit mark. Workshop timing and exit details require opening a station. No second human recognition result is claimed.

The moving caption test and public crossing test are separate from the grid. The crossing has seven other vessels plus a site, with historical reports. Five simultaneous live warnings, every overlapping caption, full keyboard routing during cinematics, real screen-reader output, narrow screens, a ten-player trial, extended stability and M2 hardware performance remain open. The static sketch still needs the counterbalanced task-position comparison.

## Reproduce

Run from the repository root with Chromium installed. Set CHROME to override /usr/bin/chromium.

```sh
npm ci
npm test
npm run build && npm run offline
OUT=results/hud-grid node docs/examples/hud-rebuild/measure-area.mjs
OUT=results/patrol-shell node tools/patrol-shell.mjs
OUT=results/shell-input node tools/shell-input.mjs
BUILD=/path/to/e37e5e6.html OUT=results/before node tools/patrol-shell.mjs --baseline
for name in resume-route booking203 tab-watch-deadline inset-exit crossing-watch watch-search watch-return drift-status patrol-text crossing-labels
do
  OUT=results/$name node tools/$name.mjs || exit 1
done
```

## Desktop replay

Continue the 06:55 journal with a booked return and repair underway. Zoom and pan the chart. Open Stations → Orders, then press V twice, including the first load of the exterior. Escape should focus Stations. Hold the camera with Shift+G outside, return to the chart, open Systems and repeat. Finally open Orders from the task and use the two view buttons. The return switch should have focus after each click, with Escape taking focus back to the task.

| 1440×900 at 120% | [Main at 94d9dea](evidence/station-continuity/before.json) | [With continuity](evidence/station-continuity/after.json) |
| --- | --- | --- |
| Systems after V | [Closed](evidence/station-continuity/systems-before.jpg) | [Held exterior](evidence/station-continuity/systems-after.jpg) |
| Orders after clicking Exterior and Chart | [Closed](evidence/station-continuity/orders-before.jpg) | [Back on chart](evidence/station-continuity/orders-after.jpg) |

The same three routes ran at 1280×720 with 100% text and 1920×1080 with 120% text. The revised build kept the station on all 18 switches. Keyboard focus stayed on Close. All nine return charts matched their starting canvas hashes. The test compares the helm rectangle, orders, paused clock, hold state and stored journal. It checks station button text and availability while open. Both panels fit without scrolling, so these runs do not demonstrate preservation of a nonzero scroll offset.

Independent review found that a pointer switch dismissed the station before the view handler ran. Both dismissal paths now use the same check for an open Orders or Systems station. The desktop replay runs on Linux Chromium with software graphics. It does not measure Mac frame time or human task speed.

```sh
BUILD=/tmp/94d9dea.html OUT=results/stations-before node tools/station-continuity.mjs --baseline
npm run build && npm run offline
OUT=results/stations-after node tools/station-continuity.mjs
node tools/patrol-shell.mjs
npm test
```

An [independent fresh patrol](evidence/station-continuity/fresh.json) at 1440×900 started outside. Tab to the lane button in Orders and press V. The button kept keyboard focus on the chart. Clicking Exterior left Orders open. Escape returned to the task. Systems survived V both ways, then Escape returned to Stations. Camera and Chart tools each closed on V. The focused element passed a center hit test in all 13 samples.

## Alert priority during chart work

Continue the damaged 08:10 journal from the [desktop replay](evidence/urgent-patrol/after.json). Under Stations → Chart tools choose Measure, press Enter, pan right and press Enter again. Escape ends measurement. Press N to advance to the next event. Pressing N again cancels the advance. Try Coast after canceling, then return and let the next event stop the clock at 08:41. Press B to start the pumps.

| 1440×900 at 120% | [Main at 8d24c24](evidence/urgent-patrol/before.json) | [Revised](evidence/urgent-patrol/after.json) |
| --- | --- | --- |
| Mark B | [Instructions only](evidence/urgent-patrol/second-before.jpg) | [Water and ruler](evidence/urgent-patrol/second-after.jpg) |
| Coast | [Hidden](evidence/urgent-patrol/coast-before.jpg) | [Water and speed limit](evidence/urgent-patrol/coast-after.jpg) |
| 08:41 automatic stop | [Bergen only](evidence/urgent-patrol/event-before.jpg) | [Water and stop reason](evidence/urgent-patrol/event-after.jpg) |

Across 1280×720 at 100%, 1440×900 and 1920×1080 at 120%, seven of eleven samples per display lost the water status on main. All 33 revised samples showed the current state in one or two lines without overlapping the checked controls. Water rose from 12% to 17%. Starting the pumps at 08:41 changed rising to falling and removed the warning glyph. Orders, pause, time, distance, stored journal and the pre-event Watch text matched the baseline. The replay uses a controlled browser clock on Linux Chromium.

Independent review called out a paused event that could otherwise show an instruction to stop time. An [independent pointer replay](evidence/urgent-patrol/pointer.json) measured 6.48 km and checked Watch and Escape after the stop. [Repeating that path on the final build](evidence/urgent-patrol/pointer-final.json) checks the same return. Watch retains the original flooding report but omits the Bergen proximity stop. The live chart explains that stop. Persistent event history remains open under #102.

```sh
BUILD=/tmp/8d24c24.html OUT=results/urgent-before node tools/urgent-patrol.mjs --baseline
npm run build && npm run offline
OUT=results/urgent-after node tools/urgent-patrol.mjs
OUT=results/crew-desktop node tools/crew-warning.mjs
npm test
```
