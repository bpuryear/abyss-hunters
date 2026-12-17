# Kelda in the 1943 North Atlantic

Choose **New patrol → Custom → Coastal drill**. Set the transit vessel to **Flower corvette** and use encounter **4** in Advanced. Launch and pause with Space. Use V for the exterior and open **Stations → Contacts → Kelda** at 4.38 km. Let a second pass and pause. P opens Photo. Look along the working deck from Quarter, then try Beam and orbit up. Esc returns to the chase camera. Home returns to Sable.

![Kelda seen from the bow quarter in the rain](evidence/dithmarschen/quarter.webp)

[Previous hull](evidence/dithmarschen/before.webp) · [Underway](evidence/dithmarschen/moving.webp) · [Beam](evidence/dithmarschen/beam.webp) · [Stern](evidence/dithmarschen/stern.webp) · [Compact](evidence/dithmarschen/compact.webp)

## Recognising the class

In the beam view, start at the stern. The short black-capped funnel sits between pairs of ventilators. Follow the long catwalk forward over the low tank deck. The tall bridge stands ahead of the centre of the ship. A second well separates it from the high forecastle. These landmarks distinguish this ship from the earlier generic tanker even when waves hide most of the waterline.

[Full hull](evidence/dithmarschen/ship.webp) · [Forward shield](evidence/dithmarschen/bow.webp) · [Bridge](evidence/dithmarschen/bridge.webp) · [Derrick](evidence/dithmarschen/rig.webp) · [AA tub](evidence/dithmarschen/aa.webp) · [Boats](evidence/dithmarschen/aft.webp) · [Screw](evidence/dithmarschen/screw.webp)

| Evidence | Application and limits |
| --- | --- |
| [German Naval History, Dithmarschen](https://www.german-navy.de/kriegsmarine/ships/auxships/dithmarschen/) and [profile](https://www.german-navy.de/kriegsmarine/ships/auxships/dithmarschen/assets/0-dithmarschen.gif) | The entry records supply work in Norway in March 1943, a 178.25 m overall length, 22 m beam, two shafts and three 15 cm guns. The profile informed the mast stations, deck breaks and house proportions. The game retains its existing 179 × 22 m contact. |
| [Altmark at Jøssingfjord](https://commons.wikimedia.org/wiki/File:Altmark_schiff_norwegen_joessingfjord.jpg) and [stern](https://commons.wikimedia.org/wiki/File:Altmark_Incident.jpg) | This sister ship informed the flare, rising sheer, bridge wings and rounded stern. The German service colour, scuppers and weathering are estimates. |
| [Former Dithmarschen as Conecuh, October 1946](https://commons.wikimedia.org/wiki/File:USS_Conecuh_(AO-110)_underway_in_October_1946.jpg) | Useful for the relationship between the booms, elevated passages and funnel. Later US markings and equipment are excluded. |

The side view leaves the third gun station uncertain. This interpretation places one shielded gun forward and two aft. The two larger AA mounts sit in tubs aft. Four light mounts occupy the bridge wings and forecastle. Exact fit, screw blades, hose routing and arcs of motion are artistic estimates. The listed machine guns are omitted. Boats sit about 3.5 m farther aft to clear the tubs. Kelda remains a fictional supply contact. The twelve moving components use an eight-second art loop. No firing, tracking, sensor, damage-rule or campaign changes are included.

## Independent review

Two GPT-6.3 reviewers ranked shuffled pairs of 1440 × 900 game stills. Both preferred the first reconstruction to the generic hull in all five angles. Both flagged the ten tan hatch covers. Compare the [first deck](evidence/dithmarschen/trial.webp) and [revision](evidence/dithmarschen/deck.webp). Six covers gave way to grouped tank caps, hose reels and branching pipe runs. The stem gained rake, the heavy AA mounts gained spoked wheels and the shield paint darkened. Mast height stayed close to the scaled profile. Both reviewers picked the revision in all three repeated comparisons.

| View | First pass, two scores out of ten | Revised |
| --- | --- | --- |
| Deck | 7.5 / 7.4 | 8.5 / 8.3 |
| Moving | 7.5 / 8.4 | 8 / 8.6 |
| Quarter | 8 / 8 | 8.5 / 8.5 |

The review used the [Cold Waters study](COLD_VISUALS.md) and port menu reference for composition. No matched competitor patrol was available. These scores describe internal still-image preferences. Thin lines still break up over dark water and the shields can overpower the barrels. The wake is hard to follow against whitecaps. Build owns wake and camera changes.

## Measurements

[Checks and browser samples](evidence/dithmarschen/checks.json) compare the #388 branch at 1be76b24 with this work. High at 1440 × 900 and Economy at 960 × 600 each matched all eight camera positions, subjects, projected centres, contact positions and clocks. Leaving, reloading and resuming preserved the journal hash. A separate High replay with the runtime changes from main b2d73125 passed the same checks.

| Metric | Generic | Dithmarschen |
| --- | ---: | ---: |
| High triangles | 4,332 | 24,636 |
| Economy exterior triangles | 4,332 | 10,368 |
| Hull draws | 1 | 1 |
| Offline HTML bytes | 16,863,430 | 17,291,790 |
| Median first construction, seven fresh Chromium processes | 19.1 ms | 17.1 ms |

CPU times overlap and exclude rendering. The higher triangle count and 428,360 added bytes are costs. Linux Chromium 156 used SwiftShader for patrols. Native M2 timing, memory, cold start, repeated swaps and rough-water frame pacing remain open under #215. No hardware frame rate is inferred.

High moved all twelve spans during the first second. Economy held them at rest until Photo. The two screws stop at zero speed. Damage or leaving close view parks the rig. Each near update can submit 165,582 bytes of positions and normals. Rebuilding Matsu through the shared tools gave a byte-identical packed model. Rebuilding the oiler reproduced both GLBs and packed data. Port and starboard waterline probes caught up to 5 cm of asymmetry from opposing quad diagonals. Both sides now use mirrored triangles.

## Reproduce

Use Blender 4.3.2, Node 24, project dependencies and Chromium. Blender uses metres with bow +Y and up +Z. The packed and GLB meshes face −Z with +Y up. Each moving part has its own origin. Both Blender exports have vertex colour, local occlusion and planar UVs. The coarse triangles form a prefix of the game index buffer. All 193 sampled poses cleared both hulls outside bounded bearing joints. The GLB comparison checked 1,775,407 moving vertices across those samples with a maximum position difference below 0.000004 m.

```sh
out=/tmp/abyss-dithmarschen
blender -b --python-exit-code 1 -P tools/dithmarschen/build.py -- "$out"
blender -b --python-exit-code 1 -P tools/dithmarschen/clearance.py -- "$out"
node tools/dithmarschen/pack.mjs "$out" "$out/packed.json"
cmp models/dithmarschen.json "$out/packed.json"
node tools/dithmarschen/parity.mjs "$out"
VIEW=ship blender -b "$out/Dithmarschen.blend" -P tools/period/portrait.py -- "$out"
npm test
npm run build
npm run offline
QUALITY=high RIG=1 OUT="$out/high" node tools/dithmarschen-patrol.mjs
QUALITY=economy SMALL=1 RIG=1 OUT="$out/compact" node tools/dithmarschen-patrol.mjs
REGION=0 SLOTS=C05 CONTACT=1 SAMPLES=7 node tools/fleet-browser-cost.mjs
```

For the baseline, supply the earlier offline file in BUILD and omit RIG. Set NATIVE=1 for hardware trials and confirm the renderer in the report.
