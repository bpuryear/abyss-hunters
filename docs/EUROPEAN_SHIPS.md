# Five European ships, 1987

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [113-ship scorecard](evidence/europe113/cost.csv) · [Earlier studies](MEDITERRANEAN.md)

Open **Custom → Coastal drill → Transit vessel**. Try Kortenaer and Bremen in succession with encounter 4. Follow Transit in Contacts, enter Photo and choose Quarter, then Deck detail. Leave the clock running for twelve seconds. Try Home, chart and a reload. Repeat with encounter 5. In the fleet viewer press **Compare** on the opening ship to put the two 130.5 m hulls at equal scale. Use Detail and drag around the stern to see the doors. The five ships are optional. Keep the regular timetable and player boat unchanged.

![Coastal drill at 1440 × 900, quarter and working deck](evidence/europe113/patrol.webp)

## Art direction and evidence

These are original Blender models. Each link leads to a photograph in [Northern Fury](https://github.com/dwhiffing/fury/tree/0a74c71fcc5b727d1580652317ca6aad155a3033), a fictional scenario collection. The photographs are undated. The numbers on two ships match the subjects. Three references show sister ships. Paint, deck scenes, fitted equipment, animation timing and dimensions are interpretations. The game places these studies in the 1987 Norwegian Sea sandbox. Historical assignments, including Suffren's presence in northern waters, remain unverified. No source photographs ship with the game.

| Ship and nominal envelope | Visual reference | Motion test |
|---|---|---|
| Kortenaer F807 · 130.5 × 14.6 m | [Dutch sister F816](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/nl/navy/image3.jpg) · high flat bridge, pale forward mast, darker spar and broad hangar | Four shutters slide as a tug emerges and turns its wheels. The opening view now catches the tug. In the viewer the camera faces the workshop. |
| Bremen F207 · 130.5 × 14.6 m | [German sister F208](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/de/navy/image3.jpg) · stepped bridge, open tower, dark-capped funnels | The parked rescue helicopter has independent main and tail rotation. Check the glazing, tail bands and wheel contact. |
| Tromp F801 · 138 × 14.8 m | [Named hull](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/nl/navy/image1.jpg) · ivory globe, narrow dark tower and three stern recesses | Follow four drums across the rail. Sling, pallet and crane move together. No independent load swing. |
| Suffren D602 · 158 × 15.5 m | [French sister, aft view](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/fr/navy/Destroyers/image1.jpg) · long sheer and broad tapered tower | Watch the orange boat travel on twin davits and the two capstans turn. |
| Fearless L10 · 158.5 × 24.4 m | [Named hull](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/amphibious/image2.jpg) · terraced bridge, outboard boats and low open stern | The forward starboard boat descends on telescoping falls. The envelope excludes the outboard boats. |

## Blind review

Two independent AI reviewers saw shuffled side-by-side pairs at 1024 × 640. Each scored one quarter view and one close-up per ship. The revision took **10 of 20** decisions, lost three and tied seven. The table records revised wins / losses / ties. The plate below restores the original on the left. Changes include both framing and geometry, so these scores do not isolate individual edits.

| Subject | Quarter | Deck | Action or limitation |
|---|---|---|---|
| Kortenaer | 0 / 2 / 0 | 1 / 1 / 0 | Both preferred the earlier wide view. Retained the pale mast and lettering for the reference match. The bright, boxy tug needs a less toy-like finish. |
| Bremen | 0 / 0 / 2 | 2 / 0 / 0 | Tail bands, rescue hoist, deck paint and a soft patch help. The wheels still appear light on the surface. |
| Tromp | 2 / 0 / 0 | 1 / 0 / 1 | Tighter framing and the new transom read well. The suspended load lacks a moving shadow. |
| Suffren | 0 / 0 / 2 | 2 / 0 / 0 | The orange launch reads clearly. Its slim suspension disappears against some backgrounds. |
| Fearless | 0 / 0 / 2 | 2 / 0 / 0 | Local shading, a locker and a life ring improve scale. Vent patterns still repeat. |

![Earlier and revised deck views](evidence/europe113/review.webp)

Two more independent AI reviewers matched five broadside views with shuffled quarter views in greyscale. One saw the [large board](evidence/europe113/blind.jpg), one the [small board](evidence/europe113/small.jpg). Both matched all five pairs. They flagged the two pale globes and the two equal-length ships as closest. The answer key is 1D, 2E, 3B, 4C, 5A. Each hull appeared exactly once per column. No human player, timed decision or competitor participated.

## Verification

[Mesh and animation samples](evidence/europe113/checks.json) · [Main hull zoom samples](evidence/europe113/zoom.json) · [Hardware probe](evidence/europe113/native.json)

| Model | Total triangles near / far | Side silhouette retained | Blender tracks |
|---|---:|---:|---:|
| Kortenaer | 27,318 / 9,465 | 99.63% | 8 |
| Bremen | 26,570 / 13,184 | 99.69% | 3 |
| Tromp | 29,504 / 13,903 | 99.79% | 2 |
| Suffren | 28,884 / 12,617 | 99.62% | 4 |
| Fearless | 30,648 / 18,962 | 99.63% | 2 |

* The five models total 142,924 near and 68,131 far triangles with shared fittings. Each drops from four draws to two. Intersection over union compares the fixed mesh with its distant version at 2.4 pixels per metre. No native WebGL 2 adapter was available. The Chromium runs used SwiftShader and establish no hardware frame rate.
* The first distance pass could retain a tug body without its axles. Vehicle groups now leave together. In the mixed rigs on Kortenaer and Iwo Jima the hangar doors or lifts and rotors remain visible. The same moving body drives a contact shadow in the game. The exporter validates the chassis and two axle tracks. Iwo Jima drops 320 additional triangles at distance. The other 44 pre-existing packed yard records and all 74 prior light sites stayed identical.
* All 113 animation sets repacked identically. Blender motion and the game matched within 0.004 mm for the five new ships over 103 clock samples each. Separate moving surfaces passed 96 sampled poses per ship. The check excludes static structures, so fixed-support clipping remains a visual check. The common-scale scene reopened with 524 animated parts and no external dependencies.
* 1,781 tests passed. Production and offline builds passed. The offline file grew by 1,187,733 bytes over #261 to 25,251,926. The viewer exercised all 113 selections. Coastal drill runs covered scenarios 4 and 5 at 1440 × 900 and 960 × 600. The save test uses 1280 × 720. The zoom test samples the main hull as it crosses the 650 m transition and returns to full detail.

## Reproduce

Use Blender 4.3.2 with the project dependencies installed.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="kortenaer bremen tromp suffren fearless"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/europe113.json
node tools/fleet-scorecard.mjs /tmp/europe113.json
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
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
node tools/fleet-gpu.mjs $ships
```
