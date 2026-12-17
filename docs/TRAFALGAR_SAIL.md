# Sable’s Trafalgar sail

Start a wartime command, choose the raider encounter, then press **V** and **P**. Try the beam preset, then Low and drag around the bow. The wartime patrol uses the same player art as the 1987 Norwegian Sea boat. The new sail is specific to Sable. Contact models and the other three playable eras retain their previous fittings.

![Matched waterline crops with the old bridge to the left and Sable’s revised sail to the right](evidence/trafalgar-sail/pair.webp)

[Patrol view](evidence/trafalgar-sail/release.webp) · [Blender portrait](evidence/trafalgar-sail/portrait.webp) · [Bridge detail](evidence/trafalgar-sail/bridge.webp)

## Sources and interpretation

- [HMS Turbulent, 1985 and 1988](https://www.maritimequest.com/warship_directory/great_britain/submarines/pages/turbulent_s87_page_1.htm) shows the low seam, continuous sides and rounded leading edge. Look at the 1988 ice view from astern.
- [MAIB report on the 1990 Antares incident, Figure 3](https://assets.publishing.service.gov.uk/media/54c1127c40f0b6158d00001b/MAIBReport_AntaresHMSTrenchant-1992.pdf#page=43) gives a Ministry of Defence class profile with a small projection halfway up the trailing edge. Printed page 7 describes a transducer on the back of the fin. The photograph leaves the fitting unlabelled.
- [Turbulent, July 1993](https://commons.wikimedia.org/wiki/File:HMS_Turbulent_S87.jpg) informed the steep brow and forward panel recesses.
- [Triumph, 2002](https://commons.wikimedia.org/wiki/File:HMS_Triumph_1.jpg) and [Trenchant, 2018](https://commons.wikimedia.org/wiki/File:HMS_Trenchant_%28S91%29_at_the_U.S._Naval_Submarine_Base_New_London_on_14_April_2018_%28180414-N-LW591-053%29.JPG) informed the charcoal tile variation and small nameboard. [Trenchant from above, 2017](https://commons.wikimedia.org/wiki/File:Royal_Navy_Trafalgar-class_submarine_HMS_Trenchant_%28S91%29.jpg) informed the two open wells and aft cover.

The dimensions, tile spacing, bridge openings and mast arrangement are artistic estimates for fictional Sable. Later sister ships can differ from an individual 1980s boat. Five short marks suggest the nameboard at game scale. The game generates the tile finish in the shader. Blender and GLB carry the geometry, vertex paint and mast animation. No reference pixels ship.

## Critique and changes

Two independent GPT-6.3 reviewers saw masked pairs. The labels swapped between the patrol and waterline pairs. Scores below are subjective and cover the first pass only. Each cell links to a capture. The first two rows use the actual wartime game at 1440 × 900. The waterline camera is a renderer probe at 1600 × 900. Beam and waterline images are matching crops.

| View | Original, scores out of 10 | First pass, scores out of 10 | Revised |
| --- | --- | --- | --- |
| Beam | [5 / 4](evidence/trafalgar-sail/beam-before.webp) | [8 / 8](evidence/trafalgar-sail/beam-trial.webp) | [Beam](evidence/trafalgar-sail/beam-release.webp) |
| Bow quarter | [5 / 3](evidence/trafalgar-sail/before.webp) | [8.5 / 8.5](evidence/trafalgar-sail/trial.webp) | [Quarter](evidence/trafalgar-sail/release.webp) |
| Waterline | [4 / 3](evidence/trafalgar-sail/low-before.webp) | [7 / 7.5](evidence/trafalgar-sail/low-trial.webp) | [Waterline](evidence/trafalgar-sail/low-release.webp) |

Both reviewers preferred the taper and curved nose. Both spotted flat front panels and facets. The next pass cut the panels into the shell, smoothed the wall normals and seated the aft cover on the sloping crown. A third blinded reviewer preferred the revision in the studio and at water level, with little difference at quarter range. They flagged the missing aft projection. The final pass added it, corrected a 2 cm mast overshoot and closed a gap under each forward shoulder. The upper recess still casts a hard angular shadow and tile courses look regular up close.

## Verification against e618d2fb

[Camera poses, journal hashes, submissions and original JPEG hashes](evidence/trafalgar-sail/checks.json) · [Side stowed](evidence/trafalgar-sail/side-stowed.webp) · [Raised](evidence/trafalgar-sail/side-raised.webp) · [Waterline stowed](evidence/trafalgar-sail/waterline-stowed.webp) · [Raised](evidence/trafalgar-sail/waterline-raised.webp)

- Rigid and patrol geometry stay at 4,092 and 8,412 triangles. The player mesh uses one draw. Hidden caps and a buried band on the stern paid for the extra detail. The offline build grew by 3,724 bytes.
- Wartime exterior, Photo, return and reload match at 1440 × 900 and 960 × 600. Coastal drill advances four seconds from 036° to 044° at 38 m. Chromium uses software WebGL here. Draw counts provide no native GPU timing.
- The [lens travel](MAST_ART.md) and all six camera poses match. Blender 4.3.2 export and Three.js playback check nine mast poses. The other three GLBs match the originals byte for byte.
- The geometry tests cast rays at the bridge floors, roof, hatch, footing, fairing and brow. Existing tests guard the full hull envelope, lens travel and independent grounding deformation.

Run with Node 24, Chromium and Blender 4.3 on PATH. Set CHROME for a nonstandard Chromium path. For matched baselines use the same patrol tool with BUILD pointing to the older offline file. Export and capture the older models from the older checkout.

```sh
npm test
npm run build
npm run offline
OUT=results/raider node tools/sail-patrol.mjs
SMALL=1 OUT=results/laptop node tools/sail-patrol.mjs
YEAR=1987 DRAWS=1 OUT=results/turn BUILD=dist/Abyss.html node tools/bridge-patrol.mjs
OUT=results/mast node tools/mast-capture.mjs 1987
node tools/mast-export.mjs results/studio
blender -b results/studio/Trafalgar-1987.blend --python-exit-code 1 -P tools/sail-portrait.py -- results/studio
DETAIL=1 blender -b results/studio/Trafalgar-1987.blend --python-exit-code 1 -P tools/sail-portrait.py -- results/studio
```

## Integration with the wartime helm

Build paired [Art’s #364](https://github.com/bpuryear/abyss-hunters/pull/364) with 0d6d003 after the Watch changes. The standalone game grew by 3,722 bytes from 11,106,146 to 11,109,868 bytes. No model files were edited during integration.

| View and masked labels | Original | Art revision | Independent reading |
| --- | --- | --- | --- |
| Exterior | [L](evidence/trafalgar-sail/integration/before-patrol.jpg) | [R](evidence/trafalgar-sail/integration/after-patrol.jpg) | R. The rounded sail and recesses belong to the hull. Lower hull and stern are difficult to read. |
| Beam | [R](evidence/trafalgar-sail/integration/before-beam.jpg) | [L](evidence/trafalgar-sail/integration/after-beam.jpg) | R, narrowly. The earlier stripes and bridge gave more scale and identity, though the stripes distracted from the hull. |
| Bow quarter | [L](evidence/trafalgar-sail/integration/before-quarter.jpg) | [R](evidence/trafalgar-sail/integration/after-quarter.jpg) | R. The old sail looks like a box. The revised openings are hard to see, the join is abrupt and the bow has little room. |

Each pair went to a different Astra 6.3 reviewer without version labels. These are internal comparisons of Sable at 1440×900. We retained the period profile given the stronger exterior and quarter readings and the documented references. Art should consider how the boat reads broadside and the contrast at the stern. These results do not establish a genre win.

In each run, start Reid on Intercept Kelda, inspect Exterior, enter Photo, zoom Beam, drag and zoom Low, leave Photo, switch to Chart, save, reload and return to Exterior. Both versions produced the same journal hash. All ten paired camera positions matched. Each view submitted one hull draw of 8,412 triangles. The offline tests used Chromium software WebGL with a controlled clock. They establish neither native frame rate nor shader cost on an M2.

- 1440×900 at 120% · [Before](evidence/trafalgar-sail/integration/before-1440.json) and [after](evidence/trafalgar-sail/integration/after-1440.json). Run `SCALE=120 OUT=results/sail-1440 node tools/sail-patrol.mjs`.
- 1920×1080 at 100% · [Before](evidence/trafalgar-sail/integration/before-1920.json) and [after](evidence/trafalgar-sail/integration/after-1920.json). Run `DESKTOP=1 OUT=results/sail-1920 node tools/sail-patrol.mjs`. Set BUILD to the 0d6d003 offline HTML and use separate OUT directories for the baseline.
- 1600×900 Coastal drill · [Before](evidence/trafalgar-sail/integration/turn-before.json) and [after](evidence/trafalgar-sail/integration/turn-after.json). With Photo closed Sable turned from 036° to 044° over four simulation seconds at 38 m. Submitted draw and triangle counts matched for each sample, including the cached paused frame. All 1,801 automated tests passed.
