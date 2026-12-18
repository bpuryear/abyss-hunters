# Rommel D187 · Bundesmarine

![Rommel crossing to starboard in the patrol](evidence/rommel/ship-beam.webp)

Under **Single patrol → Custom → Coastal drill**, select **Rommel D187 · Escort · West Germany** as the transit vessel. Follow the transit in Contacts. From the exterior open Photo and choose **Bridge wing**, **Mk 42 forward**, **Mk 42 aft** or **Mk 13 launcher**. Keep angle and resume to watch the 12-second inspection cycle. The ship is a crossing contact in the 1987 set. Build retains control of combat, live stores and engagement state.

## Identification

Use the US Navy photographs taken on 1 September 1986 during Northern Wedding. The [starboard view, DN-ST-87-07134](https://catalog.archives.gov/id/6423042) fixes the relative positions of the two uptakes, open yards, elevated dome and launcher between the funnels. The [bow from Iowa, DN-ST-87-07145](https://catalog.archives.gov/id/6423053) shows the projecting bridge wing, pale gunhouse, small shield ahead of the number and a strong shadow at the hawse. The [refit history](https://de.wikipedia.org/wiki/Rommel_(Schiff)) places the ship in Type 103B configuration. The later RAM launchers would be anachronistic here. The [class history](https://de.wikipedia.org/wiki/Klasse_103) and [photo collection](https://www.seaforces.org/marint/German-Navy/Destroyer/D-187-FGS-Rommel.htm) span different fits. Use those for comparison only.

The 133.2 × 14.3 m shell shares Adams' station curves. From the deck up, Rommel has her own bridge, mast and funnel profiles, boat bays, fittings and masthead pin. The [naval ensign](https://commons.wikimedia.org/wiki/File:Naval_Ensign_of_Germany.svg) is drawn procedurally with a simplified shield and a 30% swallowtail. The hull markings and their shadows are projected onto the flared sides. The smaller stern number sits on the transom. A dated port-side photo showing both boats is still missing. Their mirrored layout, the stern details, paint and dimensions of the fittings are estimates.

![The bridge and forward mount from the new Photo position](evidence/rommel/ship-bridge.webp)

| Station | Game base in metres, X right, Y up, bow toward −Z | Camera |
| --- | --- | --- |
| 0 | 0, 5.96, −42.12 | [Forward Mk 42](evidence/rommel/ship-mk42.webp) |
| 1 | 0, 8.10, 33 | [Aft Mk 42](evidence/rommel/ship-mk42b.webp) |
| 2 | 0, 8.10, 47 | [Single Mk 13](evidence/rommel/ship-single.webp) |

## Critique and measured cost

* A blind reviewer identified [R](evidence/rommel/blind-R.webp) as D187 over [G](evidence/rommel/blind-G.webp) with the numbers masked. The layered forward mast, elevated dome and after yard gave the class away. The rigging still looks heavy.
* A separate reviewer preferred the second pass 8.5 to 7.5 across five matched views. Compare the [first gun](evidence/rommel/first-mk42.webp) with the [second](evidence/rommel/detail-mk42.webp) and the [first launcher pose](evidence/rommel/first-single.webp) with the final one. The third pass seated the links along the rising deck, rebuilt the projecting bow fitting and doubled the radial segments on the aft dishes. The bridge reviewer found the lower face too solid. The [first camera](evidence/rommel/wing-bridge.webp) clipped the number. The final framing keeps the number above the toolbar for the six-second underway test.
* A blind comparison of two 430 × 132 crops per game gave Abyss the silhouette and atmosphere wins. Cold Waters won materials, sea contact and the overall vote. Its [sunset](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_a208ef57d2dc0e8d44053be7913cf34078050a04.600x338.jpg?t=1731022734) and [daylight](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.600x338.jpg?t=1731022734) promotional shots differ from our [patrol quarter](evidence/rommel/ship-quarter.webp) in light, hull and framing. These are individual judgments. Next test separate deck and hull tones, the blue-green cast on steel, and contact foam in matched seas.

| Hull | Close / distant triangles | Side / top overlap | Bytes sent in 720 deck updates |
| --- | ---: | ---: | ---: |
| Rommel | 48,100 / 27,734 | 99.42% / 99.92% | 210,899,160 |
| Adams | 34,550 / 18,132 | 99.36% / 99.96% | 186,856,200 |

The increased moving geometry costs 12.9% more upload traffic. Both ships made 1,440 position and normal updates and passed 38 WebGL buffer checks each. The [measurements](evidence/rommel/measurements.jsonl) include a 2,160-frame Node deck benchmark, with 0.064 ms median and 0.132 ms p95 for D187 on this host. Chromium ran on SwiftShader. Native GPU time remains unmeasured. Blender 4.3.2 cleared all 289 poses within the rig test's defined exclusions. The packed deck agreed with reference positions to under 0.003 mm across 5,508,051 samples.

[Patrol results](evidence/rommel/patrol.txt) cover the High views, [Economy](evidence/rommel/ship-economy.webp), reload, return to wide framing and the main-branch rehearsal. The latter used main e15a886e with the fleet preview assembly updated locally for 64 records, tests and the stacked art commits. All 455 selected checks passed there. Build should advance the fleet preview count and reference when taking the stack. On the art branch, 472 focused tests and 2,250 of 2,251 full-suite tests passed. The single failure is the parent’s Moss exit forecast assertion at moss-hold.test.js line 78.

## Reproduce

Run from a full checkout with dependencies installed. The two animated GLBs share the same viewing angle and clip time in the comparison tool.

```sh
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" rommel adams
node tools/pack-naval.mjs "$work" rommel
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" rommel adams
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" rommel
node tools/wave2/check.mjs "$work/animated" rommel
node tools/eastern-parity.mjs "$work" rommel
node tools/check-naval.mjs
node tools/wave2/frigate-inspect.mjs "$work/animated/rommel.glb" "$work/animated/adams.glb" "$work/Compare.html" rommel
npm run build
npm run offline
MODEL=rommel node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/ship"
LIVE_BRIDGE=1 MODEL=rommel node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/bridge"
LIVE_RAILS=1 STATION=mk42 MODEL=rommel node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/gun"
node tools/wave2/deck-traffic.mjs models/deck-batteries.js > "$work/traffic.json"
node tools/wave2/deck-webgl.mjs "$work/traffic.json"
npm test
```
