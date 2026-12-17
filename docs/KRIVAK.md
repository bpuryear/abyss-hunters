# Tern at sea · Project 1135

Art handoff for #215, #3 and #8. Open **New patrol → Custom → Coastal drill**, retain scheduled traffic and set encounter **4** in Advanced. Pause with Space. Use V for the exterior and select **Stations → Contacts → Tern**. Use P and Beam in Photo. Drag up for the deck or around the stern for the twins. Return to Sable with Home.

![Tern in the 1987 drill](evidence/krivak/release-beam.webp)

[Same view on b1b34bdf](evidence/krivak/base-beam.webp) · [Underway](evidence/krivak/release-moving.webp) · [From astern](evidence/krivak/release-stern.webp) · [Elevated](evidence/krivak/release-deck.webp)

## Identification at play distance

The scheduled C06 escort had the generic ship mesh. A paint pass alone would have left the skyline unchanged. This change adapts the hull and deck study in #350 for the 123 × 14 m register entry on main, replacing the earlier study's mismatched upper and lower mounts with two instances of the same articulated design. No new transit, save field, contact or combat rule. The camera, firing logic and orders remain with Build.

Tern, 713 and the house pennant are fictional. This is a class impression across several refits. All meshes and paint are original. The photographs are linked for visual comparison.

| Evidence | Visible decision |
| --- | --- |
| [Poryvistyy, March 1987](https://commons.wikimedia.org/wiki/File:Poryvistyy1987.jpg) and [Zharkiy, 1987](https://commons.wikimedia.org/wiki/File:AK-726.jpg) | Two stepped stern twins. Rounded shoulders, slots cut into the roof, dark boots, oval side plates and four recessed bores. Inclined ladders land either side of the lower house. |
| [Bezzavetnyy, February 1988](https://commons.wikimedia.org/wiki/File:USS_Yorktown_collision.jpg) | Four numbered covers beneath a common casing. Paired upright rocket clusters on the shelf, dark bridge glazing, shuttered lamps and vertically staggered dishes. The upright clusters represent anti-submarine equipment. |
| [Razumnyy, April 1985](https://commons.wikimedia.org/wiki/File:Razumnyy1985.jpg) and [Zadornyy, June 1988](https://commons.wikimedia.org/wiki/File:Zadornyy1988.jpg) | Narrow working bow, center cover between the clusters and a swept open screen. The hatch identification and equipment spacing remain approximate. |
| [Retivyy, December 1985](https://commons.wikimedia.org/wiki/File:Retivyy1985.jpg) | A lower, broader black-topped uptake and a thin raked signal pole abaft the tower. |

## What failed and changed

Two independent GPT-6.3 reviewers saw masked Cedar and Wren sets at 880 px wide from matching 1440 × 900 patrol captures. Both chose the first Krivak over the generic escort. One scored recognition 4/5 against 1/5 and materials 3/5 against 2/5. The other scored gameplay readability 5/5 against 3/5. Both mistook the [initial casing](evidence/krivak/trial-deck.webp) for a shelter. The revised casing rises toward the bow with stronger lid seals and numerals. Added roof equipment, deck ladders, the after director and more subdued oxide paint. The first studio crop clipped the lower barrels. The wider camera keeps all four tips visible.

An independent review with [the reference study](COLD_VISUALS.md), the Cold Waters port image and full desktop captures then flagged the [tall stack](evidence/krivak/tall-beam.webp) and unfinished anchor runs. The final pass lowered and widened the funnel, added the signal pole, yard trusses and hawse lips. The reviewer preferred the new profile and still found the aerials sparse. The reference menu supports a comparison of warm sky, dark water and silhouette only. These are internal judgments. The sea competes with the hull more than in the port scene.

| Part | Close / game, out of 10 before the stack revision | Remaining limit |
| --- | --- | --- |
| [Stepped twins](evidence/krivak/stern.webp) | 8 / 9 | The twin is open underneath for deck mounting. Independent barrel elevation is illustrative. The darker channels carry better at distance than the covers and grab irons. |
| [Forecastle](evidence/krivak/bow.webp) | 7 / 8 | Cover numbers, rails and individual tube rims need a close view. |
| [Bridge](evidence/krivak/bridge.webp) | 7 / 8 | The window strip reads in backlight. The upper walls and roof still look clean. |
| Screen and mast | 7 / 8 | Fine lattice wires merge in glare. The rotating screen clears its bearing by 5 mm, visible at extreme zoom. |
| [Whole ship](evidence/krivak/ship.webp) | 7 / 8 | The foam trail undersells speed. Below the waterline the hull remains a simple shell. |

## Motion and cost

The game draws a single unindexed mesh. The same source produces the Blender and GLB hierarchy with a fixed hull, two houses, four child rifles and one radar. The display cycle is deterministic over 12 seconds. It supplies no target tracking, firing, hit detection or radar returns. Damage and the 900 m or Economy transition return the hardware to its starting pose. This can cause a visible snap. The moving cloth and weather shader are game effects. Exported cloth stays still and the four-metre tile UVs overlap.

| Measured on Linux | Generic | Krivak |
| --- | ---: | ---: |
| Near triangles | 3,740 | 17,320 |
| Distant triangles | 3,740 | 11,294 |
| Attribute storage in bytes | 403,920 | 1,870,560 |
| Nearby dirty bytes per animated frame | 0 | 316,800 |
| Hull draws | 1 | 1 |
| Offline HTML bytes | 11,105,907 | 11,130,781 |

The last geometry pass reduced 17,934 triangles to 17,320 using open five-sided sections for midweight struts. Node 24 measured 0.065 ms median and 0.152 ms p95 per near pose in 60 batches of 24 on a shared CPU. Steady distant and paused frames requested no further uploads. These timings exclude rendering. Chromium used software WebGL. Native GPU and Mac performance remain open.

[Checks](evidence/krivak/checks.json) cover a moving contact, all seven articulated nodes, pause, Photo, return, Home, journal and reload. The game tests passed on 1440 × 900 and 960 × 600. Three unit tests check mesh attributes, bore depth, motion, distance and recovery. All 1,797 tests and the production build passed. A separate offline build combined main at 8789422a including #364 with #369, #376 and this branch. All 50 focused tests and the compact Tern replay passed there.

Blender tested intersections over 289 poses, excluding the intentional sleeve to house joints and the bearing contact at each skirt. The first standalone export reused the last pose after checking the ship and displaced the barrel tips by up to 1.22 m. All exports now share an immutable bind pose. The GLB loader rechecked the full ship, the 1,714-triangle twin and the 1,364-triangle screen. Maximum sampled position error across the three was under 0.005 mm. This measures export agreement only.

## Reproduce

Use Node 24, Blender 4.3.2 and Chromium at /usr/bin/chromium or set CHROME. Omit RIG for the old ship. CLIP=1 saves 144 frames of the resumed patrol. KIT=1 also produces the two reusable modules with origins at their feet.

```sh
npm test
npm run build
npm run offline
RIG=1 OUT=results/desktop node tools/krivak-patrol.mjs
SMALL=1 RIG=1 CLIP=1 OUT=results/laptop node tools/krivak-patrol.mjs
node tools/krivak-bench.mjs
KIT=1 node tools/krivak-export.mjs results/krivak
blender -b results/krivak/Krivak-1987.blend --python-exit-code 1 -P tools/krivak-clearance.py
for view in ship stern bridge bow
do
  VIEW=$view blender -b results/krivak/Krivak-1987.blend --python-exit-code 1 -P tools/krivak-portrait.py -- results/krivak
done
```

## Integration on the wartime helm

Build compared [c2a0237c](evidence/krivak/old.json) with the [integrated patrol](evidence/krivak/new.json) at 1440×900 with 120% UI, then repeated the [integrated patrol at 1920×1080](evidence/krivak/fhd.json) with 100% UI. In both builds Tern appears as Krivak I at 3.55 km. At 1440 all eight corresponding views match on camera coordinates, ship position, subject and clock. The 1920 run uses different framing and matches positions, subjects and clock. Each ship draw went from 3,740 to 17,320 triangles at close range. The offline build grew by 22,688 bytes. The three runs have identical saved journal hashes. Both integrated runs checked seven moving parts through pause, Photo and reload. Home read “Your boat · Sable”. All 1,812 tests passed. GPU cost on M2 remains unmeasured.

Two independent Astra reviewers each read one unlabeled pair of full-size Chromium stills. Images below are WebP copies.

| View | Earlier | Integrated | Assessment |
| --- | --- | --- | --- |
| Under way | [F](evidence/krivak/F.webp) | [G](evidence/krivak/G.webp) | Preferred G for warship recognition. F looked civilian. At first glance the reader attributed the helm to Tern, then correctly identified Sable. [Roadmap review #381](https://github.com/bpuryear/abyss-hunters/issues/381). |
| Beam | [J](evidence/krivak/J.webp) | [H](evidence/krivak/H.webp) | Preferred H for the stepped mounts and bridge. Glare stayed below the bow. Fine rigging and the radar mesh looked jagged. |

[Transition measurements](evidence/krivak/transitions.json) sample 288 poses over 12 seconds. Switching the rig to distant detail or either damage state resets parts to their starting pose. Maximum displacement from the animated position was 8.68 m on the rotating screen and 3.86 m on a barrel. Restoring near detail and zero loss recovered every tested position. These direct geometry checks do not establish how visible the reset is in motion. Art owns follow-up on this discontinuity.

Use the offline build command above. For the original run supply the earlier HTML via BUILD and omit RIG.

```sh
SCALE=120 RIG=1 OUT=results/tern-laptop node tools/krivak-patrol.mjs
FHD=1 RIG=1 OUT=results/tern-desktop node tools/krivak-patrol.mjs
node tools/tern-transition.mjs
```
