# Narvik and Nordkapp in the Norwegian Sea

[Art handoff #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [98-vessel scorecard](evidence/northpair/cost.csv) · [Geometry and animation checks](evidence/northpair/ships.json) · [Previous 96](SUPPORT_DECKS.md)

Choose **Coastal drill** and select Narvik or Nordkapp for the crossing. Follow **Transit** from Contacts, enter Photo and switch between Quarter and Deck detail. Keep the camera angle, let the clock run, then press Home and return to the chart. In the offline viewer, choose Compare for a common scale or Lamp and Dusk for the searchlights.

![Quarter and deck cameras in encounter 4, Narvik above Nordkapp](evidence/northpair/patrol.webp)

## Two different working decks

**HNoMS Narvik** carries an open bridge wing, a raked funnel and a split ensign between the masts. Both cutters start inboard. The two davits travel on separate six- and twelve-second cycles. The deck camera follows the starboard side.

**KV Nordkapp** has a long open landing deck, a high-sided bridge, KYSTVAKT paint and inset orange launches. The staggered launch lifts, main rotor and tail rotor repeat over twelve seconds. The parked aircraft has chocks, tie-downs, cabin steps and a soft contact patch painted into the deck and landing mark. That patch assumes the aircraft remains parked.

These are optional 1987 art studies. The [F304 photograph](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/no/navy/image1.jpg) and [Oslo class list](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/content/nato/no/navy/body.md#L20-L28) informed Narvik. The [Nordkapp class photograph](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/no/navy/image8.jpeg) shows the class from astern. [The accompanying list](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/content/nato/no/navy/body.md#L188-L192) associates W320 with Nordkapp. The source is a fictional scenario. The images are undated and were used only for visual study. The nominal 96.6 × 11 m and 105 × 14.6 m envelopes, specific refits, markings, embarked craft and deck movements need dated corroboration. The shared exterior kit from #243 is illustrative.

## What changed after review

![First export on the left, revision on the right, encounter 5](evidence/northpair/review.webp)

The first camera review found little visible separation below Narvik’s boat. Clearance checks found room beneath it. Short cantilevers with timber caps now show the gap, and roof rails and a hatch break up the orange silhouette. Nordkapp’s first pass left its wheels looking weightless. Vertex paint now shades the deck beneath the tyres and fuselage with no extra draw or texture. Moving two overhead brackets also hides the cable tips that protruded above the rails at full lift.

Two independent AI reviewers saw three unlabeled vertical pairs at 1024 × 640. Both chose the revised Narvik detail (top), both chose the revised Nordkapp detail (bottom) and both tied the Nordkapp quarter view. The comparison above is rearranged for reading. The low sun still casts the hulls blue and the wide camera shows little of the close-up work. Human review at patrol distance remains open.

| Ship | Near / distant triangles | Near / distant draws | Hull side / top overlap | Largest sampled motion error |
|---|---:|---:|---:|---:|
| Narvik | 26,614 / 7,860 | 4 / 2 | 99.58% / 100% | 0.00047 mm |
| Nordkapp | 24,502 / 11,682 | 4 / 2 | 99.51% / 100% | 0.00209 mm |

Overlap compares near and distant hull masks at 2.4 pixels per metre. It measures silhouette preservation. Animation checks compare the packed game rig to the animated GLB at 103 times per ship, including fractional samples, reverse seeks and the loop boundary. Draw counts include the [shared kit](SUPPORT_DECKS.md#art-interface) with a lamp on both, plus a decorative mount on Narvik. The game roster now contains 65 surface vessels and 33 submarines. The previous packed entries and exterior anchors are unchanged. The combined Blender scene reopened with 443 moving parts across 98 models and zero external dependencies.

All 1,729 tests, production and offline builds passed. The offline file grew by 391,546 bytes over #243 to 21,810,167 bytes. Both ships completed encounter 4 at 1440 × 900 and encounter 5 at 960 × 600, including live motion, Photo, Home and chart return. The viewer opened every model. Chromium ran with SwiftShader on Linux. Native frame pacing remains unverified. The experimental deck shader in #246 is on a separate branch.

## Repeat

Use Blender 4.3.2 with the repository dependencies installed. The full rebuild below also creates the other 96 ships. For an existing #243 export, run the two new generators in tools/wave3 with the same output path, repack with the yard flag and rerun tools/outfit-anchors.mjs.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
node tools/check-naval.mjs "$out" > /tmp/hull-check.json
node tools/fleet-scorecard.mjs /tmp/hull-check.json
node tools/wave3/check.mjs "$out"
npm test
npm run build
npm run offline
SEED=4 OUT=results/north4 HOME_CHECK=1 node tools/sea-trials.mjs narvik nordkapp
SEED=5 COMPACT=1 OUT=results/north5 HOME_CHECK=1 node tools/sea-trials.mjs narvik nordkapp
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
```
