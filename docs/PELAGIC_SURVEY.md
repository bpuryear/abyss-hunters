# Pelagic survey · North Atlantic, summer 1987

![The common minke whale, basking shark, ocean sunfish and Atlantic bluefin tuna in the underwater camera](evidence/pelagic/Survey.jpg)

This optional photography game lets players inspect four new Blender animals in motion. It gives artists a repeatable way to check what survives at normal viewing distance. The animals are separate encounters in a fictional survey. The [reference notes](evidence/pelagic/references.md) explain the visual evidence and geographic limitations. The primary patrol build, saves, wildlife admission rules and normal offline menu stay unchanged.

## Play

Run from the repository root with Node 24 and Blender 4.3.2 on PATH.

```sh
npm ci
npm run offline
GAME=dist/Abyss.html node tools/pelagic/build.mjs --blender
node tools/pelagic/check.mjs
```

Open `results/pelagic/Survey.html` or select **Pelagic survey** in `results/pelagic/Abyss-Survey.html`. The optional host uses the standard offline game. Keep edited Blender scenes outside results before regenerating them. Omit `--blender` to reuse the GLBs during lighting and camera work.

- On the first roll, photograph all four animals. Move between stations with the on-screen arrows or left and right keys. Drag or use WASD to orbit. Pinch, scroll or use + and − to zoom. Use 0 to reframe.
- Click the round shutter or press Enter with the camera focused. Space pauses swimming. H clears the instruments. The optional audio switch controls the shutter click.
- Open the logbook to revisit a species or save a 2400 × 1760 JPEG contact sheet. Retaking a photograph replaces the previous one. Photos stay in memory until you start another roll, leave the survey or reload.
- After four photos, select **Next roll · Field marks**. Follow the hints to photograph the whale from below, the shark from the front quarter, the sunfish in profile and a wider tuna school. The camera tests framing and angle. It does not classify the image.

## Art handoff

The editable scene and corresponding GLB share a stem under `results/pelagic/`. Metres, Y up, nose toward −Z in the GLB. Each scene contains one in-place swimming clip. The viewer moves subjects along curved paths and varies phase between tuna. The survey reuses the game's herring, with a separate one-draw school. No third-party reference images are distributed.

| Subject | Length | Clip | Triangles per animal | Meshes | Open issue |
|---|---:|---:|---:|---:|---|
| Common minke whale | 8 m | 3.0 s | 32,440 | 1 | The flukes lose contrast against deep water in the quarter view. |
| Basking shark | 6.8 m | 3.3 s | 31,492 | 1 | The mouth stays open. The gill ridges are still very regular. |
| Ocean sunfish | 1.65 m | 2.5 s | 28,328 | 3 | The small ring-shaped mouth looks artificial from the front. |
| Atlantic bluefin | 2.35 m | 0.9 s | 16,948 | 1 | The upper companion remains pale against the surface. |

The [geometry report](evidence/pelagic/checks.json) records 400 sampled poses, including authored keys and clip ends. All four passed bounds, normal, UV, area and animation checks. Loop endpoints matched to the reported precision. A second clean export reproduced all four GLB hashes. Blender file hashes identify the specific scene files in that run. They can vary with save metadata.

## Independent review

Compare [the first, revised and final views](evidence/pelagic/Revisions.jpg) from top to bottom. The left column shows the tuna and the right shows the whale. The poses are 1.57 seconds into each take. These are internal choices between art passes. Different camera bearings and lighting are part of the comparison. No external competitive score is implied.

| Subject | Revised side in field, later pose, quarter | Reviewer choices | Response |
|---|---|---|---|
| Basking shark | B · A · A | B · A · A | A shallower quarter view and varied gill shading made the gape clearer. |
| Bluefin | A · A · B | A · A · B | Staggered three companions and softened the eye and cheek line. The final pass moved a clipped tail away from the edge. |
| Minke | B · A · A | A · B · A | Both losses concerned contrast at the back and tail. Lowered the added haze on the final pass and restored a lower camera. |
| Sunfish | A · B · B | A · B · B | A closer view and a softer eye rim keep the texture and both fin tips readable. |

A separate critic reviewed the initial and final 1440 × 900 captures against the [Cold Waters study](COLD_VISUALS.md), [Sea Power notes](SEA_VISUALS.md) and available game imagery. The first tuna group produced an apparent second dorsal fin and a second snout. The reviewer confirmed separation in the final field and later-pose views. The default camera adapts to the subject, so these photographs alone cannot establish relative scale.

## Reproduce and measure

```sh
npm test
npm run build
node tools/pelagic/play.mjs
node tools/pelagic/capture.mjs
node tools/pelagic/film.mjs
```

Set CHROME to override /usr/bin/chromium. The film command uses FFmpeg and produces four 4-second passes at 1280 × 720, 24 fps, without a soundtrack. It renders deterministic samples. Playback rate does not measure real-time performance.

The [scene counters](evidence/pelagic/render.json) cover 12 views, including the water, marine snow and background swimmers. Frustum culling reduced submitted triangles for the default whale view from 77,508 to 61,592 and for the tuna from 112,860 to 90,370. All 12 scene JPEGs and the camera overlay capture matched byte for byte. The comparison used Linux Chromium with SwiftShader. Hardware frame pacing remains unmeasured.

The [offline play report](evidence/pelagic/play.json) records both rolls at 1440 × 900 in Linux Chromium 156, including a rejected framing attempt, a retake and the 2400 × 1760 contact sheet. The optional 0.218 host opened and closed the survey at desktop size and in 390 × 844 touch emulation. Keyboard focus returned to the launch button. No page errors or unexpected network requests occurred. Some unrelated home menu labels clip at phone width. All 1,107 tests and the production build passed on the branch based on `5039d7e`.

## Follow-up review

The bluefin now uses the linear branch of the sRGB transfer function for dark channels. Comparing the new export to `3c06486` found 1,215 changed vertex colors among 10,125. All bytes outside the color buffer matched. A clean second export reproduced the revised GLB. An independent review of all three matched bluefin views at 1440 × 900 found no perceptible change. The bright upper companion still lacks separation and the eye rim and gill line look sharp at a quarter angle. Scene counters were unchanged. The JPEG hashes in the culling comparison above are from before this color correction.

Orbit now accepts uppercase WASD, including Caps Lock. The second roll in the browser test alternates upper and lower case at the framing thresholds and checks both S keys undo the vertical adjustment. Both rolls, JPEG export and the desktop and touch host flows passed after the correction.

## Saved photo proportions

The [export review on #51](https://github.com/bpuryear/abyss-hunters/pull/51#issuecomment-7754515015) found that the logbook thumbnail dimensions stretched saved photos. The new rotation check caught this on e5c22d5. A 390 × 844 shot filled 763 × 660 pixels on the JPEG. Using decoded photo dimensions centers it at 305 × 660 and produces identical files when the phone rotates before saving. Left and right show the old and revised exports at the same scale.

![Original stretched photo and corrected proportions](evidence/pelagic/rotation.jpg)

The [browser check](evidence/pelagic/rotation.json) also saves a mixed roll. The second shot, taken in landscape, fills 1100 × 508 pixels. The desktop roll retains four 1056 × 660 photos on a 2400 × 1760 sheet. The tests observe the actual canvas draws and download the files. An independent reviewer checked JPEG boundaries and the rotation hashes. Use the play command above to repeat the checks in Chromium with touch emulation. A physical phone remains untested.
