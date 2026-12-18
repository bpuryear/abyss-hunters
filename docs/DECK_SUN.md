# Deck shadows at dusk · 18 December 2026

On [the three US nuclear cruisers](CRUISER_FITTINGS.md), the static deck bake grounded the pedestals but the arms, barrels and rails cast no directional shadows. The new pass uses the actual animated triangle positions and the same solar direction as atmosphere.js and the water reflection.

**How to see it** · Start a Custom Coastal drill with Long Beach, California or Virginia in Transit. In Advanced, select encounter 4. Follow Transit, pause at three seconds and open Photo → Deck detail. Zoom and then exit Photo. The game already requests full quality while taking a photo, including when the patrol runs on Economy.

The left images are from #439. On the right the low sun reaches beneath the galleries and casts the far gun’s shadow across California’s deck. The rows show Long Beach, California and Virginia.

![Matched game frames at three seconds](evidence/deck-sun/pairs.webp)

## What we tested

Two independent internal reviewers saw shuffled 1440 × 900 captures and a second angle alongside [the Cold Waters study](COLD_VISUALS.md). Each ranked the original last on all three ships. The first reviewer scored the three variants out of ten. The second preferred the low sun on two ships and the clearer equipment shadows under the higher light on Virginia. This comparison ranks in-game variants only.

| Cruiser | Original | Higher patrol light | Sky direction | Finding |
| --- | ---: | ---: | ---: | --- |
| Long Beach | 5 | 7.5 | 8 | Best low rim on the launcher footing and long rail shadows. The higher light made the director cast a short, dark patch inconsistent with dusk. |
| California | 5.5 | 7 | 8.5 | The warm strip between the AA mounts shows their separation. Slight stepping remains along the distant gun shadow. |
| Virginia | 5 | 7.5 | 8 | The higher light distinguished the twin missiles more clearly. The low sun stretches the rail shadows across the flush covers. |

[Blind sheets](evidence/deck-sun/blind.webp) follow the same row order. The columns are high/original/sky, original/sky/high and sky/high/original. The release narrows the vertical span of the light camera, reduces the bias and raises shadow intensity from 0.84 to 0.96. A subsequent review of the three release views found clear mount contact and accepted the minor California edge artifact. Scale, hull geometry, animation keys, collision and simulation state are unchanged. An apparent gap under a distant contact remains visible in the quarter views.

## Cost and limits

- Only the selected, visible CGN in above-water Deck detail casts and receives. The hull mesh includes the animated mounts. Cloth, other ships, sea and shore do not enter the depth pass. The normal oblique patrol light returns outside this camera. Lighting changes when entering Photo’s close-up.
- One shared 1024 × 1024 filtered map covers a 68 × 36 m light-space window around the inspection point. Three allocates the target on first use and retains it for the renderer lifetime. Color alone costs 4 MiB, plus a depth buffer. Shadows outside this window are incomplete.
- A new camera subject, changed hull transform, moved inspection point or changed vertex buffer version invalidates the map. An orbit around an unchanged subject reuses it. In the measured drill, entry costs one depth draw of 66,224 triangles for Long Beach, 43,782 for California or 42,222 for Virginia. Zoom costs zero additional depth draws. A changed pose can cost one new pass.
- Chromium used SwiftShader. These draw counts do not establish native GPU frame time, first-use shader compilation cost or the stability of edges during sustained motion. Native review should include low-angle rail shadows and California’s far gallery.
- The offline build grew from 49,236,792 to 49,237,692 bytes. Existing meshes and baked maps are reused.

## Reproduction

Use Node 24, Chromium and the repository dependencies. The patrol probe records actual depth submissions on the sea renderer, checks caster buffer identity and verifies the receiving mesh. It also checks return to patrol, save and resume, Economy, re-entry to Photo and zoom. When comparing to the #439 binary, run this branch’s probe with SHADOWS=0.

```sh
npm ci
node --test deck-cover.test.js carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for id in longbeach california virginia; do
  MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "/tmp/deck-sun-$id"
done
npm test
```

[Run record](evidence/deck-sun/results.txt)

The art branch passed 327 focused tests, both builds and three browser patrols. The full suite passed 2,140 of 2,141. The same clear East estimate failed at moss-hold.test.js:72 on unchanged #439. Twelve moving, beam, quarter and Economy frames matched #439 byte for byte. The close-up changed both on initial entry and on reopening Photo from Economy.

A temporary run of the [fleet preview builder](https://github.com/bpuryear/abyss-hunters/pull/403) against main c9e2a8df hit a conflict beside the new scope casing rule. Moving the light preparation before the water backdrop preserved that rule. All 18 art frames still matched the reviewed candidate. The combined build then passed 346 checks. All three patrol journals in both builds matched #439. In the record, play refers to the art branch and stand refers to the combined trial.

### Distant contact follow-up for Build

A temporary draw probe projected the same distant mesh origin onto the following screen locations in the 1440 × 900 art build. Coordinates start at the upper left. Distances are camera-to-origin, rounded to metres.

| View | x | y | Distance |
| --- | ---: | ---: | ---: |
| Long Beach quarter | 720 | 250 | 2,112 |
| California quarter | 762 | 246 | 2,017 |
| Virginia quarter | 769 | 245 | 2,005 |
| Long Beach deck | 872 | 121 | 1,942 |

The pale contact appears over the peach band in these locations. The water shader reaches full horizon haze at 1,900 m and open-water contact culling uses a different origin. Compare the mesh waterline with the surface depth buffer and fog color before changing a hull or removing a contact. This PR leaves distant rendering unchanged.
