# Northern gannets over the Norwegian Sea

The open sky gave little indication of foreground distance when the boat was on the surface. For [the scale study](https://github.com/bpuryear/abyss-hunters/issues/3) we compared an empty sky with occasional passing flocks. The exterior now draws these birds above water on Atlantic open-ocean charts in the own-boat view. Economy, underwater, subject and group views skip them. Flight follows the patrol clock and chart coordinates. Birds have no game state, chart marks or events.

![Three gliding gannets crossing at different distances above the player boat](evidence/gannets/pass.jpg)

## From Blender to patrol

An original adult *Morus bassanus* measures 1.86 m across and 0.92 m from bill to tail. The [three-quarter](evidence/gannets/studio.jpg), [plan](evidence/gannets/plan.jpg) and [profile](evidence/gannets/side.jpg) show the narrow wings, black primaries, pale crown, cheek mask and tucked feet. The Blender source has UVs and ten material colors. The editable rig uses a body and two sets of shoulder, elbow and wrist bones. A 7.2 s glide and wingbeat loop lets the team inspect the deformation.

Patrol uses the same joint rotations in the vertex shader with individual timing, 16 mm body counter-motion and a lag at the wrist. Normals turn with the wing. Birds follow two altitude bands with curved tracks, bank and alternating glides. Flight speed, grouping, color and cadence are artistic choices. The October setting is plausible for passing adults. We could not check the [Cornell](https://www.allaboutbirds.org/guide/Northern_Gannet/id) or [RSPB](https://www.rspb.org.uk/birds-and-wildlife/gannet) species pages live. This work makes no local abundance claim.

| Render level | Triangles per bird | Detail retained |
| --- | ---: | --- |
| Near | 2,556 | Full sculpt with flight feathers and face, one instanced draw |
| Below 32 estimated span pixels | 72 | Three-dimensional body, wedge tail and two-sided wing strips, same joints and track |

The shared seed does not depend on frame count or camera movement. The field fades near terrain, the camera and rendered ship decks using existing waterline slots. Geometry is culled against the eye frustum, with a 225 m range limit. Only occupied waterline slots can mask a deck, up to three at a time. There is no collision or obstacle avoidance simulation. The birds cast no water shadows or reflections.

## Review and losses

Two internal reviewers independently compared anonymous native 1440 × 900 pairs with the same camera and clock. Both preferred the flock overall. One scored gameplay value 3/5 and art 3.5/5. The [Cold Waters study](COLD_VISUALS.md) informed the composition check. No external game was scored.

| Angle | Result |
| --- | --- |
| Default | One win and a tie. Thin wings can read as white dashes. |
| Low and [flight](evidence/gannets/flight.jpg) | Both preferred the birds. Mixed poses add depth across 0.2 s. Black tips can disappear into the cloud. |
| [Raised](evidence/gannets/raised.jpg) | Both preferred the empty sky. A bright wing can look like a deck glint. |
| Close pass | Split. The near bird at about 6 m draws attention away from the hull while giving the strongest foreground cue. |

The first close pass showed holes in the bird as it faded near the camera. Full coverage now starts at 5 m. Technical review caught torso flex on the distant mesh, so its body stops inside the shoulder threshold. We reduced crown and iris contrast, lightened the belly silhouette and varied the reach and overlap of the trailing feathers. A third reviewer checked the revised five pairs and studio angles. The shape and warm highlights hold up in play. Square feather ends still look like a comb from above, the shoulder join is abrupt and the cap changes color in steps. Distant birds can still sparkle at reduced resolution. High time compression and native GPU pacing need further review.

## Measurements and reproduction

The [one-hour CPU sweep](evidence/gannets/cost.json) sampled a fixed surface orbit at 10 Hz on a 4.6 m/s northward transect. At least one bird within 10 m entered the frustum on 43 of 36,000 samples. The longest run was seven samples. 19,226 samples submitted no birds. The peak was two draws and 12,924 triangles. Linux Node 24 setup took 5.7 ms and the p95 scene update took 0.0053 ms. These timings exclude GPU upload, compilation and rendering. The count uses frustum inclusion, not pixel visibility.

Blender 4.3.2 reproduced both GLBs and the packed model byte for byte. Over 433 animation samples, Three.js skinning differed by at most 0.002 mm from a CPU evaluation of the joint equations. The screen bounds recorded by the capture tool use rest vertices and exclude deformation and occlusion.

The fixed Norway flyby uses the production renderer at a controlled surface pose. Five matched views used one or two bird draws each. All 96 frames of the four-second flight used two. The camera was aimed to include this unusually close pass. A separate offline UI run opened a Norwegian patrol, rose from 38 m to the surface, and rotated the exterior during a gale. The wildlife check also exercised paused and moving submerged views. Chromium used software WebGL2.

```sh
blender -b -t 2 --python-exit-code 1 -P models/fauna/gannet.py -- results/gannet
blender -b -t 2 --python-exit-code 1 -P models/fauna/gannet_flight.py -- results/gannet/gannet.blend
node tools/bake-gannet.mjs results/gannet/gannet.glb
node tools/check-gannet.mjs results/gannet/soar.glb
node tools/gannet-cost.mjs
npm test
npm run build
npm run offline
node tools/standalone.js
OUT=results/gannet/helm WIDTH=1440 HEIGHT=900 node tools/sea164.mjs
OUT=results/gannet/under node tools/life215.mjs
BASE=992eec2 OUT=results/gannet/patrol node tools/seabirds.mjs --before
FILM=1 OUT=results/gannet/patrol node tools/seabirds.mjs
```
