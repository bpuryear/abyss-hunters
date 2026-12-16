# Four Atlantic crossings

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [All 102 ships](evidence/atlantic102/cost.csv) · [Hull and motion checks](evidence/atlantic102/checks.json) · [Previous two](NORWEGIAN_PAIR.md)

Choose **Coastal drill → Transit vessel** in the custom planner. Follow **Transit** from Contacts. In Photo, switch from Quarter to Deck detail, keep the camera angle and let the clock run. Press Home to return to Sable and V to check the chart. These are optional crossings. They leave the ordinary schedule and captain campaign unchanged.

![Whidbey Island, Black Swan, Bogue and U-175 in Coastal drill, quarter and deck views](evidence/atlantic102/patrol.webp)

## What to look for

The offline viewer starts with **Whidbey Island**. Choose Compare to place Newport alongside at the same scale. Look for the forward block, open waist and squared stern. Two cranes carry slatted cases above the boats on staggered cycles. The white roof rails, fenders and coiled lines help show scale. The shared searchlight can be inspected at dusk.

Choose 1943 for the other studies. Compare **Black Swan** with River. The raised foredeck, pale angular paint and separated masts distinguish the sloop. The aft derrick swings a netted load over a timber hatch. **Bogue** carries parked aircraft on a short overhanging flight deck. Its two lifts travel at different times. The aft aircraft, wheel chocks and shaded deck ride the same moving platform. Compare **U-175** with Type VIIC. Follow the longer foredeck past the open bridge to the folding rails and rotating capstan.

## Art evidence and limits

These are original Blender interpretations. Length and beam set a nominal hull envelope. The dated outfits, paint, dimensions and local assignments require further confirmation. The photographic archive requests for the three 1943 subjects returned HTTP 403. We used text sources and the existing in-game comparisons for those three. No reference images are bundled.

| Study | Nominal length × beam | What the reference supports |
|---|---|---|
| Whidbey Island, 1987 | 185.8 × 25.6 m | [Undated photograph](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/us/navy/amphibious/ships/image5.jpg) for profile and number 41. The [caption](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/content/nato/us/navy/amphibious/ships/body.md#L139-L150) belongs to a fictional scenario. A [secondary commissioning record](https://github.com/BigDaMa/raha/blob/7be1334b8c7bbdac3f47ef514fb3e1e8c5fc181c/supplementaries/knowledge-base/shipCommissioned.rel.txt#L3039) dates service to 1985. |
| Black Swan, 1943 | 91.3 × 11.43 m | [Historical compilation](https://raw.githubusercontent.com/tspader/uboats/b8be07574dea1f94f4d0a946a6b69ab8f7c3d84c/uboats.csv), Boat ID 124, names the sloop west of Porto in April. |
| Bogue, 1943 | 151 × 21.2 m | The same compilation, Boat ID 569, mentions aircraft east of Newfoundland in May. The carrier’s presence in the area is inferred. |
| U-175, 1943 | 76.76 × 6.76 m | [Subtype index](https://raw.githubusercontent.com/kadenhendron/uboat-data/c2d3966e9816a4e203a0d2699f887cb30abf2dc8/data/uboat-data.csv) and Boat ID 175 in the compilation. A deck study of the boat before its loss on 17 April. |

## Review and corrections

![Initial detail views on the left and second pass on the right](evidence/atlantic102/review.webp)

Two independent AI judges chose the revision on all four blinded pairs. In the original vertical comparisons Black Swan and Whidbey Island had the revision below, U-175 and Bogue above. Judges cited the four-point sling, hatch planking, grates and better framing around the lift. The cameras changed with the geometry. One reviewer still found deck fixtures lightly grounded. These comparisons cover perceived quality within this build. Historical fidelity and comparative player preference remain open.

After review a Blender overlap check caught each folding rail intersecting U-175’s capstan in 10 of 48 sampled poses. Moving the pivots 21 cm outboard cleared the capstan. The final check compares moving surface pairs at all 96 keyed poses before the loop repeats. It excludes fixed supports and contacts with the static hull. Intersections between sampled poses remain possible. The review plate shows the pre-correction comparison.

## Cost and verification

| Ship | Near / distant triangles | Draws | Side silhouette overlap | Motion tracks |
|---|---:|---:|---:|---:|
| Whidbey Island | 27,208 / 16,326 | 4 / 2 | 99.85% | 3 |
| Black Swan | 23,840 / 7,577 | 4 / 2 | 99.27% | 4 |
| Bogue | 24,020 / 17,150 | 4 / 2 | 99.64% | 3 |
| U-175 | 16,976 / 4,510 | 2 / 1 | 99.33% | 6 |

The table counts triangles including the shared exterior kit. Tracks count only the individual Blender rigs. Projected mask overlap compares the high and low detail static hulls at 2.4 pixels per metre. Bogue has the highest distant cost. The packed motion matched the animated exports to within 0.005 mm at 103 sampled times per ship. The common-scale Blender file reopened with 462 animated parts and no external dependencies. Previous packed entries and anchors stayed unchanged.

The offline page grew 774,428 bytes over #249 to 22,584,595 bytes. The automated run covers 1,741 tests, production and offline builds, all 102 viewer entries, encounters 4 and 5 at 1440 × 900 and 960 × 600 respectively and a separate 1280 × 720 save, page reload and resume. U-175 received a repeat after the pivot correction. The Linux host exposes SwiftShader only. Native timing remains open. See the [separate cache study](https://github.com/bpuryear/abyss-hunters/pull/252) for retention measurements on the parent build.

## Reproduce

Use Blender 4.3.2 and the repository dependencies. A clean checkout can rebuild the entire collection with the first command. For an existing #249 export, run only the four new scripts under tools/wave3, repack with the yard flag and regenerate the exterior anchors.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="whidbey blackswan bogue u175"
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/atlantic-check.json
node tools/fleet-scorecard.mjs /tmp/atlantic-check.json
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
```
