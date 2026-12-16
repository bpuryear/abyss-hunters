# Working decks in the Norwegian Sea

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Vessel scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [1987 references and earlier review](EUROPEAN_SHIPS.md)

In **Custom → Coastal drill → Transit vessel** choose one of the five ships below. Use encounter 4 for the sunset comparison and 5 for a second sea state. Select Transit in Contacts, enter Photo and choose Deck detail. Watch one 12-second loop. Use Home to get back to Sable. The fleet viewer also opens on these five ships. Pause on Detail and scrub between 0 and 6 seconds to examine the load and its shadow.

![Encounter 4. Earlier decks at left and revised decks at right.](evidence/deckfinish/review.webp)

## What to look for

| Ship | Visible change | Remaining limitation |
|---|---|---|
| Kortenaer | The workshop tug has steps, wheel hubs, a coupling and a framed cab. The viewer now follows its contact patch as the doors open. | The cab is still boxy. White deck paint can hide the steps. |
| Bremen | Orange rescue panels, SAR lettering, rotor linkages, contrasting blade tips and soft shading across the landing circle. | The helicopter stays parked. Its shadow is baked into the paint. A low view against bright waves can still lose the blades. |
| Tromp | Follow the sheaves, ladder, webbing and labelled drums as the pallet swings out. Its contact shadow thins at the rail. | Lines overlap the ladder in some views. The sling moves as a rigid unit. |
| Suffren | The launch has new trim, boarding steps, blocks and falls. Its shadow moves across the narrow deck as the boat leaves its cradle. | The pale roof dominates the boat at noon. A fall can line up with the davit. |
| Fearless | A companionway, pipework, doors and lockers replace the repeated wall. Watch the brighter suspension lines, canvas rolls and gate on the starboard lighter. | The background can still compete with the moving boat. |

The [five photographs and their provenance](EUROPEAN_SHIPS.md#art-direction-and-evidence) remain the references. Three depict sister ships. The deck activities, colours and equipment are original interpretations. The year is the game setting. The exact 1987 appearance of each ship remains unverified.

## Exterior power

In the viewer switch to Dusk, pause at 5 seconds and compare the three Power settings. The existing lamps appear on all five ships. The fictional AA props appear on the four frigates. Fearless retains its lamp alone. The full branch has lamps on 79 ships and mounts on 40. These counts describe the art register, with no claim about period equipment.

The game supplies hull condition and time. The viewer can preview a manual turn on the prop. No live target binding or firing event was added in this art pass. The shared prop still looks identical across several ship classes. The beam is visible in air but casts no pool of light on the deck.

![Kortenaer, Bremen, Tromp, Suffren and Fearless in the viewer at full power, dimmed and off](evidence/deckfinish/dusk.webp)

## Blind comparison

Two independent AI reviewers chose between shuffled sides of five boards. Each board showed two poses from the same game camera with both builds at 1024 × 640, reduced to 578 × 361 per panel. They favoured the first revision in nine of ten decisions. Both preferred the revisions to Kortenaer, Bremen, Tromp and Suffren. They split on Fearless because the new wall distracted from the boats. These are still-image judgements from AI reviewers. They do not measure player recognition or animation quality.

A second blind pair compared the first revision with the final polish on the three ships that changed again. Both preferred Bremen’s wider rotor silhouette and brighter tips. Both picked the lighter gunwales and slings on Fearless. Both called the muted cargo straps on Tromp a tie. These six decisions compare two successive edits, so they are separate from the first round.

![Second pass on Bremen, Tromp and Fearless, first revision at left and final at right](evidence/deckfinish/second.webp)

## Cost and checks

[All 113 ships](evidence/deckfinish/cost.csv) · [Blender motion and hull overlap](evidence/deckfinish/checks.json) · [Zoom](evidence/deckfinish/zoom.json) · [Viewer pixels](evidence/deckfinish/shadows.json) · [GPU probe](evidence/deckfinish/native.json)

| Ship | Near triangles | Far triangles | Far change from #263 | Fixed side overlap |
|---|---:|---:|---:|---:|
| Kortenaer | 28,424 | 9,455 | −10 | 99.63% |
| Bremen | 31,520 | 14,958 | +1,774 | 99.68% |
| Tromp | 30,876 | 14,567 | +664 | 99.79% |
| Suffren | 30,704 | 12,777 | +160 | 99.62% |
| Fearless | 32,560 | 18,546 | −416 | 99.63% |

* The combined cost increased from 142,924 to 154,084 triangles near and from 68,131 to 70,303 far. The five ships still use four draws each near and two far. The hull overlap measurement compares fixed near and distant side masks at 2.4 pixels per metre. Bremen accounts for most of the remaining increase.
* [Animated silhouette comparison](evidence/deckfinish/filter.json) covers eight poses and two directions per ship at the same scale. The packer drops complete disconnected pieces up to 0.4 m across within each retained animation track. This saved 1,816 triangles compared with the unfiltered revision. Relative to that revision four hull-plus-deck masks were unchanged at every sample. Suffren lost at most one pixel. Close views retained all faces and vertex positions. The test does not measure aliasing, shading or fine colour shifts.
* In the game, Tromp and Suffren use a soft contact patch beneath the moving load on upward-facing surfaces at deck height. It follows the rig's position and rotation. The distant setting turns off the darkening. The viewer also applies this to Kortenaer, whose in-game tug already had a shadow. These are local approximations with no sun projection or new render pass.
* In the viewer, toggling only the patch at 0, 3 and 6 seconds darkened 6,337, 3,540 and 871 pixels on Tromp and 16,653, 10,149 and 3,558 on Suffren. The threshold is five green-channel levels at 970 × 517. Both retraced their paths at 9 and 12 seconds. These differences measure visible shading, including occlusion by other geometry.
* The five animated GLBs matched the game within 0.004 mm across 103 clock samples apiece. All 19 moving parts passed the 96-pose clearance sweep against other moving parts. Fixed structures need visual review. The 113-ship Blender file reopened with 524 animated parts and no external dependencies. The other 45 packed yard records and every exterior attachment site stayed unchanged.
* 1,784 tests passed. Production and offline builds passed. The offline game grew by 134,818 bytes to 25,386,744 bytes. Chromium used SwiftShader. No native WebGL 2 adapter was available, so hardware frame time remains open.

The five selections ran through both Coastal drill encounters at 1440 × 900 and 960 × 600 respectively. All five saved patrols returned to the selected ship after a reload. The final distance pass also ran in encounter 4. Zoom samples record the main hull draw and the working deck range at that moment, on either side of 650 m and after returning.

![Coastal drill broadside before, beyond and back inside 650 metres](evidence/deckfinish/distance.webp)

Follow the [rebuild and patrol commands](EUROPEAN_SHIPS.md#reproduce) on this branch. Run `node tools/wave3/distance.mjs "$out"` to compare the filtered tracks with a fresh GLB repack. After rebuilding the fleet viewer, run `node tools/fleet-viewer/shadows.mjs` to compare paired renders with the contact patch enabled and disabled. The regular viewer check covers selection, comparison, time scrubbing, dusk and exterior power.
