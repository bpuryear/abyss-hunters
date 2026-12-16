# Three European submarines in the Norwegian Sea

[Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous surface studies](DECK_FITTINGS.md)

Choose **New patrol → Coastal drill** and select Kobben, Type 206 or Zwaardvis as the crossing. Pick **Transit** in Contacts and press **P**. Compare Quarter, Broadside and Deck detail. Keep the angle, run the clock for a few seconds and reopen Photo. Home returns to Sable. In the fleet viewer, Compare lets you judge the different lengths at a common scale.

![Scenario 5. Kobben, Type 206 and Zwaardvis in quarter and detail views](evidence/coastal116/compact.webp)

There are now **116 optional crossing models**, including 37 submarines. These three use the 1987 drill and leave scheduled ships, player control and campaign rules intact. They appear surfaced. The 12-second loops show imagined harbour activity, even when the crossing is moving. The ensigns are shaped meshes with animated pivots. The rope stays fixed. The moving covers, guards and Dutch canvas are display pieces.

## Reference photographs

The artists built original geometry in Blender. The photographs informed proportions and colour. Their dates and the exact 1987 appearance of each individual boat remain unverified. No photo textures are distributed.

* **Kobben** — Utstein, S302. The [end view](https://raw.githubusercontent.com/h-i-sutton/h-i-sutton.github.io/2eaf2a7378b0994a3b5ef934997063d47a55822a/images/Kobben-Submarine.jpg) shows the rounded crown. A [sister boat marked S308](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/no/navy/image7.jpg) suggested the dark finish, pale lettering and green line. The drum and folding guards give the deck a focal point.
* **Type 206** — U 13, S192. The [S170 photograph](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/de/nv/ger-ype206-01-768x504.jpg) shows the raised bow and the sloping step behind the sail. The hatch inlay, wear on the tread plates and rim paint are illustrative. A dated view of U 13 before its later refit would help.
* **Zwaardvis** — S806. The [underway view](https://raw.githubusercontent.com/h-i-sutton/h-i-sutton.github.io/2eaf2a7378b0994a3b5ef934997063d47a55822a/images/Zwaardvis.jpg) shows the stepped sail and its broad projecting surfaces. The lettering and bridge details are estimates. The second pass replaced repeated guards with a sliding roll of canvas and a handwheel.

## Review

[Shuffled first and second passes](evidence/coastal116/comparison.webp) show the same scenario for each pair. Two independent AI reviewers each preferred left, right, left. These six votes favour the revised compositions. They do not isolate the mesh changes from the camera changes. One reviewer found the rope too uniform and the rim too bright. The other flagged flat lighting and interference from the toolbar. The next pass varied the hanging loops, added painted contact shading beneath the coil and drum, and dulled the rim. In the viewer a lower angle now clears the Dutch number.

[Compact regression and fix](evidence/coastal116/toolbar.webp) show the mooring line disappearing behind the toolbar during a different sea state. Moving the focus down 0.87 m and slightly forward brought it back above the controls. The wake can still wash out small details. Finish, motion and rough-water readability need player review.

[Anonymous matching sheet](evidence/coastal116/profiles.png) includes two existing models. It compares above-water fixed geometry at equal projected lengths, without markings, moving parts or waves. The top row uses near geometry and the bottom row uses distant geometry rotated 0.62 radians. One independent AI reviewer paired all five correctly and found the two older profiles easiest to confuse. The second reviewer gave no score. This small test cannot predict recognition during play.

## Geometry and verification

| Hull | Nominal length | Moving parts | Near triangles | Far triangles | Side overlap |
|---|---:|---:|---:|---:|---:|
| Kobben | 45.2 m | 3 | 21,920 | 13,040 | 99.67% |
| Type 206 | 48.6 m | 7 | 17,794 | 6,736 | 99.66% |
| Zwaardvis | 66.9 m | 4 | 21,812 | 12,076 | 99.88% |

* [Fleet costs](evidence/coastal116/cost.csv) count hull and animated fittings. The three models together lose 48.2% of triangles at distance. The first two drop from two draws to one. Zwaardvis keeps a second draw. The fixed mesh excludes moving parts, including the screws on the last two models. Its measured lengths are 45.20, 47.83 and 65.87 m. [Zoom samples](evidence/coastal116/zoom.json) show near, beyond 650 m and back on the same geometry. The harness uses a tall viewport to reach this distance within the existing wheel limits.
* [Pose checks and fixed hull masks](evidence/coastal116/checks.json) compare the packed animation with the GLB at 103 clock values per boat. Maximum sampled position error was below 0.001 mm. Blender checked pairs of moving surfaces at 96 keyed poses. Collisions with fixed geometry and between sampled poses still need visual inspection. Mask overlap is intersection over union at 2.4 pixels per metre. Top overlap was 100% at this sampling density.
* All 50 earlier packed yard entries stayed identical. The offline game grew by 536,832 bytes to 25,978,341. The common-scale Blender scene reopened with 538 animated parts and no external dependencies. All 1,794 tests passed. Production and offline builds passed. The viewer test covers all 116 selections. [No native adapter](evidence/coastal116/native.json) was available. Chromium used SwiftShader. There is no hardware frame rate result.
* [Scenario 4](evidence/coastal116/wide.webp) at 1440 × 900 and scenario 5 at 960 × 600 cover all three boats, including keeping a view, returning Home and opening the chart. A separate save test restored each crossing.

## Reproduce

Use Blender 4.3.2 with project dependencies installed. The final hardware check requires a native WebGL 2 adapter.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="kobben type206 zwaardvis"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/coastal116.json
node tools/fleet-scorecard.mjs /tmp/coastal116.json
node tools/profile-pairs.mjs kobben,romeo,zwaardvis,type206,porpoise type206,zwaardvis,porpoise,kobben,romeo > /tmp/profiles.pgm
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
