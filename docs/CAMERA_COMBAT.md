# Steering while Combat watch is open

In Custom → Coastal drill → Scheduled traffic → Advanced 4, press C in the exterior view. Sable’s helm remains usable. The right drawer contains the existing crew watch and cinematic controls. Press C or Escape to close it. The Chart keeps its own layout. Career and duty retain their existing restrictions on C.

[Uninterrupted 1440×900 recording](evidence/camera-combat/roundtrip.webm) · [Before](evidence/camera-combat/before.json) · [After](evidence/camera-combat/after.json) · [Matched saves](evidence/camera-combat/journal.json)

### Camera layout

The [first regression test](https://github.com/bpuryear/abyss-hunters/commit/0b55354e) failed at the helm. Opening Combat removed the patrol controls, widened the helm to the viewport and lost focus from Stations. On the revised build, all eleven anchors retained their DOM nodes and exactly the same measured positions and dimensions throughout C → C, C → Escape and Stations → Combat → outside dismissal.

| Desktop | Before fix, opened helm | Paused | Combat watch | Largest change after fix |
| --- | --- | --- | --- | --- |
| 1440×900 · 120% | 1440×72 | [400×110](evidence/camera-combat/1440-paused.webp) | [400×110](evidence/camera-combat/1440-combat.webp) | 0 px |
| 1920×1080 · 100% | 1920×72 | [400×96](evidence/camera-combat/1920-paused.webp) | [400×96](evidence/camera-combat/1920-combat.webp) | 0 px |
| 1280×720 · 100% | 1280×72 | [400×96](evidence/camera-combat/1280-paused.webp) | [400×96](evidence/camera-combat/1280-combat.webp) | 0 px |

### Action checks

| Action | Observed |
| --- | --- |
| Open and dismiss | Close receives keyboard focus. C, Escape and a click on empty water return focus to Stations. No unpause or order change. |
| Next breach | Manual at entry. Pumps stays queued across C → C. Patch replaces it. Manual cancels it. |
| Cinematic | Off toggle worked at 1440 and 1920. Disabled with reduced motion at 1280. |
| Photo | Escape returned focus to Patch with its order preserved. |
| Depth | Opened the editor beside Combat, raised the order from 38 to 39 m and closed the editor. Combat remained available. |
| Running at 1× | With and without Combat, both saves at 00:01 contained only the initial offshore command, checksum 2823191454. Both reloaded on Sable with orders 036°, 9 kn, 38 m and no queued response. |

Run `npm run offline`, then `node tools/combat-layout.mjs`. Set FILM=1 to record with Playwright's video dependency installed. Use `OUT=results/combat-journal node tools/combat-layout.mjs --journal` for separate live save controls. The browser clock is controlled for reproducibility. The recording documents interactions. It cannot establish frame rate.

### Independent use and limits

Two fresh Astra 6.3 testers used the running game, one per larger viewport. With the drawer open and the clock paused at 00:00, each found the clock, clicked Depth and + once, distinguished 39 m ordered from 38 m actual, selected Pumps and cancelled with Manual. Both reported zero wrong clicks and no camera change. Both relied on “View · Sable” to identify whose depth would change. That cue describes the camera and becomes ambiguous while observing another boat. Keep [#381](https://github.com/bpuryear/abyss-hunters/issues/381) open. These were automated players on a paused drill. Human recognition during live combat is unmeasured.

This is the C round trip in [#385](https://github.com/bpuryear/abyss-hunters/issues/385). Wartime results follow below. Native browser zoom and narrower fallback behavior remain open. Only normal laptop and desktop viewports were exercised.

[Rechecked Tern](evidence/camera-combat/tern.json) with `node tools/observing-helm.mjs` at 1440 and 1920. A heading order on Sable left Tern's record equal to the no-turn control. Home preserved the order and reload restored it. The temporary label remains confined to the comparison script.

## Wartime tracking and damage

In a wartime patrol, press W to follow a visible weapon. The camera follows it through the impact while Sable keeps the helm. Home returns to Sable. C remains unavailable in career and duty. The tracking bar carries the countdown. The clock can show another pending job, and Orders retains the impact time. The gate for legacy camera layouts stays separate.

### Chase and impact

| Reid’s raider patrol | Before | Sable | Tracking | Impact |
| --- | --- | --- | --- | --- |
| Torpedo · 1440×900, 120% | [Old layout](evidence/event-helm/Single-old.jpg) | [00:16](evidence/event-helm/Single-start.jpg) | [00:17](evidence/event-helm/Single-launch.jpg) | [00:53](evidence/event-helm/Single-impact.jpg) |
| VLS · 1920×1080, 100% | [Old layout](evidence/event-helm/Vls-old.jpg) | [00:20](evidence/event-helm/Vls-start.jpg) | [00:21](evidence/event-helm/Vls-launch.jpg) | [00:45](evidence/event-helm/Vls-impact.jpg) |

[Before](evidence/event-helm/before.json) · [After](evidence/event-helm/after.json)

The launch replay starts from a new career and uses Contacts, Sonar, Kelda, Weapons, preparation and explicit launch. It checks the chart track, a save in flight, reload, Home, compressed playback, impact and return to the chart. On a0879e02 both cameras replaced the 400 px helm with a full-width bar. A first fix kept the helm visible but moved the clock 3.53 px when the rate changed. The revised layout reserves the width of the rate and pause buttons.

### When Sable is hit

[Uninterrupted replay](evidence/event-helm/interruption.mp4) · [Navigation regression](evidence/event-helm/drift.json) · [1440×900](evidence/event-helm/interrupt.json) · [1280×720](evidence/event-helm/laptop.json)

| Lynn’s second shot | Warning | Drive breach | Home |
| --- | --- | --- | --- |
| Torpedo | [01:49](evidence/event-helm/Single-warning.jpg) | [01:50](evidence/event-helm/Single-damage.jpg) | [Sable](evidence/event-helm/Single-home.jpg) |
| VLS | [01:45](evidence/event-helm/Vls-warning.jpg) | [01:46](evidence/event-helm/Vls-damage.jpg) | [Sable](evidence/event-helm/Vls-home.jpg) |

The fixture plays a legal first shot and saves at 01:26. The browser launches the second shot while the enemy is still able to respond. An early run kept the helm and clock steady but activating support compressed the navigation buttons, moving Contacts by 48 px. Restricting the old toolbar spacing to its original layout fixed that shift. The interruption check now compares the entire set of sixteen controls and groups. It also compares the saved packet with identical orders advanced to the same second without the camera or Watch.

Two fresh Astra 6.3 playtesters followed different weapons during the interruption. Both identified Sable, found elapsed time, recognized flooding and the five-knot limit, and changed depth from 38 m to an order of 39 m while retaining the weapon view. The torpedo tester reported zero wrong clicks, including a repeat at 120% UI. The VLS tester toggled the depth editor twice while waiting for screenshots. Neither issued an incorrect order. Both found the cause of the hit unclear. The repair estimate and smaller alert text also need review under [#389](https://github.com/bpuryear/abyss-hunters/issues/389). No human comprehension or hardware performance conclusions follow from these trials.

### Distinguishing command from observation

Two independent Astra 6.3 reviews of the interruption identified the same ambiguity. “Kelda / VLS camera” could mean that Kelda owns the camera. The revised label identifies the target explicitly. Sable remains above the player’s helm. This follows [Xbox accessibility guideline 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) on interface context. The [Cold Waters manual, p. 15](https://store.steampowered.com/manual/541210) separates own ship, contact and weapon data. The [Silent Hunter III manual, pp. 12–19](https://store.steampowered.com/manual/15210) describes persistent quick controls across most menus. These are design references. Neither comparison scores our game against recorded competitor play.

Opening Contacts during the repair decision moved the alert over the target label. The warning now fits between Contacts and Weapons, below the camera return button. Both crew choices must pass a pointer hit test. A disabled launch button repeated the countdown when reopening Weapons during tracking. The drawer keeps its progress meter and launch record, leaving the numeric countdown in the camera bar.

[Overlap](evidence/event-helm/covered.jpg) · [After](evidence/event-helm/clear.jpg) · [Desktop measurements](evidence/event-helm/desktop-drawers.json) · [Laptop measurements](evidence/event-helm/laptop-drawers.json)

The warning icon still draws the eye to Compare crew orders, away from the timed repair decision. Consider [Xbox guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) when assessing #389.

### Reproduction

After `npm run offline`, run `node tools/weapon-camera.mjs --hud` and `node tools/event-interrupt.mjs`. Use LAPTOP=1 with a separate OUT directory for the 1280×720 interruption. FILM=1 captures the first interruption through Playwright's video recorder. The attached recording is a continuous transcode. Browser time is controlled for repeatability. Render delays and pauses are visible.

Add `--drawers` to the interruption run for the torpedo repair overlap. Use LAPTOP=1 for 1280×720 or ZOOM=1 for 1536×864 CSS pixels at 1.25 device scale (1920×1080 output). Both use 120% in-game text. This density test does not exercise browser zoom controls. Set OUT separately for every run. FILM=1 requires the Playwright ffmpeg binary.

## Returning from campaign Settings

[Before](evidence/war-pause/before.json) · [After](evidence/war-pause/after.json) · [Standalone checkpoint test](evidence/war-pause/drill.json)

Continue restored a raider patrol at 00:20 with 16 seconds of preparation left. At 00:22, Escape opened Pause. The replay opened Settings → Help, returned by button or Escape, and sampled five seconds of controlled browser time at 1920×1080. On 2ce79f15 both paths dismissed Pause. Settings had inferred its caller from a standalone Save / Load button. Both Pause menus now identify themselves by screen, and campaign Help describes Save patrol and Leave.

| Rate | Old result after five seconds | New result for both paths | One second after explicit Resume | Save and Continue after Escape |
| --- | --- | --- | --- | --- |
| 1× | 00:27, 9 s remaining | 00:22, 14 s remaining | 00:23, 13 s remaining | Paused at 00:22, 14 s remaining |
| 4× | 00:42, ready | 00:22, 14 s remaining | 00:26, 10 s remaining | Paused at 00:22, 14 s remaining |

All four returns preserved the rate and focused Settings in Pause. The drill retained Save / Load. Run `npm run offline` and `node tools/war-pause.mjs`. For the separate 1440×900 checkpoint comparison run `WIDTH=1440 HEIGHT=900 node tools/pause-recovery.mjs`.

## Listening from Sable

During a wartime patrol, choose Stations → Listen or press U. The right desk shows Sable’s four sound channels. Mix gets focus. Back, Escape or U returns to the previous page. Without a previous page the button reads Close and focus returns to Stations. The left Weapons drawer stays available. The standalone monitor in other layouts retains its movable dock.

At 01:26 in the raider replay, the old Stations page covered every channel even though Mix received keyboard focus. Camera also covered all four channels in the exterior. On the chart the shorter Camera page left them exposed. The test probes the center of each control, selects Drive and verifies focus and the channel reset on return.

| Entry | Before | After |
| --- | --- | --- |
| Stations → Listen at 1280×720 | [Stations covers Mix](evidence/listen-desk/covered.jpg) | [Sound controls](evidence/listen-desk/listen.jpg) |
| Camera → U at 1440×900, 120% | [Camera covers Mix](evidence/listen-desk/camera.jpg) | [Sound controls](evidence/listen-desk/return.jpg) |

[Baseline](evidence/listen-desk/before.json) · [Control hit tests and navigation](evidence/listen-desk/after.json)

An independent Astra reviewer found the selected channel hard to identify on the first revision. The buttons had the correct pressed state but the desk’s button styling concealed it. The selected channel now has a distinct fill and an underline. The test compares computed styling and pressed state for Mix and [Drive](evidence/listen-desk/drive.jpg). This is a monitor of Sable’s own sound. Contact observation remains in Contacts.

### Watch at 120% text

[Earlier Watch](evidence/listen-desk/watch-covered.png) · [Revised Watch](evidence/listen-desk/watch.png) · [Before measurements](evidence/listen-desk/watch-before.json) · [After measurements](evidence/listen-desk/watch-after.json)

| Chart and exterior | Old panel bounds, y | New panel bounds, y | Navigation begins | Report viewport |
| --- | --- | --- | --- | --- |
| 1280×720 | 17.7–702.3 | 112–640 | 656 | 96 px |
| 1440×900 | 44.7–855.3 | 112–820 | 836 | 247 px |

The clock ends at y 71.25. The 11-entry test scrolls to the earliest report by wheel, selects 00:00 by pointer and tabs backward to check focus against the visible row. Back restores focus to Watch. Only the report list needed scrolling at these sizes. At 1280×720 the short list still requires more scrolling.

Run `npm run offline`, `node tools/listen-desk.mjs` and `node tools/watch-bounds.mjs`. To repeat the comparison, use `--baseline` with BUILD pointing to the offline game from 919e745c and a separate OUT folder per run. The Listen replay checks 100% at 1280×720 and 120% at 1440×900. The separate Watch test uses 120% at both sizes.

## Automatic camera and keyboard return

At 4×, a wartime launch from exterior used to leave the automatic camera at 4× until impact. After Home, opening Contacts and pressing W also dropped keyboard focus onto the document body. Two independent Astra code reviews identified these risks. The [5e1cdce1 replay](evidence/camera-return/before.json) reproduced both.

A visible automatic cut now takes the same 1× view as a manual track. A chart launch by itself leaves compression alone. W from the right desk closes it and restores its opener. After selecting Track weapon from the chart, focus stays on the same control through impact and moves to Sable when the control retires.

| Weapon and viewport | Auto on, from 4× | Auto off, from 4× | Reduced motion, auto requested | Impact | Return |
| --- | --- | --- | --- | --- | --- |
| [Torpedo, 1440×900, 120%](evidence/camera-return/single.json) | Track at 1× | Sable at 4× | Sable at 4× | 00:52 | 00:58 |
| [VLS, 1920×1080, 100%](evidence/camera-return/vls.json) | Track at 1× | Sable at 4× | Sable at 4× | 00:44 | 00:50 |

The browser continued a paused patrol with a prepared order, selected 4×, launched, checked the camera, then used Home, Contacts → W, V and Track weapon. It accelerated the flight with T, sampled impact and the fifth second of the report and checked the return at six seconds. The comparison uses the same sixteen controls, their hit targets and orders at every exterior step. Largest movement across the nine measured states per run was zero on the torpedo runs and 0.1875 CSS pixels on the VLS runs. The report window uses game time. These tests say nothing about render speed on the target Mac.

[Before launch cut](evidence/camera-return/old-launch.jpg) · [Revised launch cut](evidence/camera-return/launch.jpg) · [Return to Sable](evidence/camera-return/return.jpg) · [Repeat run](evidence/camera-return/repeat.json)

The first launch screenshots preceded the paused render. The repeat gives the browser 100 ms of controlled time to display the new view without advancing the simulation and leaves the return button untouched after the last tick. The paired screenshots come from that repeat. Run `npm run offline` then `node tools/camera-return.mjs`. Set KINDS=single or KINDS=vls to split the two runs. Set MODES=on for the automatic cut alone. The baseline command is in the script.

## Public impact reports

In #385 the same torpedo left Kelda “Lost” in Contacts, “Confirmed sunk” in Weapons and “Sunk” in the camera strip. The new display checks the public engagement record and dates a historical event by its own journal time. The original journal keeps “Lost”. A disappearing report alone cannot establish a sinking.

| Patrol time | Previous display | Revised display |
| --- | --- | --- |
| 00:52 | Damaged | [Damaged, four seconds to prepare](evidence/impact-status/0052-chart.jpg) |
| 00:56 | [Impact beside a ready order](evidence/impact-status/old-0056.jpg) | [Last impact 00:52 and a separate launch order](evidence/impact-status/final-0056.jpg) |
| 01:32 | [Conflicting contact and weapon labels](evidence/impact-status/old-0132.jpg) | [Confirmed sunk](evidence/impact-status/final-0132.jpg) and [both hits in Watch](evidence/impact-status/0132-history.jpg) |

Scrub the Contact log back from [01:32](evidence/impact-status/0132-reports-92.jpg) to [00:52](evidence/impact-status/0132-reports-52.jpg) and [00:12](evidence/impact-status/0132-reports-12.jpg). A later confirmation never appears in an earlier observation. Report expiry applies to the observation. W says “View impact” during the impact window.

One fresh Astra 6.3 reader identified the ready order, previous damage and subsequent sinking from two stills. They could not tell whether W would replay or center the impact. They also flagged the timer, the line to the wreck and the exit hold instruction. The timer now says “Report expires in”. The other ambiguities remain for review. No human usability or M2 result.

Run `npm run offline` then `node tools/impact-status.mjs`. Set `WIDTH=1280 HEIGHT=720` for the [laptop](evidence/impact-status/laptop-0056.jpg) pass. Use `BUILD=/path/to/b2d73125.html` with `--baseline` for the old display. The test loads a deterministic 00:51 journal, advances in Chromium, prepares and launches the second round through the controls, checks both history views and compares the 01:32 save byte for byte with a separate simulation replay before and after reload. [Before](evidence/impact-status/old.json), [1440×900](evidence/impact-status/final.json) and [1280×720](evidence/impact-status/laptop.json) all produced the same packet hash at 120% text.

The same offline build passed [eight Watch cases](evidence/impact-status/watch-outcome.json) and [ten report expiry cases](evidence/impact-status/sunk-expiry.json) at 1440×900 and 1920×1080. Run `node tools/watch-outcome.mjs` and `node tools/sunk-expiry.mjs`. These cover live expiry, simultaneous delivery, renewal and expiry following a confirmed loss.

## Wartime stations and return orders

On #385, an order should tell the player what Sable can do now. The briefing opens with the commander, mission, weapons aboard, selected exit and uninterrupted hold. The compact Orders drawer repeats the captain and inventory. The [second patrol drawer](evidence/station-time/after/1920-second-orders.jpg) and [briefing](evidence/station-time/after/1920-second-brief.jpg) show Clarke, 19 June UTC and the heavy upgrade spent on the first patrol. The saved patrol returned through Faslane, reloaded the same report and sailed without Petrel.

| Station at departure | Before | Revised | Panel change at 1440 / 1920, CSS px |
| --- | --- | --- | --- |
| [Briefing](evidence/station-time/before/1440-brief.jpg) | 24 hours buried in instructions | [24 h remaining beside the command record](evidence/station-time/after/1440-brief.jpg) | Top moved up 92 / 131. Height grew by the same amount |
| [Damage](evidence/station-time/before/1440-damage.jpg) | 86400s left | [24 h remaining beside the hold](evidence/station-time/after/1440-damage.jpg) | No change |
| [Compare exits](evidence/station-time/before/1440-changeLane.jpg) | Limit 1440:00 | [24 h remaining and UTC traffic windows](evidence/station-time/after/1440-changeLane.jpg) | Top moved down 32 / 24. Height grew 29 / 23 |

The first revision still covered part of the clock. The final exit panel clears it by 8.75 / 8 px and keeps the chart preview. Helm rectangles were identical in the [baseline](evidence/station-time/before/results.json) and [revised measurements](evidence/station-time/after/results.json). All 30 enabled button centers were reachable. The clock stayed at 00:00 and Escape returned focus to the originating control in all six station visits. These are instrumented offline Chromium runs at 1440×900 with 120% text and 1920×1080 with 100% text.

Build with `npm run offline`. Run `node tools/station-time.mjs` and `node tools/war-return.mjs`. For the comparison, set `BUILD` to an offline build of 98690532 and append `--baseline` to the station test. The [Watch replay](evidence/station-time/watch.json) uses `node tools/watch-outcome.mjs`. [Saved preparation](evidence/station-time/preparation.json) was checked with `node tools/war-pause.mjs` before the final CSS correction to the position of Compare exits.

`node tools/observing-helm.mjs --stations` checks [Tern and Oberon](evidence/station-time/observing.json). Heading → Right → Escape changed Sable’s order from 036° to 037° without changing camera subject, speed, depth or pause state. The station test also checks Leave → Cancel and follows Fjord through Photo → Escape from the wartime chart. The two coastal drills have no convoy, so the Fjord check uses the wartime patrol.

These checks cover the at-sea screens above. They leave the common frame for Faslane, next orders and the final report open, along with human review and Mac performance.

## Admiralty steering

The [approved #385 design](https://github.com/bpuryear/abyss-hunters/blob/c174df16f5e036537a8337933640b3be7476d4dd/docs/design/admiralty-385/README.md) supersedes the previous immediate heading and depth changes. The three physical gauges display Sable’s readings. The rose and vertical scale hold a local draft. Enter on the scale or the named Set button issues the order. Escape discards it. Speed bells act immediately with a 28 kn maximum from the game. Fine adjustments retain one-knot control. Opening Speed leaves focus on the current reading, so pressing Space there cannot select Stop.

| Coastal drill 4 at 1440×900, 120% | Before | Revised |
| --- | --- | --- |
| Heading 036° → 037° | [Range](evidence/admiralty-helm/before/1440-heading.jpg) | [Draft and signed turn](evidence/admiralty-helm/after/1440-heading.jpg) |
| Depth 38 → 39 m | [Range](evidence/admiralty-helm/before/1440-depth.jpg) | [Vertical scale](evidence/admiralty-helm/after/1440-depth.jpg) |
| Speed 9 kn → Stop | [Range](evidence/admiralty-helm/before/1440-speed.jpg) | [Telegraph](evidence/admiralty-helm/after/1440-speed.jpg) |
| Paused at 00:00 | [Orders](evidence/admiralty-helm/before/1440-ordered.jpg) | [Actual and ordered](evidence/admiralty-helm/after/1440-ordered.jpg) |
| Combat | [Old helm](evidence/admiralty-helm/before/1440-combat.jpg) | [Same gauges](evidence/admiralty-helm/after/1440-combat.jpg) |

A fresh Astra reader found that pending orders covered the lower bezel, shifted readings and left speed commitment unclear. The revision reserves space for the order line and says “Applies immediately”. A keyboard replay also caught Space selecting Stop for a saved 10 kn order. The speed readout now takes initial focus.

- [Before](evidence/admiralty-helm/before/inputs.json) and [after](evidence/admiralty-helm/after/inputs.json) restored identical packets at 1440×900 and 1920×1080. Cancelled drags, wraps around north, depth limits and Escape added no entries. The accepted commands were heading 37°, depth 39 m and speed 0 kn, once each.
- [Baseline layout](evidence/admiralty-helm/before/layout.json) and [revised layout](evidence/admiralty-helm/after/layout.json) measured the same controls through C, C, Escape, pointer opening and outside dismissal. In each revised run at 1280×720, 1440×900 and 1920×1080, maximum edge movement was zero. [Live Combat and control](evidence/admiralty-helm/after/journal.json) produced identical saves. [Default shortcuts](evidence/admiralty-helm/after/nav.json) and [remapped shortcuts](evidence/admiralty-helm/after/nav2.json) retained keyboard focus through Watch and view changes.
- [Tern and Oberon](evidence/admiralty-helm/after/observing.json) stayed selected when cancelling and setting Sable’s heading. The earlier #381 label experiment remains historical evidence. The revised test reads the actual helm identification strip.

Rebuild with `npm run offline`. Run `node tools/admiralty-helm.mjs`, `node tools/combat-layout.mjs` with and without `--journal`, `node tools/helm-navigation.mjs` with and without `--desktop`, and `node tools/observing-helm.mjs --stations`. For the older inputs use `LEGACY=1 BUILD=/path/to/9be23875.html` with the Admiralty script. The earlier layout report used that commit’s original test.

This delivery covers steering. The five-action bank, camera controls, narrower layouts and campaign migration still need separate verification. The owner requested desktop and laptop tests only. No human or Mac performance result is inferred.

The [live Tern turn and reload](evidence/admiralty-helm/after/tern.json) used `node tools/observing-helm.mjs`. The observed ship’s record matched a no-turn control while Sable changed course. [Wartime checks](evidence/admiralty-helm/after/war.json) with `node tools/station-time.mjs` retained the helm, paused clock and Fjord camera through Photo at both sizes.

## Five patrol actions and the cost of a breach

For [#385](https://github.com/bpuryear/abyss-hunters/issues/385) the player commands Sable throughout. The objective opens Orders. A contact is a report or a subject to observe. Weapons handles loadout and firing. Chart switches views in place. Watch opens history. Systems handles crew and equipment, including Damage, Combat and Listen where available. The timer carries the menu. Camera lives beside the subject in Exterior. Chart tools live on the chart.

### What informed the change

Two independent Astra 6.3 source reviews flagged the same ambiguity in the first pass. A closed Weapons drawer with a ready round looked open. The gold underline now marks an expanded panel. Ready replaces the weapon icon while preserving the label. This follows the distinction between panel commands and weapon status in [Cold Waters, pp. 14–17](https://store.steampowered.com/manual/541210). [Silent Hunter III, printed p. 14](https://store.steampowered.com/manual/15210) pairs station controls with shortcuts. The Systems actions retain D, U and C. [Xbox accessibility guidance on navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) and [focus](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113) informed the repeatable position and return checks. These were source reviews. No competitive win or accessibility certification is implied.

### Evidence

- [Before](evidence/admiralty-bank/before/ocean.jpg) and [after](evidence/admiralty-bank/after/ocean.jpg) at 1440×900. Compare [Contacts](evidence/admiralty-bank/after/Contacts.jpg), [Weapons](evidence/admiralty-bank/after/Weapons.jpg), [Systems](evidence/admiralty-bank/after/Systems.jpg) and [Chart tools](evidence/admiralty-bank/after/tools.jpg). The chart scale now clears the identity line above the helm.
- [Baseline at 790ee3f2](evidence/admiralty-bank/before/bank.json) and [revised navigation](evidence/admiralty-bank/after/bank.json) cover Open ocean and Coastal drill 4 at 1440×900 with 120% text and 1920×1080 with 100%. Open ocean previously left Listen visible when Escape dismissed Stations. Escape now returns to Listen in Systems. Coastal drill 4 has no Listen. The tests check paused time, orders, control identity, position, reachability and focus. Watch still hides Pause and moves its clock during the modal. The test exempts only the clock, Pause and rate from the position check there.
- [Combat layout](evidence/admiralty-bank/after/layout.json) also checks 1280×720. [Control and Combat saves](evidence/admiralty-bank/after/journal.json) exercise a live second and reload.
- [Observation](evidence/admiralty-bank/after/observing.json) kept the camera subject while cancelling a heading edit and then changing Sable’s order from 036° to 037°. Tern and the ship shown as Transit both passed at both desktop sizes. [Tern → Home](evidence/admiralty-bank/after/home.json) also checks the live turn, saved heading and reload.
- [Listen and keyboard return](evidence/admiralty-bank/after/listen.json) checks 1280×720 and 1440×900. A final review found that moving Weapons and Systems removed their native Space behavior. Space now activates either focused button and the view-specific Camera and Chart tools controls. V returns focus to the visible view switch when it would otherwise be hidden. Listen returns to the correct panel. The paired Contacts and Weapons drawers remain available.

### Sable’s drive during the Kelda chase

[Before](evidence/admiralty-bank/before/offer.jpg) and [first revision](evidence/admiralty-bank/review/offer.jpg) for [#389](https://github.com/bpuryear/abyss-hunters/issues/389). Two fresh Astra readers viewing separate screenshots at 120% and 150% independently identified Sable, the decision window, patch duration, cost, pump restriction and missing East estimate. Both inferred the cost of skipping and questioned 9 kn under a 5 kn restriction. The revision states that Skip or timeout keeps the kit. While the boat decelerates toward a drive restriction the gauge says “Slowing to 5 kn”. The warning retains the cause.

[Final 120%](evidence/admiralty-bank/after/offer.jpg) · [Final 150%](evidence/admiralty-bank/after/large.jpg) · [Expired](evidence/admiralty-bank/after/timeout.jpg). Compare the [baseline](evidence/admiralty-bank/before/breach.json), [reader build](evidence/admiralty-bank/review/breach.json) and [revised warning](evidence/admiralty-bank/after/breach.json). The muted runs use a saved wartime encounter, prepare and launch, then follow the weapon. At 01:50 the offer gives 18 seconds for a 30-second repair. Leaving it open reaches one second at 02:07 and expires at 02:08. Focus returns to Systems when a focused decision disappears. For each decision the saved journal hash matched across builds and both input methods. The revised copy was checked in the running game. The independent readers saw the preceding iteration.

[Forecast tests](../patch-ui.test.js) cover both estimates, one estimate in each direction, neither, a changed exit and an unsafe patch. The patch-only test supplies a missing current estimate. Unknown means the forecast provides no time. The display does not infer a reason.

Rebuild with `npm run offline`. Run `node tools/patrol-bank.mjs`, `node tools/breach-bank.mjs`, `node tools/combat-layout.mjs` with and without `--journal`, and `node tools/observing-helm.mjs --stations`. Each accepts BUILD and OUT. Use `--baseline` on the two bank scripts with the earlier archive. Report hashes distinguish navigation, the later warning text pass and the final focus fix. The focus build reran Listen and the Combat save comparison. All browser checks used Linux Chromium with software rendering. Human play, Mac performance, the full periscope workflow and port reports remain open.

## Clarke returns to Faslane

[#385, states 25–27](https://github.com/bpuryear/abyss-hunters/blob/c174df16f5e036537a8337933640b3be7476d4dd/docs/design/admiralty-385/STATES.md#25--war-orders) · [Uncut 1440×900 replay](evidence/admiralty-return/after/return.mp4) · [Second patrol orders](evidence/admiralty-return/after/1440-second-orders.jpg) · [Briefing](evidence/admiralty-return/after/1440-second-brief.jpg)

At a30a4e4e the title hint called a first return an operation report. War orders omitted the torpedo count. The last report required going back through the title screen to start another campaign. Now the captain, boat, UTC date, choices and stores stay together. The report uses the last patrol’s exit and regional relief. It draws no inferred vessel track. No model or save format changed.

| Check at 1440×900, 120% | Previous | Revised | Result |
| --- | --- | --- | --- |
| First return and reload | [Port](evidence/admiralty-return/before/1440-port.jpg) | [Port](evidence/admiralty-return/after/1440-port.jpg) | Clarke, 18 June 06:13:16 UTC, Petrel credited once, 3,200 t. |
| Review, change selection, Escape, review again | [Orders](evidence/admiralty-return/before/1440-next-orders.jpg) | [Orders](evidence/admiralty-return/after/1440-next-orders.jpg) | No save change before sailing. Intercept Kelda on 19 June, Heavy spent, Petrel absent. |
| Final victory and reload | [Old report](evidence/admiralty-return/before/1440-victory-report.jpg) | [New report](evidence/admiralty-return/after/1440-victory-report.jpg) | 3,200 t plus 8,400 t. Same saved journal hash beginning 19077f5eefed. |
| Two quiet patrols, second via West | [Old report](evidence/admiralty-return/before/1440-quiet-report.jpg) | [New report](evidence/admiralty-return/after/1440-quiet-report.jpg) | 0 t, surviving enemies acknowledged. Same saved journal hash beginning 68425a702e28. |

Repeat at 1920×1080, 100%. [Port before](evidence/admiralty-return/before/return.json) · [Port after](evidence/admiralty-return/after/return.json) · [Final before](evidence/admiralty-return/before/final.json) · [Final after](evidence/admiralty-return/after/final.json) · [West return](evidence/admiralty-return/after/1920-quiet-report.jpg). The five port and departure captures at each size retained visible focus with no panel overflow. Both final actions were reachable. Starting setup and choosing Keep campaign preserved the completed journal until Replace and sail. [Park’s quiet first return](evidence/admiralty-return/after/free.json) retained both enemies, all three assignments and Heavy.

An independent Astra reader understood the first return and both endings but questioned whose displacement the figure measured. The revision names enemy tonnage sunk, labels the overall total and gives each patrol’s credit. A separate visual check caught missing orders artwork in the offline file. The title and orders now share the same bundled background declaration.

Rebuild with `npm run offline`. Run `node tools/war-return.mjs`, `node tools/operation-report.mjs` and `node tools/free-return.mjs`. For the first two, set BUILD to the earlier HTML and pass `--baseline` for comparison. Set OUT separately and use FILM=1 on war-return with Playwright FFmpeg installed to record. The recording follows a simulation-generated checkpoint from the last second of the hold through reload, order review, backtracking and second departure. The final reports use separate simulated checkpoints. These Linux Chromium tests do not establish human comprehension, native Mac performance or full campaign replayability. The existing tourOver rule still caps this campaign at two patrols. The UI reads that decision and adds no ending rule.

## One helm in wartime

[Before](evidence/admiralty-bank/after/offer.jpg) and [after](evidence/one-helm/offer.jpg) at 01:50, 1440×900 at 120%. Both exterior buttons called returnToSable. Home now appears once beside the subject. Chart Center still recenters the map. The helm names Sable and the steering mode above the same gauges during observation, weapon tracking and a breach. Focus goes to Camera when the exterior return action disappears.

[Xbox 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) informed the fixed placement and [114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) the action cues. The [Cold Waters manual](https://store.steampowered.com/manual/541210) p. 15 separates ownship, contacts and weapons and describes a second click to change view. [Silent Hunter III help](https://github.com/Kernal77/Lili_Marlene/blob/cf059c3415c2e95d60c13e7f22cbcb32af89b505/SH_III/data/Menu/en_help.txt#L83-L109) describes dismissing an event view. Our check is whether leaving a view and identifying the boat remain obvious while a decision is pending.

Two masked Astra 6.3 readers saw the pair in opposite orders. Both named Sable and Kelda in both frames, could read Manual only after the change and preferred the single return. The old Center was more prominent and the revised mode text drew a size concern. Internal still comparison only. No human prediction or order error rates.

Run `npm run offline` and then the following in Linux Chromium. Each report identifies its input HTML by SHA-256.

- [Camera](evidence/one-helm/cameras.json) · `MODES=on node tools/camera-return.mjs` checks torpedo and VLS, Home, chart rejoin, impact, expiry, keyboard focus, stable orders and journal.
- [Breach](evidence/one-helm/breach.json) · `node tools/breach-bank.mjs` checks patch and timeout by pointer and keyboard at 120% and 150% including reload.
- [Contacts](evidence/one-helm/contacts.json) · `node tools/contact-watch.mjs` checks report expiry, protected traffic, preparation, speed step and observer return at 1440×900 and 1920×1080.

## Predicting a contact selection

[#395](https://github.com/bpuryear/abyss-hunters/issues/395) keeps the existing one-press policies. The same function supplies the row's action and the handler's decision. Text inside the button also contributes to its accessible name. The vessel name, report timer, protected status and distance remain separate.

| Paused selection | Expected camera | Evidence |
| --- | --- | --- |
| Tern in an exterior drill | View Tern. Home returns to Sable. | [Select & view](evidence/one-helm/drill-1440-120-pointer.jpg) |
| Traffic with Kelda ready | Keep the current view. The order stays with Kelda. The inspected neutral has no enabled launch. | [Select only](evidence/one-helm/war-1440-120-pointer.jpg) |
| Traffic during a weapon chase from Sable | Leave tracking for Sable. W can rejoin. | [Select & return to Sable](evidence/one-helm/war-1440-120-chase.jpg) |

Two fresh Astra 6.3 readers independently reviewed the three states in opposite orders. Both predicted the camera changes, but both qualified the [chase destination](evidence/one-helm/early-chase.jpg) as probable. The final cue names Sable when the underlying view is Sable. Other underlying views retain “leave chase”. A third fresh reader identified all three final outcomes without that qualification. All three readers expected the order to remain with Kelda. Its persistence was inferred from the named target.

| Internal still checks | Wrong camera predictions | Wrong helm owner predictions |
| --- | --- | --- |
| Initial two readers | 0/6, two tentative | 0/6 |
| Final reader | 0/3 | 0/3 |

These are model predictions. No fresh human trial or human wrong-boat order count is available. A wrong or blocked helm fails the replay independently of predictions.

Rebuild with `npm run offline`. Run `node tools/contact-cues.mjs` for the [input matrix](evidence/one-helm/cues.json) at 1440×900 and 1920×1080, both 100% and 120%. Each size repeats drill and war with click and Enter, then a separate pointer check during the chase. Check paused clock, orders, camera, accessible action, row overflow and speed hit target on each selection. The ready order uses the same journal as the torpedo camera replay. The chase starts only after explicitly returning to the prepared contact and launching.

Run `node tools/observing-helm.mjs` for the [turn and reload](evidence/one-helm/turn.json). Compare Tern against the no-order control while Sable changes heading from 036° to 041°, then verify Home and the saved order. Live lens integration, human errors and native Mac performance remain open.

## Loaded while inspecting traffic

#397, #395, #385 and #22. Sable can finish preparing a round for Kelda while the captain inspects Royal Viking Star. The [old drawer](evidence/ready-inspection/before.jpg) said “Ready to launch” even though Launch was absent. The revised Weapons badge says **Loaded** until launch is enabled. Select Kelda in Contacts restores **Ready** without spending a round. Stand down cancels the order. A hold during evasion takes priority.

| Elapsed | Inspecting Traffic | Reselected, paused | After explicit launch |
| --- | --- | --- | --- |
| 03:25 | [Heavy loaded](evidence/ready-inspection/1440-Heavy-ready.jpg) | [Launch available](evidence/ready-inspection/1440-Heavy-enabled.jpg) | Five torpedoes and one VLS |
| 03:33 | [VLS loaded](evidence/ready-inspection/1920-Vls-ready.jpg) | [Launch available](evidence/ready-inspection/1920-Vls-enabled.jpg) | Six torpedoes and no VLS |

Reid, Intercept Kelda, seed 7. Run `npm run offline`, then `node tools/contact-watch.mjs` and `node tools/contact-cues.mjs` with separate OUT directories. Compare [776fb468](evidence/ready-inspection/before.json) using --prior-ready with the [revised runs](evidence/ready-inspection/after.json) at 1440×900 120% and 1920×1080 100%. Heavy and VLS each restore the partial job and the completed load. The launch and stand-down branches use separate restores. The [camera replay](evidence/ready-inspection/cues.json) includes 20 selections across drill and war, pointer and keyboard, both sizes and both scales. The crew hold control in `launch-panel.test.js` is isolated.

A first independent reader questioned the full meter and Ready badge with no Launch action. A second reader preferred the revised still and correctly identified the separate launch step. They found “Order · Kelda” implicit about ownership and “Select only” ambiguous on an already selected row. The meter still represents preparation progress. No human performance claim.

## Whose order is it?

#395 under #385, #397 and #22. The visible drawer heading and its accessible region name now agree on **Sable · Weapons**. In [Contacts](evidence/owner-cues/inspection.jpg), Royal Viking Star is selected for inspection. In Weapons, Sable has a Single loaded for Kelda. The captain can keep inspecting the neutral or select Kelda to enable launch. These cues use the existing selection and camera policy.

| During the chase | Traffic row | Effect |
| --- | --- | --- |
| [Kelda selected](evidence/owner-cues/first.jpg) | Select & return to Sable | Inspect Royal Viking Star and leave the torpedo camera. |
| [Traffic selected after W rejoins](evidence/owner-cues/repeat.jpg) | Selected · Return to Sable | Keep the same contact and leave the torpedo camera. |

An independent Astra 6.3 reader preferred the [revised chart](evidence/owner-cues/chart.jpg) to [6a497f06](evidence/ready-inspection/1440-Heavy-ready.jpg). They identified Sable, the inspected ship and Kelda correctly. They predicted the return to Sable but questioned which ship was selected in the [intermediate chase](evidence/owner-cues/intermediate.jpg). That led to the separate wording for an already selected row.

Run `npm run offline`, then `node tools/contact-cues.mjs` for the [camera checks](evidence/owner-cues/cues.json) and `node tools/contact-watch.mjs` for the [order checks](evidence/owner-cues/orders.json). The latter ran on the intermediate build before revising the selected chase text. Its Heavy, VLS and expiry records matched 6a497f06 at 1440×900 and 1920×1080. The camera replay compares pointer and Enter, paused time, helm orders, row names and the speed control at both sizes and both 100% and 120%. The alternative “Leave chase” wording is covered by a row test in `theatre-ui-mutations.test.js`.

A second independent Astra 6.3 reader compared the three chase stills. They predicted Sable as helm owner and the return camera correctly in all three. They preferred “Selected · Return to Sable” when Traffic was already selected and described the earlier highlight as a possible hover state. These readings measure interpretation of stills. The 24 live selections used automated Chromium input. Human performance and native frame timing remain open.

### Steering mode on the chart

[Before](evidence/patch-outcomes/skip.jpg) · [After](evidence/chart-helm-mode/hunt.jpg) · [150%](evidence/chart-helm-mode/large.jpg) · [Neutral inspection](evidence/chart-helm-mode/inspection.jpg)

At 02:23 on 17a736d1 the [old chart](evidence/chart-helm-mode/control.json) returned “Sable · Manual” to a text query even though the element measured 0 × 0. The chart now uses the same live label as the exterior. Center has its own button on the right of the bar. Home and the underlying camera behavior are unchanged. The helm editor opens above the bar.

One masked Astra reader identified Sable in both 02:24 captures. Only the revised one let them identify manual steering. They expected Center to recenter the chart on Sable. The helm still partly covers Kelda in both images at 1440×900 (#404). The [Cold Waters manual p. 15](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) separates own boat, contacts and weapons. [Silent Hunter III pp. 12–13 and 17–18](https://store.steampowered.com/manual/15210) separates steering from the Target Notepad. We applied that distinction to the helm and chart action. The [Xbox guidance on symbols and shapes](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103#symbols-and-shapes) also favors keeping a text cue alongside the icon.

Run npm run offline and use separate OUT directories for each command.

- [Skip](evidence/chart-helm-mode/final.json) with `node tools/flight-watch.mjs --skip` and [timeout](evidence/chart-helm-mode/large.json) with `node tools/flight-watch.mjs --timeout --wait --large`. Four runs sample three points across the text through the breach, hunt, withdrawal and reload. Chart reload after an exterior save moves the label up 8 px at 100% and 4 px at 150%. The gauges stay fixed. To reproduce the failed control set BUILD to the offline HTML from 17a736d1 and run the Skip check.
- [Prepared order](evidence/chart-helm-mode/chart.json) with `node tools/chart-orders.mjs`. Center by pointer at 1440×900 120% and Enter at 1920×1080 100%. At 03:08 P8 is selected, Kelda remains the order, preparation stays at 17 seconds and the helm reads 036°, 9 kn and 38 m. The mode and Center remain separate with both drawers open and closed.

113 focused tests passed with `node --test *helm*.test.js *chart*.test.js *escort*.test.js crew-handoff.test.js`. These encounters exercised manual steering. Automatic steering and human prediction rates remain unverified here.

## The order with Weapons closed

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#395](https://github.com/bpuryear/abyss-hunters/issues/395) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22)

Lynn, Intercept Kelda, seed 7. Request Sonar at departure, select Kelda at 00:12, prepare Single, then pause at 00:16. Inspect Royal Viking Star with Weapons closed. The [old button](evidence/sable-weapon-subject/before.png) painted “Loaded” over a hidden status. The [revised button](evidence/sable-weapon-subject/after.png) shows “Loaded · Kelda” in its accessible name and on screen. Reselecting Kelda restores [Ready · Kelda](evidence/sable-weapon-subject/ready.png). Open Weapons and explicitly launch. The button drops the order label and the separate flight display takes over.

The [control](evidence/sable-weapon-subject/before.json) and [final](evidence/sable-weapon-subject/after.json) matched on paused clock, camera mode, helm orders and button bounds for all eight samples. At 1280×720 100%, 1440×900 120% and 1920×1080 150%, every word passed the hit and bounds checks. The smallest measured gap to the right edge was 5.31 px. Leaving from Loaded at 1280×720 and immediately opening drill 4 exposed a second fault. The [old drill](evidence/sable-weapon-subject/drill-before.png) inherited a false Loaded badge. The [same transition](evidence/sable-weapon-subject/drill-after.png) now clears the label and state.

Three independent Astra readers each saw one frame at 1440×900. The control reader identified Kelda as the objective but could not identify the weapon target. The revised readers recognized the order on Kelda from both Loaded and Ready. All three identified Sable’s manual helm and chose Weapons to verify launch availability. This leaves uncertainty about whether players can predict launch permission from the button alone. No human error rate measured.

Build with `npm run offline` and give each run a distinct OUT directory. Use `BUILD=/path/to/8a579205.html node tools/weapon-subject.mjs --baseline` then `node tools/weapon-subject.mjs`. Check the [preparation countdown](evidence/sable-weapon-subject/pause.json) with `node tools/war-pause.mjs`. The [Evade hold](evidence/sable-weapon-subject/hold.jpg) takes priority over readiness. [Eight held and unheld checks](evidence/sable-weapon-subject/hold.json) with `node tools/launch-hold.mjs` included 21 s, 1 s and release on the same order with no automatic launch.

The final browser total was 24 paths including [eight drill and wartime runs](evidence/sable-weapon-subject/cues.json) from `node tools/contact-cues.mjs` at 1440×900 and 1920×1080, both at 100% and 120%. Pointer and keyboard reselection, repeated activation, weapon chase and Home preserved the expected helm orders and camera policy. The production build and 112 focused Node tests passed.

## Reopening Contacts without resuming combat

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#395](https://github.com/bpuryear/abyss-hunters/issues/395) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385)

Pause with Kelda ready. Open Contacts, press Escape and press Space. Escape correctly restored focus to Contacts, but the pause shortcut took the next Space. The [3bc59fcd control](evidence/contacts-space/before.json) resumed in all 16 trials. The tests freeze browser time, so this measures unwanted changes to the pause state only.

[Cold Waters](https://store.steampowered.com/manual/541210) separates selecting a contact, following it and returning to the submarine on pages 21 and 51. ABYSS already predicts the camera effect in each patrol row. [Help](evidence/contacts-space/help.jpg) now explains what Home preserves. [Xbox Accessibility Guideline 113](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113) informed the keyboard check. Focused buttons that open the patrol desk now receive native Space activation. The chart retains its pause shortcut.

Build each revision with `npm run offline`. Using the new test script, run `BUILD=/path/to/3bc59fcd.html OUT=/tmp/prior node tools/contact-cues.mjs --baseline-space`, then `OUT=/tmp/current node tools/contact-cues.mjs`. Run `OUT=/tmp/help node tools/settings-sections.mjs` for [title and pause Settings](evidence/contacts-space/settings.json).

[Final runs](evidence/contacts-space/after.json) reopened Contacts in 16 of 16 trials with pause, clock, helm orders and camera mode unchanged. Each of the eight runs exercised Chart and Exterior in war or drill at 1440×900 or 1920×1080 with 100% or 120% text. Space on the chart toggled pause both ways. In war, Home kept Royal Viking Star selected and Kelda loaded. Repeated reselection, deliberate launch and chase return passed. A separate Astra 6.3 playtest at 1440×900 reproduced all four prior Contacts and Orders failures across the two views and verified both openers after the change. Production and offline builds and 34 focused tests passed. Human camera prediction and wrong-boat error rates remain unmeasured.

## Returning from a weapon camera

[#397](https://github.com/bpuryear/abyss-hunters/issues/397) · [#395](https://github.com/bpuryear/abyss-hunters/issues/395) · [#385](https://github.com/bpuryear/abyss-hunters/issues/385) · [#22](https://github.com/bpuryear/abyss-hunters/issues/22)

During Intercept Kelda, open Camera while tracking an outgoing shot. In the [prior view](evidence/sable-chase-controls/before.jpg), the panel highlighted Sable while the watch named the torpedo. [Prior runs](evidence/sable-chase-controls/before.json) at 1440×900 120% and 1920×1080 100% also resumed the game on all six Space activations of Track weapon or Return to Sable. An independent Astra replay saw the clock advance to 00:17 while the player was trying to leave the chase.

Two blinded Astra readers separately saw the original and the [first revision](evidence/sable-chase-controls/intermediate.jpg). Both recognized the torpedo camera and Sable’s manual helm. The original reader flagged the incorrect highlight. The second reader still had to find the active camera outside the panel. Both found the Camera button next to Kelda potentially ambiguous. We kept the helm in place and used the panel heading for the [torpedo view](evidence/sable-chase-controls/torpedo.jpg) and [VLS view](evidence/sable-chase-controls/vls.jpg). The current ship button now exposes the same state to assistive software as its visual highlight. An event leaves all three ship destinations available.

The launch comparison also caught Orders shrinking by 33.92 px at 120% and 33.47 px at 100%. The wartime exterior now reserves room for the pre-launch order. The test compares the bounds and hit targets of every persistent control against the paused pre-launch frame.

Run `npm run offline` on both revisions. Compare `MODES=on BUILD=/path/to/2f749218.html OUT=/tmp/control node tools/camera-return.mjs --prior-controls` with `MODES=on OUT=/tmp/current node tools/camera-return.mjs`. The control records the known failures and recovers with Enter. Omit MODES for the manual and reduced-motion paths as well.

[Final two replays](evidence/sable-chase-controls/after.json) kept play paused on all six camera activations. The panel read “Impact camera” at 00:52 for the torpedo and 00:44 for VLS. At 00:58 and 00:50 respectively, focus moved to Camera on return to Sable. Orders stayed 297.59 px and 248 px wide throughout the two runs. No helm changes, blocked controls or journal changes. Production and offline builds and 101 focused tests passed.

An independent Astra playtest pressed Home with Camera open. The heading changed from “Torpedo camera” to “Camera”, Sable alone became current, focus stayed on Close and the patrol remained paused at 00:16. A fresh reader correctly identified the final view, paused state and manual helm, but questioned how to distinguish readings from orders at steady state. These reviews do not measure human errors or screen-reader speech.

Before the heading revision, [six replays](evidence/sable-chase-controls/intermediate.json) covered automatic, manual and reduced-motion camera preferences for both weapons. Automatic cut reduced 4× to 1×. The other two preserved 4× until tracking was requested. [Four breach runs](evidence/sable-chase-controls/breach.json) from `node tools/breach-bank.mjs` covered keyboard and pointer at 120% and 150%. Patching and timing out while tracking reproduced the [previous saved hashes](evidence/sable-crew-work/breach.json) on reload.

## Did Sable launch?

[Previous Watch](evidence/sable-watch-expiry/compact.jpg) · [New Watch](evidence/sable-launch-call/history.jpg) · [Weapons](evidence/sable-launch-call/heavy.jpg) · [Immediate report](evidence/sable-launch-call/launch.jpg) · [VLS](evidence/sable-launch-call/vls.jpg)

The player orders the launch after the crew finishes preparing the round. An accepted wartime launch names the weapon and target in the dated log. Weapons shows the target, the round in the water or in flight, and the time remaining until a report. The clock predicts when news will arrive. It promises no hit. The production changes leave the simulation clock, inventory rules, camera selection, audio cue and journal format unchanged.

Two independent Astra 6.3 readers each saw one Ames capture at 240:00, filtered to Kelda. Both found the 01:12 sinking confirmation. The reader of 859ece37 saw readiness but could not establish launch. The revised reader identified the Heavy launch at 00:36. Readiness and launch still share that second, ordered newest first. A third reader saw only Lynn's paused Weapons view and correctly identified Sable, Heavy, Kelda, the counterstrike deadline and W to track. Elapsed and remaining time both read 00:36 in that frame, which prompted a second look. The reader was unsure whether the report would resolve the attack. These are screenshot observations, with no human trial or genre comparison.

Run `npm run offline` and give each script a distinct `OUT` directory.

- `node tools/launch-call.mjs` continues Lynn's prepared seed 7 Intercept Kelda patrol. Click Launch for Single at 00:16, Heavy at 00:36 and VLS at 00:20. Search for “launched Kelda” and review the matching second. Stand down Heavy in the control. [Orders and Watch](evidence/sable-launch-call/orders.json).
- `node tools/watch-rollover.mjs` checks [Ames before and after four simulated hours](evidence/sable-launch-call/chart.json). `node tools/watch-outcome.mjs` compares [exterior Watch with and without fire](evidence/sable-launch-call/exterior.json), including the second before impact.
- `node tools/weapon-camera.mjs` follows Reid's [Single](evidence/sable-launch-call/Single-launch.jpg) and [VLS](evidence/sable-launch-call/Vls-launch.jpg) launches, saves and resumes five seconds in, then checks [Single damage](evidence/sable-launch-call/Single-impact.jpg) and [VLS damage](evidence/sable-launch-call/Vls-impact.jpg). [Camera results](evidence/sable-launch-call/cameras.json).

All 22 Chromium paths used the same offline HTML. Chart and Watch ran at 1440×900 and 1920×1080. The camera comparison uses 120% and 100% respectively. The pointer test uses 120% and 150%. The focused Node suite passed 160 tests. M2 frame rate, sustained play and audio quality remain unmeasured.
