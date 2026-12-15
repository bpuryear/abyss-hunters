# Convoy art in the 1987 follow camera

![Fjord, Bergen and Puffin at matching bearings with the old model on the left and the Blender export on the right](evidence/convoy-art/Convoy.jpg)

## Try the ships

Choose Convoy crossing, number 97, West. Pause and select Convoy, then Fjord, Bergen or Puffin. Inspect the bridge and working deck from the side and the forward quarter. This is a repeatable example. The same rule applies across 1987 encounters.

This is a second visual check of [the team's 0.216 integration](https://github.com/bpuryear/abyss-hunters/pull/47) against 0.215. Both releases were built with their own offline scripts. The camera script drives the same controls in each game. The comparison reads the captured pixels and needs no runtime model imports.

## Review

An independent reviewer saw nine unlabeled pairs in shuffled order at the same camera scale. The 0.216 ship won all nine for overall appearance in these particular views. Motion impression was tied throughout. The table shows the chosen side in beam, quarter and four seconds underway. These are stills. The team’s [separate live-zoom review](https://github.com/bpuryear/abyss-hunters/blob/5f8fde3/docs/CONVOY216.md) records a loss on Puffin. No competitive ranking is implied.

| Subject | Length and draft | Original → full → reduced triangles | Blinded picks | Finding and remaining defects |
|---|---|---|---|---|
| Fjord | 148 m, 8 m | 12,862 → 26,398 → 25,790 | B · B · A | Stepped cargo, hooks and darker galleries improve scale at about 920 pixels. Some stencils repeat. A crane overlaps the bridge in the quarter view. |
| Bergen | 148 m, 8 m | 11,052 → 31,068 → 23,100 | A · A · B | Open gantries and supported boats read clearly at about 930 pixels. White rails sparkle against flat glazing. Hatch covers repeat. |
| Puffin | 42 m, 3.8 m | 9,324 → 22,712 → 19,928 | A · B · A | Tyre suspension, a winch and bow trim make the working deck legible at about 365 pixels. The darker cabin and small name lose contrast. A background ship touches the mast. |

Thin railings can break up against the sea texture. The tug has the clearest trailing wake. Bergen and Fjord have a thin foam line. Test smooth motion and camera changes separately.

## Measurements

The [comparison report](evidence/convoy-art/proof.json) covers nine Balanced and nine Economy pairs on Linux Chromium 156 with SwiftShader. Each pair matches ship, clock, bearing and buffer. Balanced changed 23,092 to 110,411 pixels outside the controls per pair. Economy changed 13 pixels total, all at control edges.

The initial comparison flagged a single pixel at (194, 695) in two captures. Inspection placed it on the lower camera buttons. The final test counts all changed pixels and reports how many fall outside two fixed control rectangles. It rejects any Economy change outside these regions or 100 or more changed pixels anywhere in an Economy pair. The rectangles can hide small differences behind the UI, so inspect the full frames as well.

## Reproduce

Use Node 24, npm ci, FFmpeg and Chromium. Save the offline HTML from 4f3f1ab as /tmp/preconvoy215.html and the build from 5f8fde3 as /tmp/convoy216.html. Set CHROME if Chromium is outside /usr/bin/chromium. Run from the checkout containing the comparison tools.

```sh
BUILD=/tmp/preconvoy215.html OUT=results/crossing/before node tools/crossing/play.mjs
BUILD=/tmp/convoy216.html OUT=results/crossing/final node tools/crossing/play.mjs
node tools/crossing/proof.mjs
```

The script writes proof.json and Convoy.jpg under results/crossing. It checks the expected 18 images per build, their recorded hashes, browser errors, scene metadata and pixel differences. It does not score visual quality.
