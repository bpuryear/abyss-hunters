# Sable’s submerged trail

![Original and revised trail seen from the side and from behind](evidence/rolling-water/wash.jpg)

Select **Open ocean** and let the boat move. Scroll out and orbit to the side. The new pass makes the youngest wisps easier to see at the back of the hull while preserving the soft spread farther behind. It uses the existing 1,400 points in one draw. Boat geometry, handling, camera controls and saved state stay unchanged.

## Why the first two treatments lost ground

The [0.189 effect](WASH189.md) could look disconnected in profile, especially at desktop patrol zoom. Looking forward through the same particles from behind already produced a visible cloud. Reviews drew on the [Cold Waters study](COLD_VISUALS.md) for silhouette and the [Sea Power study](SEA_VISUALS.md) for underwater contrast. The comparisons below cover different treatments in this game. Neither study supplies a matched competitive motion sequence.

1. A narrow curling trail made the side views clearer. A blinded reviewer preferred the original in five of six rear samples. A separate motion reviewer saw repeated knots, especially around frames 40–55.
2. A wider drifting version received a slight preference in motion. The full-frame still reviewer selected it four times, selected the original twice and tied two pairs. The close reviewer chose the wider version three times, the original five times and tied two. The bright round patches were too conspicuous.
3. The final version retains the original particle paths and sizes. It adds light to young particles in distant side views, tapering the change as particles age, the camera approaches or the sight line looks down the trail. A change in camera angle leaves the particles in place.

## Final blind review

Two fresh reviewers saw identical camera pairs with version labels hidden. The first saw four paused views plus a close aft view and one moving aft frame. The second also saw four frames from the moving side view. Both chose the revised side views and tied the rear views. The motion reviewer chose the revised four-second profile sequence for clearer contact at the stern. Some wisps still looked round and smoke-like in the last second. These are internal agent judgments on a single departure.

| Pair | View | Revised side | Reviewer 1 | Reviewer 2 |
| --- | --- | --- | --- | --- |
| 01–03 | Broadside, turn, stern | B A B | B A tie | B A tie |
| 04–05 | Close turn, close stern | B A | B tie | B tie |
| 06–09 | Side frames 6, 24, 47, 60 | A B A A | Unseen | A B A A |
| 10 | Stern frame 31 | B | tie | tie |

## Verification

The [before](evidence/rolling-water/before.json) and [after](evidence/rolling-water/after.json) reports record a manual turn, pause, camera orbit, photo-mode return and a four-second stern pass. The 0.220 builds used Linux Chromium 156 at 1440 × 900. Both restored the original controls and camera. A second run followed the same four seconds in profile. Each sequence has 64 distinct frames. The close and wide camera runs preserved the same orders, clock and reported boat state.

The paused stern screenshots matched byte for byte. In the 64 moving stern pairs, no JPEG pixel changed by eight or more levels of 8-bit luma. The profile pairs showed changes of that size on every frame. This measures where the image changed. It says nothing about preference.

The shader now skips fully transparent points before rasterization. With early exits disabled in a control build, all six matched wide stills remained byte-identical. A [fixed-distance estimate](evidence/rolling-water/coverage.json) of projected sprite area fell by 98.09% at startup with one second of history and 32.42% with eight seconds. This estimate counts overlap, holds distance constant and considers age clipping alone. It does not predict frame time. A regression test checks that timestamps around a cycle boundary retain fractional precision after 24 hours.

All 1,124 Node tests passed. The production build passed with the existing chunk-size warning. The standalone check found no external requests or script errors. The offline file grew 1,098 bytes. Native GPU performance remains unmeasured. The cloud still lacks current advection and interaction with the seabed. The helm can obscure tight rear views.

## Reproduction

Use Node 24 and Chromium. Set BEFORE to an offline build of `36b2369` from the same machine.

```sh
npm ci
npm test -- --test-concurrency=3
npm run build
npm run offline
node tools/standalone.js
node tools/wash-coverage.mjs
for pass in before after
do
  if [ "$pass" = before ]; then file="$BEFORE"; else file=dist/Abyss.html; fi
  BUILD="$file" OUT="results/$pass-close" PHOTO=1 node tools/turn189.mjs
  BUILD="$file" OUT="results/$pass-stern" PHOTO=1 FILM=1 node tools/turn189.mjs
  BUILD="$file" OUT="results/$pass-side" FILM=1 BEAM=1 node tools/turn189.mjs
done
```
