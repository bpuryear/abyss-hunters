# Transit fleet review

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). The isolated build offers **63 Transit choices** in Coastal drill, including 45 from 1987 and six each from 1917, 1943 and 1944. These ships cross the patrol area under observation. Sable remains under player control. Main has 38 choices at the tested revision.

[63 profiles and historical review](FLEET_PROFILES.md) · [Inventory](evidence/fleet-review/audit.json) · [Studio stations](#inspect-the-packed-assets) · [Reproduce](#reproduce)

Choose New patrol → Custom → Coastal drill. Select Nimitz, Oliver Hazard Perry or Spruance as Transit vessel. Under Advanced set encounter 4. Launch, open Contacts and follow Transit. Watch the first four seconds on High. Press P for Broadside and try Deck detail on Nimitz. Escape returns to the exterior and Home returns to Sable.

![Nimitz, Perry and Spruance. Each row shows High in play, Broadside in Photo and Economy on reload](evidence/fleet-review/patrol.webp)

[Earlier Type 42 patrol on 07e3c5a2](evidence/fleet-review/type42.mp4) · First four seconds High, then the same four seconds Economy, sampled at 8 fps.

## Build handoff

| Source | Contents and limits |
|---|---|
| Main `3a20bc7f` | Includes Kite flight watching and the overlapping torpedo camera checks. Preserve the helicopter photo label, subject switch, preset, aim and camera cache key alongside Deck detail. |
| [#218](https://github.com/bpuryear/abyss-hunters/pull/218) `e9da9d3b` | Adds 25 ships, each with one pinned pennant. This is the starting point for the cruiser refit below. After both refits 23 have cloth motion only. |
| [#393](https://github.com/bpuryear/abyss-hunters/pull/393) `0e43e600` | Replaces four original entries. Alfa, Kilo and Resolution have one shaft each. Typhoon has two with opposite signs. Retain the northern reflection shader. |
| [#394](https://github.com/bpuryear/abyss-hunters/pull/394) `1a5e9f3b` | Udaloy I has two AK-100s, Sovremenny two AK-130s. Each adds four outboard AK-630s. |
| [#396](https://github.com/bpuryear/abyss-hunters/pull/396) `71f0e677` | Perry has a Mk 75 and Phalanx. Spruance has two Mk 45s and two Phalanx mounts. Missile launchers are fixed on both. |
| [#398](https://github.com/bpuryear/abyss-hunters/pull/398) `0a05159a` | Includes #394 and #396 by ancestry. Glasgow has a Mk 8 and Sea Dart, Broadsword two Sea Wolf launchers. Both have two twin light guns. The exact light gun refit date remains uncertain. |
| [#405](https://github.com/bpuryear/abyss-hunters/pull/405) `6cf08418` | Includes #218. CG-47 has two Mk 45s, two Mk 26s and a U.S. ensign. The cloth and all four bearings run on the same hull. |
| [#406](https://github.com/bpuryear/abyss-hunters/pull/406) `17c1eff4` | Includes #405. Nimitz carries three Phalanx and three Sea Sparrow mounts and a U.S. ensign. Preserve the 32-bit mesh indices. |
| [#407](https://github.com/bpuryear/abyss-hunters/pull/407) `30721fad` | Includes #398. Each US escort gains two rotating scanners. Keep their lattice on the reduced hull. |

These eight art PRs are inputs to an isolated review. The [63-row inventory](evidence/fleet-review/audit.json) uses the model suffix of each `transit-…` selection. The 28 static rows have no local moving parts in this register. All hulls still follow the ocean pose. Build owns the live integration, encounters and combat cues. Art owns the rigs, material flags and Blender sources.

### Inspect the packed assets

Open the generated Fleet-Studio.html in a WebGL2 browser. Select a ship, then a station below the viewport. Drag to orbit, right-drag to pan or scroll to zoom. Pause and scrub the 24-second timeline. The range menu applies the corresponding detail rules at any camera distance. Damage calls the game's material and motion hooks with loss 1. The viewer has its own lights and cameras. It omits the sea, encounter logic and firing.

Select **Fixed scale** for a locked orthographic side view. Switch ships without resizing the window. The 100 m bar stays the same width across hulls. The register supplies game dimensions, including the disputed Ugra length. Choose Quarter or a station to return to the orbit camera.

![Locked side views of Nimitz, Ugra, Typhoon and Perry with identical 100 m rulers](evidence/fleet-review/scale.webp)

![Nimitz Phalanx and Sea Sparrow from both sides, then the two escort air search arrays](evidence/fleet-review/studio.webp)

All 63 selections opened in offline Chromium. Each exposed Profile, Quarter and a preset per animated part. Selecting Air search faces the current reflector. The camera then holds still as the antenna turns. Reselect it at 8.40 s to face the new bearing. The desktop check compares the centre of each new station before and after scrubbing. At 390 × 844 the check also visits those stations and tests for overflow.

### Motion contract

* The hull mesh is Y up with the bow toward −Z. Apply the wave pose once. Sample the local hooks at patrol time plus the display fraction. High uses near hull geometry inside 650 m. Photo uses High even when entered from Economy. Deck detail also overrides the hull gate for a focused pinned ship.
* Cloth uses `animate(t)` and a two-second morph clip. The attachment remains fixed. Hiding cloth suppresses sampling. Showing it again seeks to patrol time. No separate damaged cloth exists.
* Screws use `animateDeck(t,speed,storm,near,loss)` and an eight-second loop around Z. Speed supplies direction and stop. The 36 deck assemblies and four radar antennas use the same callback for a twelve-second ambient cycle. Rotate in the house frame about X for centreline elevation or Z outboard, then train around Y. The antennas turn about Y. The hooks have no effect on target selection, firing or detection.
* High enables these two rigid rigs inside 900 m, so a reduced hull can still be moving between 650 and 900 m. Economy, loss or leaving the near gate returns the assemblies to rest. No second writer can claim a screw or mount on these source records. Test loss via the model hook. The observation drill has no damage event for these Transit subjects.

### Art review

* **Type 42** had the strongest identity in the independent read. D88, director domes, Sea Dart and the forward gun survive the beam view. Economy softens the launcher and the mast looks sparse. A successful vertex check does not establish that viewers can see small gun movements at patrol range.
* **Ticonderoga** now has the split after deck, mainmast between the stacks and separate guns and twin-arm launchers. Compare the [9 April 1983 port bow, DN-SC-84-10077](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_underway_off_Puerto_Rico_on_9_April_1983_%286379851%29.jpg) and [1 March 1985 starboard quarter, DN-ST-86-02427](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_1985.jpg). The 1987 fit remains an interpretation. The foremast photo favors the flag over the weapons. Use the independent station views to assess the latter.
* **Typhoon** retains the wide hull and long foredeck. The missile hatch pattern fades in Economy. Try a higher quarter for the deck, then a submerged stern view for shaft motion. The patrol draw contains the spinning vertices even when the water obscures the screws.
* **Perry and Spruance** now have different open reflector shapes on distinct towers. Broadside can still catch the thin edge. Compare both sides at the same time using the station buttons. [Reference photos and refit dates](https://github.com/bpuryear/abyss-hunters/blob/30721fad/docs/ATLANTIC_RADAR.md) explain why Spruance keeps the earlier box launcher.
* **Nimitz** now carries 68, a stepped island, aft tower, parked air group and deck-edge AA shelves. The early Phalanx radome and barrel cluster should read separately from the paired box launchers. The roof remains sparse and deck spacing looks regular. [Period views and limitations](https://github.com/bpuryear/abyss-hunters/blob/17c1eff4/docs/CVN68.md) explain the interpretation.

## Verification

Kite passed chart, High, Economy, routine passage and recall in the same offline build. The [Ticonderoga detail photo](evidence/fleet-review/detail.jpg) checks the other side of the shared camera change.

At `3a20bc7f`, main passed 1,985 tests and the preview passed 2,083. Both production and offline builds passed. Offline HTML grew from 16,528,741 to 25,066,808 bytes. The compressed ocean chunk grew from 7.15 MB to 13.29 MB. Review when the register loads before enlarging it again.

[Export comparison](evidence/fleet-review/parity.txt) · Blender 4.3.2 rebuilt all 35 animated variants in separate source directories. Repacking reproduced the combined register and pennant clip byte for byte. The GLB comparison sampled cloth at 65 times (385 on CG-47 and CVN-68), screws at 193 and deck rigs at 289. The eight battery ships cleared the Blender overlap checks for 289 poses each. Maximum position differences stayed below 0.0000072 m for cloth, 0.000009 m for screws and 0.000008 m for deck rigs. These measure animation agreement across representations. The additional audit reconstructs the axes in Three and checks independent instances, shader flags, suspension, loss and re-entry from rest.

| Component | Active CPU μs per ship | Changed attribute bytes | Near / far draws |
|---|---:|---:|---:|
| Pennant only | 9.5–16.2 | 3,840 | 2 / 1 |
| Shaft group | 9.6–34.8 | 17,046–45,594 | 1 / 1 |
| Escort batteries including radar where fitted | 129.4–195.5 | 156,474–348,318 | 1 / 1 |
| CG-47 combined | 99.7 | 132,000 | 2 / 1 |
| CVN-68 combined | 112.6 | 257,388 | 2 / 1 |
| Static | — | 0 | 1 / 1 |

Ranges span ship medians from 11 batches of 16 samples after two warmups in Node 24.22.3. Quiet repeats check attribute versions. Draw estimates count single-material visible meshes, including the flag. Upload estimates count affected position and normal ranges. Mesh bytes count unique attribute and index buffers, excluding animation rest copies and renderer allocations.

[Patrol draw log](evidence/fleet-review/patrol.txt) · Chromium 156 with SwiftShader. Twelve subjects at 1440 × 900 covered all eight battery ships and four screw ships. Local vertex hashes exclude world movement. High sampled the six escorts at 4 s, CG-47 and CVN-68 at 3 s and submarines at 1 s. Broadside, return and restored High preserved the poses. Economy stowed the rigid groups and hid both flags. Both Photo angles restored High for the flag ships.

The other 51 patrols used 864 × 540. They covered movement, pause, Home, High reload and Economy. The fixed mesh hashes stayed stable and the 23 remaining flags changed at 1 s. Encounter 4 can show two Huszár hulls. The probe counts the closest instance of the followed class to avoid adding a second ship's triangles. The journal stayed identical. Live versus restored centres differed by 4.72–8.77 m because `poseBuffer` drops the preceding interpolation sample on restore. Restored High and Economy positions matched.

| Paused High | Reduced hull, active rig | Reduced hull, stowed | Return to full detail |
|---|---:|---:|---:|
| Nimitz | 782 m | 1,218 m | 463 m |
| Ticonderoga | 746 m | 1,162 m | 441 m |
| Perry | 697 m | 1,017 m | 363 m |
| Spruance | 740 m | 1,153 m | 438 m |

The two ensigns disappeared on the reduced hull and returned at full detail. All moving ranges matched the original paused pose on return. All 36 reduced mount pairs retain bearing and elevation triangles. All four antennas retain their complete geometry. The overlapping-shot replay passed Evade and Continue through the restored outbound camera and impact.

Native GPU and M2 performance remain open. The [software smoke run](evidence/fleet-review/smoke.json) observed nine callback intervals on a shared CPU during a parallel patrol run. Do not extrapolate this rate to hardware. The real-time probe checks High, normal speed, the followed ship, context loss and visibility. It reports browser callback intervals, including the slowest rolling second, independent of the deterministic patrol tests. Use hardware mode in the foreground. Smoke mode exercises the code with SwiftShader. Neither measures display presentation, actual driver uploads or sound continuity. In-combat damage still needs a separate trial.

## Reproduce

The offline Fleet Guide uses the checked-in plates and inventory. Filter by year or role, search for a name or animation, then select two ships to compare. The gold bars show registered lengths on one scale. The photographs in the linked references provide an independent check on the models.

Use an ordinary Git checkout with history, Node 24, tar, Chromium and Blender 4.3.2. Check the pinned commits in the preview script before running. The directory must be new and outside the checkout. The script links its dependencies from the checkout and leaves the Blender exports in the preview directory. Omit `--blender` to test the packed assets alone.

```sh
npm ci
git fetch --no-tags origin main pull/406/head pull/393/head pull/407/head
work=$(mktemp -d)
node tools/fleet-preview.mjs "$work/play" --blender
(cd "$work/play" && npm test && npm run build && npm run offline)
node tools/fleet-rig-audit.mjs "$work/play" > "$work/audit.json"
node tools/fleet-guide.mjs "$work/Fleet-Guide.html"
node tools/fleet-studio.mjs "$work/play" "$work/Fleet-Studio.html"
node tools/fleet-studio-check.mjs "$work/Fleet-Studio.html" "$work/audit.json" "$work/studio" "$work/profiles"
node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/stills" --all
node tools/fleet-frames.mjs --smoke --seconds=10 --model=nimitz --build="$work/play/dist/Abyss.html"
# On a machine with a native GPU and a visible display
node tools/fleet-frames.mjs --hardware --model=nimitz --build="$work/play/dist/Abyss.html"
(cd "$work/play" && OUT="$work/overlap" node tools/incoming-overlap.mjs)
(cd "$work/play" && OUT="$work/kite" node tools/kite-live.mjs)
CLIP=1 node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/frames"
ffmpeg -framerate 8 -i "$work/frames/high-%d.jpg" -framerate 8 -i "$work/frames/economy-%d.jpg" \
  -filter_complex '[0:v][1:v]concat=n=2:v=1:a=0,format=yuv420p' -c:v libx264 \
  -crf 20 -maxrate 1500k -bufsize 1500k -movflags +faststart "$work/type42.mp4"
```

The camera patch reconciles the original deck photo code with the flight changes on the pinned base. Each Blender source uses its own version of the US escort drawing helpers. Do not replace the newer rig exporter with the older shared helper when integrating. After an upstream change, review the overlaps again before advancing the pins.
