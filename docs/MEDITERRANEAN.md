# Mediterranean steam, 1917

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [All 108 ships](evidence/med108/cost.csv) · [Mesh and motion measurements](evidence/med108/checks.json) · [Zoom samples](evidence/med108/zoom.json) · [Pacific studies](PACIFIC_STUDIES.md)

In **Custom → Coastal drill → Transit vessel**, select Conte di Cavour, Courbet or Tegetthoff. Follow **Transit** in Contacts. Enter Photo, choose Broadside, then Deck detail. Keep the angle and let the clock run. Press Home to return to Sable and V to check the chart. The three crossings are optional. No ordinary actor assignments change. Exact dates, national assignments and the service of individual ships in the current scenario remain unverified, so these studies stay out of scheduled traffic.

![Three 1917 ships in Coastal drill at the same resolution, with their working decks](evidence/med108/patrol.webp)

## Reading the ships at sea

* **Conte di Cavour** has two widely spaced funnels. The launch swings outboard between them. Look for the two-tone gunwale, life ring, staggered casks and four turning ventilation cowls. The whole launch and supports move as one rigid assembly. The boat tilts with the davits.
* **Courbet** has a close pair of forward funnels and an isolated third aft. The stair landing, baskets and linen give the high side a human scale. Six pieces of laundry move on overlapping three- and four-second cycles. Each pivots at the line. The folds are modelled, with no cloth simulation.
* **Tegetthoff** has the shortest, broadest-looking hull, two close funnels and a braced gantry. A slung timber bundle travels six metres between the drums. The two drums turn at different speeds. The viewer places all three studies together under 1917 and starts with Cavour and Courbet for comparison.

Each stack starts at a measured rim on the mesh. Twenty camera-facing quads per stack form a single transparent batch per vessel. They rise and drift aft in model space on a six-second loop. Phase comes from the same time value as the deck gear, so a seek requires no particle history. Smoke fades over 415–640 m in the perspective view and disappears with close detail. The orthographic viewer keeps it visible. The effect is decorative. It does not track world wind, load or sea state. Smoke is rendered by the game and the viewer, absent from the exported Blender and glTF animations.

## Critique and revision

![Initial detail cameras at left, blinded study candidates at right](evidence/med108/review.webp)

Two independent AI reviewers picked the revision on all six broadside decisions and five of six detail decisions. In the vertical comparisons the new version was below for Cavour and above for Courbet and Tegetthoff. The review plate rearranges them for reading. The images compare overall changes to geometry, paint, framing and smoke. They cannot isolate the contribution of one effect.

Both judges preferred Cavour’s cargo and Courbet’s visible staircase. They split on the Tegetthoff close-up. One saw improved supports, while the other lost the gap below the timber against stacked cases. After the blind test we moved those cases apart, widened the camera and finished the gantry braces. We also staggered Cavour’s casks, moved Courbet’s stores, darkened the timber and split the planks near deck activity into shorter faces so Blender could bake local shading into their vertices. The patrol plate shows the final pass. There is still no moving shadow beneath the suspended loads. Bright foreground waves and thin rigging can reduce the perceived size of the ships. Human preference and historical review remain open.

## Evidence and limits

The nominal envelopes below are modelling choices. Each Blender silhouette is an original interpretation. Three researchers checked historical lists and archives. None verified a dated pre-1920 photograph of the named ship. The sources establish period context only. No reference imagery is bundled.

| Ship | Nominal dimensions | Historical basis and gaps |
|---|---|---|
| Conte di Cavour | 176.1 × 28 m | [Contemporary roster](https://github.com/GITenberg/The-Story-of-the-Great-War-Volume-3--13-History-of-the-European-War-from-Official-Sources_29265/blob/master/29265.txt#L6548-L6550) groups three sisters under 1914. [Secondary data](https://github.com/BigDaMa/raha/blob/7be1334b8c7bbdac3f47ef514fb3e1e8c5fc181c/supplementaries/knowledge-base/shipCompleted.rel.txt#L184) dates completion to April 1915. This study imagines the early ship before reconstruction. |
| Courbet | 166 × 27 m | [Hurd](https://github.com/GITenberg/The-Fleets-at-War_54275/blob/827b3c245b71cfd313b1fceceb8a715a21f6dc82/54275-0.txt#L5603-L5615) lists Courbet and Jean Bart in 1913. The [Corfu image](https://raw.githubusercontent.com/GITenberg/Our-Navy-at-war_63596/96f7340e50e8369f2bba8639cb3b5dc3cf509bec/63596-h/images/illo202.jpg) shows coastal terrain. Its [caption](https://github.com/GITenberg/Our-Navy-at-war_63596/blob/96f7340e50e8369f2bba8639cb3b5dc3cf509bec/63596-0.txt#L7481-L7484) gives no evidence of Courbet’s presence. |
| Tegetthoff | 152.2 × 27.3 m | [Hurd](https://github.com/GITenberg/The-Fleets-at-War_54275/blob/827b3c245b71cfd313b1fceceb8a715a21f6dc82/54275-0.txt#L5945-L5955) lists 1914. [Commissioning record](https://github.com/BigDaMa/raha/blob/7be1334b8c7bbdac3f47ef514fb3e1e8c5fc181c/supplementaries/knowledge-base/shipCommissioned.rel.txt#L3263) gives July 1913. The transfer, port setting and colours are imagined. |

## Verification

| Crossing | Total triangles near / far | Main hull near / far | Side mask overlap | Blender tracks |
|---|---:|---:|---:|---:|
| Conte di Cavour | 27,930 / 18,614 | 24,668 / 17,366 | 99.68% | 6 |
| Courbet | 26,128 / 16,974 | 23,822 / 16,866 | 99.83% | 7 |
| Tegetthoff | 26,662 / 18,640 | 24,316 / 18,212 | 99.90% | 4 |

The near budget is five draws per ship, including 80, 120 and 80 smoke triangles respectively. Distant detail uses two draws. Side masks use 2.4 pixels per metre. The zoom test monitors the main hull index count in Three’s draw callback. Divide count by three for triangles. It checks camera distance, geometry identity and restored full detail after crossing 650 m. [Native probe](evidence/med108/native.json) found no hardware WebGL 2 adapter. Software rendering verifies appearance and switching only.

No independent moving meshes crossed one another in 96 sampled poses per ship. That check excludes the fixed structure. A separate surface check found contact with fixed supports, pegs, flagstaffs and bearings. The tests cannot rule out clipping between samples. Packed motion matched the Blender exports to within 0.001 mm at 103 times per ship. The common-scale file reopened with 496 animated parts and no external dependencies.

All 42 prior yard records and 71 lamp sites stayed identical. The offline game grew by 685,047 bytes over #257 to 24,063,512. Checks cover 1,763 tests, the production and offline builds, 108 viewer entries, encounters 4 and 5 at 1440 × 900 and 960 × 600, and three save and reload trials at 1280 × 720.

## Reproduce with Blender 4.3.2 and project dependencies

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="cavour courbet tegetthoff"
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/med108.json
node tools/fleet-scorecard.mjs /tmp/med108.json
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/zoom.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
node tools/fleet-gpu.mjs $ships
```
