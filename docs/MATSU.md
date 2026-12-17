# Tern in the Pacific, 1944

On the 1944 chart, Tern (C06) now carries the Matsu class model. Refs #215, #3 and #8. This replaces the generic escort only for that year, shape and class. Build retains control of combat, the camera and ocean.

Start **New patrol → Custom → Coastal drill**, select **Essex** as the transit vessel and set **Advanced → encounter 4**. Launch, pause with Space and press V for the exterior. Pick **Stations → Contacts → Tern**, about 3.55 km away. Essex selects the scenario. Tern is the Japanese escort. Resume for one second, pause and open Photo with P. Try Beam and Quarter, then Escape and Home to Sable.

| At 00:01 | Beam | Quarter |
| --- | --- | --- |
| c133cfa8 | ![Earlier beam](evidence/matsu-1944/beam-old.webp) | ![Earlier quarter](evidence/matsu-1944/quarter-old.webp) |
| b38e2461 | ![Matsu beam](evidence/matsu-1944/beam.webp) | ![Matsu quarter](evidence/matsu-1944/quarter.webp) |

[Deck](evidence/matsu-1944/deck.webp) · [Stern](evidence/matsu-1944/stern.webp) · [Run data, original PNG hashes and sample timings](evidence/matsu-1944/checks.json)

## Ship and date

The 100 × 9.4 m model interprets the early class using the **June 1944 Take** fit. The fictional encounter makes no claim about a named hull's location. Read the upper plan and profile of [Take in 1944 and 1945](https://commons.wikimedia.org/wiki/File:Fig_of_IJN_DD_Take_1944-1945.gif). Compare [Take in May](https://commons.wikimedia.org/wiki/File:Japanese_destroyer_Take_1944.jpg), [Momo in June](https://commons.wikimedia.org/wiki/File:Japanese_destroyer_Momo_1944.jpg) and [Momi in September](https://commons.wikimedia.org/wiki/File:Momi_II.jpg) for bridge height, two narrow raked stacks, platform spacing and changes to aerials.

The shielded single forward and open twin aft follow the [Type 89 photos including Fukui's Take broadside](https://www.navweaps.com/Weapons/WNJAP_5-40_t89.php). Four triples and eight fixed singles carry twenty AA barrels. [Type 96 photos](https://www.navweaps.com/Weapons/WNJAP_25mm-60_mg.php) informed magazines, sights and control wheels. For the aerials and light battery we followed the early drawing and [Japanese class history](https://ja.wikipedia.org/wiki/松型駆逐艦) where summaries differ. The Type 22 horns are present. The later Type 13 aerial and additional singles are absent. Small fittings, shaft blades and colors remain interpretations. All geometry is original.

## Review and costs

* A masked reviewer rated the earlier generic escort 2/10 for likeness and 3/10 for finish, then the first model 8.5 and 7. The next pass added separate recoil components, AA controls, lighter shield edges, bridge optics, platform detail and 24-ray per-object occlusion. A second reviewer scored the close-ups 8.5 against 7 for the first pass. These are individual opinions.
* The asymmetric battery and stepped hull read best in Beam. Rigging disappears against dark waves at Quarter. The new shading darkens the bridge windows and produces a soft dent on the forward shield. Gun tubs are still angular, small AA receivers simplified and screw blades broad.
* The two guns, four triples and searchlight sweep on an eight-second visual cycle. Both screws turn with motion. No combat tracking, firing, detection or illumination changes. Economy holds the rest pose in patrol and restores full detail in Photo. The Blender and GLB scenes use overlapping 2 m tile UVs. Runtime uses packed vertex color and the existing procedural finish.
* One ship draw at both levels. 3,664 triangles became 27,138 near and 9,426 reduced. The reduced draw uses a prefix of the same index buffer, so it saves triangles but retains all 51,021 vertices. A moving near pose updates 16,058 vertices in nine ranges per attribute, up to 289,044 bytes total for position and normal. Offline HTML grew from 16,393,925 to 16,863,430 bytes.
* First CPU construction in Chromium 156 on Linux x64 rose from median 17.60 to 24.75 ms. Samples ran in four batches of four fresh launches, old, new, new, old. This excludes rendering and GPU uploads. Patrol captures used SwiftShader. Native GPU cost, sustained frame rate and Mac remain unverified.

## Reproduce

Use the repository dependencies, Blender 4.3.2, Node 24 and Chromium. Set CHROME for another browser path. The checked-in runtime payload rebuilds byte-for-byte here.

```sh
blender -b --python-exit-code 1 -P tools/matsu/build.py -- /tmp/matsu-assets
node tools/matsu/pack.mjs /tmp/matsu-assets /tmp/matsu.json
cmp /tmp/matsu.json models/matsu.json
blender -b --python-exit-code 1 -P tools/matsu/clearance.py -- /tmp/matsu-assets
node tools/matsu/parity.mjs /tmp/matsu-assets
VIEW=ship blender -b /tmp/matsu-assets/Matsu.blend -t 3 --python-exit-code 1 -P tools/matsu/portrait.py -- /tmp/matsu-views
npm test
npm run build
npm run offline
RIG=1 OUT=/tmp/matsu node tools/matsu-patrol.mjs
SMALL=1 QUALITY=economy RIG=1 OUT=/tmp/matsu-eco node tools/matsu-patrol.mjs
SMALL=1 CLIP=1 RIG=1 OUT=/tmp/matsu-clip node tools/matsu-patrol.mjs
REGION=1 SLOTS=C06 CONTACT=1 SAMPLES=4 node tools/fleet-browser-cost.mjs
```

Use VIEW=twin, aa, bridge, bow or screw for details. For the baseline, point BUILD at the c133cfa8 offline HTML, omit RIG and pass its checkout as the positional cost-script argument. Set NATIVE=1 to reject recognized software renderers in the patrol script.

Both Blender levels passed moving-pair and moving-to-hull intersection checks at 193 sampled poses, with bounded allowances at mount and shaft joints. Against Three's GLB animation, 3,099,194 moving vertex samples stayed within 0.00000201 m and 0.000039 normal error. All 1,894 tests passed and the production build retained the large-chunk advisory. The five offline runs checked motion, paused orbits, return framing, Home, chart, exit and resume. They shared one journal hash. The 144-frame clip uses controlled 1× simulation time at 24 samples per second.
