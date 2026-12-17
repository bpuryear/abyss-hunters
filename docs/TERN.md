# Tern · twin AA art and searchlight tracking

The [period refit](PERIOD_MOUNTS.md) replaces the designs shown in this earlier review.

In the fleet viewer, choose **Stockholm** or **Pohjanmaa**, then **Mount → Flyby**. Play or drag Motion. The dot shows a looping cue passing the ship. Switch to **Lamp → Dusk → Flyby** to see the light sweep. Turn and Tilt take manual control. Auto resumes the original loop.

![Stockholm in the interactive viewer](evidence/tern/viewer.jpg)

In the game, use **New patrol → Custom → Coastal drill → Transit vessel** in 1987. Choose either class and encounter 5, follow Transit from Contacts, press P and choose Mount. Both ships now carry a fictional twin AA mount with recessed openings, vented shields and an independently tilting upper assembly. The two decks cleared the swept space and support checks. The installation is an art study. Historical equipment on these particular hulls remains unverified.

[Three positions in the patrol camera](evidence/tern/flyby.webp) · [Full, dim and off](evidence/tern/power.webp) · [960 × 600](evidence/tern/compact.json) · [1440 × 900](evidence/tern/wide.json)

## Integration for Build

The same runtime rig accepts a moving point in the ship's local artwork coordinates. Pass a vector with finite x, y and z using Y up and bow toward negative Z. Use the local coordinate system of the anchors in models/anchors.json.

```js
model.userData.animate(time, {track: localPoint})
```

The lamp turns from its own pivot and the rotating housing and upper piece use theirs. Each channel respects the existing range, damage state and distance cutoff. A cue passing directly behind a fitting eases it toward neutral to prevent a jump across the travel stops. For a custom pose, normalized turn, lift or lampTurn overrides that individual channel. Omit track to resume the normal loop. This is direct posing. The caller supplies a smooth point and controls transitions.

The viewer generates a synthetic pass. TRACK_CHECK injects three positions into the paused patrol renderer at the same game time. Ordinary patrols still use idle motion. No aircraft selection, firing, damage resolution, save or ocean.js changes. Build owns the connection to live gameplay events under [#215](https://github.com/bpuryear/abyss-hunters/issues/215).

## Review

- An independent art reviewer flagged rigging beside Stockholm's base. The [camera sweep](evidence/tern/angles.jpg) shows five views of the same three poses. The third row clears the pole and separates the two mouths.
- Switching from Flyby to Auto originally left the dot at its last position. The reset now restores the full image. A second review caught a disabled button that still looked active and a visible control in the fallback view. The viewer hides it in fallback and dims it without power.
- The two new meshes use 736 and 1,060 triangles. The shared plinth adds 396. Including the lamp, each ship's opaque fittings draw uses 3,088 triangles. The light shaft adds 34. Both vessels retain four near draws and two distant draws. Stockholm now uses 18,708 near triangles and 9,286 far. Pohjanmaa uses 23,900 and 8,649. Distant totals are unchanged.
- [Checks and fingerprints](evidence/tern/checks.json) cover both rigs, clear deck contact, zoom return and restored patrols. The upper assembly passed 17 lift samples against its clearance bound. Blender exports replayed 288 frames each with maximum transform difference under 0.000001. At 960 × 600 the initial camera left at least 25 px between the mount and the frame or controls. Both ships recovered the original full-power image hash after cycling condition.
- All 129 optional surface ships accepted a lamp cue. The 58 two-axis mounts followed three in-range test positions each. The viewer cycled 174 entries including four additional single-axis fittings. Dated historical validation and [hardware timing](evidence/tern/native.json) remain open. Chromium used SwiftShader. The production build with main 623bc99c gave a bundle size warning and all 2,320 tests passed.

## Reproduce

Use the repository dependencies and Blender 4.3.2. For the fleet viewer supply the model directory from the [Baltic build](BALTIC_NORTH.md#reproduce) and its thumbnails.

```sh
mkdir -p results/parts
for id in puffin bison petrel loon auk orca tern; do
  blender -b --factory-startup -t 1 --python-exit-code 1 -P "tools/wave3/$id.py" -- results/parts
done
node tools/pack-deck-pair.mjs results/parts
node tools/outfit-anchors.mjs
node tools/deck-contact.mjs > results/contact.csv
node tools/fleet-mounts.mjs results/rigs stockholm pohjanmaa
npm test
npm run build
npm run offline
TRACK_CHECK=1 CONDITION=1 OUT=results/small node tools/mount-patrol.mjs stockholm pohjanmaa
TRACK_CHECK=1 CONDITION=1 WIDE=1 OUT=results/wide node tools/mount-patrol.mjs stockholm pohjanmaa
OUT=results/zoom node tools/zoom.mjs stockholm pohjanmaa
node tools/transit-restore.mjs stockholm pohjanmaa
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-gpu.mjs stockholm pohjanmaa
```
