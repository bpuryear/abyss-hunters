# 0.189 · Submerged stern wash

In the previous build, water behind Sable looked still even during a turn. The surface wake already kept a short history of boat positions. A trail attached directly to the model would have swept sideways whenever Sable turned. The new pass instead places each release at its earlier stern position and transforms it into the current view.

One transparent points pass adds soft patches and finer glints. Their spread and visibility depend on the release age and the boat’s speed and depth at the time. The effect uses the same interpolated clock as the hull. Pausing freezes the wash while the player orbits. Hiding the effect above water preserves its course history. Starting a different battle clears it.

The first trial started below the stern because it used the simulation centre while the renderer raised the model to align the keel. The revision samples the same depth-dependent hull offset for each release. It also fades the tail before the oldest available sample changes on a tick boundary.

## Matched views

At 1440 × 900 the player cruised for eight simulated seconds at 9 kn, then ordered heading 072° and 16 kn. Eight seconds later the boat was turning through 052° at 13 kn. The orbit was performed while paused.

| View | 0.188 | First trial | Revision |
| --- | --- | --- | --- |
| Close broadside | [Before](evidence/core189/before/broadside.jpg) | [Trial](evidence/core189/trial/broadside.jpg) | [After](evidence/core189/play/broadside.jpg) |
| Wide turn | [Before](evidence/core189/wide/before/turn.jpg) | [Trial](evidence/core189/wide/trial/turn.jpg) | [After](evidence/core189/wide/play/turn.jpg) |
| Wide stern | [Before](evidence/core189/wide/before/stern.jpg) | [Trial](evidence/core189/wide/trial/stern.jpg) | [After](evidence/core189/wide/play/stern.jpg) |

## Reproduction

Run `npm test`, `npm run build` and `npm run offline`. The following checks require Chromium and Pillow. The prior standalone file sits alongside the checkout.

```sh
BUILD=../Abyss-0.188.0.html node tools/turn189.mjs
WIDE=1 BUILD=../Abyss-0.188.0.html node tools/turn189.mjs
node tools/turn189.mjs
WIDE=1 node tools/turn189.mjs
python3 tools/wash189.py
node tools/standalone.js
```

## Independent visual review

Two internal reviewers saw the three wide sets under anonymous letters. Both chose the height-corrected C over baseline F and initial trial A. Both called out the detached trail in A. The stronger trail at 13 kn was more legible than the one at 9 kn. One reviewer felt the aft view at 13 kn was a little cloudy. These were three stills per build, so the reviewers could not assess motion smoothness. There was no head-to-head trial against a commercial game.

The close aft camera puts much of the trail behind the instruments. The wide comparison avoids this obstruction. A subsequent near-camera fade limits particle expansion when orbiting through the water behind Sable. The effect uses 1,400 seeded points when visible. It is a visual approximation with no changes to controls, simulation rules or the save format. Ambient currents do not carry the released particles. Shallow roll and pitch are not recorded in the trail history. Frame rates on the target Mac remain unmeasured.
