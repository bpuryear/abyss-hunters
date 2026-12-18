# Transit fleet review

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). The isolated build offers **63 Transit choices** in Coastal drill, including 45 from 1987 and six each from 1917, 1943 and 1944. These ships cross the patrol area under observation. Sable remains under player control. Main has 38 choices at the tested revision.

Choose New patrol → Custom → Coastal drill. Select Type 42, Ticonderoga or Typhoon as Transit vessel. Under Advanced set encounter 4. Launch, open Contacts and follow Transit. Watch the first four seconds on High. Press P for Broadside and use Deck detail on Ticonderoga. Escape returns to the exterior and Home returns to Sable.

[Type 42 in motion on the previous 07e3c5a2 preview](evidence/fleet-review/type42.mp4) · First four seconds High, then the same four seconds Economy, sampled at 8 fps. The grid shows High in play, High in Photo and Economy on reload from left to right.

![Type 42, Ticonderoga and Typhoon in three patrol views](evidence/fleet-review/patrol.webp)

## Build handoff

| Source | Contents and limits |
|---|---|
| Main `228447b3` | Includes Kite flight watching and the overlapping torpedo camera checks. Preserve the helicopter photo label, subject switch, preset, aim and camera cache key alongside Deck detail. |
| [#218](https://github.com/bpuryear/abyss-hunters/pull/218) `e9da9d3b` | Adds 25 ships, each with one pinned pennant. This is the starting point for the cruiser refit below. The other 24 hulls have cloth motion only. |
| [#393](https://github.com/bpuryear/abyss-hunters/pull/393) `0e43e600` | Replaces four original entries. Alfa, Kilo and Resolution have one shaft each. Typhoon has two with opposite signs. Retain the northern reflection shader. |
| [#394](https://github.com/bpuryear/abyss-hunters/pull/394) `1a5e9f3b` | Udaloy I has two AK-100s, Sovremenny two AK-130s. Each adds four outboard AK-630s. |
| [#396](https://github.com/bpuryear/abyss-hunters/pull/396) `71f0e677` | Perry has a Mk 75 and Phalanx. Spruance has two Mk 45s and two Phalanx mounts. Missile launchers are fixed on both. |
| [#398](https://github.com/bpuryear/abyss-hunters/pull/398) `0a05159a` | Includes #394 and #396 by ancestry. Glasgow has a Mk 8 and Sea Dart, Broadsword two Sea Wolf launchers. Both have two twin light guns. The exact light gun refit date remains uncertain. |
| [#405](https://github.com/bpuryear/abyss-hunters/pull/405) `6cf08418` | Includes #218. CG-47 has two Mk 45s, two Mk 26s and a U.S. ensign. The cloth and all four bearings run on the same hull. |

These six art PRs are inputs to a review build. No combined production commit exists here. The [63-row inventory](evidence/fleet-review/audit.json) uses the model suffix of each `transit-…` selection. The 28 static rows have no local moving parts in this register. All hulls still follow the ocean pose. Build owns the live integration, encounters and combat cues. Art owns the rigs, material flags and Blender sources.

### Inspect the packed assets

Open the generated Fleet-Studio.html in a WebGL2 browser. Select a ship, then a station below the viewport. Drag to orbit, right-drag to pan or scroll to zoom. Pause and scrub the 24-second timeline. The range menu applies the corresponding detail rules at any camera distance. Damage calls the game's material and motion hooks with loss 1. The viewer has its own lights and cameras. It omits the sea, encounter logic and firing.

![Inspection views of the forward Mk 45 and Mk 26, ensign, Perry Phalanx, Udaloy AK-630 and Typhoon port screw](evidence/fleet-review/studio.webp)

All 63 selections opened in offline Chromium. Each exposed Profile, Quarter and one preset per animated part. An independent review caught a cropped ensign. The revised camera looks across the fabric toward its midpoint. At 8.40 s the forward Mk 45 holds its elevation through the middle distance band. Economy and damage return it to rest, even while paused. A 390 × 844 check covered the forward gun. No individual visual sign-off is implied by the button counts.

### Motion contract

* The hull mesh is Y up with the bow toward −Z. Apply the wave pose once. Sample the local hooks at patrol time plus the display fraction. High uses near hull geometry inside 650 m. Photo uses High even when entered from Economy. Deck detail also overrides the hull gate for a focused pinned ship.
* Cloth uses `animate(t)` and a two-second morph clip. The attachment remains fixed. Hiding cloth suppresses sampling. Showing it again seeks to patrol time. No separate damaged cloth exists.
* Screws use `animateDeck(t,speed,storm,near,loss)` and an eight-second loop around Z. Speed supplies direction and stop. The 30 deck assemblies use the same callback for a twelve-second ambient cycle. Rotate in the house frame about X for centreline elevation or Z outboard, then train around Y. Neither hook fires a round or selects a target.
* High enables these two rigid rigs inside 900 m, so a reduced hull can still be moving between 650 and 900 m. Economy, loss or leaving the near gate returns the assemblies to rest. No second writer can claim a screw or mount on these source records. Test loss via the model hook. The observation drill has no damage event for these Transit subjects.

### Art review

* **Type 42** had the strongest identity in the independent read. D88, director domes, Sea Dart and the forward gun survive the beam view. Economy softens the launcher and the mast looks sparse. A successful vertex check does not establish that viewers can see small gun movements at patrol range.
* **Ticonderoga** now has the split after deck, mainmast between the stacks and separate guns and twin-arm launchers. Compare the [9 April 1983 port bow, DN-SC-84-10077](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_underway_off_Puerto_Rico_on_9_April_1983_%286379851%29.jpg) and [1 March 1985 starboard quarter, DN-ST-86-02427](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_1985.jpg). The 1987 fit remains an interpretation. The foremast photo favors the flag over the weapons. Use the independent station views to assess the latter.
* **Typhoon** retains the wide hull and long foredeck. The missile hatch pattern fades in Economy. Try a higher quarter for the deck, then a submerged stern view for shaft motion. The patrol draw contains the spinning vertices even when the water obscures the screws.
* **Perry and Spruance** have recognizable armament. An independent reader struggled to see the air search antennas at broadside. Check their mesh, domes and yardarm profiles from the quarter before adding geometry.
* **Nimitz class** carries 69, the number of Eisenhower. The empty flight deck and sparse island dominate the current read. For a future CVN-68 variant, compare the [port side off Norway, 1986](https://commons.wikimedia.org/wiki/File:USS_Nimitz_off_Norway_1986.jpg) and [February 1987 starboard image](https://catalog.archives.gov/id/6422416). The stepped bridge, separate aft tower, elevator recesses and AA shelves merit individual review.

## Verification

Kite passed chart, High, Economy, routine passage and recall in the same offline build. The [Ticonderoga detail photo](evidence/fleet-review/detail.jpg) checks the other side of the shared camera change.

Main passed 1,976 tests. The review build passed 2,070. Both production and offline builds passed. Offline HTML grew from 16,525,623 to 24,186,776 bytes. The compressed ocean chunk grew from 7.15 MB to 12.63 MB. Reconsider when the register is loaded before enlarging it again.

[Export comparison](evidence/fleet-review/parity.txt) · Blender 4.3.2 rebuilt all 35 animated variants in separate source directories. Repacking reproduced the combined register and pennant clip byte for byte. The GLB comparison sampled cloth at 65 times (385 for CG-47), screws at 193 and batteries at 289. CG-47 also cleared the Blender overlap check at 289 frames. Maximum position differences were below 0.000006 m for cloth, 0.000009 m for screws and 0.000005 m for batteries. These are animation differences between representations, independent of historical accuracy. The extra test reconstructs the axes in Three, checks independent instances, shader flags, suspension, loss and re-entry from rest.

| Component | Active CPU μs per ship | Changed attribute bytes | Near / far draws |
|---|---:|---:|---:|
| Pennant only | 10.1–18.6 | 3,840 | 2 / 1 |
| Shaft group | 9.1–35.2 | 17,046–45,594 | 1 / 1 |
| Battery only | 122.1–235.2 | 123,750–348,318 | 1 / 1 |
| CG-47 combined | 121.4 | 132,000 | 2 / 1 |
| Static | — | 0 | 1 / 1 |

Ranges span ship medians from 11 batches of 16 samples after two warmups in Node 24.22.3. Quiet repeats check attribute versions. Draw estimates count single-material visible meshes, including the flag. Upload estimates count affected position and normal ranges. Inventory mesh bytes count unique attribute and index buffers, excluding animation rest copies and renderer allocations. Chromium uses SwiftShader here. Sustained native GPU and M2 frame time, actual driver uploads, in-combat damage, shadows, sound continuity and trials on the remaining 51 ships stay open.

[Patrol draw log](evidence/fleet-review/patrol.txt) · Chromium 156 at 1440 × 900. Twelve subjects covered the seven battery ships, four screw ships and Nimitz. Hashes exclude world movement. High sampled the six escorts at 4 s, CG-47 at 3 s and all others at 1 s. Broadside, return and restored High preserved the poses. Economy stowed all rigid groups and hid both flags. Both Photo angles restored High for the flag ships. The journal stayed identical. Live versus restored ship centres differed by 4.72–7.80 m because `poseBuffer` drops the preceding interpolation sample on restore. High and Economy restored positions matched. The slight jump remains visible in a frame comparison.

On paused High at 3 s, zoom out to the limit and resize the viewport. CG-47 at 908 × 960 measured 746 m. All eight moving ranges retained the active pose on the reduced hull and the flag disappeared. At 680 × 960 and 1,162 m the same eight ranges returned to rest. Returning to 1440 × 900 and 441 m restored the exact active pose and flag. Each `distantMounts` pair in the inventory counts reduced triangles in the bearing and elevating section respectively. All 30 pairs retain both sections.

The overlapping-shot replay also passed both Evade and Continue through the restored outbound camera and impact at 03:03. In the helicopter replay the rotor tips clear the waterline. The close nose remains faceted and the glazing reads dark. A static frame cannot establish wash continuity.

### Compatibility follow-up

With only the preview base advanced to `776fb4685b80cf3719e22f10d8fd4be91f38b88c`, 2,071 tests, offline bundling, both overlapping-shot outcomes and the CG-47 patrol passed. The 12-ship evidence remains pinned to `228447b3`. The later check did not repeat the 11 other patrols or the Blender export.

## Reproduce

Use an ordinary Git checkout with history, Node 24, tar, Chromium and Blender 4.3.2. Check the pinned commits in the preview script before running. The directory must be new and outside the checkout. The script links its dependencies from the checkout and leaves the Blender exports in the preview directory. Omit `--blender` to test the packed assets alone.

```sh
npm ci
git fetch --no-tags origin main pull/405/head pull/393/head pull/398/head
work=$(mktemp -d)
node tools/fleet-preview.mjs "$work/play" --blender
(cd "$work/play" && npm test && npm run build && npm run offline)
node tools/fleet-rig-audit.mjs "$work/play" > "$work/audit.json"
node tools/fleet-studio.mjs "$work/play" "$work/Fleet-Studio.html"
node tools/fleet-studio-check.mjs "$work/Fleet-Studio.html" "$work/audit.json" "$work/studio"
node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/stills" \
  udaloy sovremenny type42 type22 perry spruance ticonderoga nimitz typhoon resolution kilo alfa
(cd "$work/play" && OUT="$work/overlap" node tools/incoming-overlap.mjs)
(cd "$work/play" && OUT="$work/kite" node tools/kite-live.mjs)
CLIP=1 node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/frames"
ffmpeg -framerate 8 -i "$work/frames/high-%d.jpg" -framerate 8 -i "$work/frames/economy-%d.jpg" \
  -filter_complex '[0:v][1:v]concat=n=2:v=1:a=0,format=yuv420p' -c:v libx264 \
  -crf 20 -maxrate 1500k -bufsize 1500k -movflags +faststart "$work/type42.mp4"
```

The camera patch reconciles the original deck photo code with the flight changes on the pinned base. Each Blender source uses its own version of the US escort drawing helpers. Do not replace the newer rig exporter with the older shared helper when integrating. After an upstream change, review the overlaps again before advancing the pins.
