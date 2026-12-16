# Wheel contact on Clemenceau and Ouragan

[Fleet integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous models and historical limits](SURFACE_FIVE.md) · [Measurements](evidence/working-shadows/checks.json)

In **New patrol → Custom → Coastal drill**, select either ship as the transit vessel in encounter 5. Open Contacts, follow Transit and press P for Deck detail. Keep the angle and advance the clock through 12 seconds. Compare the tractor at both ends of the flight deck lift and the landing craft passing below the gantry. The Fleet viewer offers pause and scrubbing for a closer look.

![Previous and final game views, with the new models on the right](evidence/working-shadows/final.webp)

## Two different faults

The wheels on the original Ouragan cradle were part of a sliding mesh. Eight wheels now travel on four independently rotating axles. The frame clears the treads and the hub marks reverse when the cradle changes direction. The lighter remains a fictional dry-well scene. We still lack a verified photograph of this particular ship.

Clemenceau already had rolling wheels. The tall cab, angular tyres and generic vehicle shadow made the tractor look detached from the deck. The revised tractor has a lower cab, 20-sided tyres, visible axles, a step, bumper and radiator. The game and viewer share the same model-space shadow under each vehicle. It moves with the chassis and covers the wheel locations. The shader approximates contact on horizontal surfaces. It cannot reproduce shadows cast by the gantry or island.

| Study | Moving triangles before → after | Whole ship near → distant | Largest sampled tread gap |
| --- | ---: | ---: | ---: |
| Clemenceau | 1,116 → 1,596 | 26,426 → 15,056 | 5.91 mm |
| Ouragan | 2,868 → 3,524 | 20,520 → 8,034 | 4.81 mm |

Both retain four near draws and two distant draws. The working decks freeze intact beyond 650 m. The two moving meshes together cost 1,136 additional triangles at either distance. All 144 other viewer entries and both static hull exports match the previous version byte for byte.

## Independent review

[Camera trials](evidence/working-shadows/camera.webp) · [First contact comparison](evidence/working-shadows/first.webp)

Two independent AI reviewers saw only the comparison sheets. The camera sheet samples 0, 4 and 7 seconds. The reviewers split between rows 1 and 2 for the carrier. We kept row 2 to preserve the existing view and show the landing gear. Both chose row 4 over row 3 for Ouragan. The viewer now looks between the uprights to show the load moving over the boat.

In the first contact comparison, the revision is on the right in the upper row and on the left below. Both preferred the revised tractor and slightly preferred the older cradle. We reduced the darkness and spread under the cradle, retaining the wheel contact patches. The final, lighter version has no blind vote. In normal patrol framing the hubs are only a few pixels across.

## Verification

A first change to the generic shadow selection broke the Kortenaer and St. Laurent vehicle tests. Restricting the new path to Clemenceau and Ouragan restored both. In a combined checkout with main at `2a9fa92d`, all 2,179 tests and both builds passed. Vite still warns about large chunks. The offline patrols passed both zoom transitions, return to Sable and save restoration. The viewer check loaded all 146 ships. Browser rendering used SwiftShader. Hardware timing remains open.

The two Blender 4.3.2 sources regenerated their four GLBs and two motion files byte for byte. Moving parts cleared one another at 96 poses on each ship. At 103 motion samples the largest measured difference between Blender exports and packed models was below 0.003 mm. The tread test samples vertices on each side of each axle against the nominal deck or rail plane at 289 frames including the loop seam. It does not model tyre compression or certify continuous collision clearance.

Use the full asset preparation in [Surface five](SURFACE_FIVE.md) first. From the checkout root with dependencies installed, run the following checks.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships="clemenceau ouragan"
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > fleet.csv
npm test
npm run build
npm run offline
COMPACT=1 SEED=5 HOME_CHECK=1 OUT=results/working node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
```
