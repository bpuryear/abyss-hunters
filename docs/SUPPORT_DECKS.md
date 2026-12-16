# Five crossings and a shared exterior kit

[Art handoff #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [96 rows](evidence/support/cost.csv) · [Hull metrics](evidence/support/metrics.json) · [Evaluated animation](evidence/support/motion.json) · [Patrol captures](evidence/support/patrol.webp)

Choose Coastal drill, select a crossing, then follow Transit from Contacts. In Photo, use Quarter for silhouette and Deck detail for the motion below. Home returns to Sable. These five options extend the art branch based on #239. The standard patrols, schedules and save schema are unchanged.

| 1987 option | Deck scene | Near / distant triangles | Near / distant draws |
|---|---|---:|---:|
| [Amur](evidence/support/amur.webp) | Workshop cranes, striped deck and PM-138 paint | 25,062 / 13,560 | 4 / 2 |
| [Dubna](evidence/support/dubna.webp) | Suspended hoses, reels and cargo jib across the low waist | 23,218 / 11,140 | 4 / 2 |
| [Tarawa](evidence/support/tarawa.webp) | Two parked aircraft with independent tandem rotors | 30,164 / 20,088 | 4 / 2 |
| [Iwo Jima](evidence/support/iwojima.webp) | Moving lifts, deck tractor, rolling axles and an air ambulance | 33,280 / 18,682 | 4 / 2 |
| [Newport](evidence/support/newport.webp) | Suspended launches, davits and stern drums | 27,274 / 16,008 | 4 / 2 |

The [auxiliary](evidence/support/auxiliary.md) and [landing ship](evidence/support/decks.md) notes distinguish photographs of the actual hull from sister ships. The PM-56 image informs Amur, and Fresno provides the Newport reference and scale. Dubna uses a provisional 130.2 × 17 m envelope. The roster is an illustrative 1987 encounter, with no claim to a date-specific appearance, deployment or deck routine.

## Art interface

All 63 surface ships have a warm searchlight with a moving head, luminous lens and tapered shaft. The effect uses additive blending and a depth test. It does not illuminate other surfaces or affect visibility in simulation. The 33 submarine models retain their existing exterior. A fictional twin AA silhouette fits 34 clear sites on carriers, cruisers, destroyers, escorts and frigates. The selection uses the art register and available deck space. It is not a historical equipment list.

The existing game call `root.userData.animate(seconds)` evaluates the 12-second idle loop. Build can supply `root.userData.animate(seconds, {turn})` to override that frame's visual turn with a value from −1 through 1. Omitting the input resumes the clock pose. The prop has no target data, firing behavior or simulation state. No changes are required to the save format. The separate offline viewer exposes the same control in Mount, with Auto to release it, and a Lamp view with a Dusk lighting option.

Positions come from the packed hull. The placement tool samples 96 clock positions to reserve space around moving deck parts, tests a clear column overhead and checks 24 support points on each base rim. It skips the main flight deck on carriers. This is a sampled clearance check. It cannot ensure every viewpoint is unobstructed. The viewer changes its default angle where poles or rails cross a mount.

One opaque draw carries the lamp and any mounted pieces. A second draw carries the beam and bloom, bringing the near cost to 1,214 extra triangles with just a lamp or 2,710 with the mount. The far setting hides both draws and suspends both motions. The scorecard includes these costs. Its motion count covers moving deck tracks and the new exterior pivots. The Blender lineup also includes 25 deforming pennants.

## Review

Two independent reviewers compared randomized, unlabeled pairs of game captures. Both picked the revision in all five pairs. The linked pairs above are reordered with the first pass at left and the reviewed revision at right. This is a small preference check with changes to both camera framing and geometry. It does not measure parity with a commercial game.

The wider Amur and Dubna views preserve the bridge and rigging. The aircraft gained tapered bodies, cockpit glazing, ground contact and shadow detail. Newport gained fenders, seating and a life ring. After the paired review, the Newport camera moved back another three metres to clear the toolbar. A second patrol revealed that Iwo Jima's white medical panel touched two cabin windows. The final model spaces the windows around a smaller panel. Contact shading, repeated doors and cable legibility against bright water still need work.

The game and Blender deck poses agree within 0.012 mm at the sampled points across 103 times per hull, including the loop seam and reverse seeks. The shared exterior kit is tested separately for culling, deterministic playback, clamped pose overrides and disposal. The 96-model scene reopens with 433 moving parts including cloth. The 34 mounts match their clock poses across 289 Blender frames, including the loop endpoint.

## Repeat

Use Blender 4.3.2, Node 24 and installed npm dependencies. Run these from the checkout root. Save the #239 offline file as before.html outside dist before changing revisions.

```sh
sh tools/eras/rebuild.sh
node tools/check-naval.mjs tools/atlantic12/models > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/wave3/check.mjs tools/atlantic12/models > motion.json
npm test
npm run build
npm run offline
for seed in 4 5
do
  SEED="$seed" OUT="results/support-$seed" HOME_CHECK=1 node tools/sea-trials.mjs amur dubna tarawa iwojima newport
done
SOFTWARE=1 node tools/fleet-startup.mjs before.html dist/Abyss.html
node tools/fleet-gpu.mjs amur dubna tarawa iwojima newport
```

After rebuilding the models, generate the comparison viewer and Blender scene with the commands below. All outputs are under `tools/fleet-viewer/`. Set `CHROME` to the local Chromium executable if needed. To reuse a separate clean export, set `FLEET_MODELS` to its absolute models directory.

```sh
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -t 1 -b --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
```

The viewer test opens every class offline, checks available views and exercises the turn slider. A separate visual inspection of all 34 mount views at 720 × 450 found four major obstructions and six smaller overlaps. Changing the starting angle on those ten ships cleared the foreground. [Close-up comparison](evidence/support/viewer.webp).

## Performance and limits

All 1,723 tests passed, as did the production and offline builds. Five new crossings passed at encounters 4 and 5, including motion, Photo, Home and chart return. The Iwo Jima revision passed a second run of both. Encounter 5 also covered the older Perry model. The clean export reproduced the six packed fleet and fitting files byte for byte. [The native probe](evidence/support/native.json) found no hardware adapter on the Linux host. Hardware frame intervals remain unverified.

[Paired startup run](evidence/support/paired.json) with Chromium software rendering at 1280 × 720. Each fresh browser opened Sacramento, then cycled through Rover, Olna, Algol, Wichita and Mars twice. The machine and builds were the same apart from this branch. A single run cannot establish a speedup.

| Measure | #239 | This branch |
|---|---:|---:|
| Offline HTML, bytes | 20,398,947 | 21,418,621 |
| Navigation to first helm, ms | 5,962 | 5,694 |
| Median switch to helm, ms | 239 | 223 |
| Final JS heap, MiB | 25.69 | 26.81 |
| Final backing storage, MiB | 41.23 | 42.55 |

The menu took 554 ms longer to appear. The two memory counters grew by 1.12 MiB and 1.32 MiB respectively. They are separate Chrome counters and cannot be summed to infer total memory. Repeat on a native adapter before accepting a frame budget.
