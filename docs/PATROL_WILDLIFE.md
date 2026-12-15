# A sense of scale in open water

Original art branch review. See [0.215 integration](WILDLIFE215.md) for revised geography, lighting, timing and draw limits.

[Issue #3](https://github.com/bpuryear/abyss-hunters/issues/3) asks when an empty stretch conveys distance and when it just looks empty. This change tests 31 cm herring and occasional white-beaked dolphins as moving reference points. It leaves heading, propulsion, contacts, collision, saves and mission state alone.

The pods and shoals move through chart space on the existing visual clock. Each species shares one instanced draw. Cull against the frustum and fade near the camera, surface, boat and seabed. Keep Economy, aerial groups and above-water views clear. Only Open ocean and the 1987 region can show dolphins. This is ambient art, with no interaction between individual animals.

## Compare at 1440 × 900

Open **Open ocean**, pause, and drag the orbit. The [comparison log](evidence/patrol-life/patrol.json) records the baseline and candidate hashes, clock, bearings and render sizes. The reference build uses main at c1dfe63. These are internal comparisons. The [Cold Waters study](COLD_VISUALS.md) informed scale and composition only.

| Before at 124° | After at 124° |
| --- | --- |
| ![Open water](evidence/patrol-life/before-balanced-304.png) | ![Dolphins and herring at the bow](evidence/patrol-life/after-balanced-304.png) |

- **Herring** · At [305°](evidence/patrol-life/after-balanced-806.png) silver flanks and darker backs give a near distance cue. At the far end of the school, tiny flashes resemble particles. The independent reviewer flagged the brightness of some fish in front of the hull. Test a softer glint in motion.
- **Dolphins** · The reduced mesh is approximately 2.62 m long. At 124° the pale flanks and curved fins are clear. A third animal crosses the frame edge. Flukes lose definition and a tail overlaps the bow in projection. The [initial pass](evidence/patrol-life/first-light-304.png) used a boat-relative light. After independent review the shader shares the moving underwater sun. The paused views cannot establish the quality of a full turn.
- Both Economy pairs at 274° and 305° are byte-identical. The standalone build grows from 6,037,214 to 6,162,722 bytes. The limits are 120 fish and 12 dolphins. The dolphin mesh uses 5,672 triangles at patrol scale and estimates the original skeletal stroke from 16 poses. No native GPU or Mac performance claim.

## Reproduce

Use the normal offline build for the baseline and save its HTML before switching branches. Rebuilding geometry is optional. The runtime reads the committed packed JSON. From the repository root with Blender 4.3.2 and Node 24, the complete check is

```sh
blender -t 2 -b --factory-startup --python-exit-code 1 -P models/atlantic/wildlife.py
blender -t 2 -b --factory-startup --python-exit-code 1 -P models/fauna/dolphin.py
node tools/shelf/bake-shoal.mjs
node tools/fauna/bake.mjs
git diff --exit-code -- models/dolphin.json models/shoal.json
npm test
npm run build
npm run offline
node tools/standalone.js
BEFORE=/path/to/main.html AFTER=dist/Abyss.html node tools/fauna/patrol.mjs
```
