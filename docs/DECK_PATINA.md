# Deck fittings in the 1987 patrol

[Subsequent corrections from dated photographs of Krivak I and Iowa](NORWAY_1987.md)

[Compare six patrol views](evidence/deck-patina/patrols.webp) · [Inspect the Blender studies](evidence/deck-patina/studio.webp) · [Check the ship register](evidence/deck-patina/roster.csv)

In **New patrol → Custom → Coastal drill**, set encounter 5 under Advanced and pick a Transit vessel. Follow Transit in Contacts. In exterior view press **P → Mount**. Try Sovremenny and Kashin first, then compare Type 42 with Suffren. The fleet viewer’s **Mount → Flyby** supplies a passing test cue. **Lamp → Dusk → Flyby** shows the searchlight. The game retains the original idle animation and event interface. Build owns live combat, saves and scheduling.

## What changed

Six models have revised geometry on 47 optional crossings. The Soviet studies share a new tapered steel base across 11 of those ships and the scheduled Krivak I. The scheduled Iowa and Invincible also receive the revised US study. Two more designs serving 11 crossings received shading only. The four earlier covered mounts retain their silhouettes and use the shaded foundation.

| Study | Visible changes | Moving pair triangles | Change in near triangles per crossing |
|---|---|---:|---:|
| Merlin | Exposed drive housing, vented locker and cable loop | 1,796 | −16 |
| Kite | Casing seam, shoulder rails and short exposed barrel ends | 2,052 | +464 |
| Skua | Raised grabs, hatch grips, paired barrel bands and pivot covers | 1,912 | +200 |
| Tern | Folded shield, recessed opening, canvas gaiter and hooded sight | 2,052 | +640 |
| Osprey | Swept side cases, heavier breeches and hoop sight | 2,048 | +296 |
| Gannet | Olive bin, exposed feed, padded seat and flared sight | 2,092 | +116 |
| Fulmar | Recess shading on the twin shield and seats | 2,092 | 0 |
| Cormorant | Recess shading on the frame and sensor | 1,998 | 0 |

Blender samples 32 directions at each face corner within 32 cm of the surface. Only nearby geometry on the same rigid part darkens its paint, so the elevation and rotation joints cannot leave frozen shadows on their neighbors. The game still supplies the changing light and deck shadow. The packed JSON for the two model libraries grew by 77,293 bytes.

## Review notes

Three independent AI reviewers saw [this unlabelled comparison](evidence/deck-patina/blind.jpg) with the revised image on the right, left, right, left, right and left in row order. Each selected the revision in all six pairs. The most useful cues were the vented locker, skirt, pivot, access panel, ring sight and olive bin respectively. The comparison measures preference in these stills. It cannot establish historical accuracy, player recognition in motion or superiority to another game.

The [photographs and their limits](PERIOD_MOUNTS.md#what-the-photographs-establish) still apply. No new dated equipment close-ups were available. The US circular cover can resemble a later optical sensor. Verify its profile against a dated photograph before calling this an exact 1987 fit. The reddish rim looks too uniform, the opening around the twin barrels can appear oversized and Stockholm’s barrel can blend into the railing. The open twin’s pedestal still looks heavy. Studio framing varies by model. Only the patrol frames show their relative scale aboard ship.

## Cost and checks

The first build failed the 3,200-triangle solid fitting budget on three scheduled ships. Simplifying small cylinders, replacing raised fasteners with flat faces and removing redundant rings reduced Invincible from 3,376 to 3,072, Iowa from 3,488 to 3,184 and Krivak I from 3,732 to 3,180. The original limit and the single opaque draw test remain in force.

* On the combined tree with main at `0156d420`, 2,332 tests passed. Vite reported a bundle size warning. The [nine compact runs](evidence/deck-patina/compact.json) and [six wide runs](evidence/deck-patina/wide.json) exercise the game’s exterior camera. The minimum frame margins were 21.6 and 66.4 pixels respectively. Every wide run produced three distinct images at full, dim and off. Restored frames matched the original full view byte for byte.
* The [Blender checks](evidence/deck-patina/checks.json) cover 19 reproducible GLB parts, 58 animated exports at 288 frames plus the loop endpoint and 67 tilt samples per design. The same five pairs remain free of intersections. Merlin, Fulmar and Cormorant retain contacts at the socket or pivots. The [fleet pose check](evidence/deck-patina/poses.json) sampled 2,799 transforms in the 174-ship file.
* The [viewer run](evidence/deck-patina/viewer.json) covers 174 vessels, 62 mounted entries and eight flybys. Near and distant draw counts and distant triangle totals held across the roster. The [hardware probe](evidence/deck-patina/native.json) could not confirm a native adapter. Software renders give no hardware timing guarantee.

Use the [previous build commands](PERIOD_MOUNTS.md#reproduce) with the following wide patrol set and studio render. The board uses the same Blender parts as the packed game meshes.

```sh
WIDE=1 TRACK_CHECK=1 CONDITION=1 OUT=results/wide node tools/mount-patrol.mjs perry sovremenny kashin stockholm suffren type42
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/mount-studies.py -- "$FLEET_MODELS/props" results/stills
```

## Follow-up on the scheduled ships

[Compare the three exports with their game deck views](evidence/deck-patina/fit/review.webp). Use the default Transit vessel in Coastal drill. Encounter 5 has Iowa. Encounter 4 has Invincible and Krivak I. Follow Transit or Tern and select **P → Deck detail**. These are fictional 1987 encounters. The historical Invincible was undergoing a major refit during that year.

An independent review of `bf0a47e8` caught coincident surfaces where the Skua hatch grip meets its supports. A [scan of all 19 Blender pieces](evidence/deck-patina/fit/checks.json) found 50 pairs of overlapping, same-facing rectangular panels across six meshes. The handles, catches, vent plates, shield seams, box lid and sight now have separate surface planes. The count fell to zero, with unchanged triangle counts and 228 fewer bytes of packed JSON. The Blender rebuild rejects this defect before packing. It checks axis-aligned rectangles within each part to micrometre precision. Angled surfaces and overlaps between moving parts require separate checks.

The combined build with main at `69727eb3` passed 2,338 tests, the production build and offline export. The [960 × 600](evidence/deck-patina/fit/small.json) and [1440 × 900](evidence/deck-patina/fit/large.json) patrols checked 48 poses per scheduled ship and return to Sable. The [six optional crossings](evidence/deck-patina/fit/optional.json) cover all revised designs. All 58 fitting GLBs and the three complete scheduled exports passed their animation comparisons. The updated hashes and counts are in the follow-up scan. The earlier review and its images remain as a record of the preceding build.

Run the [scheduled ship export and camera commands](SCHEDULED_LIGHTS.md#reproduce) after the [fleet rebuild](PERIOD_MOUNTS.md#reproduce). To repeat the optional patrols run `TRACK_CHECK=1 node tools/mount-patrol.mjs perry slava koni leygues stockholm type42`.
