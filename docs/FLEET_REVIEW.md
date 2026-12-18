# Transit fleet review

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). The isolated build offers **63 Transit choices** in Coastal drill, including 45 from 1987 and six each from 1917, 1943 and 1944. These ships cross the patrol area under observation. Sable remains under player control. Main has 38 choices at the tested revision.

Choose New patrol → Custom → Coastal drill. Select Type 42, Ticonderoga or Typhoon as Transit vessel. Under Advanced set encounter 4. Launch, open Contacts and follow Transit. Watch the first four seconds on High. Press P for Broadside and use Deck detail on Ticonderoga. Escape returns to the exterior and Home returns to Sable.

[Type 42 in motion](evidence/fleet-review/type42.mp4) · First four seconds High, then the same four seconds Economy, sampled at 8 fps. The grid shows High in play, High in Photo and Economy on reload from left to right.

![Type 42, Ticonderoga and Typhoon in three patrol views](evidence/fleet-review/patrol.webp)

## Build handoff

| Source | Contents and limits |
|---|---|
| Main `07e3c5a2` | Includes Kite flight watching and the revised Moss fixtures. Preserve the helicopter photo label, subject switch, preset, aim and camera cache key alongside Deck detail. |
| [#218](https://github.com/bpuryear/abyss-hunters/pull/218) `e9da9d3b` | Adds 25 ships, each with one pinned pennant. Weapons, radars, galleries, parked aircraft and covers remain static wherever present. |
| [#393](https://github.com/bpuryear/abyss-hunters/pull/393) `0e43e600` | Replaces four original entries. Alfa, Kilo and Resolution have one shaft each. Typhoon has two with opposite signs. Retain the northern reflection shader. |
| [#394](https://github.com/bpuryear/abyss-hunters/pull/394) `1a5e9f3b` | Udaloy I has two AK-100s, Sovremenny two AK-130s. Each adds four outboard AK-630s. |
| [#396](https://github.com/bpuryear/abyss-hunters/pull/396) `71f0e677` | Perry has a Mk 75 and Phalanx. Spruance has two Mk 45s and two Phalanx mounts. Missile launchers are fixed on both. |
| [#398](https://github.com/bpuryear/abyss-hunters/pull/398) `0a05159a` | Includes #394 and #396 by ancestry. Glasgow has a Mk 8 and Sea Dart, Broadsword two Sea Wolf launchers. Both have two twin light guns. The exact light gun refit date remains uncertain. |

These five art PRs are inputs to a review build. No combined production commit exists here. The [63-row inventory](evidence/fleet-review/audit.json) uses the model suffix of each `transit-…` selection. The 28 static rows have no local moving parts in this register. All hulls still follow the ocean pose. Build owns the live integration, encounters and combat cues. Art owns the rigs, material flags and Blender sources.

### Motion contract

* The hull mesh is Y up with the bow toward −Z. Apply the wave pose once. Sample the local hooks at patrol time plus the display fraction. High uses near hull geometry inside 650 m. A focused Deck detail photo overrides the hull gate for a pinned ship, even in Economy.
* Cloth uses `animate(t)` and a two-second morph clip. The attachment remains fixed. Hiding cloth suppresses sampling. Showing it again seeks to patrol time. No separate damaged cloth exists.
* Screws use `animateDeck(t,speed,storm,near,loss)` and an eight-second loop around Z. Speed supplies direction and stop. The 26 deck assemblies use the same callback for a twelve-second ambient cycle. Rotate in the house frame about X for centreline elevation or Z outboard, then train around Y. Neither hook fires a round or selects a target.
* High enables these two rigid rigs inside 900 m, so a reduced hull can still be moving between 650 and 900 m. Economy, loss or leaving the near gate returns the assemblies to rest. No second writer can claim a screw or mount on these source records. Test loss via the model hook. The observation drill has no damage event for these three witnesses.

### Art review

* **Type 42** had the strongest identity in the independent read. D88, director domes, Sea Dart and the forward gun survive the beam view. Economy softens the launcher and the mast looks sparse. A successful vertex check does not establish that viewers can see small gun movements at patrol range.
* **Ticonderoga** needs a silhouette correction before historical sign-off. Compare the [9 April 1983 port bow, DN-SC-84-10077](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_underway_off_Puerto_Rico_on_9_April_1983_%286379851%29.jpg) and [1 March 1985 starboard quarter, DN-ST-86-02427](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_1985.jpg). The mainmast should dominate between the stacks. Separate the end guns from the inboard twin-arm launchers, lower the after gun platform and correct the array faces. The current four generic covers cannot identify the early fit. Keep the pennant pin and recheck the tight stern margin.
* **Typhoon** retains the wide hull and long foredeck. The missile hatch pattern fades in Economy. Try a higher quarter for the deck, then a submerged stern view for shaft motion. The patrol draw contains the spinning vertices even when the water obscures the screws.

## Verification

Kite passed chart, High, Economy, routine passage and recall in the same offline build. The [Ticonderoga detail photo](evidence/fleet-review/detail.jpg) checks the other side of the shared camera change.

Main passed 1,965 tests. The review build passed 2,057 including the 175 focused register, reload and rig tests. Both production builds passed. The compressed ocean chunk grew from 7.15 MB to 12.52 MB. Reconsider when the register is loaded before enlarging it again.

[Export comparison](evidence/fleet-review/parity.txt) · Blender 4.3.2 rebuilt all 35 animated variants in separate source directories. Repacking reproduced the combined register and pennant clip byte for byte. The GLB comparison sampled cloth at 65 times, screws at 193 and batteries at 289. Maximum position differences were below 0.000001 m for cloth, 0.000009 m for screws and 0.000005 m for batteries. These are animation differences between representations, independent of historical accuracy. The extra test reconstructs the axes in Three, checks independent instances, shader flags, suspension, loss and re-entry from rest.

| Component | Active CPU μs per ship | Changed attribute bytes | Near / far draws |
|---|---:|---:|---:|
| Pennant | 9.6–29.1 | 3,840 | 2 / 1 |
| Shaft group | 8.3–36.4 | 17,046–45,594 | 1 / 1 |
| Battery group | 144.0–254.2 | 123,750–348,318 | 1 / 1 |
| Static | — | 0 | 1 / 1 |

Ranges span ship medians from 11 batches of 16 samples after two warmups in Node 24.22.3. Quiet repeats check attribute versions. Draw estimates count single-material visible meshes, including the flag. Upload estimates count affected position and normal ranges. Inventory mesh bytes count unique attribute and index buffers, excluding animation rest copies and renderer allocations. Chromium uses SwiftShader here. Sustained native GPU and M2 frame time, actual driver uploads, in-combat damage, shadows, sound continuity and trials on the remaining 60 ships stay open.

[Patrol draw log](evidence/fleet-review/patrol.txt) · Chromium 156, 1440 × 900, High and Economy. Vertex hashes exclude world movement. High sampled the cloth at 1 s, both screws at 1 s and all eight Type 42 house and barrel ranges at 4 s. Photo, return and restored High preserved those poses. Restored Economy stowed both rigid groups and hid cloth outside Deck detail. The simulation journal stayed identical. Live versus restored ship centres differed by 6.07–6.77 m because `poseBuffer` drops the preceding interpolation sample on restore. High and Economy restored positions matched. The slight jump remains visible in a frame comparison.

## Reproduce

Use an ordinary Git checkout with history, Node 24, tar, Chromium and Blender 4.3.2. Check the pinned commits in the preview script before running. The directory must be new and outside the checkout. The script links its dependencies from the checkout and leaves the Blender exports in the preview directory. Omit `--blender` to test the packed assets alone.

```sh
npm ci
git fetch --no-tags origin pull/218/head pull/393/head pull/398/head
work=$(mktemp -d)
node tools/fleet-preview.mjs "$work/play" --blender
(cd "$work/play" && npm test && npm run build && npm run offline)
node tools/fleet-rig-audit.mjs "$work/play" > "$work/audit.json"
node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/stills"
(cd "$work/play" && OUT="$work/kite" node tools/kite-live.mjs)
CLIP=1 node tools/fleet-patrol.mjs "$work/play/dist/Abyss.html" "$work/frames"
ffmpeg -framerate 8 -i "$work/frames/high-%d.jpg" -framerate 8 -i "$work/frames/economy-%d.jpg" \
  -filter_complex '[0:v][1:v]concat=n=2:v=1:a=0,format=yuv420p' -c:v libx264 \
  -crf 20 -maxrate 1500k -bufsize 1500k -movflags +faststart "$work/type42.mp4"
```

The camera patch reconciles the original deck photo code with the flight changes on the pinned base. Each Blender source uses its own version of the US escort drawing helpers. Do not replace the newer rig exporter with the older shared helper when integrating. After an upstream change, review the overlaps again before advancing the pins.
