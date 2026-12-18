# Admiral Yumashev 688 · Bridge and forecastle

![Yumashev in Coastal drill](evidence/yumashev-bridge/quarter.webp)

In **Custom → Coastal drill**, select **Kresta II** for Transit, encounter 4 under Advanced and High graphics. Follow Transit from Contacts. Pause at 00:03 and press P. Select **Bridge wing → Keep angle**, resume through 00:09 and reopen Photo. Switch boat to check the return to Quarter.

![Previous bridge above and revised bridge below, Coastal drill at 00:03](evidence/yumashev-bridge/bridge.webp)

The [reflector and glass revision](YUMASHEV_SCREENS.md) addresses the opaque lower discs and uniform lighting found in this trial.

## Evidence for the fit

The [US Navy scan DN-SN-86-01477](https://catalog.archives.gov/medialz/stillpix/330-cfd/DN-SN-86-01477.jpeg) shows narrow lights aft of the wider pairs. The shadow below the wing runs down toward the inclined banks. Round aerial covers overlap diagonal supports on the tower. The [archive record](https://catalog.archives.gov/id/6406188) gives a 1995 production date and [Commons](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1985.jpg) labels the same exposure 1985. We used [the ship’s number history](https://www.russianships.info/eng/warships/project_1134a.htm) to place 688 between May 1984 and May 1987. The exact date remains uncertain.

Three additional photographs show 688. The [port bow in dock](https://www.navsource.narod.ru/photos/02/204/02204001.jpg) shows separate groups of dark windows and a narrow overhanging brow. The [port beam](https://www.navsource.narod.ru/photos/02/204/02204002.jpg) shows the spacing between the low forward banks and the raised launcher. The [starboard bow](https://www.navsource.narod.ru/photos/02/204/02204003.jpg) shows a deck step and low rectangular fittings forward. All references remain external.

![Forecastle in the inspection viewer](evidence/yumashev-bridge/bow.webp)

The new forward ladder connects the two levels. The bases under the rocket banks flare into the sloping deck. Wear strips follow the chain runs between stoppers and fairleads. Stays support the tall jackstaff. Exact window sizes, the arrangement of deck fittings and the hooded searchlight yokes are interpretations. The photographs do not resolve small saluting guns well enough to add them.

## Handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397)

Art revision b832c194 follows [#475](https://github.com/bpuryear/abyss-hunters/pull/475). Keep the packed kresta2 record, Blender sources, viewer angles and geometry tests together. The [previous bridge study](YUMASHEV.md) covers the basic structure. The nominal hull is 158.5 × 16.9 m. Game coordinates below are metres with +X starboard, +Y up and −Z forward. The Blender bow points along +Y.

| Existing station | Base and joint | Animation |
| --- | --- | --- |
| Shtorm 1–2 | Centreline at Y 9.57, Z −43 and 39. Joint 3.68 up and .82 out along the ship. | Both train and elevate |
| AK-725 3–4 | X ±6, Y 8.93, Z 23. Joint .22 outboard and 1.47 up. | Two independent twins |
| AK-630 5–8 | X ±7.16, Y 8.87, Z −1.70 and −6.67. Joint .48 outboard and 1.17 up. | Port aft then forward, starboard in the same order |
| Ensign | Hoist near (−8.72, 20.23, −1) | Cloth on the near mesh |
| Bridge lights, searchlights, aerial covers and bow fittings | Fixed to the hull | Static, unlit glass |

The animated GLB has a 12-second Scene clip with 17 channels. The game uses the existing deck clock and keys. Pausing holds the watch. Economy, range of 900 m or more and damage select rest. No new combat, aiming, firing, lighting or damage events. Build owns those systems and merge.

## Review and cost

The first blind comparison used two matched patrol frames per variant and the same historical views. One reviewer scored the [first trial](evidence/yumashev-bridge/trial.webp) ahead of the parent on period silhouette (8 vs 7), separation of the glass (9 vs 6) and round covers (9 vs 5). A second reviewer still saw too much black glass and faceting. We lowered the window height from 81% to 69% of the sloping panel and widened the dividers across the front. A fresh blind reviewer preferred the final proportions 7 to 6, but rated the visible difference [under way](evidence/yumashev-bridge/underway.webp) only 2/10. These are separate subjective judgments.

A third review compared the finished patrol to [Cold Waters](COLD_VISUALS.md) and its [daylight still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734). Rails and doors establish scale, 688 stays legible and the raised banks and [stacked covers](evidence/yumashev-bridge/aerials.webp) identify the class. Cold Waters showed stronger variations in paint, glass and recess shadows. Our sunset still loses the separation between the forward mount and sea. Foam competes with the bow spray and a distant contact appears suspended above the horizon. The dishes still read as plates. The reference ship and lighting differ. The stills cannot establish motion quality.

[Checks](evidence/yumashev-bridge/checks.txt) · The eight base and joint definitions are unchanged. All 289 Blender samples cleared the rig checks. Packed animation agreed with the source within 0.000003 m across 7,437,993 samples. Both detail levels keep the paired lights, twelve raft cradles and eight bank lids. A [separate ray test](evidence/yumashev-bridge/rays.txt) hit all 14 aerial covers and their feet and found no gap at 750 samples along the jackstaff. The regenerated fleet and cover file matched byte for byte. All 63 other records remained unchanged.

Production and offline builds passed. The patrol covered both Shtorm cameras, both gun types, the bridge, switching boats, journal reload, Economy and the distant hull. Bridge shadows matched the moving geometry at each one-second sample through 00:09. The branch passed 484 focused tests and 2,262 of 2,263 overall. The same Moss assertion at moss-hold.test.js line 78 fails at 1913f5f7. An adapted, temporary fleet preview against main a1ba5b09 passed both builds, 468 tests and the live bridge sequence. Integration remains pending.

The richer foredeck and round covers cost 67,878 → 71,366 triangles up close and 39,654 → 41,474 in the reduced mesh. The encoded record grew by 64,076 characters. The earlier short raft plinths could drop out under the reduced detail cutoff. The wider plinths cost extra triangles to preserve continuous supports.

[Three paired trials](evidence/yumashev-bridge/animation.json) measured 76.25 → 71.86 ms of thread CPU for 720 poses. The second trial ran much slower for both versions while rendering was active. There is no clear speed change. Run compare-deck three times pinned to one core, discard the first two warmups per row and take the median of 60 samples per version. This excludes drawing. Chromium used SwiftShader. Native GPU performance is unverified.

## Reproduce

Use a full checkout, project dependencies, Blender 4.3.2, Node 24 and Chromium. Repeat the Blender generation and animation at 1913f5f7 in a separate checkout, saving its animated kresta2.glb under /tmp/prior. In the viewer, pause and switch versions at the same angle, then try Bridge front, Foredeck and Radomes.

```sh
mkdir -p /tmp/yumashev
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/yumashev kresta2
node tools/pack-naval.mjs /tmp/yumashev kresta2
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/yumashev /tmp/yumashev/animated kresta2
node tools/wave2/check.mjs /tmp/yumashev/animated kresta2
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/yumashev kresta2
node tools/eastern-parity.mjs /tmp/yumashev kresta2
node --test cg47.test.js yumashev.test.js shtorm-watch.test.js fleet-stations.test.js kresta-watch.test.js ak630.test.js deck-cover.test.js
node --input-type=module < docs/evidence/yumashev-bridge/rays.txt
git show 1913f5f7:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kresta2 /tmp/prior.json
npm run offline
MODEL=kresta2 LIVE_BRIDGE=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/yumashev/live
MODEL=kresta2 node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/yumashev/patrol
node tools/wave2/frigate-inspect.mjs /tmp/yumashev/animated/kresta2.glb /tmp/prior/kresta2.glb /tmp/Compare.html yumashev
```
