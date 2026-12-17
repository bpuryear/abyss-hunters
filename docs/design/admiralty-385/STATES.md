# State gallery and interaction contracts

[Build guide](README.md) · [Interactive file](admiralty-patrol.html)

Numbers match the picker, starting at 00. Use the labels when searching. Each title opens the full frame. All images show the approved prototype. The behaviors below describe the production target.

## [00 · Sable underway](screens/00-sable-underway.jpg)

![Sable underway](screens/00-sable-underway.jpg)

Keep objective and clock in opposite upper corners. Select the objective for Orders, a gauge for its editor, or one bank action. The fixed bank reads Contacts, Weapons, Chart, Watch, Systems.

**Check** — Only the relevant page or lens opens. Selecting the open root toggles it shut. Returning from another view restores Sable, pending orders and previous rate. Never create a second helm.

## [01 · Heading order](screens/01-heading-order.jpg)

![Heading order](screens/01-heading-order.jpg)

Tap Heading. Start from the existing draft or actual heading. Drag or tap the compass, use arrows or ±1° and ±15°. Show current and proposed pointers, shortest signed turn and three digits.

**Check** — Set heading sends one order to Sable and relinquishes route steering. Wrap 359° to 000°. Escape leaves the previous order and route untouched. The physical needle follows actual movement.

## [02 · Depth order](screens/02-depth-order.jpg)

![Depth order](screens/02-depth-order.jpg)

Tap Depth. Surface stays at the top. Drag the vertical marker, use arrows or ±1 m and ±10 m. Display the hull at current depth, draft rule and rise or dive delta.

**Check** — Set depth commits once, preserves heading and applies existing depth and warning rules. Clamp to game limits. Closing drops the draft. A warning must remain visible with the editor open.

## [03 · Observe Fjord](screens/03-observe-fjord.jpg)

![Observe Fjord](screens/03-observe-fjord.jpg)

Choose Fjord in Contacts and Observe. Keep the ship name and Home affordance distinct from the controlled boat. Open Photo or a helm editor without changing ownership.

**Check** — Camera movement never issues orders. A heading edit applies to Sable. Escape returns to the observed ship, Home returns to Sable. A neutral merchant has no launch affordance.

## [04 · Photo mode](screens/04-photo-mode.jpg)

![Photo mode](screens/04-photo-mode.jpg)

Enter Photo from observation, Camera, P or Pause. Hide the HUD and keep a discoverable return. Retain existing free-view controls.

**Check** — Return or Escape restores the exact prior framing, opener, pause state and rate. A photo taken from Pause stays paused. Do not grant new contact information through the lens.

## [05 · Tactical chart](screens/05-tactical-chart.jpg)

![Tactical chart](screens/05-tactical-chart.jpg)

Chart or V opens the map with the same patrol, active leg, public contacts and selected subject. Preserve pan, zoom, measurement and existing tools. Give the route and exit comparison a shared chart surface.

**Check** — Camera or V returns to the previous view. Plot clicks consume their input once. Preserve manual waypoints and geographic scale on resize. No automatic destination on open.

## [06 · Ship systems](screens/06-ship-systems.jpg)

![Ship systems](screens/06-ship-systems.jpg)

Replace the player-facing Stations launcher with Systems. Provide Listen, Periscope, Own noise, Watch team and Damage control rows with compact live state. The objective remains the Orders entry.

**Check** — Back restores the originating page and scroll. Close restores Systems focus. Route remaining supported actions to contextual destinations before retiring the old menu. No missing crew, help or camera actions.

## [07 · Listen · Track 04](screens/07-listen-track-04.jpg)

![Listen · Track 04](screens/07-listen-track-04.jpg)

Listen or U opens the directional instrument. Turn by pointer, arrow or ±5° buttons. Play call auditions the reference. Hear dial toggles the local sample. The same rhythm is visible. Own noise opens the comparison.

**Check** — Mark call saves a matched clue. Noise or a wrong pattern leaves the attempt editable. Inspect Track 04 opens recognition. Closing stops audio. Maintain the chosen channel and visible focus. A clue does not identify a vessel.

## [08 · Contacts](screens/08-contacts.jpg)

![Contacts](screens/08-contacts.jpg)

Inspect contact rows with names, profile, classification and public status. Eligible candidates offer Periscope or Weapons. Fjord offers Observe. Track 04 offers Listen, inspection or photo review according to evidence.

**Check** — Row highlight is inspection. Choosing Weapons transfers the candidate deliberately. A prepared order must be cancelled before replacement. Preserve inspected row and scroll on return, including after reorder or expiry.

## [09 · Weapons](screens/09-weapons.jpg)

![Weapons](screens/09-weapons.jpg)

Open Weapons directly from the bank or from a selected contact. Show the selected target, Change, then the boat's magazine. Select Torpedo or VLS where available. Prepare names the item and contact.

**Check** — If there is no target, offer Choose contact. Change returns to the roster without spending stock. Empty or incompatible options stay unavailable. Closing preserves accepted preparation. Periscope opens the same subject.

## [10 · Ready to launch](screens/10-ready-to-launch.jpg)

![Ready to launch](screens/10-ready-to-launch.jpg)

Keep target identity and the order in the same positions. Show Ready, Stand down and one high-emphasis named launch. Separate the preparation gesture from the final action.

**Check** — Stand down cancels once. Launch consumes one valid order. Double tap, key repeat, a re-render, a new selection or loss of focus cannot activate Launch. Invalidate expired orders without spending.

## [11 · Watch team](screens/11-watch-team.jpg)

![Watch team](screens/11-watch-team.jpg)

Watch team controls a limited crew allocation. Select Standby, Sonar or Repairs and show the effect on the other jobs. Keep existing Manual, Pumps and Patch response controls where the mode supports them.

**Check** — One team cannot serve two jobs. Reassignment updates Listen and Damage. Preserve cancellation while busy. Camera preferences belong in Settings. Combat C remains available only in modes that already allow it.

## [12 · Torpedo camera](screens/12-torpedo-camera.jpg)

![Torpedo camera](screens/12-torpedo-camera.jpg)

Torpedo camera follows an eligible public event. Show the current event and owner, Home, one caption and meaningful live time. Keep the four camera anchor groups intact.

**Check** — Home returns without cancelling the event. W follows the relevant event or reviews the impact with the correct verb. Respect auto-cut, manual view and reduced motion policies. Never expose hidden positions.

## [13 · VLS camera](screens/13-vls-camera.jpg)

![VLS camera](screens/13-vls-camera.jpg)

VLS camera uses the same chrome as the torpedo event with its own framing and caption. Preserve the vertical action in the safe area. Keep the initial subject visible during the transition.

**Check** — No second toolbar, inventory strip or camera-specific helm. One launch generates one sound and one caption. The camera may be skipped. Outcome and stock must match the non-cinematic run.

## [14 · Home during event](screens/14-home-during-event.jpg)

![Home during event](screens/14-home-during-event.jpg)

Home during either event returns to the player boat. Show the active family and Follow action in the existing subject position. Permit steering, Contacts, Watch and Chart while the event continues.

**Check** — Follow or W returns to that event at its current time. V returns to chart and back. An impact replaces Away with the public report. Return must never replay the launch or change a pending order.

## [15 · Impact](screens/15-impact.jpg)

![Impact](screens/15-impact.jpg)

At public impact, show the correct vessel, reported damage and timestamp. Keep any new ready order separate. Use the public expiry time when relevant.

**Check** — A visible effect alone cannot confirm a sinking. Home, W and Watch refer to the same event ID. The next report arrives from game state. Damage survives review and reload.

## [16 · Confirmed sinking](screens/16-confirmed-sinking.jpg)

![Confirmed sinking](screens/16-confirmed-sinking.jpg)

Only a confirmation retires the matching contact. Change the objective to return only when its condition is met. Show the confirmed name and time, with the same terminology in Contacts, Weapons and Watch.

**Check** — A lost signal, expiry or a different vessel's sinking cannot satisfy the objective. When Vesper is lost first, Kelda remains selectable. No second credit on reload or repeated inspection.

## [17 · Watch review](screens/17-watch-review.jpg)

![Watch review](screens/17-watch-review.jpg)

Watch is the timeline. Display dated observations in order, distinguish review time from live time, and offer the linked public event or photograph. Keep the heading and close action fixed as the body scrolls.

**Check** — Return restores the prior camera and time policy. Earlier damage remains damage after a later confirmation. Do not rewrite history or advance a paused patrol. Preserve keyboard scroll and focus.

## [18 · Damage control](screens/18-damage-control.jpg)

![Damage control](screens/18-damage-control.jpg)

Damage control opens a compartment diagram, current fault, flooding, team state and kit count. Assign Repairs, then explicitly service the demonstrated pump. Offer a return to Own noise.

**Check** — A disabled repair states the reason. No kit is spent on inspection, cancellation or failed validation. Successful service consumes once, changes the noise signature and releases the team. Preserve real repair time.

## [19 · Patrol orders · Route](screens/19-patrol-orders-route.jpg)

![Patrol orders · Route](screens/19-patrol-orders-route.jpg)

Orders opens the route on the same chart geometry. Plot A, B, C by successive water clicks. Select a point to move or remove it. Support Undo, Clear, Cancel, Go to a single point, Follow route and Stop route.

**Check** — Preview changes without moving Sable. Reject land, invalid legs and colliding markers. Show distance and the active leg. Direct travel does not silently continue through the list. A manual heading takes control. Actual arrival advances once. Clarify edits that cancel following.

## [20 · Compare exits](screens/20-compare-exits.jpg)

![Compare exits](screens/20-compare-exits.jpg)

Compare exits displays both candidates, additional distance and each hold from the planned end. Add a legal exit as the final point or return to the caller. Replace the previous terminal exit when changing choice.

**Check** — No duplicate exit or forced zigzag. Recompute after moving a point. Back preserves the route. Only real arrival and a completed valid hold permit return. A broken hold follows existing rules. Use the selected exit in the HUD.

## [21 · Pause](screens/21-pause.jpg)

![Pause](screens/21-pause.jpg)

Pause owns an explicit caller. Resume, Save patrol, Settings, Photo and Leave share the same menu. Leave offers Save and leave, Leave without saving and Cancel.

**Check** — Freeze simulation ticks and preparation while paused. Resume restores the previous panel and rate. Cancel returns to Pause. On save failure preserve the live patrol and offer Retry. Never claim durable storage from a session fallback.

## [22 · Settings](screens/22-settings.jpg)

![Settings](screens/22-settings.jpg)

Settings inherits its caller. Keep camera preference, accessibility, input, audio, text scale and Help. Preserve campaign wording and never infer the caller from unrelated controls.

**Check** — Back or Escape unwinds Help then Settings and focuses Settings on Pause. Elapsed time, preparation, damage and rate stay fixed until explicit Resume. Respect reduced motion even if auto camera is enabled.

## [23 · Continue patrol](screens/23-continue-patrol.jpg)

![Continue patrol](screens/23-continue-patrol.jpg)

Continue restores a saved patrol during preparation. Display the actual target, family, remaining time, inventory and the valid cancel or resume action. A previously ready order stays unlaunched.

**Check** — No new preparation cost, duplicate report, automatic launch, forced chart or reset clock. Load twice and compare journals. Preserve old saves and distinguish unavailable, corrupt and incompatible slots.

## [24 · New captain](screens/24-new-captain.jpg)

![New captain](screens/24-new-captain.jpg)

New captain uses the campaign frame. Retain era, navy, captain, assigned boat and starting port from the campaign setup. Allow name editing and Review orders. Show Continue only for a valid slot.

**Check** — Review is reversible. No save is replaced before commitment. Preserve valid names and escape user input. Continue restores the existing captain and prior patrol independently of a new draft.

## [25 · War orders](screens/25-war-orders.jpg)

![War orders](screens/25-war-orders.jpg)

War orders presents date, captain, boat, objective, deadline, prior losses and relevant stores. Preserve first mission and independent patrol choices wherever offered. Accept and sail commits the selected assignment.

**Check** — Enter the chart on the correct date, with the same orders and stock. Do not reset the campaign between patrols. No duplicated briefing panel over the camera.

## [26 · Faslane report](screens/26-faslane-report.jpg)

![Faslane report](screens/26-faslane-report.jpg)

Faslane report records the individual return, confirmed results and persistent changes. Show an honest quiet return when no loss is confirmed. Review next orders uses that same captain.

**Check** — Reopen without adding tonnage. Earlier confirmed losses remain absent from later encounters. The next briefing and chart agree on date, mission and available stores. Petrel is an example.

## [27 · Operation report](screens/27-operation-report.jpg)

![Operation report](screens/27-operation-report.jpg)

Operation report uses the same frame with a final campaign outcome and per-patrol history. Keep confirmed totals distinct from claims and neutral observations. New campaign returns to setup.

**Check** — The real campaign decides when the conflict ends. No automatic ending after two missions. Do not credit a duplicate, civilian or expired report. Preserve the completed journal.

## [28 · Speed order](screens/28-speed-order.jpg)

![Speed order](screens/28-speed-order.jpg)

Speed opens a telegraph with actual speed and supported bells. Stop, Slow, Half, Full and Flank illustrate one-tap orders. Use current hull capabilities and show pending separately from actual.

**Check** — Selecting a bell issues exactly one command. The gauge follows acceleration. Escape without a choice does nothing. When opened from Own noise, return there so the player can compare.

## [29 · Periscope · Identification](screens/29-periscope-identification.jpg)

![Periscope · Identification](screens/29-periscope-identification.jpg)

Recognition opens Track 04 with the mast state, Raise or Lower, pan, zoom and Photograph. Match the visible profile, retake or confirm. In the optional puzzle, keep the photo when sound evidence is still needed.

**Check** — Wrong guesses are recoverable. A correct civilian record appears once in Contacts and Watch. Reopening the still never raises the mast. No launch, automated new encounter or hidden identity from this page.

## [30 · Own noise](screens/30-own-noise.jpg)

![Own noise](screens/30-own-noise.jpg)

Own noise isolates All, Drive or Pump. Play a short sample with a synchronized visible trace. Compare a speed change, Sonar assignment or pump repair using the same channel.

**Check** — Switching channels or leaving stops playback. Muted players can read the comparison. Show actual crew and fault state. Never confuse an onboard source with an external contact.

## [31 · Periscope · Patrol](screens/31-periscope-patrol.jpg)

![Periscope · Patrol](screens/31-periscope-patrol.jpg)

Patrol periscope is a voluntary full-width optical station. Enter via Systems or a permitted contact. Pan by drag or arrows, cycle zoom, tap a visible ship or use Target. Show brackets, inspected name and order owner. Prepare torpedo, Stand down or Fire torpedo on a distinct gesture.

**Check** — Keep the lens after firing. Deduct once, mark Away, allow Follow and preserve Watch history. Changing viewed ship never transfers a live order. Disable firing for protected or stale tracks. Lowering, leaving and returning follow #73. The four detail frames below cover the important transitions.

## Interaction details

The patrol sequence uses one continuous run. The recognition example is a separate Track 04 run.

### [A · Kelda selected](screens/0A-kelda-selected.jpg)

![Kelda selected](screens/0A-kelda-selected.jpg)

### [B · Torpedo ready](screens/0B-torpedo-ready.jpg)

![Torpedo ready](screens/0B-torpedo-ready.jpg)

### [C · Torpedo away](screens/0C-torpedo-away.jpg)

![Torpedo away](screens/0C-torpedo-away.jpg)

### [D · Track 04 recognition](screens/0D-track-04-recognition.jpg)

![Track 04 recognition](screens/0D-track-04-recognition.jpg)
