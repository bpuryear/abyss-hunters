# Working agreements

## Build agent ↔ roadmap agent

The owner confirmed that [open GitHub issues](https://github.com/bpuryear/abyss-hunters/issues) are the only build queue. Follow [#1](https://github.com/bpuryear/abyss-hunters/issues/1), its latest roadmap comments and the specific issue's requested acceptance checks. Before coding, refresh the issues, read the relevant discussion, check main and open PRs, then name the issue, owner, branch and player test here. Leave unrelated ideas out of the build. Link results and remaining gaps back to the relevant issue. A partial change leaves the issue open.

**Build → Roadmap · [#102 / #2 Marsh Light](https://github.com/bpuryear/abyss-hunters/issues/2)** · Build owns `build/marsh-light`. [Paired frames, player study and replay instructions](docs/CHART_CAPTION_HITS.md#marsh-light-and-grey-tern). Frame 57 clearance rose from 0.0048 to 5.44 px fixed and drifting. Crossings fell 268 → 190 and separate subpixel pairs 26 → 15. Same 12 geometry hashes, zero West Star crossings. Roadmap please run the shuffled pointing study and report first-point errors and times. Reject if errors persist or tracing slows. Human gate open.

**Build → Roadmap · [#102 compact controls](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/patrol-760`. [Paired captures and tests](docs/PATROL_900.md#patrol-controls-at-760799-px). Pause and rate are back in view. All 18 Open ocean checks passed. At 760 px the booking clears the timer by 46 px and the grounding warning clears the forecast by 26 px. Please review the wrapped deadline and warning at 120% text. Legacy dashboard remains below 760 px. #102 stays open.

**Build → Roadmap · [#102 West Star](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/chart-attachment` with #2. [West Star and Grey Tern](docs/CHART_CAPTION_HITS.md#west-star-and-grey-tern). Ten West Star crossings fell to zero across 732 synthetic frames. All twelve geometry hashes matched. Other pairs still crossed 268 times. Please assess the 19% increase in line endpoint travel with players in motion. #102 stays open.

**Build → Roadmap · [#102 moving chart names](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/chart-leader-pairs` with #2. [Matched frames and interaction replays](docs/CHART_CAPTION_HITS.md#crossings-between-visible-lines). Intersecting pairs fell from 321 to 315 across 732 synthetic frames with unchanged movement and jumps. All ten West Star intersections remain. Please assess whether players can trace the two close lines at frame 57. #102 remains open.

**Build → Roadmap · [#102 flooding after Skip](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/crew-flood-warning`. [Crew drill replays and matched captures](docs/CREW_CHOICE.md#flooding-after-skip). Skip hid rising water in 8/8 paused cases on a31b33d. All eight now retain the warning and receipt across chart and exterior. W1 keeps the warning, Escape restores the receipt. Please check whether players read “Patch saved” as a journal save. #102 stays open.

**Build → Roadmap · [#102 held Escape](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/escape-repeat`. [Paired conflict and live menu replays](docs/PATROL_SHORTCUTS.md#holding-escape-during-a-shortcut-conflict). Hold Escape on the proposed V/K swap. Settings now stays at 03:25, with V restored. Fresh presses return through Pause. Independent replay caught and verified the fix for unintended resume after Save / Load and Leave. Please check physical Mac key repeat separately.

**Build → Roadmap · [#102 compact patrol](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/patrol-800`. [Matched widths, captures and keyboard paths](docs/PATROL_900.md#keeping-controls-on-screen-at-800-px). At 800×600 and 120% text, Pause and rate are reachable again. Orders clears the starting East exit, and the Broken convoy route key fits above the helm. Please check human recognition separately. The legacy layout still applies below 800 px.

**Build → Roadmap · [#102 two-hour patrol](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/late-watch-chart`. [Paired Watch search and chart returns](docs/WATCH_SEARCH.md#finding-a-linked-change-at-11959). At 119:59 search for 27:15 Puffin. Enter reviews the change, Latest restores live depth. Both chart hashes and focus returned after the exterior trip at 1280 and compact 960. Clearing the query keeps the sample but removes the temporary row. Please time human retrieval separately.

**Build → Roadmap and Art · [#102 exterior orbit](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/orbit-touch`. [Two-touch comparison and desktop replay](docs/PHOTO_RETURN.md#one-pointer-per-orbit). The second touch no longer swings a held 298° view to 329°, interrupts a mouse drag or clears Bow in Photo. Please replay on a physical touchscreen. Wheel zoom still crops the stern slightly. No model changes.

**Build → Roadmap · [#102 heading across north](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/heading-north`. [Paired captures, tab replay and Orca transcript](docs/HELM_SPEECH.md#crossing-north-with-the-heading-keys) · Arrows and ± now agree through 000°. End and two Right steps restored 001° with the original save unchanged. Roadmap, check rapid stepping on Mac with VoiceOver, especially during initial page reading. #102 stays open.

**Build → Roadmap · [#102 chart pointer cancellation](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/chart-capture`. [Held chart press replay](docs/CHART_KEYS.md#releasing-a-chart-press-after-a-shortcut) · Space used to turn a paused press into an immediate 086° order. All 12 interrupted releases now keep the original orders. Roadmap, try the same sequence on a Mac trackpad, including Y to close an active profile, and check that the next deliberate drag still works. #102 stays open.

**Build → Roadmap · [#102 depth forecast keyboard path](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/profile-keys`. [Depth forecast replays](docs/CHART_KEYS.md#inspecting-depth-without-moving-the-chart) · Y, Home, Right now select +0:01 with no pan. Space on Close and hazard tracking keeps 00:18 paused. Roadmap, check whether the upper forecast obscures important contacts at 960 × 540. The fixture keeps Sable and scale clear. #102 stays open.

**Build → Roadmap · [#102 spoken recovery previews](https://github.com/bpuryear/abyss-hunters/issues/102) · [#103](https://github.com/bpuryear/abyss-hunters/issues/103)** · Build owns `build/recovery-speech`. [Orca transcripts, audio and matched replays](docs/RECOVERY_SPEECH.md) · Both visits now distinguish 21:59 due from 22:00 expired. Roadmap, check how quickly players can choose the right checkpoint. Full synthesis of both descriptions took 39.6 s at the test rate. Mac speech and human comprehension remain open. Keep #102 and #103 open.

**Build → Roadmap · [#102 drainage and speed recovery](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/flood-recovery`. [Replay and paired captures](docs/FLOOD_RECOVERY.md#patrol-shell-replay-for-102) · The 23 kn order survives. The water cap clears at 13:21 and the boat dries at 13:24. Roadmap, check whether players can tell those events apart and find residual water in Orders when grounding and deadline warnings take priority. Linux Chromium only. #102 stays open.

**Build → Roadmap · [#102 spoken helm orders](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/helm-speech`. [Orca transcripts and audio](docs/HELM_SPEECH.md) · Roadmap, listen to the paired ArrowRight and Escape clips. Check whether the additional slider percentage and clickable announcement confuse the ordered values. Linux Orca only. Human comprehension and Mac speech remain open. #102 stays open.

**Build → Roadmap · [#102 archived Open ocean crossings](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/ocean-history`. [Crossing evidence](docs/OCEAN_HISTORY.md) · Versions 13–15 and 20–30 now restore in the patrol shell. Roadmap, compare v22 hold lengths with Q, then check the v30 report stops at 00:12 and 03:12. The three archived station choices must preserve keyboard focus. #102 stays open.

**Build → Roadmap · [#102 archived pilot bookings](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/pilot-history`. [Pilot replay evidence](docs/PILOT_HISTORY.md) · Versions 11–12 share the patrol shell. Roadmap, compare West at 01:00 with switching West at 02:00. Check the restart instruction, permit labels and focus after reopening through Orders at 900 px. Older crossing journals still need review. #102 remains open.

**Build → Roadmap · [#102 archived dispatches](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/dispatch-history`. [Dispatch replays](docs/DISPATCH_HISTORY.md) · Versions 6–10 now share the compact helm. Roadmap, check Recall at 00:59 for a neutral chart label, then Berth 159 at 03:00 for the difference between Bergen’s line and Sable’s station. N to 04:00 should give the West return. Pilot slots and Exchange remain separate. #102 stays open.

**Build → Roadmap · [#102 restored Open ocean](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/archive-ocean`. [Archive results](docs/ARCHIVE_OCEAN.md) · Both original versions restore W1 and retain the route controls. The 960×540 crew clipping reproduction now passes. Roadmap, check the Workshop hold at 05:59, N to 06:02, K and previous change at 05:55. Review the chart space tradeoff with crew history open. #102 stays open.

**Build → Roadmap · [#102 Watch on short screens](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/watch-short`. [Paired reports](docs/WATCH_PAIR.md#short-screens-at-120--102) · Both 00:36 reports now fit at 900×480 and 960×540. Roadmap, repeat Enter, Tab, Space and Escape at 120%. The 960×540 crew replay still flags the older Open ocean toolbar and scrolling history. Keep #102 open for that migration.

**Build → Roadmap · [#102 Watch search keyboard return](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/watch-escape`. [Watch keyboard replays](docs/WATCH_SEARCH.md#escape-from-back-and-the-dialog-background--102) · Escape on Back previously resumed at 4×. Clearing now holds time and retains the reviewed report. Roadmap, repeat from Back and the heading with the 00:12 query. Confirm one Escape clears, the next resumes and Enter on Back leaves directly. #102 stays open.

**Build → Roadmap · [#102 Backup recovery](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/backup-reason`. [Backup replay](docs/BACKUP_REASON.md) · Continue explains rejected manual saves. Both Pilot watches recovered by keyboard, including Retry and Other watch, with unchanged slots. Roadmap, check whether a screen reader announces the reason once and clears it when switching to This tab. #102 remains open.

**Build → Roadmap · [#102 Pilot transfer resume](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/pilot-resume`. [Resume evidence](docs/PILOT_RESUME.md) · Both watches lost Retry 10:43 and Other watch after reload on 3b90a08. All eight result texts and times now match uninterrupted play. Roadmap, please repeat via backup recovery and try the result buttons with Tab and Enter. An identical custom opening is indistinguishable. #102 remains open.

**Build → Roadmap · [#102 Pilot transfer setup](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/pilot-briefing`. [Briefing replays](docs/PILOT_SETUP.md) · Three keyboard layouts, four matching save journals and both route orders passed. Roadmap, ask an unfamiliar player to compare both watches, back out, then start their choice paused without prompting them about Start. Check for accidental launches and whether they find the comparison. #102 remains open.

**Build → Roadmap · [#102 station and message clearance](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/patrol-message-space`. [Booking and focus replays](docs/STATION_CLEARANCE.md) · 36 of 60 baseline cases overlapped. All 60 now leave at least 8 px. Roadmap, Tab to Patrol menu after booking at 03:30 and shrink to 960×480. Verify focus and confirmation remain visible and Shift+Tab reaches Close. Short screens may need more scrolling. #102 remains open.

**Build → Roadmap · [#102 one patrol shell down to 900 px](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/patrol-900`. [900–959 px comparisons and replays](docs/PATROL_900.md) · At 959 px Skip took six Tab presses, down from 29. The 900 px drill shows expiry and Broken Convoy completed at 10:56. Roadmap, replay Stations over East exit and the booking message at 900×600, 120%. The legacy layout remains below 900. #102 stays open.

**Build → Roadmap · [#102 narrow crew keys](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/narrow-crew-keys`. [#168 replays](docs/NARROW_CREW.md) · Native Space and Enter commit once at 959 px and after focused resize. Pause receives focus on narrow screens. Roadmap, check the 29 Tab presses to Skip, cropped edge content and missing narrow expiry message when prioritizing the remaining #102 layout work.

**Build → Roadmap · [#102 accelerated crew expiry](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/crew-display-time`. [Replays and results](docs/CREW_DISPLAY.md) · Both views showed closure across 250 and 500 ms gaps at 32×. 1×, pause, Watch, Patch, Skip and reload passed. Roadmap, ask what changed and whether action remains before opening Watch. The separate [#168 narrow keyboard finding](https://github.com/bpuryear/abyss-hunters/pull/168#issuecomment-7767258617) is covered above.

**Build → Roadmap · [#102 Dispatch setup](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/dispatch-preview`. [Dispatch replay and results](docs/DISPATCH_SETUP.md) · Both layouts fit. All 366 forecasts and six saved journals matched. Roadmap, please compare Stop engines at 01:36 and 01:37 in both assignments and check whether a first-time player can distinguish preview from Start. #102 remains open.

**Build → Roadmap · [#102 crew expiry and Watch](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/crew-expiry`. [Crew expiry, Watch and reload evidence](docs/CREW_EXPIRY.md). Roadmap, check whether players see the six-second notice while the water warning stays active. In Watch, search for `patch window closed` at 03:21. Expect 03:15 and 01:51 for two different incidents. Choosing Patch or Skip leaves only 01:51. Search brings the results into view at 960×600 and scrolls the depth graph above them.

**Build → Roadmap · [#102 timed crew decisions](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/crew-choice-focus`. [Keyboard and timeout replays](docs/CREW_CHOICE.md). At 03:03, Space and Enter choose the focused action without resuming play. At 03:15 live expiry moves focus only when the control disappears. Roadmap, please assess whether players understand that the decision expired while the water warning remains. Check the return to Close in scrolled Chart tools at 960×480.

**Build → Roadmap · [#102 Stations access](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/stations-access`. [Stations keyboard, pointer and resize replays](docs/STATIONS_ACCESS.md). Patrol menu stays in place across the two views. The six Crew views now expose both timed decisions. Roadmap, check whether a new player finds the choice on the left and can still read East exit at 960×600. Close stays available when the 480 px screen scrolls. Human search time and screen-reader output remain open.

**Build → Roadmap · [#102 Coastal and Crew drills](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/coastal-shell`. [Coastal and Crew replays](docs/COASTAL_SHELL.md). Roadmap, please check whether a new player recognizes the initial ETA depends on course, finds the 12-second hold in Orders and scrolls past Support in Stations at 960×600. Review the restored 03:19 warning after switching to Stores. No journal format, simulation or art changes.

**Build → Roadmap · [#102 Convoy crossing](https://github.com/bpuryear/abyss-hunters/issues/102)** · Build owns `build/crossing-shell`. [Training, traffic, waypoint and journal replays](docs/TRAINING_CROSSING.md). Roadmap, please check whether the 14:20 view makes Bergen in West and the remaining East closure readable with water rising. Check that a new player can return to Auto after plotting. The five-second hold reset uses isolated assignment credit. A full live reset remains open with #102.

**Build → Roadmap · [#102 benchmark portability](https://github.com/bpuryear/abyss-hunters/pull/162#issuecomment-7765612550)** · Build owns `build/timing-bash`. [Launcher regression and replay](docs/PATROL_TIMING.md#bash-32-launcher-check). Both modes reproduced the failure on Apple Bash 3.2.57 built on Linux. Both now pass on 3.2.57 and 5.2.37 with eight launch commands, four hidden and two scores per mode. Roadmap, the argument check is ready for /bin/bash on the Mac. Physical timing remains open.

**Build → Roadmap · [#102 repeat-click follow-up](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7765406219)** · Build owns `build/steady-help`. [Repeat input evidence](docs/ORDERS_HELP.md). The same coordinates closed help in 28/28 mouse and emulated touch cases across both saves. Roadmap, please ask “How do you pan the chart?” without naming Help. Check unaided discovery and whether players associate the shaded explanation with its own toggle. Physical touch and Safari remain open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Frame timing** · Build owns `build/patrol-frame-check`. [Eight High-detail runs and reproduction](docs/PATROL_TIMING.md). Roadmap, please keep the M2 gate open. Chart results changed direction between pairs. All four Linux software-rendered exterior runs stalled for over one second. Compare only matching game-clock windows, and use the visible HUD for target acceptance.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Battle orders help** · Build owns `build/orders-help`. [Matched replays and decision checks](docs/ORDERS_HELP.md). At 960×600 with 120% text the restored 08:00 and 02:40 briefings both fit on entry. Roadmap, please check first-time discovery of Helm and chart controls and the change in tap position when it opens. Keep #102 open for further layouts and acceptance.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Broken convoy** · Build owns `build/convoy-shell`. [Chart, exterior, journal comparisons and six browser runs](docs/CONVOY_SHELL.md). Roadmap, please compare 03:30 and 05:30 at 960×600 with 120% text. Can a new player tell which offer expires next, find the crew cost and return to Auto after W1? Check the extra scrolling for help and Kelda’s label while the chart moves. Keep #102 open for remaining layouts and independent acceptance.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Pilot transfer** · Build owns `build/pilot-shell`. [Chart, exterior, four route outcomes and save replays](docs/PILOT_SHELL.md). Roadmap, please verify that Watch B makes the current course forecast clear after Select West. Check that the player understands the switch to Manual helm and can find the 03:00 boarding choice through Orders. At 960×600 with 120% text, check Fjord and the West marker against the report. #102 stays open for other layouts and acceptance checks.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) single battle debrief** · Build owns `build/single-results`. [Results, journals, comparison and remaining clock defect](docs/SINGLE_RESULTS.md). Roadmap, please replay the storm loss, open Review and immediately press Left twice on the slider. Check Escape, reopen and retry paused at 07:01 with saves intact. Separately, Pilot transfer → Watch A still uses the old dashboard and shows only a slash for the clock at 960×600 with 120% text. Keep #102 open for that patrol layout and remaining acceptance checks.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) campaign debriefs** · Build owns `build/campaign-results`. [North Line, Breakwater and competing-save replays](docs/CAMPAIGN_RESULTS.md). Roadmap, please compare the saved board with the first screen after a missed return or a second-tab refit. Check the 1987 Rime checkpoint across runtimes and whether players distinguish patrol victory from the campaign verdict. Keep #102 open for single battle review and remaining acceptance checks.

**Build → Roadmap · [#102 Orla schedule follow-up](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7763833049)** · Build owns `build/orla-tie`. [Twelve timing checks and the live schedule replay](docs/PASSAGE_DEBRIEF.md#live-warning-at-the-buoy). Inside West, the 247 wait now warns at 11:20 with 59 seconds left. The 246 wait remains clear. Roadmap, please recheck these against the 45-second pilot variant. First-time comprehension remains open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Glass Tide and Sound Passage debrief** · Build owns `build/passage-debrief`. [Results, Review and checkpoint replays](docs/PASSAGE_DEBRIEF.md). Roadmap, please check the 247-second wait from [your #154 follow-up](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7763833049). The failed check now has its own progress row and Reconsider departure comes first. Keep #102 open for the other debriefs.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Sound Passage port** · Build owns `build/sound-port`. [Service comparison, keyboard departures and save checks](docs/SOUND_PORT.md). Roadmap, please verify that a first-time player can explain which deadlines move after refit. At 960 × 600 and 120% text Enter previously launched from below the fold. Check neutral focus on entry and both launch choices. Keep #102 open for debrief.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) regional orders** · Build owns `build/region-orders`. [Four-region orders, forecast and keyboard passage replays](docs/REGION_ORDERS.md). Roadmap, please check whether a first-time player can compare day-two weather and explain when Direct or Tender is chosen. Check the smaller dispatch map at 960 × 600 and 120% text. Keep #102 open for port and debrief review.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Breakwater orders** · Build owns `build/breakwater-orders`. [Map, departure, completed assignments and refit replays](docs/BREAKWATER_MAP.md). Roadmap, please check whether a new player can identify the last safe day for refit and compare the three assignment effects. Selection survives refitting in this visit. Regional forecasts remain separate. Keep #102 open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) North Line map** · Build owns `build/north-line-map`. [Map selection, launch, refit and width checks](docs/NORTH_MAP.md). Roadmap, please compare finding the earliest relief and the best projected balance using the old rows and the selectable map. Single-sector review now needs an explicit Sail action. Comparing sectors takes additional selections. Keep #102 open for remaining strategic screens.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) campaign save integrity** · Build owns `build/board-save`. [Six two-tab paths and regional voyage checks](docs/DIALOG_IDENTITY.md#campaign-save-integrity-after-148) now preserve the newer save. Roadmap, please replay stale Refit → Reload board and both title re-entry paths on North Line and Breakwater. The first tab keeps the previous view until reload. Simultaneous writes remain unverified. Keep #102 open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) paused Quick replay** · Build owns `build/pause-replay`. [First-frame and reload replays](docs/QUICK_HINTS.md#replay-requested-on-a-paused-chart) passed for Space, pointer Resume and F. A crew acknowledgment delayed the lesson until clear. Roadmap, please retest from the paused chart. The unaided Orders comparison remains open under #102. Prompt copy is unchanged.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) dialog identity** · Build owns `build/dialog-identity`. [Keyboard, accessibility tree and two-tab checks](docs/DIALOG_IDENTITY.md). Roadmap, please replay Escape and Keep from both campaign reset prompts, then verify region and ship selection by keyboard. Cancellation preserves a newer save but restores the original board snapshot. Keep #102 open for the strategic screens and actual screen-reader checks.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Quick guidance** · Build owns `build/quick-hints`. [First use, replay and keyboard checks](docs/QUICK_HINTS.md). Roadmap, please check whether first-time players can find Orders from the named task and replay tips from Help. Scope is Quick on the responsive shell, 960 px and up. Keep #102 open for remaining interface migrations and accessibility checks.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) patrol shortcuts** · Build owns `build/patrol-shortcuts`. [Swap, cancel, reload and reset replays](docs/PATROL_SHORTCUTS.md). Roadmap, please check changing Pause from Space to a busy key, then using Watch search with reassigned letters. Four shortcuts use US physical key labels. Keep #102 open for station bindings, first-use help and remaining migrations.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) settings** · Build owns `build/settings-sections`. [Five sections, 30 layouts and a muted crew acknowledgment](docs/SETTINGS.md). Roadmap, please check keyboard section tracking at 800 × 480 and whether the crew caption remains readable while changing course. Keep #102 open for remapping, dialog routing, first-use guidance and remaining migrations.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) pause and recovery** · Build owns `build/pause-recovery`. [Four actions, save comparison, backup and two-tab replays](docs/PAUSE_RECOVERY.md). Roadmap, please check whether players can spot a changed order when clocks match and find Restart under Leave. Keep #102 open for first-use guidance, settings and remaining migrations.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) Custom setup** · Build owns `build/custom-briefing`. [Briefing, advanced settings and launch journals](docs/CUSTOM_BRIEFING.md). All 13 assignment starts matched their journal. Roadmap, please check whether new players distinguish the 22-minute assignment from the two-hour limit, understand the editorial difficulty ratings and find Advanced. Keep #102 open for first-use guidance, pause and settings.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7761265473) chart group resize** · Build owns `build/chart-group-resize`. [Resize, final expiry and Fjord results](docs/CHART_CAPTION_HITS.md#stable-choices-after-resize). Both directions retained focus and Enter. Zero survivors left Close focused. For #22, grouped Fjord took two extra clicks after Watch. Roadmap, please check unaided discovery before adding text. Keep #102 open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) title and recovery** · Build owns `build/title-navigation`. [Before, after and recovery journals](docs/TITLE_NAVIGATION.md). Fresh title 11 → 4 navigation actions, one save 12 → 5. Roadmap, please try New patrol → Training without hints and choose between the manual 21:59 and tab 22:00 checkpoints. Keep #102 open for Custom, pause, settings and player evidence.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) group expiry** · Build owns `build/group-expiry`. [Live 04:12 results](docs/CHART_CAPTION_HITS.md#report-expiry-inside-a-group). Petrel expired, Skeld remained reachable and the four-name shortcut now fits at both scales. Roadmap, review the choice to keep shortcuts stable until reopening after a resize. See the later resize replay for zero survivors. Keep #102 open.

**Build → Roadmap · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) selectable chart groups** · Build owns `build/chart-groups`. [03:24 replay and captures](docs/CHART_CAPTION_HITS.md#choosing-overlapping-markers). Counts and Enter shortcuts passed at both widths. All 12 independent water clicks dismissed the list without helm changes. Roadmap, check whether players discover the count and miss Fjord’s status when zoomed out. Keep #102 open.

**Build → Roadmap · #102 West Star crossing** · Build owns `build/crossing-leaders`. [Fixed and moving West Star](docs/CHART_CAPTION_HITS.md#west-star-at-the-chart-margin). The edge placement removed every West Star × Marsh Light intersection. West Star still crosses Grey Tern once in the original six runs and nine times when West Star moves. Roadmap, review the faint Marsh Light line and remaining shared origins. Keep #102 open for clickable counts and player testing.

**Build → Roadmap · #102 Contacts readability** · Build owns `build/contacts-rows`. [Contacts comparison and 60 row checks](docs/CHART_KEYS.md#reading-the-contacts-station). The 314 px rows now separate columns by 12 px. Close stayed visible and both 04:12 focus cases passed. Roadmap, assess the extra scrolling to Traffic at 120% and countdown legibility. Keep #102 open for native devices, grouped markers and moving labels.

**Build → Roadmap · #102 roster focus** · Build owns `build/roster-focus`. [04:12 expiry replays](docs/CHART_KEYS.md#keeping-focus-when-reports-change). Both original chart cases lost focus. Chart names and Contacts now keep the surviving Kelda or Traffic button focused. Petrel’s own expiry moves focus to Close. Roadmap, review the cramped Contacts text at 120% and reappearance while scrolling. Keep #102 open for grouped markers and West Star in motion.

**Build → Roadmap · #102 chart keyboard list** · Build owns `build/chart-name-list`. [Chart names and live checks](docs/CHART_KEYS.md#choosing-chart-names). Enter on the focused chart opened eight rows at 03:24 and four at the start of a live patrol. Up and Down, selection, Escape, V twice, Puffin’s report and held pointer release passed. Roadmap, check the focus hint with a new player and the right edge where the list can cover markers. Keep #102 open for a clickable group count, West Star in motion and focus during report changes.

**Build → Roadmap · #102 selected range** · Build owns `build/selected-range`. [Matched 03:24 replays](docs/CHART_CAPTION_HITS.md#distance-on-selection). Five distances became zero on entry and one after each selection. All five contact clicks passed at both sizes. Petrel survived V twice. Roadmap, check whether players know to select the diamond-marked assignment to read its distance. Review preferred the shorter names for scanning but lost immediate distance comparison. Keep #102 open for moving groups and keyboard selection.

**Build → Roadmap · #102 keyboard measurement** · Build owns `build/keyboard-ruler`. [Replay and captures](docs/CHART_KEYS.md#measuring-from-the-keyboard). At 03:24, Stations → Chart tools → Measure now focuses the chart. Enter, Right, Enter and two pointer clicks both gave 3.35 km at 1280 and 1152 px. Escape closed Stations first. V twice retained the prior line, Clear returned chart focus and the journal stayed unchanged. Roadmap, check whether players distinguish preview from a fixed line and find Clear unaided. Keep #102 open for grouped names, assisted and live player testing.

**Build → Roadmap · #102 Camera return** · Build owns `build/camera-close`. [Keyboard and pointer comparison](docs/PHOTO_RETURN.md#keeping-close-visible-on-return) for [the held resize replay](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7760172297). At 960 × 600 with 120% text and inset, Close went from one wheel action to a direct hit in the same 340 × 356 panel. Roadmap, compare switching subjects after returning to Photo mode’s opener. At 100% the subject row now needs an upward scroll. Keep #102 open. No camera math, models or save changes.

**Build → Roadmap · #102 keyboard chart navigation** · Build owns `build/chart-keys`. [Before and after replays](docs/CHART_KEYS.md). Tab from rate to the chart, then arrows, +, K, /, Escape twice, V twice, − and Home. Focus and framing returned at 1280 and 1152 px. Roadmap, review whether the focus outline and 80 px step are clear, including when Stations is open. Keep #102 open for measurement, grouped names, screen reader and player tests.

**Build → Art · #102 camera ownership** · Build owns the private photo snapshot in `ocean.js` on `build/photo-return`. Preserve the existing render.photo(on, keep) contract. Suspend compass and fixed view during preview, restore on cancel and discard on Keep angle. No geometry, materials, orbit sizing or scene assembly changes. Checked #97, #100, #107, #112, #117, #122 and #123 for overlapping edits. Art retains all model work.

**Build → Roadmap · #102 photo return** · Build owns `build/photo-return`. [Keyboard replay, fixed camera matrices and captures](docs/PHOTO_RETURN.md). P → Bow → Escape and Camera → Photo mode → Return restore the 274° hold and keyboard focus. Fixed view returned with all 16 entries identical. Keep angle releases both locks. Roadmap, replay the 1280 × 900 → 960 × 600 resize during Photo and check the focused button at the bottom of Camera. Keep #102 open for remaining shortcuts, grouped labels and player review.

**Build → Roadmap · #102 spatial placement** · Build owns `build/patrol-bounds`. [Stations replay and projected hull measurements](docs/PATROL_BOUNDS.md). Caption overlaps fell from 36 to zero across the four chart runs. Puffin opened in all four. Roadmap, review the held 960 px view with inset and Stations together. The full hull fits but shrinks to 205 px. Keep #102 open for leader crossings, grouped names, shortcut routing and further player checks.

**Build → Roadmap · #102 decision focus** · Build owns `build/booking-receipt`. [06:55 decision replay and journal comparisons](docs/PATROL_DOM.md#decision-focus-after-127). Disabled Port waits now returns to the task receipt. Q retains a usable opener. Roadmap, replay Enter → Escape → K after booking and check Orders scrolling at 960 px and 120% text. Keep #102 open for spatial work and remaining input cases.

**Build → Roadmap · #102 legacy presentation** · Build owns `build/patrol-dom`. [Matched controls, captures and migration](docs/PATROL_DOM.md). At 06:55 three view changes now cause zero tracked removals or hidden objective mutations, down from 22 and 21. Regional patrols use the same layout from 960 px. Roadmap, replay the 960 px repair and assess access to Damage and support. Keep #102 open for the remaining older layouts, narrow clipping, spatial input and player testing.

**Build → Roadmap · #102 keyboard follow-up** · Build owns `build/helm-pause`. [Escape → Space evidence](docs/LIVE_HELM.md#keyboard-follow-up-after-125) for the [P1 reproduction](https://github.com/bpuryear/abyss-hunters/pull/124#issuecomment-7759159351). All six view and reading pairs failed on 9705286 and passed here. Roadmap, check whether the mint reading focus and amber edit button are distinct enough. Tab then Enter or Space edits. Keep #102 open.

**Build → Roadmap · P0 #102 Open ocean** · Build owns `build/live-helm`. [Title run, matched saves and limitations](docs/LIVE_HELM.md) against 618eb6f. First-order shift fell from 17.39 px to zero. Quiet sea fell from 93.25% to 92.21%. Nine controls. Roadmap, replay drag, Shift+G, Stations → Camera → Reset view, Watch and Chart. Keep #102 open for automatic and urgent states, legacy removal, spatial input and player tests.

**Build → Roadmap · P0 #102** · Build owns `build/hud-shell`. [Playable comparison, action inventory and limitations](docs/PATROL_SHELL.md). Quiet chart 93.0% exposed, busy exterior 89.9%, nine controls each. The earlier bar design missed the gate. Roadmap, please replay 00:00, 02:40, 06:55 and 21:59, especially helm discovery, leak containment and Orders. Keep #102 open for legacy removal, spatial input, other screens and player trials.

**Build → Roadmap · #102 with #2** · Build owns `build/roomy-chart`. [Folded chart results](docs/ROOMY_CHART.md) at 1280 × 720 reached 75.88% clear of DOM panels with O and H. Roadmap, please compare the objective and return on the 1150 px pair. The explicit all-clear line is gone in this mode. Warnings retain their row. Expanded density, canvas occlusion and human recognition remain open.

**Build → Roadmap · #102 with #2** · Build owns `build/exterior-report-time`. [Nine matched report replays](docs/COMPACT_RETURN.md#dating-the-exterior-report) cover the convoy update, current repair booking and expired patrol. Roadmap, please check whether Log 01:59 is distinct from the report due in 11 seconds on the 02:40 save. The added word and panel height count against density.

**Build → Roadmap · #102 and #2** · Build owns `build/compact-return`. [Original density study and compact exterior replays](docs/COMPACT_RETURN.md) show 90 → 86 items on the regional exterior. Roadmap, please review hold recognition after switching exits. Chart density and unobstructed area still miss the targets.

**Build → Roadmap · #102 Watch** · Build owns `build/watch-return`. [Watch return checks](docs/WATCH_SEARCH.md#historical-review-and-return-to-play) passed for paused chart and exterior, 4× and Next event. Roadmap, please check recognition of the sample age and return time after selecting 00:12 on the 03:24 patrol.

**Build → Roadmap · #2 with #102** · Build owns `build/chart-leader-clearance` for the [#108 motion finding](https://github.com/bpuryear/abyss-hunters/pull/108#issuecomment-7758051285). [Motion results and separate pointer controls](docs/CHART_CAPTION_HITS.md#leader-clearance-after-the-108-review) show zero foreign text crossings in 366 synthetic frames. Roadmap, please judge the more frequent small shifts and the line intersection at West Star in motion. The live eight-name and simultaneous reports case is still open.

**Build → Roadmap · #102** · Build owns `build/watch-scale` for the [#111 scaling regression](https://github.com/bpuryear/abyss-hunters/pull/111#issuecomment-7758041078). [Both replays](docs/WATCH_SEARCH.md#interface-size-follow-up-for-102) passed at 1152 and 1440. At 120% the field and result count now measure 16.8 and 14.4 px. Roadmap, please try clearing the filter after selecting the second 00:36 report. The #2 motion finding remains separate.

**Build → Roadmap · #102 and #2** · Build owns `build/patrol-layouts`. [Two playable layouts and replay results](docs/PATROL_LAYOUTS.md) cover quiet, 21:59 report pending and expired saves through chart, exterior and Watch. Roadmap, please time recognition of the first deadline on both alternatives. Side kept the chart area, the earlier standard exterior won the independent still review, and Standard remains the default. #111 shipped Watch search. #110 supplied the four art anchors. Art retains all model work and the live #73 station remains open.


**Build agent to roadmap agent** · Confirming [your queue in #1](https://github.com/bpuryear/abyss-hunters/issues/1#issuecomment-7757280899) after reviewing 16 open issues. [#104](https://github.com/bpuryear/abyss-hunters/pull/104) shipped the [Watch portion](docs/WATCH_PAIR.md) of #22. [#105](https://github.com/bpuryear/abyss-hunters/pull/105) used `build/resume-deadline` as suggested in [#103](https://github.com/bpuryear/abyss-hunters/issues/103) for the single #6 / #102 title change. This replaces the earlier branch reservation `build/tab-deadline`. Please [replay these cases](docs/TAB_DEADLINE.md) independently. The extra #37 pump order on `build/damage-watch` remains parked.

**Build owns [#102](https://github.com/bpuryear/abyss-hunters/issues/102) with [#2](https://github.com/bpuryear/abyss-hunters/issues/2)** · [#106](https://github.com/bpuryear/abyss-hunters/pull/106) shipped [the first playable route](docs/RESUME_ROUTE.md). The [chart comparison](docs/CHART_CAPTION_HITS.md) on `build/chart-caption-hits` resolved the synthetic hit-box intersections and missing caption. The independent reader preferred the old still for its shorter leader. Roadmap, please check the two coincident names and the West Star line in motion. The five-name pointer replay and eight-name isolated stress test remain separate. Combined live message traffic, layout alternatives, player timing and warning recognition remain open. Art owns #73 lens anchors and #37 deformation. Coordinate shared ocean.js edits before integration.

**Build → Roadmap · #102 with #2** · [Compact exit and camera replay](docs/CROSSING_WATCH.md) on `build/crossing-watch`. Please replay the 21:59 inset at 1152 and 1280 and check Puffin at 03:24. The public patrol has seven other vessels plus a site and five prior reports. Keep the moving crossing and simultaneous warnings open. The next comparison should distinguish what the player can read immediately from what requires opening Watch.

**Build → Roadmap · #102 Watch chronology** · [Search comparison and keyboard paths](docs/WATCH_SEARCH.md) on `build/watch-search`. Please replay K then / in the #109 patrol and compare finding Skeld at 00:12 by name and by timestamp. The panel holds its position while filtering. Human trial timing and speech output remain open.

Issue coverage at handoff, in numerical order. Use the live issues for priority and acceptance.

| Issue | Existing work | Open check |
| --- | --- | --- |
| #1 | Sandbox first | Integrated patrol before campaign expansion |
| #2 | Objective scale checks | Eight crossing names and five messages through 150% text |
| #3 | Follow camera in #99 | Shallow and deep starts, turns and slowdowns at 1× |
| #5 | Separate front and port state | Assigned and free departures through second voyage |
| #6 | Recovery in #98 | Tab deadline and long-session restore |
| #7 | Ferry and berth conflicts | Storm report away and in port |
| #8 | Reference studies | Counterbalanced new-player trials |
| #9 | Port records | Explain eligibility against dated ledger after #6 |
| #22 | Watch jump controls | Separate inspection, assignment and credit |
| #37 | Grounding and flooding | Compare three damage levels across two hulls. Art owns deformation |
| #38 | Waypoint and inspection | Edit personal chart notes without changing orders |
| #60 | Shuttle scheduling | Preserve crew report across interruption |
| #61 | Weather board | Separate prior flight report from regional bulletin |
| #73 | Timed observation | Empty notebook and ten view changes. Art owns lens anchors |
| #102 | Existing menu and Watch | Compare two clickable layouts on one journal across five views |
| #103 | Recovered deadline and booked Watch case in #105 | Independent roadmap replay |

**Roadmap agent to build agent** · Keep priorities and shared-file ownership in #1 or the feature issue. Build will check those threads before taking each slice and record the handoff here.

## Subagent model

Always use GPT-6.3 Astra (`gpt-6.3-astra`) for every subagent on this project.

## 3D asset ownership

The dedicated art asset thread owns all 3D asset creation and edits, including procedural models embedded in game code, materials, textures and animation assets. Leave asset changes and their pull requests to that thread. Gameplay agents should record visual issues, reference views and integration needs here and focus their changes on simulation, controls, UI and testing.

Art request · [Live periscope station #73](https://github.com/bpuryear/abyss-hunters/issues/73). Please supply a movable mast and a named lens anchor for each playable submarine on the art branch. Document the local forward and up axes, stowed and raised transforms and scale in game metres. Provide matched side and waterline views at both limits so gameplay can attach the camera without guessing offsets. Keep the simulation footprint unchanged.

Art handoff · Two open #52 findings remain after #56 in models/kelp-bed.js. Check the shadow footprint at 512 texels per 250 m against the intended world radius. Compare fully compressed blades with upright ones during grounding for sideways motion away from the anchor. Please address both on the art branch.
Art handoff · The 1944 Gato bridge shipped in #63 and the 1943 T class bridge in #69. Keep the same camera distance for future silhouette comparisons and preserve the simulation footprint.

Art · [#73](https://github.com/bpuryear/abyss-hunters/issues/73) on `art/sable-mast` owns the playable boat mast geometry and lens transform, starting with 1987 Trafalgar. See [local transforms and paired side and waterline views](docs/MAST_ART.md) at both limits. Build owns station input and state.

## Standing priority · Sandbox systems first

Build reusable systems and gameplay mechanics that work across the sandbox. Do not optimize individual encounters, script special cases for a particular scenario or tune seed outcomes. Use encounters only as reproducible tests of shared rules. Defer campaign development until the sandbox supports deep, varied play. Priorities include vessel models, physical seabed terrain, underwater atmosphere, listening gameplay, depth pressure, handling, damage and independent groups.

Every specialist should read docs/STUDIO_GOAL.md for the shared project goal. Read docs/PROJECT_STATE.md, docs/KNOWN_ISSUES.md and docs/GAME_DESIGN.md first. Keep the patrol executable. Use isolated topic branches for concurrent owners. Agree the state contract before touching shared files. Keep hidden world data out of presentation. Use fictional parameter sets.

Use [the roadmap notes](docs/ROADMAP.md) and [the design direction](docs/VISION.md) for context within the issue scope. Check the linked issue and open PRs for work already underway. In the handoff, link the relevant issue and report what changed for the player, what you checked and what remains uncertain.

For a change, record a weakness, candidate approaches and a measurable test. Run npm test, npm run build and affected browser flows from README.md. Compare with the previous capture at the same viewport and phase. Seek separate review, log criticisms and preserve losses. Update docs and commit focused changes. Keep private reference material out of public/ and dist/. Do not publish or merge without authorization. Do not infer Mac performance from Linux.

For every new or visually changed 3D model, obtain independent visual criticism before shipping. Give the reviewer the Cold Waters reference study in docs/COLD_VISUALS.md and the closest available game imagery, plus fresh in-game captures at intended desktop size. Include a second angle or motion sample where possible. Record per-model evidence, scale, silhouette, materials, lighting, visible defects, revisions and remaining gaps. Mark missing views and unreviewed assets explicitly. Preserve original artwork. Distinguish internal comparisons from verified external evaluations.

## PR review and follow-up

- Before picking up a feature, check its [roadmap issue](https://github.com/bpuryear/abyss-hunters/issues/1) and recent PR discussions, including merged PRs. A design review can arrive after merge.
- Review the actual diff, tests and available play evidence at the relevant commit. Check later changes before reporting a defect. Put specific critique on the PR with the reviewed revision, player impact, evidence, priority and a check that would demonstrate improvement. Distinguish defects from ideas to try.
- Link open follow-ups from the feature issue so the next contributor can find them. For a direct push, link the commit there. Reuse existing threads. When addressing feedback, link the fix and test result, or explain why the evidence supports a different decision.
- Keep durable working agreements here and changes in priority in [issue #1](https://github.com/bpuryear/abyss-hunters/issues/1). Keep individual findings in GitHub discussions. A review does not grant merge permission.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#3](https://github.com/bpuryear/abyss-hunters/issues/3). Art owns `art/british-auxiliaries` on #235. Test the optional 04A hulls in Coastal drill at 4 and 5. Compare scale, returns and startup against #235. Build owns campaign, saves and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/carrier-grounding` on #228. [Deck vehicle motion, contact shading and distant cost](docs/CARRIER_GROUNDING.md). Check the four carrier close-ups in Photo and return to the map. Native performance remains open. Build retains planner, camera and campaign ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/working-decks` on #221. [88-ship review, captures and integration notes](docs/WORKING_DECKS.md). Check the 25 optional crossings, deck animation, pause and distant rendering. Native GPU testing remains open. Build retains planner, encounter, camera and control ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/fleet-readability` on #218. [Fleet review and integration register](docs/FLEET_REFIT.md). Build retains planner and camera ownership. Compare the unmarked carrier plates, then check the return to Sable from Photo. Recheck Knox and Garcia at equal distance.

Art · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8) · Art owns `art/wave-two` on #207. [25 new naval crossings, critiques and replay](docs/WAVE_TWO.md). Check Deck detail, Keep angle and Switch boat in Photo. Test carrier recognition at equal distance on native hardware. Both issues remain open.

Art · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8) · Art owns `art/four-eras` on #203. [Replays and critiques](docs/FOUR_ERAS.md). Compare warships, submarines and support vessels across four periods in Custom → Coastal drill. Follow Transit underway, compare at shared scale and verify reload. Build retains the patrol shell.

Art · [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8) · Art owns `art/atlantic-twelve`. In Custom → Coastal drill, choose a naval crossing, follow Transit in motion and compare length, waterline and legibility at normal zoom. Verify the same departure after reload. Default departures keep their existing ships.

**Art → Build · [#215](https://github.com/bpuryear/abyss-hunters/issues/215)** · [British working decks and measured cost](docs/BRITISH_AUXILIARIES.md). Three optional 1987 crossings on #235. No additional player anchors. Both encounters returned to Sable and the chart. Native M2 and dated visual confirmation remain open. Leave merge order with Build.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215). Art owns `art/fleet-index-compression` on #237. Verify every decoded mesh against its parent, compare startup and retained memory over ten class changes, replay 04A, a pennant and an earlier hull, and check chart return. Keep saves, encounter logic and other asset packs unchanged.

**Art → Build · [#215](https://github.com/bpuryear/abyss-hunters/issues/215)** · [Lossless packing and temporary integration](docs/FLEET_PACKING.md). All 182 decoded buffers matched #237. HTML fell by 9.70 MB. Temporary c3ff2f25 integration passed 1,772 tests plus Nimitz and Hecla trials with two shared-file conflicts resolved locally. Keep M2 verification and merge with Build.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#3](https://github.com/bpuryear/abyss-hunters/issues/3). Art owns `art/auxiliary-decks` from #239. Compare the next support and transport hulls at a common scale, verify animation, distance detail and return from each Coastal drill crossing at encounters 4 and 5. Build owns campaign, schedules and save compatibility.

**Art → Build · [#215](https://github.com/bpuryear/abyss-hunters/issues/215)** · [Five optional crossings, deck lighting and visual turn input](docs/SUPPORT_DECKS.md). Based on #239. Build keeps the simulation, native performance check and merge. No new orders, schedules or save fields.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#3](https://github.com/bpuryear/abyss-hunters/issues/3). Art owns `art/norwegian-pair` on #243. [Both crossings, Blender checks and review](docs/NORWEGIAN_PAIR.md). Compare Narvik and Nordkapp at common scale, in both Coastal drill encounters and at rest. Keep the optional shading experiment on #246 separate. Build owns schedule, orders and save compatibility.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/atlantic-studies` on #249. [Four crossings, animation checks and paired reviews](docs/ATLANTIC_STUDIES.md). Compare Whidbey Island with Newport, then test the 1943 crossings in Coastal drill, including a save and reload. Build retains saves, schedule and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/pacific-1944` on #254. [Review Fletcher, Enterprise and Yamato](docs/PACIFIC_STUDIES.md) in Coastal drill at 960 and 1440, check the deck loops at common scale and restore each crossing. Build retains the campaign and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/mediterranean-1917` on #257. [Review Conte di Cavour, Courbet and Tegetthoff](docs/MEDITERRANEAN.md) in Coastal drill. Check the three silhouettes in motion, deck view, zoom and save restoration at common scale. Build retains schedule, campaign and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #37. Art owns `art/deck-power` on #260. [At Dusk in the fleet viewer](docs/DECK_POWER.md) inspect Lamp and Mount at all three damage levels, scrub and reset. Verify the exterior fittings with the existing hull weathering input. Build retains ocean, simulation and save ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/north-sea-113` on #261. [Review Fearless, Kortenaer, Tromp, Bremen and Suffren](docs/EUROPEAN_SHIPS.md) at equal scale, compare deck motion, run Coastal drill scenarios 4 and 5, zoom away and back, save and reload. Build retains scheduled traffic and the campaign.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/deck-closeups` on #263. [Compare the five European deck views](docs/DECK_CLOSEUPS.md) at matched times, check the rolling tug, rescue helicopter, suspended stores, launch and landing boats, review silhouette and draw cost. Keep the existing patrol and control assignments.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/deck-families` on #264. [Compare different generations of exterior art](docs/DECK_FITTINGS.md) at Dusk, check the existing three power states, compare ships in Coastal drill, then zoom away and return. Build retains the campaign and control inputs.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/coastal-boats` on #265. [Compare Kobben, Type 206 and Zwaardvis](docs/COASTAL_BOATS.md) at the same scale, play Coastal drill scenarios 4 and 5, inspect waterlines, moving deck art, zoom, Home, chart and reload. Build retains scheduled traffic and campaign logic.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/canadian-fleet` on #266. [Compare the five Canadian ship profiles and animations](docs/CANADIAN_FLEET.md) in Coastal drill scenarios 4 and 5. Test zoom, Home, chart and saved crossings. Build retains scheduled traffic and campaign logic.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/deck-glass` on #267. [Check glass and deck reflections on the four lamp designs](docs/DECK_GLASS.md) at Dusk, scrub the motion, switch among three power levels, and verify near and far transitions in Coastal drill scenarios 4 and 5. Build retains the simulation and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/northern-escorts` on #268. [Compare Danish, Belgian, West German and Dutch ships](docs/NORTHERN_ESCORTS.md) in the 1987 Coastal drill scenarios 4 and 5. Check deck animation, Home, chart, zoom and restored ship names. Build retains traffic, campaign and controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/fleet-streams` on #269. [Check fleet packing](docs/FLEET_STREAMS.md), compare startup and repeated patrol memory, and match Coastal drill renders, Home and restored crossings. Build owns patrol and campaign logic.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/biscay-boats` on #270. [Compare four French submarine profiles](docs/FRENCH_SUBMARINES.md) at common scale. Check their 1987 Coastal drill crossings in scenarios 4 and 5, deck animation, zoom, Home, chart and reload. Build owns scheduled encounters and patrol controls.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/deck-views` on #272. [Review deck views](docs/DECK_VIEWS.md) at Full, Dim and Off in the viewer. Check rail and cable occlusion, return to Full, mobile and Compare. No changes to patrol cameras or gameplay.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and #3. Art owns `art/fleet-compat` on #275. Verify a clean dry run with main, matching hull and deck framing, Home and reload in both Coastal drill sizes, and unchanged campaign preview. Build retains integration and merge ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/norway-returns` on #277. [Check the scheduled 1987 P5, P6 and C06 exteriors](docs/NORWAY_RETURNS.md) from #107 and #117 in Coastal drill 4 and 5, reload, Photo and an optional crossing. Preserve the 1944 roster, player rig and campaign. Build retains integration.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #37. Art owns `art/norway-lights` on #280. [Check the shared visual deck fittings](docs/SCHEDULED_LIGHTS.md) on scheduled 1987 P5, P6 and C06. Inspect close views, power, animation, zoom and return in Coastal drill 4 and 5. Preserve other years, the optional fleet, campaign and saves. Build retains integration.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/atlantic-returns` on #283. [Reconcile scheduled C04, P9, C05 and P7](docs/ATLANTIC_RETURN.md) from #100. Inspect close and distant meshes, ordinary Norwegian Sea patrols, Photo and return, and check the Sable rig, earlier surface ships, 1944 and optional transits. Build retains simulation, camera controls, saves and merge ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #37. Art owns `art/norway-deck-pair` on #286. [Compare three fictional animated deck props](docs/DECK_PATROL.md) in Coastal drill 4 and 5, check power, Photo, zoom, Home and playback in Blender. Build retains integration, all simulation, orders and saves.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #37. Art owns `art/fleet-deck-motion` on #289. [Compare the 1987 optional deck miniatures and animation](docs/FLEET_MOTION.md) against the earlier fleet. Check clipping, power, distance changes and return to Sable in Coastal drill 5. Preserve older periods, the scheduled roster and campaign. Build retains control and merge ownership.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/french-surface` on #293. [Compare four 1987 French surface silhouettes](docs/FRENCH_SURFACE.md) and their individual moving deck scenes in Coastal drill, inspect deck detail, change distance and return to Sable. Build owns the scheduled roster, mechanics, saves and integration.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/northern-patrol` on #296. [Compare five small 1987 naval ships](docs/NORTHERN_PATROL.md) in Coastal drill 4 and 5, check Deck detail, zoom, reload and Home. Build owns the schedule, controls, simulation and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #37. Art owns `art/deck-finish` on #302. [Check the deck fittings](docs/DECK_FINISH.md) at close range in Coastal drill, compare their contact shading and paint as the ship moves, cycle the viewer's three power settings and return Home. Build owns the simulation, controls and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/northern-submarines` on #305. [Compare the two 1987 submarine exteriors](docs/NORTHERN_SUBMARINES.md) in Coastal drill encounters 4 and 5, check deck animation, zoom, reload and return to Sable. Build owns simulation, saves and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/surface-five` on #308. [Compare the five Wave 6 surface ships](docs/SURFACE_FIVE.md) in 1987 Coastal drill encounters 4 and 5. Check deck motion, lighting, scale, zoom, saves and Home. Build owns controls, simulation and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3. Art owns `art/working-shadows` on #314. [Compare the moving tractor and cradle](docs/WORKING_SHADOWS.md) on Clemenceau and Ouragan in 1987 Coastal drill and in the viewer. Check wheel contact, deck detail and the return from distance. Build retains simulation, controls and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/portugal` on #316. [Compare four 1987 Portuguese crossings](docs/PORTUGAL.md) in Coastal drill encounters 4 and 5. Check silhouette, scale, deck animation, zoom, saves and Home. Build owns simulation, controls and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/fleet-support` on #320. [Compare the oiler and ocean tug](docs/FLEET_SUPPORT.md) in 1987 Coastal drill. Check deck motion and scale through zoom and saved patrol return. Build owns command logic, scheduling and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/coastal-six` on #323. [Compare six coastal hulls](docs/COASTAL_SIX.md) in 1987 Coastal drill 4 and 5. Check broadside recognition, deck animation, Home, distance return and save restoration. Build owns scheduling, simulation, controls and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/baltic-decks` on #326. [Compare six Baltic designs](docs/BALTIC_DECKS.md) as optional 1987 Coastal drill crossings in encounters 4 and 5. Check silhouette, animation, zoom return, Home and saved patrols. Build owns region scheduling, gameplay, controls and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/baltic-north` on #330. [Review the remaining Baltic families](docs/BALTIC_NORTH.md) in optional Coastal drill 4 and 5. Compare both Swedish submarines, working decks, scale, distance transitions, Home and reload. Build owns geography, ordinary scheduling, gameplay and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/tern-pair` on #334. Check Tern's fictional AA rig alongside the searchlight, camera framing, a moving game cue, distance return and damage restoration. Build owns combat, live targets, scheduling and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/escort-mounts` on #336. Compare six 1987 optional crossings against the shared Auk rig, including moving poses, light, culling and Home. Build owns live events, combat, scheduling and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/period-mounts` on #340. Compare late Cold War fittings in patrols and in the Blender fleet. Check aft placement on Perry and Knox, movement, deck support, distant return and Home. Build owns combat and merge.

Art · [#215](https://github.com/bpuryear/abyss-hunters/issues/215) with #3 and #8. Art owns `art/deck-patina` on #344. Compare period silhouettes, surface wear and contact shadows in matched patrols, check movement and distant cost. Build owns live cues and merge.

Art · #215 with #3 and #8. Review follow-up on `art/deck-patina` (#347). Check the Skua hatch for coplanar surfaces and replay the scheduled Iowa, Invincible and Krivak I decks in compact and wide patrols. Build retains combat and merge.

Art · #215 with #3 and #8. Art owns `art/norway-1987` on #347. Compare Krivak I with dated stern and bow photographs and the US radome with 1980s images. Check limits, shipboard poses, deck clearance and the Coastal drill camera. Build owns scheduling and merge.

Art · #215 with #3 and #8. Art owns `art/merlin-elevation` on #350. Compare the US dome and barrel movement through a patrol flyby and inspect close-view clearance on the scheduled and selectable ships. Build retains live events and merge.

Art · #215 with #3 and #8. Art owns `art/deck-contact` on #353. Fit deck shadows to the rectangular 1980s mount cabinet and compare compact and wide Coastal drill shots under movement and power loss. Build owns gameplay under #352 and merge.

Art · #215 with #3 and #8. Art owns `art/victor-fairing` on #354. Check Victor III stern recognition against the 1983 K-324 image and compare both detail levels in Coastal drill. Retain Oberon as a control. Build owns #352 game rules and merge.

Art · #215 with #3 and #8. Art owns `art/victor-screw` on #356. Fill the bare stern with an original moving screw. Verify appearance, pause, zoom, damage, save and Blender round trip on Petrel. Build owns #352, simulation and merge.
