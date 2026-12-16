# Deck animation across the 1987 crossings

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Condition #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Three scheduled subjects](DECK_PATROL.md)

Choose **New patrol → Custom → Coastal drill**. Pick a transit vessel such as Iroquois, Nimitz or Oliver Hazard Perry. Set encounter 5 in Advanced. Select **Transit** in Contacts, press **P** and choose **Mount**. Switch to **Deck detail** to see the existing deck activity. Escape and Home return to Sable.

The new Photo option follows a stationary point on the ship so the miniature can move within the frame. It appears for 44 optional 1987 vessels and three scheduled ships. For scheduled traffic try Transit or Tern in 4 and Transit in 5. The option disappears on Sable. The small Photo selector hook in main.js and preset in ocean.js are for Build to review with the current controls. Ship selection, contact behavior, combat and saves stay unchanged.

![Iroquois, Oliver Hazard Perry, Nimitz, Charles F. Adams, Type 42 and Kirov on patrol](evidence/fleet-motion/sample.webp)

## Art and cost

Three new Blender designs join the three from #289. All are fictional AA miniatures. Their appearance, insignia and positions are artistic choices. The [per-class scorecard](evidence/fleet-motion/checks.csv) lists every assignment, timing, triangle cost, camera margin, export and critique result.

| Design | Optional ships | Feature |
|---|---:|---|
| Auk | 14 | Stepped blue cheeks with amber stripes |
| Orca | 8 | Ivory dome and whale emblem |
| Loon | 4 | White enamel and a painted maple leaf |
| Petrel | 6 | Red belt and curved seafoam shell |
| Puffin | 6 | Pale sides and a wing badge |
| Bison | 6 | Stenciled blue panels and vents |

Each assembly has a static plinth, a turning lower piece and a tilting child. The phase and cadence derive from the class ID. The existing condition signal dims and parks the motion. Preview Turn and Tilt independently in Viewer.html. Auto releases the pose. Comparing with a single-axis model hides Tilt.

Across 44 separate selections, solid fittings total 127,068 triangles, up from 105,996. These counts include the lamp and plinth. An individual near selection uses 2,300–3,288 triangles in a single opaque draw plus the existing 34-triangle transparent effect. The fittings hide at distance. Offline HTML grew 31,876 bytes from 19,546,565 on #289 to 19,578,441. The combined game with c14905c3 is 19,664,836 bytes. Patrol captures used software WebGL in Chromium 156. Native hardware performance, especially sustained M2 frame times, remains open.

## Patrol and export checks

- The art branch passed 1,886 tests. The local combination with c14905c3 passed 2,056 after including the newly added recorder-recovery legacy fixture.
- [44 compact patrols](evidence/fleet-motion/compact.json) selected the class, checked the displayed and rendered length, inspected the actual skinned draw and hierarchy, returned to Sable, checked the paused clock on the chart and left the patrol. At the first camera distance Type 42 cleared the toolbar by only 2.1 pixels. Increasing the distance from 5.65 to 6.65 m put it at 40.1 pixels. The [final 44 frames](evidence/fleet-motion/patrol.jpg) have at least 33.2 pixels clear at 960 × 600. This measures the opening pose and excludes the separately located lamp.
- [Six 1440 × 900 patrols](evidence/fleet-motion/wide.json) cover one of each design in the combined build. The same build checked the three scheduled ships over 48 poses each at [960 × 600](evidence/fleet-motion/scheduled-small.json) and [1440 × 900](evidence/fleet-motion/scheduled-wide.json). Kelda and Sable kept the option hidden.
- [Nimitz and Perry](evidence/fleet-motion/zoom.jsonl) crossed the 650 m distance boundary and returned to the same hull geometry and draw count. The zoom log measures the original working deck separately from the miniatures.
- Each optional mounting area passed a static hull intersection check, 17 tilt samples and checks against the moving deck at 96 times. [GLB verification](evidence/fleet-motion/export.jsonl) compared every triangle corner's position and paint. The 44 exported loops match the game at all 289 samples including the endpoint. Maximum absolute transform difference was below 0.000000574.
- Viewer checks loaded all 130 entries, including 48 with mounts across all periods. The gallery tested 89 lamps and 48 mounts at day, dusk, dim and off. All returned to the same dusk image on restoring power. The 196 images outside the 44 revised pairs matched the earlier gallery byte for byte.

## Critique and revisions

Two independent reviewers saw the original and first revised viewer images in shuffled order. The [scorecard](evidence/fleet-motion/checks.csv) keys the sheets and rows. Both chose the revised miniature for 40 ships. They split on Bristol and Kashin. Both chose the old images for Bremen and Iroquois. The head-on pose made Bremen look like a face, and the rear of Iroquois hid the silhouette.

[Sheet 1](evidence/fleet-motion/sheet-1.webp) · [2](evidence/fleet-motion/sheet-2.webp) · [3](evidence/fleet-motion/sheet-3.webp) · [4](evidence/fleet-motion/sheet-4.webp) · [5](evidence/fleet-motion/sheet-5.webp) · [6](evidence/fleet-motion/sheet-6.webp) · [7](evidence/fleet-motion/sheet-7.webp) · [8](evidence/fleet-motion/sheet-8.webp)

A second pass compared twelve camera angles per subject on those four plus Long Beach, Peder Skram and Kynda. A fresh blind reviewer picked the revised angle for all seven [pairs](evidence/fleet-motion/angles.jpg), in order R, L, L, R, L, R, R. This last comparison tests framing of the same model. The base is still partially obscured on Skram, and six shared designs repeat across the roster. Human preferences, free orbit and all possible occlusions remain unmeasured.

## Reproduce

Run with project dependencies, Blender 4.3.2 and Chromium available. Set CHROME as needed. A complete fleet viewer rebuild uses the existing [animated hull files](DECK_VIEWS.md) through FLEET_MODELS. The game and Blender assembly steps use the repository's packed hulls.

```sh
out=$(mktemp -d)
for name in puffin bison petrel auk loon orca
do
  blender -b --factory-startup --python-exit-code 1 -P "tools/wave3/$name.py" -- "$out"
done
node tools/pack-deck-pair.mjs "$out"
node tools/outfit-anchors.mjs
node tools/fleet-mounts.mjs "$out/library"
npm test
npm run build
npm run offline
OUT=results/mounts node tools/mount-patrol.mjs
WIDE=1 OUT=results/wide node tools/mount-patrol.mjs nimitz perry type42 kirov iroquois adams
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/power-cycle.mjs results/gallery
node tools/fleet-viewer/check-deck.mjs results/gallery
```
