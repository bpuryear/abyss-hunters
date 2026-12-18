# Admiral Yumashev · Open radar screens

![Prior and revised forward installations in the inspection viewer](evidence/yumashev-screens/forward.webp)

The [bridge review](YUMASHEV_BRIDGE.md) found a conspicuous silhouette error on 688. The four big reflectors above the bridge and after deckhouse read as solid black discs. The smaller dishes crowded their rims. Both assemblies now carry open curved grids below a much smaller pale pair. The inner sections overlap the equipment housings. Sky and the mast show through the outer sections.

## Read the photographs

- [US Navy scan DN-SN-86-01477](https://catalog.archives.gov/medialz/stillpix/330-cfd/DN-SN-86-01477.jpeg) shows both installations on 688. Look at the broad backs, low brackets and bracing leading to the upper pair. The [688 date discussion](YUMASHEV_BRIDGE.md#evidence-for-the-fit) still applies.
- [Yumashev in 1982](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1982a.jpg) and the [port bow](https://commons.wikimedia.org/wiki/File:Cruiser_Admiral_Yumashev.jpg) show 657. The contrast between the white upper dishes and the larger wire surfaces is especially clear. Use these views for the equipment finish.
- The [frontal equipment photograph](https://missilery.info/files/m/shtorm/03-004.jpg) from the [Shtorm reference](https://missilery.info/missile/shtorm) resolves the top crossbar, outer pods, braced bell, small dish below it, crossing diagonals and little rectangular boxes on the stays. The photograph alone does not establish ship identity. These details are less certain on 688. Spacing, curvature, wire count, colour and the backs of the cabinets are artistic estimates.

![Aft assembly and back of the housings](evidence/yumashev-screens/after.webp)

## What changed after criticism

One independent reviewer found the [first open version](evidence/yumashev-screens/trial.webp) too skeletal. A second pass added the inboard cabinets, top brace and fine horizontal spans. We also split the glazing at 56% of each pane. Sky colour varies from pane to pane and darkens beneath the brow. These are painted vertex colours. The reflections stay fixed as the camera moves.

A separate reviewer compared three anonymous sets of matching front views against the same photographs. Scores are subjective out of ten. The final column describes clarity at smaller apparent size in those images. The reviewer did not see the back during scoring.

| Variant | Resemblance | Construction | Clarity |
| --- | ---: | ---: | ---: |
| B · Parent | 3 | 5 | 8 |
| T · First open grid | 7 | 7 | 6 |
| C · Reinforced version | 9 | 9 | 9 |

![Coastal drill at 00:03, previous bridge above and new bridge below](evidence/yumashev-screens/bridge.webp)

Another blind review used the two patrols at 1440 × 900, the historical image and the [Cold Waters study](COLD_VISUALS.md) with its [daylight still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). The reviewer preferred the new equipment and saw a small gain in close glass. The parent discs had stronger silhouettes in the running view. The windows still look dark at sunset and the two treatments are indistinguishable at cruising distance. At [Quarter](evidence/yumashev-screens/quarter.webp) the vessel remains legible against the sky. The bridge camera cuts off the top of the forward installation and the HUD can cover part of the after one. Rails and doors give scale. Repeated fittings and bare deck stretches still look miniature. Cold Waters showed finer deck detail and clearer bow spray under different lighting and framing. Static captures cannot resolve shimmer or wake persistence.

## Play and handoff

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), art revision 221e923b follows [#476](https://github.com/bpuryear/abyss-hunters/pull/476). In **Custom → Coastal drill** choose **Kresta II** for Transit, encounter 4 under Advanced and High graphics. Follow Transit. Pause at 00:03 and press P. Check Deck detail and Bridge wing. Use Keep angle and resume through [00:09](evidence/yumashev-screens/underway.webp). Open the offline comparison to inspect Forward radar, Aft radar and Radar back independently of the patrol camera.

The Blender source lives in tools/wave2/yumashev.py. The nominal hull measures 158.5 × 16.9 m. Both static assemblies use the hull mesh. They have no sweep, tracking or combat callbacks. The [eight moving stations and ensign](YUMASHEV_BRIDGE.md) keep their existing pivots, keys, clock, pause and damage behaviour. Build owns gameplay systems and merge. The new cameras belong to the standalone viewer.

## Checks and cost

[Verification record](evidence/yumashev-screens/checks.txt) · All 289 Blender frames cleared the rig checks. The packed animation agreed within 0.000003 m over 7,437,993 samples. The rebuilt fleet and cover file matched the committed bytes. The other 63 packed records stayed unchanged.

| Geometry | Parent | First open version | Reinforced |
| --- | ---: | ---: | ---: |
| Near triangles | 71,366 | 72,370 | 73,610 |
| Reduced triangles | 41,474 | 43,502 | 43,438 |
| Encoded characters | 1,407,756 | 1,424,412 | 1,456,236 |

Short, finer wire sections drop out at distance. The outer hoop, main horizontal strands and open spaces survive. The revised mesh adds 1,964 triangles at range relative to the original. The new tests failed at both detail levels on the parent and flagged the missing fine strands in the first near version.

Production and offline builds passed alongside 486 focused tests. The full suite passed 2,264 of 2,265. The existing Moss estimate test still fails at moss-hold.test.js line 78. The patrol reached the close mount views, returned to Quarter and checked the save journal, reload, Economy and distant model. A temporary fleet preview against main 7318ab70 passed 470 tests, both builds and the bridge playback through 00:09. Integration remains pending.

[Three CPU trials](evidence/yumashev-screens/animation.json) measured 94.04 → 90.99 ms per 720 deck poses. Rendering ran concurrently. The geometry changes are static, and this benchmark excludes drawing. Repeat three times pinned to a single core, discard two warmups per row and take the median of 60 thread CPU samples per version. Chromium used SwiftShader. Native GPU cost and distant shimmer during motion remain open.

## Reproduce

Use a full checkout and the [bridge build steps](YUMASHEV_BRIDGE.md#reproduce) with Blender 4.3.2 and Node 24. For the prior GLB use 0d31cc29. For the two new geometry tests run `node --test yumashev.test.js` against the regenerated fleet. Compare the main and intermediate wires separately. A solid replacement fails the gap probes. Removing the screens fails the rim probes.

```sh
git show 0d31cc29:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kresta2 /tmp/prior.json
node tools/wave2/frigate-inspect.mjs /tmp/yumashev/animated/kresta2.glb /tmp/prior/kresta2.glb /tmp/Screens.html yumashev
```
