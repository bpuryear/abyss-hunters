# Norwegian Sea scheduled ships

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Framing on #277](FLEET_COMPAT.md) · [Earlier handoff](evidence/refit/handoff.md)

The 130 optional crossings left three conspicuous gaps in ordinary traffic. This branch brings the original scheduled exteriors from [#107](https://github.com/bpuryear/abyss-hunters/pull/107) and [#117](https://github.com/bpuryear/abyss-hunters/pull/117) onto [#277](https://github.com/bpuryear/abyss-hunters/pull/277). It supersedes those exterior changes on this stack. Avoid applying the old patches a second time. Other actors, the player rig, 1944, transit selection and simulation are unchanged. These are period impressions. Exact 1987 configurations remain unverified.

## Play the comparison

In New patrol choose Custom and the 1987 Norwegian Sea Coastal drill. Leave Transit vessel at Scheduled traffic. Use encounter 4 or 5 under advanced setup. Choose Transit or Tern from Contacts and press P for Photo. Compare Quarter and Broadside. Return, use Home and check the chart. After resuming a save, select the contact again.

| Encounter and contact | Model | Read at deck height | Near triangles | Far triangles |
|---|---|---|---:|---:|
| 5 · Transit P6 | Iowa | Warm deck, stepped bridge and open launch | 19,982 | 15,666 |
| 4 · Transit P5 | Invincible | Rising bow, parked rescue helicopter and tractor | 14,473 | 7,038 |
| 4 · Tern C06 | Krivak I | Recessed bridge windows, rake and hull numerals | 10,470 | 4,958 |

Each exterior uses one vertex-coloured mesh. Screen density sets the draw range. The three distant meshes together submit 27,662 triangles, down 38.4% from 44,925. That comparison measures geometry only. Cloth motion follows the game clock including the fractional pose. The scheduled pennants use a separate module from the optional fleet rig.

![Deck details in the offline inspector](evidence/norway130/inspector.jpg)

## Blind comparisons

Two independent reviewers picked the detailed ship in all six decisions. Each compared two matched camera views. Rows show Iowa, Krivak I and Invincible. The detailed choices were right, left and left. Both reviewers found the decks and sides too flat. The distant ship can also appear detached from the sea or overlap the mast in Quarter.

![Quarter views before finish](evidence/norway130/choice.webp)
[Compare broadside](evidence/norway130/beam.webp)

The second pass softens seams, shades the area below the deck edge, darkens the wet band and varies the paint at a larger scale. Two procedural noise samples provide the variation without another texture or draw. The shading is fixed to the hull and does not model moving shadows.

Two new reviewers preferred the revised finish in all six decisions. Some differences were slight. Readability was tied on two ships for one reviewer. Rows below show Iowa, Invincible and Krivak I. The revised choices were left, right and left. Both reviewers noticed patchy paint near Invincible’s stern. Krivak’s low stern can disappear against the waves. Check those two areas in other light before increasing contrast.

![Quarter crops for the paint pass](evidence/norway130/paint.webp)
[Compare broadside crops](evidence/norway130/paint-beam.webp)

## Verification

The art branch passed 1,860 tests. A scratch integration with main at 4fe59330 passed 2,012 tests. Both built offline. A separate dry merge with 9ec207fb was clean. The published measurements use 4fe59330.

* [Eight Photo views](evidence/norway130/edges.json) in Chromium 156 at 1440 × 900 kept at least 139 px of horizontal hull clearance. The paint change left all eight sets of projected margins identical, including the Nimitz control. The probe excludes occlusion and vertical clearance.
* Scheduled 4 and 5 passed observer, save, reload, reselect, Home and chart checks at 1440 × 900 before the paint pass and 960 × 600 after it. Chromium ran on Linux with SwiftShader. Native GPU performance and Mac input remain open.
* [Blender 4.3.2 round trip](evidence/norway130/export.jsonl) sampled 49 poses per ship over two seconds. GLB position and colour errors were zero. Maximum normal component error was under 0.000381 and maximum cloth error under 0.000000109 m. The runtime Three.js builders are the source. Blender and GLB carry vertex paint and cloth motion. The browser weathering shader runs only in the game.

Run from the branch with dependencies, Chromium and Blender available. Set CHROME for a different Chromium executable.

```sh
npm test
npm run build
npm run offline
OUT=results/norway node tools/fleet-edges.mjs
node tools/deck-export.mjs /tmp/norway
```

For the combined check follow the [scratch build instructions](FLEET_COMPAT.md#reproduction) using 4fe59330. In that scratch tree run the same commands and the following compact replay. It copies main’s existing script alongside its imports.

```sh
sed -e 's/width:1440,height:900/width:960,height:600/' -e "s/'scheduled','losangeles'/'scheduled'/" tools/crossing-resume.mjs > tools/check-small.mjs
SEED=4 OUT=results/small4 node tools/check-small.mjs
SEED=5 OUT=results/small5 node tools/check-small.mjs
```
