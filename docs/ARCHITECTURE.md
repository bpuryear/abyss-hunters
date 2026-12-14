# Runtime contract

- sim.js owns JSON state. create(seed) initializes metres east and north, depth positive down, compass degrees and knots. order writes targets, step advances one simulated second. A seeded integer generator varies the recovery location and rival speed. Fleet, helm, damage and mission execute in sequence. Contacts update every five ticks. Linear scans suit four other boats.
- world contains truth and the rival decision history. Only the test harness reads it directly outside the simulation. chart.js and ocean.js use public contact estimates. The chart projects world positions into CSS pixels and redraws on orders, ticks and resize. Three.js renders in a boat-relative frame and interpolates the orbit camera. playback.js advances sea motion only during live play. The camera uses wall time for independent orbit. The exterior interpolates between successive public poses for Sable and North Line contacts. Equipment state and reported events change immediately on ticks.
- main.js accumulates animation time with a one-second real-time stall cap. It stops on dialogs, hidden tabs and optional event pauses. This avoids skipping choices at 32×. Stalls can lengthen real elapsed time. The single browser save stores the simulation, including random state. Presentation settings are separate. Loading resumes at 1× on the chart.
- sound.js starts on gesture. Filtered noise and oscillators feed a compressor. Events use audio time and public contact estimates. Audio randomness never feeds back to simulation.
- Run tools/bench.js --trace with Node for initial rival transitions, intentions and clue confidence. sim.test.js demonstrates scripted pilots. No full command replay recorder or interactive truth inspector yet.

## 0.2 changes

forecast copies only helm inputs and pose, projects the existing helm function for 360 ticks and reports the first depth conflict. It excludes future traffic, weather damage and order changes. The chart shows minute dots. The alternate return goal and tug station are public scenario data. Wren navigates independently once the recorder is aboard. The saved transfer clock survives a change of objective. The browser now uses [validated checkpoints](SAVES.md). Weather may damage a surfaced boat throughout a transfer.

## 0.3 changes

helm.js owns the compass and calibrated range controls. It sends orders through the same order function and reflects actual and requested values separately. chart.js shares focus and selected IDs between full and inset views. terrain.js caches an illustrative contour layer with margins for panning. Repaint when moving beyond the margins or changing viewport or zoom. The forecast remains independent of this decorative relief.

The service record stores up to ten local summaries under history. It records a patrol only when the simulation ends and does not modify loadouts or unlock missions. A browser without persistent storage can still play. The standalone packaging test serves one artifact from memory and rejects any other request.

## 0.4

North Line uses front.js for the separate strategic state and battle.js for continuous encounters. The former advances on debrief or refit. The latter resolves data-only events on the existing one-second clock and never requests a pause. integrity.js supplies a compartment model for both boats. The public C04 track remains in the scene during sinking. The camera can follow either public subject. Diagram and helm always reflect Sable. The UI renders crew messages as text. The map renderer also consumes the forecast with simulated repair effects. The civil operations still use assisted pauses.

The initial watch-order implementation at b9fd405 was removed. Old evidence in evidence/v4 refers to that internal prototype. Use evidence/realtime for the new mode.

## 0.5

sector.js generates stops and the relief deadline with its own seed. Advancing the route cannot consume a combat random draw. battle.js adjudicates the boat before objective completion and the deadline last. New patrols carry a route version. save.js validates the snapshot against regenerated geometry. checkpoint.js manages distinct strategic saves separately from manual snapshots.

Helm assistance changes the ordered bearing against the current public stop. The six-minute chart projection uses the same helm and a copy of the damage register. It does not advance the encounter. The first projected entry is used for the current leg only. The renderer places the spar at the current objective on the moving surface.

## 0.6

The second route version adds rival.js. The crew receives the public stops, its own position, heading, speed and mechanical constraints. It cannot read player orders or position. Each step advances both progress registers. Hull loss has priority. After that a successful player finish beats a same-second rival completion. Relief resolves last. A rival that founders before the result cannot claim the sector. The chart projection now ends at the earlier of six minutes and relief.

In the exterior, cameraEvent reads the current tick's public damage stamps after step. It ignores debrief and gives Sable priority. On a compressed cut the scheduler discards unspent frame time so the next render shows the event. The renderer moves to the public subject immediately. User-selected switches retain their normal travel. Optional latest on a compartment record identifies the latest open bay for graphics. Older records default to the first open bay. Campaign progression and load validation use the same integrity record.

Version 0.9 uses latest for the initial burst. All open bays subsequently emit in one point draw per boat. Each stream tracks its start and seal on the scene clock. A sealed stream stops producing new particles, with up to seven seconds of residual motion. Stream clocks reset on load. Optional battle.priority is a validated index into the three openable bays. The UI, forecast and simulation share the same repairPlan function.

Route version 3 adds optional level to relay stops after generating the normal route and relief deadline. Both crews use the same inclusive depth check. Sable receives a depth order once when Run to engages. The rival changes its own depth toward its current stop unless its Trim is locked. The save reader reconstructs stops using the recorded version, checks the active depth requirement and rejects accumulated watch time outside its range. Version 1 and 2 patrols keep their original stops. New deployments receive version 3.

Campaign forecasts call the same pure advance function as a completed deployment. Only the projected front, ownership counts, result and balance are exposed. A patrol forecast assumes survival, so ship loss always overrides it. The campaign field reserveUsed is an optional boolean. Missing means available, including in older saves. It can only be spent on a refit and remains spent in the next patrol and strategic checkpoint.

## Theatre pipeline
regions.js maps a setting to period data. Regionless Breakwater keeps the original fictional models. The strategic and tactical charts share coasts.js and centers.js. horizon.js samples the same boundaries on a regular grid, then generates a relief field. Ocean compresses the distant land about the camera subject using 52 scene metres per chart kilometre. Only local gameplay distances use metre scale. Starboard and port views use the same area index and patrol center. Regional land has no collision layer.

historical.js generates a batched vertex-coloured mesh by shape, date and dimensions. weathering.js chains the material shader hook after filtered light. The museum creates separate disposable resources on demand. ship-effects.js uses event stamps, scene time and a waterline fade. The real-time simulation remains authoritative during camera switches. tools/beacon.py bakes the lighthouse geometry with Blender for offline use. Separate static batches and a time-dependent lantern allow blackout without a rebuild.

## Forecast and sea · 0.15

weather.js derives area conditions and displacement from the public campaign seed, setting, assignment and day. weather-board.js renders the same schedule used to assemble the sortie. The scalar sea state drives sky, wave energy and squall density. float.js defines the wave table and emits GLSL. CPU patches sample the analytic field in global east and negative north. In the vertex and fragment shaders the local sea grid rotates back to this frame. The gradient then rotates back to hull space. Camera cuts do not reset wave phases. Simulation outcomes do not depend on draw calls.
