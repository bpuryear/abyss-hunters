# What did this patrol change?

[Owner direction #352](https://github.com/bpuryear/abyss-hunters/issues/352) moves new commands from civilian errands to wartime patrols. A pickup radius was enough to establish a transfer. Range alone cannot establish who a contact is or what happened to it. Keep earlier journals faithful to their recorded assignments.

These observations come from manuals, developer notes and official screenshots. The proposed checks below still need play evidence.

## Orders and consequences

The [Cold Waters premise](https://store.steampowered.com/app/541210/Cold_Waters/) puts Iceland at risk while the escort picture remains uncertain. A [dated dispatch](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/541210/ss_e091b84dba03a690474eed19a5637d00bc2352ce.600x338.jpg?t=1731022734) separates situation and objective. A [news report](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/541210/ss_e54bbc1ec52abbd283b8b6e2b6f9132e6044f5ed.600x338.jpg?t=1731022734) shows the wider front.

The [Operations Manual v1.07](https://store.steampowered.com/manual/541210) explains blocked exits and reports contacts, damage and remaining weapons on p. 6. Priority targets affect the war and port work consumes time on pp. 46–47. Tracks age, lost territory can cost future coverage and orders remain available at sea on pp. 49–50. Revealing undetected vessels in a report could spoil an ongoing patrol in Abyss.

## What earns credit?

[Silent Hunter III](https://store.steampowered.com/manual/15210) links objectives and enemy losses to renown and charges time for repairs on printed p. 7. Players review patrols and awards on p. 10. The recognition guide warns about friendly and neutral traffic on p. 17. The log records date, class and tonnage on p. 27. These pages establish no fixed conversion from tonnage to renown.

UBOAT describes [misleading flags and diplomatic consequences](https://steamcommunity.com/games/494840/announcements/detail/3003312530683479554) in B129 diary 5. [Preview 5](https://steamcommunity.com/games/494840/announcements/detail/3040472934166217402) fixed a tooltip that disclosed nationality. [2022.1 patch 9](https://steamcommunity.com/games/494840/announcements/detail/3380541000926925828) distinguishes patrol area and campaign totals. [Patch 14](https://steamcommunity.com/games/494840/announcements/detail/3458229997598645838) documents reputation for helping an ally. [2025.1](https://steamcommunity.com/games/494840/announcements/detail/517448731263502628) includes warships in GRT achievements. Combining merchant gross register tonnage and warship displacement obscures the units. Keep separate totals in Abyss.

## Darkness and legibility

[Sea Power](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_43806259937f2820e2266d74c49fb54e197fafb5.600x338.jpg?t=1797431434) sets a charcoal silhouette against an ash-grey horizon. Cold Waters keeps [narrow highlights on wave crests](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_4a77d000676aaed590d811f923f6686bcfbd953c.600x338.jpg?t=1731022734), confines [orange to fire and reflections](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7d8fda69ded208f7f26cbfbfbe621286b15c4603.600x338.jpg?t=1731022734) and separates the [submerged hull and wake](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_46c95327b1b01be82fc93994546a817faf43e4c4.600x338.jpg?t=1731022734) with diffuse light overhead. Uniform darkening risks losing both the wake and instrument text.

## Proposed player checks

- [#352 · First minute](https://github.com/bpuryear/abyss-hunters/issues/352) Give a fresh player 60 seconds to identify the stakes, choose an assigned or independent patrol and issue a helm order. Repeat for hostile shipping and submarine orders. Record wrong turns and any civilian errand offered.
- [#352 · Evidence](https://github.com/bpuryear/abyss-hunters/issues/352) Try a dated sighting, provisional claim and later review. Inspect chart, tooltips and log for premature identity disclosure. Reload before confirmation and repeat the report. Require zero credit for proximity, uncertainty or neutral losses and exactly one entry per confirmed hostile loss. Preserve corrections.
- [#223 · Next departure](https://github.com/bpuryear/abyss-hunters/issues/223) Compare a confirmed loss with a return without a kill from the same save. Ask what escaped, what repairs cost, what happened independently and why the next orders changed. Verify each answer against the journal after reload.
- [#8 · Blind comparison](https://github.com/bpuryear/abyss-hunters/issues/8) Vary the order of earlier and revised captures at laptop and desktop sizes. Match seed, camera and time. Ask readers to locate the order in operations, trace the hull and wake at sea and read the confirmed tally on return. Record errors and tone judgments separately.

## The decision before launch

A second research pass for [#22](https://github.com/bpuryear/abyss-hunters/issues/22) looked at the interval between seeing a contact and accepting the consequences of firing.

- [Cold Waters, pp. 21, 23–24](https://store.steampowered.com/manual/541210) shows changes in map detail as information improves or decays. A premature identification can cost time. The [Sea Power early access manual, 18 November 2024, pp. 13, 23](https://store.steampowered.com/manual/1286220) pairs shape with color and narrows possible identities as information arrives. In Abyss, test whether a player can tell an old report from a current one. Our first build still draws contacts from a fictional deck and labels them immediately. The separate questions of position and identity remain open.
- [Silent Hunter III, pp. 16–19](https://store.steampowered.com/manual/15210) separates selecting a tube, reading its status, firing and following the weapon on a timer. [UBOAT 2024.1 Preview 16](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=494840&count=1&enddate=1719158436) puts common problems and corrective hints at the launch lever. Keep the selected contact, preparation time, reserve and reason for withholding fire together. Test changing the selected contact during preparation, letting a report expire, standing down and resuming mid-order. None should trigger a launch.
- [Cold Waters, pp. 7–8, 16, 19, 51](https://store.steampowered.com/manual/541210) documents optional event cameras, independent sound controls and a cavitation warning conveyed through voice, log and icon. In Abyss, compare preparation, ready, launch, impact and incoming damage with sound on and off. Ask which boat was hit and whether the captain retained control. Treat first-person listening tests separately from checking that the code emitted a cue.

The proposed design uses fictional times and effects. Each patrol replenishes ordinary rounds. A single heavy upgrade must last through the operation. Spending it early can prevent a counterstrike and leaves only ordinary shots for the next patrol. Ask a second player to replay with the opposite choice and explain the cost. No genre win follows from these source reviews.

## First wartime build

[Orders](evidence/war-patrol/1440-brief.jpg) → [reported contact](evidence/war-patrol/1440-contacts.jpg) → [crew preparation](evidence/war-patrol/1440-prep.jpg) → [launch](evidence/war-patrol/1440-launch.jpg) → [restored outcome](evidence/war-patrol/1440-resumed.jpg).

New Royal Navy commands begin on 18 June 1984. Hunt Petrel, intercept Kelda or choose free patrol. Reports expire in three simulated minutes. The selected ship can change while the crew works. An order stays with its original contact, and expiry cancels preparation even if the same vessel is reported again on that tick. Choosing a single round takes four simulated seconds. The heavy option needs 24 seconds and consumes the operation's sole upgrade upon launch. Either can be stood down without spending a round. A surviving opponent can retaliate after 90 seconds. An early return remains available. Legacy journals retain their civilian assignments.

The [port check](evidence/war-patrol/1920-port.jpg) used a deterministic input journal through the penultimate tick, then entered Faslane in Chromium after 13m 16s. The report awarded Petrel's fictional 3,200 tonnes, survived reload and led to a second departure against Kelda with Petrel absent and the heavy upgrade spent. Two ordinary hits on Kelda add 8,400 tonnes. A damaged contact alone earns zero. These are authored naval displacement values. No historical vessel specifications are implied.

Reproduce from the project root with Node 24, Chromium and the project dependencies installed.

```sh
npm run build && npm run offline
npm test -- --test-concurrency=5
OUT=results/war-patrol node tools/war-patrol.mjs
OUT=results/war-patrol node tools/war-return.mjs
```

The [browser record](evidence/war-patrol/report.json) lists the offline file hash, viewport, text and save hashes. Compare the two runs and use the same input journal for regressions. The return check covers the port transition separately.

**Open risks** · Combat effects are deterministic. A surviving enemy responds to the first shot on a fixed schedule. Contact reports use a deck, and there is no independent verification delay for claims. Each day starts with a serviced boat. Damage and full refit costs still need campaign continuity. The operation ends after two patrols, command loss or elimination of both threats. The first palette pass covers the title, commission, orders and port screens. Underwater lighting, human listening, sustained hardware performance and blind comparisons remain open.

**Regression result** · All 1,749 automated tests passed. Chromium at 1440 × 900 with 120% UI and 1920 × 1080 with 100% UI recorded the same journal. At 00:12 the player cancelled heavy preparation and retained all six rounds. Single launches at 00:16 and 00:56 produced damage at 00:52 and a confirmed sinking at 01:32. The paused Orders view and stored journal survived reload at each size. The initial browser attempt exposed a mismatch between the encounter seed and campaign seed in the save validator. The corrected validator compares the campaign seed, with both days covered by regression tests.

**Independent first use** · An Astra player at 1920 × 1080 used four sonar reports, selected Petrel, launched the heavy round at 01:12 and sank her at 01:48. The player called the hunt procedural. “6 aboard” sounded like the enemy's crew count. The Bergen berth notice interrupted preparation. “Observing AI” broke the tone and “Objective complete” obscured the need to return. The revised build identifies Sable's torpedo count, keeps routine convoy updates in the log during preparation and flight, and names the return exit on a visible sinking. A separate browser replay used Next Event during heavy preparation and reached launch readiness at 01:12 without stopping for the berth notice. The final rerun covered 54 focused tests and the browser checks. The camera wording still needs a fresh independent read.

## Following a weapon through impact

[Tracking request #22](https://github.com/bpuryear/abyss-hunters/issues/22) and [vertical launch #38](https://github.com/bpuryear/abyss-hunters/issues/38) in the [wartime campaign #352](https://github.com/bpuryear/abyss-hunters/issues/352).

From **New campaign**, choose **Intercept Kelda**. Open **Stations → Contacts** and request a sonar report. With the default seed, the first report identifies Kelda. Select her and prepare a single torpedo or the VLS round. Resume the clock for crew preparation, then explicitly launch. The chart shows a directional mark, the covered distance, the remaining line and the time to a report. Cyan marks torpedoes and amber marks VLS. The HUD shows the current weapon independent of the contact being inspected.

Choose **Track weapon** or **W** to follow the event at 1×. **Home** returns to Sable. **V** restores the chart. The camera remains available for six simulated seconds after impact. If the report expires, the position and camera are withheld. A hit can damage a ship and leave it able to retaliate. Only a confirmed sinking earns displacement credit.

| Event | Torpedo · 1440 × 900 at 120% | VLS · 1920 × 1080 at 100% |
| --- | --- | --- |
| +1 second | [Underwater departure](evidence/weapon-camera/Single-launch.jpg) | [Vertical ascent](evidence/weapon-camera/Vls-launch.jpg) |
| +5 seconds | [Restored chart](evidence/weapon-camera/Single-resumed.jpg) | [Restored chart](evidence/weapon-camera/Vls-resumed.jpg) |
| Midpoint | [Bubble trail](evidence/weapon-camera/Single-mid.jpg) | [Airborne chase](evidence/weapon-camera/Vls-mid.jpg) |
| One second before impact | [Surface view](evidence/weapon-camera/Single-approach.jpg) | [Approach](evidence/weapon-camera/Vls-approach.jpg) |
| One second after impact | [Water and damage](evidence/weapon-camera/Single-impact.jpg) | [Flash and smoke](evidence/weapon-camera/Vls-impact.jpg) |

**What changed after play** · The initial tracking bar hid part of the objective and elapsed time. Two controls offered the same return action. The event strip called the VLS shot a torpedo. The revised bar fits its contents, provides one return control and distinguishes the airborne shot. The browser script checks for collisions between the bar, orders and clock. The torpedo camera rises above the surface for the final approach to a surface ship, so the submerged round disappears from sight before impact.

**Limits** · These first captures used the same exterior for both weapons. The [Art follow-up](CHASE_ROUNDS.md) supplies separate Blender models and motion checks. The VLS slot is a fictional campaign allowance of one round per departure against the authorized naval transport. This does not establish historical equipment on a 1984 Trafalgar. The trial covers the tactical chart and exterior in this campaign. The wider strategic map, authored land targets, refit cost, independent player comparison and Mac performance remain open. Seeker behavior and trajectories are stylized. The presentation samples elapsed time and the publicly reported contact position. It does not decide the combat result.

Run after the offline build with `OUT=results/weapon-camera node tools/weapon-camera.mjs`. The [run record](evidence/weapon-camera/report.json) includes the offline hash, clock readings, tracking colors sampled from the canvas, and outcome text. The browser script saves and reloads five seconds into each shot, leaves and re-enters the camera, advances through impact, checks the ship's condition and verifies that the camera control retires. These Linux Chromium WebGL runs use software rendering and a controlled clock.

An independent Astra reader recognized the damaged transport and camera controls. They found the glow offset from the hull fire and the lower helm text small. They also found the new weapon symbol overlapping Sable near launch. A short leader now separates the glyph near either hull and preserves the plotted endpoint. The full suite passed 1,763 tests before this final marker adjustment. The final build passed 80 focused tests and both browser runs with no recorded errors. The offset fire and small helm text remain observations for Roadmap.

## Selecting a weapon and keeping a track

**What the manuals establish** · Page numbers refer to the printed editions linked here.

- [Cold Waters](https://store.steampowered.com/manual/541210), pp. 21–25 and 27. A detected vessel gets a contact label before identification. One click selects it and a second moves the camera. The crew refines maintained tracks automatically. Selection speeds refinement and loss erodes confidence. An incorrect class slows progress and can show the wrong comparison data. The firing instructions require a loaded tube and a waypoint (pp. 9–11). Maximum confidence unlocks the lead indicator (p. 22). The manual lists no identification requirement for that launch. [Killerfish Games’ 1.09e notes](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=541210&enddate=1514220000&count=1&maxlength=0) warn of consequences for repeated neutral losses.
- [Silent Hunter III](https://store.steampowered.com/manual/15210), pp. 17–18 and 32. Separate controls show ready, loading and empty tubes, the selected contact and the timer for a launched weapon. [Silent Hunter V](https://store.steampowered.com/manual/48110), pp. 16 and 23, gives inventory counts their own view.
- [Silent Hunter IV](https://store.steampowered.com/manual/15200), pp. 59, 62–63, 73 and 81. Players can inspect a contact, lock the view to follow it and issue a separate engagement order. A lost contact shows its last observation time. Players can select tubes at any time and see reserves separately. Casual mode permits launch with no vessel under the cursor. Sinking neutral ships costs renown (p. 11).

**Proposed Abyss check for [#8](https://github.com/bpuryear/abyss-hunters/issues/8) and [#22](https://github.com/bpuryear/abyss-hunters/issues/22)** · Ask a player to inspect protected traffic while preparing a heavy round against another ship. Keep the original order visible beside Sable’s remaining stock. Explain why protected traffic is ineligible. On expiry, stop live tracking, retain the last report time and cancel preparation without spending the round. A fresh sighting requires a fresh order. With 25, 24 and 23 seconds left on a report, ask which weapon can finish preparation before expiry and what spending the upgrade would cost next patrol.

**Implemented on wartime patrols** · In Stations → Contacts, [choose a round](evidence/contact-watch/1440-inventory.jpg) before selecting a ship. Inspecting a report costs nothing. A separate preparation order assigns the crew to that ship. [Check another contact](evidence/contact-watch/1920-inspection.jpg) and reselect the original ship to launch, or stand down. [Protected traffic](evidence/contact-watch/1920-protected.jpg) is observation only. A ship outside mission orders can receive a track update without gaining fire authorization.

The watch spends 12 seconds updating one live report and cannot search during that job. The [24-second boundary](evidence/contact-watch/1440-expiry.jpg) matters because expiry runs before the crew can launch. Heavy preparation is available with 25 seconds left, disabled at 24 and 23 unless a timely update is underway. The interface enforces this cutoff. Replay still accepts previously recorded orders that ran out of time.

After the offline build, run `OUT=results/contact-watch node tools/contact-watch.mjs`. The [Chromium run record](evidence/contact-watch/report.json) covers 1440×900 at 120% and 1920×1080 at 100%. The script starts from a timed journal, reloads during the update, checks inspection and reselect, and stands down with all six torpedoes. Reports still reveal identity immediately and last 180 seconds. The game does not yet model gradual classification or confidence decay. Human comprehension remains untested.

All 1,767 tests passed. The [patrol regression run](evidence/contact-watch/patrol.json) used the same offline build for both standard round saves and a heavy sinking at 1920×1080.

## Keeping Sable in command

[Cold Waters Operations Manual](https://store.steampowered.com/manual/541210), pp. 15–16 and 21–22 ([PDF mirror](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf)). Above the mini-map, three columns distinguish ownship, selected contact and wire-guided weapon. One click selects a contact. Clicking that same contact again moves the camera. The player can read another vessel’s course beside their own before deciding to follow it.

[Silent Hunter III manual](https://store.steampowered.com/manual/15210), pp. 12–13 and 17–18. Quick Controls keeps speed, direction and depth available across most menus. The periscope’s Target Notepad holds observations for the selected vessel. The manual also distinguishes a requested speed from what a damaged boat can achieve.

Cold Waters separates subjects spatially. Silent Hunter III carries familiar controls between stations. ABYSS can combine both principles by keeping Sable’s orders and ammunition in one stable place while the inspected report changes.

### Three checks for ABYSS

1. At 1440×900 with 120% scaling and 1920×1080 at 100%, inspect a contact while turning and changing depth. Verify that Sable’s current values and orders stay visible and adjustable, and that the report retains the same name and bearing while paused.
2. Choose a round and begin preparation for A. Inspect protected traffic B. Verify that Sable still owns the inventory, preparation still names A, B offers no launch and reselecting A needs no second preparation.
3. Save during preparation, reload, launch once and follow the weapon. Return with Home and reopen the chart with V. Verify that the camera returns to Sable, the inventory reflects exactly one launch and the report and weapon labels never replace Sable’s helm readouts.

These are proposed checks based on manual descriptions and the existing ABYSS wartime research. They do not establish player comprehension.

### Proposed HUD playtests for #8 and #102

- [Xbox 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) recommends predictable focus and a clear way back. On laptop and desktop, use only the keyboard to inspect a contact, change Sable’s speed and close Contacts. Check that focus returns to the opener and the new speed order persists.
- [Xbox 114](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) recommends consistent labels and icons for repeated functions. Prepare a torpedo against A, then inspect B. Ask the player to name the inspected vessel, the target of the pending order and the boat carrying the weapon before acting. Check that inspection leaves the order on A.
- [Xbox 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) calls for redundant cues and warns against color alone. With audio muted and the display in grayscale, compare a valid report, an expired report and protected traffic. Ask which allows a shot and why each blocked case fails, without pressing Launch.

### Sable, Contacts and Weapons on wartime patrols

The [previous Contacts panel](evidence/contact-watch/1920-inspection.jpg) put the inspected vessel, camera destinations, Sable’s stores and launch order in the same stack. The [new helm](evidence/sable-command/1440-helm.jpg) keeps Center, Systems and Weapons above heading, speed and depth. The [report list](evidence/sable-command/1440-expiry.jpg) stays on the right. Updating a track belongs to that list. Closing it leaves the weapon order available. Selecting another report leaves the exterior camera alone. Use Stations → Camera to follow a selected vessel.

**Independent reading** · Two Astra 6.3 agents each saw one frame and the same questions. Both recognized Sable, the inspected traffic and Kelda. The reader of the old 1920×1080 frame questioned how to recenter and why Select and Reselect both appeared. The reader of the [new 1440×900 frame](evidence/sable-command/1440-inspection.jpg) found Center and identified the 24-second heavy preparation. They were unsure whether reselecting resets the timer. Both questioned the East exit line. The open drawer can hide part of Kelda’s chart label. Closing Weapons exposes the chart and leaves the order running. This was a diagnostic across different screen sizes. It does not establish a controlled preference or a human result.

**Repeat the checks** · Run `npm run build`, then `npm run offline`. Run each of `node tools/contact-watch.mjs`, `node tools/war-patrol.mjs` and `node tools/weapon-camera.mjs` with a different OUT directory. The first script starts from a journal 25 seconds before expiry. Check Center, Systems, Escape, report renewal, save and reload, protected traffic and a cancelled weapon. Change speed with Contacts open. Use Camera to observe traffic, center on Sable, then select Kelda. In the [exterior view](evidence/sable-command/1440-exterior.jpg), Sable remains on camera and the order for 10 kn is distinct from the actual 9 kn. The chart and exterior helm bounds must match at a given resolution. The tests use a controlled clock in Linux Chromium. They cannot measure M2 frame rate or prove human comprehension.

All 1,767 automated tests passed. [Helm and camera checks](evidence/sable-command/report.json) passed at 1440×900 with 120% interface size and [1920×1080](evidence/sable-command/1920-exterior.jpg) with 100%. The [patrol checks](evidence/sable-command/patrol.json) passed on that build with matching saved journals after Kelda and a separate heavy round sinking Petrel.

[Weapon camera regression](evidence/sable-command/camera.json) passed on the same offline hash for both torpedo and VLS through reload, impact and camera release.

## Keeping a prepared order during inspection

[Roadmap #352](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7817710998) pointed out that reselecting Kelda immediately after preparation starts cannot detect an accidental restart. The new check spends seven seconds on Heavy and three on VLS while retaining the same live report. Contacts shows what the player inspects. Weapons shows the order and crew state. The helm carries the remaining time.

**Reproduced on 12bae92** · After selecting Kelda again, focus moved to Stand down. Holding Enter was safe because repeated keydown events were already blocked. Releasing Enter and pressing it a second time cancelled the order in all four cases. [Baseline run](evidence/keep-preparation/before.json). No timer restart occurred on the first press. The revised interaction places focus on the order summary after selection, preparation or cancellation. Stand down still requires an explicit activation.

| Order | Inspection and reload | After selection | One second left | Ready |
|---|---|---|---|---|
| Heavy | 03:08 elapsed | 17 s | 03:24 | 03:25 |
| VLS | 03:28 elapsed | 5 s | 03:32 | 03:33 |

**Independent readings** · With the first revised wording, the Heavy reader expected 17 seconds, a stationary camera and no expenditure. The VLS reader predicted five seconds with the same camera and inventory but questioned whether selecting Traffic had paused the crew. The final copy says “Paused with game.” Both readers raised the difficulty of locating Kelda on the chart. These were separate Astra readings, with no human or competitive result.

**Reproduce** · Save an offline build of 12bae92. Run the current script with `BUILD=/tmp/prep-before.html OUT=/tmp/prep-before node tools/contact-watch.mjs --baseline`. Build the current checkout with `npm run build && npm run offline` and run `OUT=/tmp/keep-after node tools/contact-watch.mjs`. For the simulation checks run `node --test contact-watch.test.js war-sim.test.js vls.test.js`. The browser uses offline Chromium with a controlled clock at 1440×900 with 120% text and 1920×1080 with 100% text.

A fresh reader of the [final VLS wording](evidence/keep-preparation/1440-Vls-inspection.jpg) predicted that the player must resume the clock for five seconds, with no camera change or ammunition loss on selection. They correctly noted that a still frame cannot prove camera behavior. The browser also reselects from Traffic in the exterior and checks that Sable remains the camera subject.

[Final replay](evidence/keep-preparation/report.json) · Both sizes passed for [Heavy](evidence/keep-preparation/1440-Heavy-inspection.jpg) and [VLS](evidence/keep-preparation/1920-Vls-inspection.jpg). A held key and a separate second Enter retained the order. [Readiness while inspecting Traffic](evidence/keep-preparation/1920-Heavy-ready.jpg) enabled no shot until Kelda was selected. Explicit cancellation retained six torpedoes and one VLS. A separate Heavy replay expired at 03:12 with no meter or active order. The full suite passed 1,774 tests during this change. After the wording refinement, 16 focused tests and both browser replays passed.

## Locating Kelda on the chart

[Roadmap question](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7817710998) · At 03:08, Reid has Heavy preparing against Kelda with 17 seconds left. The player is looking at protected Traffic. Can they find the actual target and predict the boat’s movement?

| Desktop | Previous pair | Revised pair | Restored without centering |
| --- | --- | --- | --- |
| 1440×900 at 120% | [Open](evidence/chart-orders/before/1440-open.jpg) / [Closed](evidence/chart-orders/before/1440-closed.jpg) | [Open](evidence/chart-orders/1440-open.jpg) / [Closed](evidence/chart-orders/1440-closed.jpg) | [Open](evidence/chart-orders/restored/1440-open.jpg) / [Closed](evidence/chart-orders/restored/1440-closed.jpg) |
| 1920×1080 at 100% | [Open](evidence/chart-orders/before/1920-open.jpg) / [Closed](evidence/chart-orders/before/1920-closed.jpg) | [Open](evidence/chart-orders/1920-open.jpg) / [Closed](evidence/chart-orders/1920-closed.jpg) | [Open](evidence/chart-orders/restored/1920-open.jpg) / [Closed](evidence/chart-orders/restored/1920-closed.jpg) |

The [old chart](evidence/chart-orders/before/report.json) painted KELDA under the preparation meter or order note. Docking Weapons below the compass freed that water. The chart now measures both Weapons and Sable’s controls when placing captions. The first attempt still clipped the symbol on restore. Reducing the lower margin and button padding preserved the full instrument height. A camera switch then exposed a 12 px jump, so the exterior shares the helm inset.

The [centered](evidence/chart-orders/report.json) and [restored](evidence/chart-orders/restored/report.json) runs check nine points across the name against the browser hit surface. Each open/closed pair keeps the Sable caption, 46.8 or 50.9 km chart width, helm position, 036° / 9 kn / 38 m orders, pause and preparation clock fixed. The screenshots allow separate inspection of the symbol. This samples two views of one encounter. Other pans can still put a contact under a panel.

A reader of the [prior chart](evidence/keep-preparation/1440-Heavy-inspection.jpg) could not tell if the dashed East link would turn the boat. Manual wartime patrols now show the exit marker and retain the movement forecast without that link. The chart tests cover all three wartime patrols through 17 seconds of continued manual steering. Three independent Astra 6.3 readers each saw one revised still. All located Kelda west-southwest and predicted continued northeast movement. All were uncertain whether preparation would lead to automatic fire. [#365](https://github.com/bpuryear/abyss-hunters/issues/365) asks Roadmap to review that distinction. Two also questioned when the exit hold begins. These readings do not establish human comprehension or competitive preference.

To reproduce, save the offline build from 2d53d95 and run `BUILD=/tmp/chart-before.html OUT=/tmp/before node tools/chart-orders.mjs --baseline`. Run `npm run build && npm run offline` on the revision, then `OUT=/tmp/centered node tools/chart-orders.mjs` and `RESTORED=1 OUT=/tmp/restored node tools/chart-orders.mjs`. Run `OUT=/tmp/inspection node tools/contact-watch.mjs` for the separate live order and camera checks.

The [live replay](evidence/chart-orders/inspection.json) passed at both sizes. Heavy reached Ready at 03:25 and VLS at 03:33 with inventory intact. Switching between the chart and exterior kept the helm in place.

## What happens at zero?

[#365](https://github.com/bpuryear/abyss-hunters/issues/365) follows the chart reading above. The weapon order belongs to Sable while the player inspects Royal Viking Star. The order stays on Kelda. The player must return to Kelda and issue Launch separately.

| First impression | Previous | Revised |
| --- | --- | --- |
| Heavy running | [Preparing](evidence/manual-launch/before/1440-Heavy-running.jpg) | [Preparing](evidence/manual-launch/1440-Heavy-running.jpg) |
| VLS running | [Preparing](evidence/manual-launch/before/1440-Vls-running.jpg) | [Preparing](evidence/manual-launch/1440-Vls-running.jpg) |
| Heavy paused | [17 s](evidence/manual-launch/before/1440-Heavy-inspection.jpg) | [17 s](evidence/manual-launch/1440-Heavy-inspection.jpg) |
| VLS paused | [5 s](evidence/manual-launch/before/1920-Vls-inspection.jpg) | [5 s](evidence/manual-launch/1920-Vls-inspection.jpg) |
| Ready | [Heavy](evidence/manual-launch/before/1440-Heavy-ready.jpg) / [VLS](evidence/manual-launch/before/1920-Vls-ready.jpg) | [Heavy](evidence/manual-launch/1440-Heavy-ready.jpg) / [VLS](evidence/manual-launch/1920-Vls-ready.jpg) |

Before changing wording, separate Astra 6.3 readers saw the running Heavy and VLS orders, paused VLS and both Ready frames. Both Ready readers would select Kelda and look for Launch. The three preparation readers identified the right contact but were unsure whether zero would trigger fire. This repeated the paused Heavy finding in #366. We kept Ready unchanged and added “Manual launch” to the existing preparation status, which also describes the focused order for assistive technology.

The prompts asked who was selected and targeted, what happens at zero and what action was needed. Each reader saw one frame. The running frames used 1440×900 at 120%, paused VLS used 1920×1080 at 100%, and the revised paused Heavy reader saw the centered [paired chart](evidence/manual-launch/centered.jpg). These are first impressions from agents. No human or competitive win is claimed.

All four fresh readers of the revised preparation frames identified Kelda, distinguished Traffic inspection and expected to launch manually when ready. One found the timer easy to miss because the helm countdown sits apart from the progress bar. This remains a readability question for Roadmap.

The [previous replay](evidence/manual-launch/before/report.json) records the original preparation and cancellation behavior. The [revised replay](evidence/manual-launch/report.json) adds a separate branch that waits a second past Ready with six torpedoes and one VLS round, then launches. Heavy spends one torpedo. VLS spends only the vertical round. Reloading the partial order lets the same job complete while inspecting Traffic. The player can then reselect and stand down without spending either weapon. The revised captures use the same build as the launch check.

To repeat, save the offline build from 66e8245 and run `BUILD=/tmp/manual-before.html OUT=/tmp/prior node tools/contact-watch.mjs --prior-cue`. Build the revision with `npm run build && npm run offline`, then run `OUT=/tmp/revised node tools/contact-watch.mjs` and repeat the centered and restored chart checks above.

## Can Moss trust East clearance?

[Roadmap reproduction](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7818413864) · Moss sank Kelda, ordered 020° at 9 kn and 38 m and booked East for 90 seconds. At 20:08 the [watch announcement](evidence/moss-hold/before/1440-paused.jpg) contradicted [Orders](evidence/moss-hold/before/1440-paused-orders.jpg) and [Compare exits](evidence/moss-hold/before/1440-paused-compare.jpg). Hiding the unreported vessel also removed the public fact that it held East.

The projected watch now retains only the affected lane from an active unidentified crossing. [Orders](evidence/moss-hold/1440-paused-orders.jpg) and [Q](evidence/moss-hold/1440-paused-compare.jpg) show “Blocked · Clearance unknown”. Sable still expects to arrive at 21:04. The forecast withholds its finish until clearance. The [restored watch](evidence/moss-hold/1920-restored.jpg), [restored Orders](evidence/moss-hold/1920-restored-orders.jpg) and [restored Q](evidence/moss-hold/1920-restored-compare.jpg) agree.

The [previous](evidence/moss-hold/before/report.json) and [revised](evidence/moss-hold/report.json) offline browser runs loaded the 20:07 input journal at 1440×900 and 1920×1080, default scale. N reached the actual pause. Both runs opened Orders and Q, saved, left and reloaded. Save hashes matched across builds and sizes. Separate simulation checks switched West and back, changed the concealed position and release time without changing the public view, and followed arrival with zero credit through 22:56. Public release at 22:57 gave the first second of credit. Inbound alone left the passage open. The no-launch control completed at the predicted 22:33.

Two independent Astra readers saw one revised frame each. Both understood that West was clear now and East clearance was unknown. The Q reader distinguished arrival from finish but counted a hypothetical immediate-clear finish one second late. The simulation counts the entry tick. Human understanding of that boundary remains untested.

Save an offline build of cc13424 as /tmp/hold-old.html. Run `BUILD=/tmp/hold-old.html OUT=/tmp/moss-before node tools/moss-hold.mjs --baseline`. On the revision run `npm run build && npm run offline`, `OUT=/tmp/moss-after node tools/moss-hold.mjs` and `node --test moss-hold.test.js`.

## Can I repeat Sonar without chasing the button?

[Roadmap observation](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7818361119) · Ames, Intercept Kelda. Start from the 00:00 journal and request four Sonar reports. Stop N after one simulated second, close Contacts, reopen it and continue. Select Kelda after the first report and keep that selection through Petrel at 00:48.

On the [previous build](evidence/station-controls/before/report.json) at 1280×720, Sonar started at [396 px](evidence/station-controls/before/1280-initial.jpg), rose to [374 while running](evidence/station-controls/before/1280-running1.jpg) and reached [316 at the first report](evidence/station-controls/before/1280-report1.jpg). Its original center hit a gap. At 1440×900 that point landed on Kelda. The baseline reacquired the button to finish the run. Its focus checks refer to the roster bounds even though the previous build scrolled the whole desk.

The new Contacts panel grows downward from a fixed top position, with room reserved for the report status. The message below it sets the lower limit. At 720p the roster scrolls and the controls stay visible. An early attempt held the controls still but squeezed labels across the row borders. The replay now checks row height and the focused outline as well as button positions. The separate exterior convoy inspector retains its scrolling desk for the additional ship controls.

| Ames at 1280×720 | Expected action |
| --- | --- |
| [Running at 32×](evidence/station-controls/1280-running1.jpg) | N stops the run and pauses the game. |
| [Reopened at 00:01](evidence/station-controls/1280-reopened.jpg) | N resumes the run to the next event. |
| [Fourth report](evidence/station-controls/1280-report4.jpg) | Petrel is reported. Kelda remains selected. |

Two independent Astra readers interpreted one frame each. The running reader knew N stopped fast-forwarding but was unsure whether normal speed resumed. The paused reader expected the next Sonar report but questioned the dimmed station buttons. The replay checks actual pause state, early stopping and the next event. Human comprehension remains open.

[Final station replay](evidence/station-controls/report.json) · Each size recorded 21 frames. The largest change in x, y, width or height across Close, Contact log and all four sensor buttons was zero CSS pixels. The initial Sonar point still hit Sonar after every report. Navigation, notifications and the clock stayed clear. All five focused rows were visible when tabbing. The roster had 123 px of overflow at 1280×720 and none at [1440×900 with 120% text](evidence/station-controls/1440-report4.jpg) or [1920×1080](evidence/station-controls/1920-report4.jpg). The fourth report left Kelda selected and Sable's orders unchanged.

Save the offline build from f49b10b and run `BUILD=/tmp/stations-old.html OUT=/tmp/stations-before node tools/contact-watch.mjs --stations --baseline`. On this revision run `npm run build && npm run offline`, then `OUT=/tmp/stat-final node tools/contact-watch.mjs --stations` and `OUT=/tmp/stat-weapons-final node tools/contact-watch.mjs` for the [separate weapon regression](evidence/station-controls/inspection.json).

## Should an old track interrupt the return?

[Roadmap player reports](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7818413864) · Ames saw Kelda sink at 01:12. Elm saw Petrel sink at 01:48. Their three-minute contact reports still interrupted Next Event at 03:12 and 03:48. Each interruption repeated a loss the player already knew about.

Only the public confirmation for that same contact suppresses the expiry notice in Next Event. The survey still removes the track, clears a stale selection and preserves both timestamps in Watch. An attack order, damage, another sinking or a future confirmation cannot suppress the stop. The existing event loop handles other events independently, so arrivals and simultaneous reports retain their own stops.

The browser replay loads input journals one second before expiry and presses N. To make the next real stop observable, the confirmed cases include another survey due five seconds after expiry. A separate run puts the new delivery on the expiry tick. The live control leaves Kelda afloat. These are controlled boundary cases rather than full patrol playthroughs.

To reproduce, save the offline build from 357b4b5 as /tmp/expiry-original.html and run `BUILD=/tmp/expiry-original.html OUT=/tmp/sunk-before node tools/sunk-expiry.mjs --baseline`. Build the revision with `npm run build && npm run offline`, then run `OUT=/tmp/sunk-after node tools/sunk-expiry.mjs` and `node --test report-events.test.js watch-history168.test.js`. The [archived ocean165-3 control](evidence/sunk-expiry/legacy.json) used tools/ocean-watch-history.mjs with the viewport set to 1440×900 at 120%. The live Petrel expiry still stopped the run.

| Case | Previous first stop | Revised first stop |
| --- | --- | --- |
| Kelda confirmed | [03:12 expiry](evidence/sunk-expiry/before/1440-Kelda.jpg) | [03:17 Petrel reported](evidence/sunk-expiry/1440-Kelda.jpg) |
| Petrel confirmed | [03:48 expiry](evidence/sunk-expiry/before/1920-Petrel.jpg) | [03:53 Kelda reported](evidence/sunk-expiry/1920-Petrel.jpg) |
| Kelda still live | 03:12 expiry | [03:12 expiry](evidence/sunk-expiry/1440-live.jpg) |
| New report simultaneous with obsolete expiry | 03:12 combined notice | [03:12 Petrel reported](evidence/sunk-expiry/1920-simultaneous.jpg) |
| Same contact renewed | 03:12 renewal | [03:12 renewal](evidence/sunk-expiry/1440-renewal.jpg) |

[Previous results](evidence/sunk-expiry/before/results.json) and [revised results](evidence/sunk-expiry/results.json) include ten runs each at 1440×900 with 120% text and 1920×1080 with default text. Renewals ran separately on the same build hashes. Final timestamp and message assertions were also checked against the captured records. All ten paired Watch histories matched after reaching the same event.

The renewal case exposed [#371](https://github.com/bpuryear/abyss-hunters/issues/371). A new survey can draw a confirmed sinking again as a three-minute Lost contact. We retained existing survey draws pending roadmap review.

## Counterstrike warning at impact

[#352 · Lynn](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7818413864) asked whether the captain could judge the risk to Sable while watching Kelda. At 00:44 the [old impact view](evidence/counterstrike-camera/before/1440-impact.jpg) said “All clear” while [Chart](evidence/counterstrike-camera/before/1440-chart.jpg) warned of a counterstrike in 01:06. The hull readout answered a different question from the mission clock.

Two fresh Astra 6.3 readers each saw only one impact frame and received the same questions about the hit, Sable’s safety and their next task. Both understood that Kelda was burning and still afloat. The original reader concluded Sable looked safe. The first revision’s reader correctly distinguished a dry hull from a counterstrike in 66 seconds, but found the timer easy to miss. We then gave the warning a larger amber label in the [camera task line](evidence/counterstrike-camera/after/1440-impact.jpg). [Chart](evidence/counterstrike-camera/after/1440-chart.jpg) and camera use the same public countdown. Neither reader knew whether fire alone would sink Kelda.

The replay starts from an input recording one second before impact. Switch to Chart, prepare a single torpedo, launch at 00:48 and follow it to [impact at 01:24](evidence/counterstrike-camera/after/1920-sunk.jpg). The existing [Watch entry](evidence/counterstrike-camera/after/1920-history.jpg) explains why the timer ended. A separate reader of the first revision’s Watch understood prevention and withdrawal but questioned where the hold begins and whether “Lost” alone means sunk. These are single-frame readings by agents. They cannot establish human reaction times or competitive wins.

A new reader of the amber version identified 01:06, Hull sound and Home. They still could not predict whether sinking Kelda would prevent retaliation and found “Calm” confusing. Roadmap can assess those questions separately.

Run `npm run build && npm run offline && node tools/counterstrike-camera.mjs` with Chromium. For comparison, set BUILD to the offline HTML from 5604c74, choose a separate OUT directory and pass --baseline to the same script. [Before](evidence/counterstrike-camera/before/report.json) and [after](evidence/counterstrike-camera/after/report.json) include hashes, fit measurements, Watch and reload at 1440×900 with 120% UI and 1920×1080 with 100% UI. The run uses a controlled clock and software rendering. It measures no device frame rates.

The simulation suite covers a hit on the counterstrike tick, another one second too late and Petrel sinking with six seconds still on Kelda’s clock. Only the first earns prevention. The full suite passed 1,786 tests, with the 12 war simulation tests repeated after the amber styling.

## Can Park leave without a kill?

[Park’s first reading under #352](https://github.com/bpuryear/abyss-hunters/issues/352#issuecomment-7818413864) exposed a contradiction. The briefing allowed withdrawal, yet the [old helm](evidence/free-patrol/before/1440-chart.jpg) and Orders both instructed the captain to hunt. Separate Astra 6.3 readers each saw a single chart frame with the same questions. The original reader planned to hunt first and wondered what counted. The [revised chart](evidence/free-patrol/after/1440-chart.jpg) reader understood that Sable could head home immediately and expected to hold at East. A third reader saw [Orders](evidence/free-patrol/after/1440-orders.jpg), identified both optional targets and understood both exit choices. They were unsure about selecting West and how the booking worked. These readings cover the initial decision only. They are agent observations, with no human or competitive score.

- **Manual run** · Create Park, choose Free patrol, inspect Orders, save and reload, set heading to 020° at 9 kn, then use N through arrival. At 21:16 the helm shows 1 / 12 s at East. At 21:27 the debrief records 100% hull, zero confirmed tonnes and another patrol. [Baseline](evidence/free-patrol/before/report.json) and [revision](evidence/free-patrol/after/report.json) include the task, layout measurements and every stop.
- **Independent return check** · A separate script runs the simulation with a guide order until one second before port and finishes in Chromium at 12:29. The [debrief](evidence/free-patrol/return/1920-port.jpg) survived reload unchanged. All three choices remained. [Intercept Kelda](evidence/free-patrol/return/1920-sailed.jpg) opened with a named sinking task, both enemy vessels still present and the heavy round intact. [Return record](evidence/free-patrol/return/report.json).
- **Boundaries** · The West return without engagement, both named assignments and removal of a previously sunk Petrel from optional targets passed in the simulation suite. The existing hold, counterstrike and confirmed sinking states retain priority. No change to credit or mission rules.

Run `npm run build && npm run offline`, then `node tools/free-orders.mjs` and `node tools/free-return.mjs`. For the baseline set BUILD to the a9fdf78 offline HTML and a separate OUT directory, then run `node tools/free-orders.mjs --baseline`. Both scripts use 1440×900 at 120% and 1920×1080 at 100%. The full suite passed 1,787 tests.

## Can a confirmed sinking return as a fresh contact?

[#371 decision and old Ames journal](https://github.com/bpuryear/abyss-hunters/issues/371#issuecomment-7819434410). Keep completed events in Watch and reserve active survey reports for eligible contacts. This follows the distinction between the active Duty List and the Journal in [Square Enix’s HUD guide](https://na.finalfantasyxiv.com/game_manual/view/#entry-hud_dutylist). A public sinking changes eligibility only once it has occurred. An unseen unit’s damage state does not decide a survey. Survey delivery precedes impact on the same tick.

Two independent Astra 6.3 readers received the same questions and one screenshot each. The [original reader](evidence/sunk-expiry/1440-renewal.jpg) interpreted “Kelda renewed” as reacquisition and wanted to check whether the ship survived. The [new reader](evidence/sunk-survey/1440-delivery.jpg) identified Tern as the reason for the pause and wanted to check Tern’s course in Contacts. They still questioned Tern’s allegiance and whose hold the task displayed. These are readings of single frames by agents.

| New Ames patrol | Observed outcome |
| --- | --- |
| 00:12 and 01:12 | Sonar reports Kelda. Heavy sinks her one minute later. |
| 03:00 and 03:11 | Request Sonar. Reload one second before the original report expires. |
| 03:12 | N stops once for Tern. [Contacts](evidence/sunk-survey/1440-after-contacts.jpg) clears Kelda and gives Tern a three-minute report. [Watch after reload](evidence/sunk-survey/1920-reload-watch.jpg) retains one original report, one loss and the original expiry. |
| 03:24 and 03:36 | Skeld then Petrel. [All four stations](evidence/sunk-survey/1440-current.jpg) and the [Contact log request](evidence/sunk-survey/1920-log.jpg) disable when all living cards are current. |

Wartime journals use version 105 for new departures. Version 103 keeps the old sequence even on repeated saves. The posted 193 s packet restored the selected renewed Kelda and resaved byte for byte twice. A derived 191 s fixture with the same earlier orders reproduced the 193 s packet. Continuing to port and sailing again produced a mixed 103 and 105 journal, with Kelda still absent and Heavy spent. The new replay records Kelda once for 8,400 t. A damaged survivor, a live renewal on expiry and an unrelated arrival remain eligible.

Reproduce with `npm run build && npm run offline`, then `node tools/sunk-survey.mjs` for [new patrols](evidence/sunk-survey/results.json) and `node tools/sunk-expiry.mjs` for [legacy patrols](evidence/sunk-survey/legacy.json). Both use offline Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI. Run `node --test war-journal.test.js war-sim.test.js survey.test.js report-events.test.js` to exercise replay and draw boundaries.

All 1,794 automated tests passed. Ten legacy browser runs matched the #372 stop reasons, roster text and event times. The two new browser passes produced identical reports at both sizes. These clock-controlled checks do not measure frame rate.

## What does Lost mean in Watch?

[#1 after #371](https://github.com/bpuryear/abyss-hunters/issues/1) · Ames, Intercept Kelda, seed 7. We reloaded a recorded departure, switched out of Chart and opened Watch with K. Readers saw only the Watch dialog, without the objective or camera. Each round used three different Astra 6.3 readers. Each reader saw just one 1440×900 frame and was asked what happened to Kelda, when, how certain they were and what was ambiguous.

| What the captain saw | Result |
| --- | --- |
| Original [01:12](evidence/watch-outcome/before/1440-C.png) and [03:12](evidence/watch-outcome/before/1440-A.png) | Both readers inferred a sinking from the prevented counterstrike. Neither was sure “Lost” confirmed destruction. The [unengaged reader](evidence/watch-outcome/before/1440-B.png) correctly attributed the expiry to the Sonar report. |
| [First change](evidence/watch-outcome/first/1440-A.png) | “Confirmed sunk” made the outcome explicit at 01:12. At 03:12 a reader questioned which report expired and whether the confirmation still held. |
| [Final Watch](evidence/watch-outcome/after/1440-A.png) | The 03:12 entry identifies the 00:12 Sonar report. Both readers of the engagement identified confirmation at 01:12. The [unengaged reader](evidence/watch-outcome/after/1440-B.png) correctly withheld judgment on the ship’s fate. |

The final 03:12 reader still wondered why the report expires after a sinking. The 01:12 reader could not tell whether Heavy fired. These are remaining questions for Roadmap. Nine isolated agent readings give no human success rate or competitive ranking.

The wording changes only in full wartime Watch. An impact must match both vessel and recorded confirmation time. No added events, rewritten patrol records or changes to the live sidebar. The expiry names the original station and time regardless of the outcome. A [01:11 control](evidence/watch-outcome/after/1440-D.png) checks for early disclosure. The replay exercises search and keyboard jumps to the original Sonar observation and confirmation, and checks accessible labels and the stored journal after inspection.

Run `npm run build && npm run offline && node tools/watch-outcome.mjs`. For the baseline set BUILD to the offline HTML from b1b34bd and OUT to another directory, then run `node tools/watch-outcome.mjs --baseline`. [Original](evidence/watch-outcome/before/results.json), [first revision](evidence/watch-outcome/first/results.json) and [final](evidence/watch-outcome/after/results.json) each cover four saves at 1440×900 with 120% UI and 1920×1080 with 100% UI. The 62 rows in each run matched in order, timestamp, count, text and accessible label after accounting for the two wording changes. [Filtered desktop view](evidence/watch-outcome/after/1920-A-filter.png). The automated suite passed 1,795 tests.

The same final offline build passed two new survey runs, ten old journal runs and two VLS follow-up runs with the updated Watch checks.

## Returning to Sable from a filtered report

[Keyboard replay](evidence/watch-outcome/keyboard.json) for [#214](https://github.com/bpuryear/abyss-hunters/issues/214) on cbd2e2fe. Use the Watch outcome command above. Each run places focus on the exterior Watch button before K. This tests keyboard return from a known control. It does not measure how quickly players find Watch.

Press / and type Kelda. Enter reviews the newest match, which at 03:12 is an expired report even when the ship sank at 01:12. Tab and Space visit the remaining matches down to the original 00:12 observation. The two 00:36 rows have separate keyboard stops and share a sample. The first Escape restores the full list and focuses search while leaving 00:12 selected. The second returns focus to Watch on the exterior helm. Across eight runs and 34 report activations, the saved journal, paused live time, 1× rate and helm orders stayed unchanged.

One independent Astra reviewer reading the filtered stills interpreted “Back to 03:12 · Stay paused” as a possible jump within history. Both captures include “Esc clears search”. Retain the time and exit mode required by #214. Roadmap should assess whether naming the destination improves first-use understanding. No change to player copy in this check.

## Giving Sable an order while observing Tern

[#381](https://github.com/bpuryear/abyss-hunters/issues/381) tests the distinction between camera subject and the player’s boat described in [Keeping Sable in command](#keeping-sable-in-command). Two new Astra readers saw the original Tern underway stills from #379 individually. Both expected orders to affect Sable. One reported that the surface ship initially looked controllable. Both used the upper-left camera text and the 38 m depth to resolve ownership.

Two different readers then compared the running game and a temporary label in opposite orders, one pair per resolution. At 1440 the reader favored the explicit boat name. At 1920 the reader found “Manual helm” more explicit about mode and “Sable · Manual” clearer about ownership. Both wanted “Sable · Manual helm” and more information about an order’s effect. They saw steady headings only. A separate live replay checked the two readings during a turn.

| Layout | Current | Temporary comparison | During turn | Back aboard |
| --- | --- | --- | --- | --- |
| 1440×900 at 120% | [Flint](evidence/observing-helm/1440-original.webp) | [Granite](evidence/observing-helm/1440-named.webp) | [Current](evidence/observing-helm/1440-turn.webp) · [Named](evidence/observing-helm/1440-turn-named.webp) | [Home](evidence/observing-helm/1440-home.webp) |
| 1920×1080 at 100% | [Cherry](evidence/observing-helm/1920-original.webp) | [Pear](evidence/observing-helm/1920-named.webp) | [Current](evidence/observing-helm/1920-turn.webp) · [Named](evidence/observing-helm/1920-turn-named.webp) | [Home](evidence/observing-helm/1920-home.webp) |

[Run data](evidence/observing-helm/results.json) from `node tools/observing-helm.mjs` after the offline build on 49c9f922. In Coastal drill 4, select Tern, run to 00:01 and pause. Open Heading, press Right five times and close the editor. At 00:03 Sable read 040° with Order 041° while Tern remained on camera. Home changed only the subject among the readings tested. Tern’s entire contact record matched a separate no-turn simulation at the same tick. Both runs stored exactly one heading command, returned checksum 3965387049 and restored the 041° order after reload.

The longer suggestion extended beyond the heading cell at both sizes (146.6 and 128.3 px of text). “Sable · Manual” fit at 106.3 and 93.0 px without moving any control. Recommend the short wording for further evaluation while observing. These are temporary text substitutions in the test browser, not a released interface change. Automatic steering, assistive technology and human recognition remain untested here.
