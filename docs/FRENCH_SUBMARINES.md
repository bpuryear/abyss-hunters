# Four French submarines in the 1987 Coastal drill

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [World scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous submarines](COASTAL_BOATS.md) · [Compression and timing](FLEET_STREAMS.md)

In **New patrol → Custom → Coastal drill → Transit vessel**, choose Daphné, Agosta, Rubis or Le Redoutable. Click **Transit** in Contacts, then press **P**. Compare Quarter, Broadside and Deck detail. Choose Keep angle and let a few seconds pass before reopening Photo. Home returns to Sable. In the fleet viewer choose Compare and look at Daphné and Le Redoutable together at common scale.

![In-game quarter and detail views of Daphné, Agosta, Rubis and Le Redoutable](evidence/biscay130/wide.webp)

[Compact patrol captures](evidence/biscay130/compact.webp) · [Studio views](evidence/biscay130/studio.webp)

The review branch has **130 selectable crossing models**, including 41 submarines, 89 surface ships and 103 total entries in 1987. The four new boats appear surfaced in the Norwegian Sea drill. They are optional traffic. The campaign, playable boats, combat, schedule and controls are unchanged. The harbour scenes are fictional 12-second loops that continue while the boat moves and freeze at distance.

## Form, colour and motion

The four designs follow the French group from [the proposed class register](https://github.com/bpuryear/abyss-hunters/pull/199). Three undated class photographs came from an [alternate-history collection](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/content/nato/fr/navy/Submarines/body.md). The images informed proportions and colour only. Exact 1987 appearance, deployment and lettering remain unverified. The meshes use original shapes, UVs and vertex paint. The references are not redistributed.

* **Daphné · Flore S645** carries a narrow raised walkway and a broad sail. Three ribbed orange fenders swing out of phase beside two rope coils. A [Lorient museum photo](https://commons.wikimedia.org/wiki/File:Sous-marin_La_Flore_%C3%A0_Lorient.JPG) was indexed but unavailable for inspection. The artist used the Agosta image for paint and scale context. This hull still needs a verified broadside.
* **Agosta S620** uses the raked sail, crown and bridge windows suggested by the [quayside photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Submarines/image3.jpg). A trolley carries three canvas rolls between timber stops. Its rollers follow the travel of the platform. A separate barrier lifts ahead of it.
* **Rubis S601** has a short raised sail and a weathered promenade. The [underway photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Submarines/image2.jpg) may show a later appearance. A deckhand turns, waves and lowers the other arm beside a box of coiled line.
* **Le Redoutable S611** takes the long raised back and blue-grey finish from the [overhead photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Submarines/image1.jpeg). A signaler gestures as a derrick swings a suspended crate. The cross-section widens at the sail appendages, with a 15.92 m model span against the registered 10.6 m hull beam.

## What changed after review

Two independent AI reviewers saw [four shuffled comparisons](evidence/biscay130/comparison.webp) at two times per boat. The second pass is right, left, left, right in the order above. Seven of eight votes favoured it. The two versions change both model and camera, so these votes do not isolate either variable.

* Daphné's new angle clarified the swing but pushed one fender toward the toolbar. The final view backs away slightly and lowers the focal point.
* Agosta's original roller order failed the export check. The two rollers now immediately follow the trolley chassis. The contact patch follows the small platform in the viewer and the game. The height includes the rail tops. An automated check samples the roller angles through 289 frames.
* Rubis split the vote. The rail and life ring competed with the hand, and the wide stance looked stiff. The final pass lowered the rail, moved the ring away, bent both arms and staggered the foot positions. The animation still uses rigid pivots.
* The initial crane blocked Le Redoutable's signaler. Moving the worker and changing the viewing angle separated both subjects. A lighter line now holds the crate against the dark hull. The patch follows the crate's offset from the rotating pivot and only affects nearby deck surfaces.

Two blind AI matching tests each paired all four near and distant profiles correctly. [First set](evidence/biscay130/pairs.png) matched 4, 3, 1, 2. [After trimming](evidence/biscay130/pairs2.png) matched 3, 4, 1, 2. Daphné and Agosta were the closest pair in the second review. Recognition by players under way remains open.

## Checks

| Boat | Length | Tracks | Near triangles | Far triangles | Side overlap |
|---|---:|---:|---:|---:|---:|
| Daphné | 57.8 m | 4 | 30,240 | 12,680 | 99.27% |
| Agosta | 67.6 m | 5 | 26,688 | 11,080 | 99.61% |
| Rubis | 72.1 m | 4 | 29,472 | 12,036 | 99.45% |
| Le Redoutable | 128.7 m | 3 | 29,603 | 15,920 | 99.73% |

* [Fleet costs](evidence/biscay130/cost.csv) show 116,003 triangles near and 51,716 far, down 55.4%. Draw calls fall from two to one on the shorter boats. The longer boat retains its crane and second draw. [Whole-component thresholds](evidence/biscay130/thresholds.csv) removed another 8,107 far triangles compared with the default cutoffs.
* [Silhouettes and motion](evidence/biscay130/checks.json) use 2.4 pixels per metre and 103 times per model. Maximum sampled position error against the Blender GLBs was under 0.002 mm. Blender checked each moving pair at 96 poses per boat. Fixed attachments touch their mounts. These samples cannot exclude all clipping between keys or against the static hull.
* The 126 prior packed models and cost records matched by ID, as did 89 previous placements and nine shared prop assets. The offline build grew by 511,884 bytes to 19,447,760. The assembled Blender scene reopened with 631 animated parts and no external dependencies.
* [Zoom checks](evidence/biscay130/zoom.json) compare geometry, hull and deck counts on the way out and back. [The hardware probe](evidence/biscay130/native.json) found no native adapter. Chromium used SwiftShader. Native frame times and the prior first-launch delay on target hardware remain open.
* All 1,846 automated tests and both builds passed. Two Coastal drill runs produced 56 screenshots. All four crossings restored after reload. A clean extraction of the source pack reproduced the eight static and animated GLBs and four motion files byte for byte.

## Reproduce

Use Blender 4.3.2 with project dependencies installed. The final hardware check requires a native WebGL 2 adapter.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="daphne agosta rubis redoutable"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/biscay130.json
node tools/fleet-scorecard.mjs /tmp/biscay130.json
node tools/profile-pairs.mjs agosta,redoutable,daphne,rubis daphne,rubis,agosta,redoutable > /tmp/profiles.pgm
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/zoom.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
node tools/fleet-gpu.mjs $ships
```
