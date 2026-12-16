# Norwegian Sea · naval decks

[Scale issue #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Fleet handoff #100](https://github.com/bpuryear/abyss-hunters/pull/100) · [Cold Waters composition study](COLD_VISUALS.md)

The 1987 carrier and escort now use original exteriors. Both keep the register length, contact and save data. The helicopter, tractor and tool cart are parked scenery on the carrier. No new contacts, aircraft behavior, weapon systems or station controls are included. Other periods still use the existing builder. The changes to the shared ocean loop, pennant and Blender utility are identical to those in #100.

## Player test

Open the scenario setup, choose Coastal drill, enter 4, tab out and begin. Pause with Space. Select Invincible and Krivak I from the observation roster. Check the deck ends against the water, the negative space through the tower, the bridge against the sky and the separation between the two silhouettes. The observed headings were 326° and 313°. The default observer renders the carrier about 640 pixels wide and the escort about 360 pixels wide at 1440 × 900.

| Roster slot | Earlier | Revised | Matched exterior | Gameplay result |
| --- | --- | --- | --- | --- |
| Invincible · P5 · 210 m | [Observer](evidence/norwegian-decks/patrol/invincible-prior.jpg) | [Observer](evidence/norwegian-decks/patrol/invincible.jpg) | [Before](evidence/norwegian-decks/prior/P5-quarter.jpg) and [after](evidence/norwegian-decks/final/P5-quarter.jpg) | The ramp flows into the bow. A larger island with two glazed wings, exhaust casings, gallery structure and a parked rescue aircraft replaces the small box atop a flat deck. |
| Krivak I · C06 · 123 m | [Observer](evidence/norwegian-decks/patrol/krivak-i-prior.jpg) | [Observer](evidence/norwegian-decks/patrol/krivak-i.jpg) | [Before](evidence/norwegian-decks/prior/C06-beam.jpg) and [after](evidence/norwegian-decks/final/C06-beam.jpg) | The angled bridge, open lattice, raised bow, raked funnel and low service deck give the escort a distinct profile. |

[Side comparison at a shared scale](evidence/norwegian-decks/scale.jpg) · [Rescue helicopter](evidence/norwegian-decks/detail/P5-rescue.jpg) · [Tractor and cart](evidence/norwegian-decks/detail/P5-tractor.jpg) · [Island](evidence/norwegian-decks/detail/P5-gallery.jpg)

## Art review and losses

Two independent internal reviewers compared coded A/B pairs at five poses per ship. Both chose B for P5 and A for C06. They used the reference study and the prior surface view as context. These are agent judgments of original game captures. No human preference or head-to-head result against another game was measured.

- **P5**. Adding paint to the old slab would have left the open bow gap. The first replacement raised the ramp, but the dark triangular underside still looked hollow. Raised shoulders and a lighter underside closed that gap. Broader yellow circles read better at low angles. Narrow white lines still break up, and the gray hull side looks flat in the observer.
- **C06**. The old model retained a better bow rise in the first comparison. Restored the rise with a curved bulwark, raised the diagonal lines clear of the funnel and muted the brightest small fittings. Fine cables fade against the water. The shaded bow rail is hard to see. Shared paint shading now reduces the repetitive plate grid on the new hulls only.
- **Parked rescue aircraft**. Folded blades, cabin glazing, the orange band and small wheels establish scale. The first contact shadow looked polygonal. A tapered color gradient softens the edge. The current wheel shadows are light, and the aircraft is static.
- **Tow tractor and cart**. Reviewers could distinguish both at close zoom. The cart largely disappears in the normal observer. The ochre hood chips look triangular up close. A tight camera also exposed a floating island pane. Shortening the window row removed it, confirmed by an independent close check.
- **Export**. The Blender round trip exposed duplicate internal tier faces. Removed the overlapping caps. Final positions and paint matched, with maximum normal component error below 0.00035. The two pennants passed 98 samples at 24 Hz. The Blender files use tiled UVs and editable vertex paint. The deck vehicles are separate source functions baked into the same game draw.

## Cost

| Ship | Earlier triangles | Near | Distant | Attribute bytes |
| --- | ---: | ---: | ---: | ---: |
| P5 | 10,624 | 14,117 | 10,329 | 1,524,636 |
| C06 | 3,740 | 10,014 | 6,566 | 1,081,512 |

Each ship uses one hull mesh. All ten matched views held at the same three or four total scene draws as before. Below 1.15 projected pixels per metre, fine rods and cloth retire together. The [range check](evidence/norwegian-decks/range/report.json) moves 850 → 1,000 → 850 m at a fixed time. Submitted scene triangles fell by 3,788 and 3,448, then returned to the original counts. This saves submission work and keeps the full vertex buffers. The escort remains much heavier than its predecessor. GPU time, distant shimmer during free play, crowded scenes and Mac performance remain unverified.

## Reproduction

Use Chromium and Blender 4.3.2 with the repository dependencies. CHROME overrides the browser path. Metres, +X starboard, −Z bow and +Y up in Three.js and GLB. Blender uses +Y bow and +Z up.

```sh
npm test -- --test-concurrency=3
npm run build && npm run offline
node tools/standalone.js
OUT=/tmp/patrol node tools/deck-patrol.mjs
OUT=/tmp/helm WIDTH=1440 HEIGHT=900 node tools/sea164.mjs
BASE=ed406f1 OUT=/tmp/prior node tools/deck-study.mjs --before
PAIR=/tmp/prior OUT=/tmp/final node tools/deck-study.mjs
RANGE=1 OUT=/tmp/range node tools/deck-study.mjs
DETAIL=1 OUT=/tmp/inspection node tools/deck-study.mjs
FILM=1 OUT=/tmp/orbit node tools/deck-study.mjs
DETAIL=1 FILM=1 OUT=/tmp/apron node tools/deck-study.mjs
node tools/deck-export.mjs /tmp/naval-models
```

At 8d02233 on ed406f1, 1,302 tests passed. The production build, offline build, standalone check, [helm](evidence/norwegian-decks/patrol/helm.json) and two observer selections passed. A separate local combined tree with #100 at 7361977 passed 29 targeted tests and all six observer selections. No changes to main are implied.

The [baseline](evidence/norwegian-decks/prior/report.json) captured e83cc2d. Its historical builder and ocean renderer were unchanged at ed406f1. The [paired run](evidence/norwegian-decks/final/report.json) checked the same public track, lens, distance of 1.04 lengths, time, orientation and viewport. The [inspection tool](evidence/norwegian-decks/detail/report.json) additionally translates and aims the camera at a local point on the rolled ship. These close shots assess art only. The normal UI route uses the unmodified spectator camera. Capture hashes describe the originals before compression for review. [Geometry and export record](evidence/norwegian-decks/export.jsonl).

This covers surface scale in #3. The broader player-camera and handling questions remain open.

## Tractor review · [#107](https://github.com/bpuryear/abyss-hunters/pull/107)

[Front and rear before and after](evidence/norwegian-decks/bumper-comparison.jpg) at 79ee981 and the winding fix. Both steel corners faced inward and disappeared under backface culling. Reversing the two triangles restored them without adding geometry or changing materials. The new exterior ray test failed on the old tractor. Both ends passed after the fix. The DETAIL run now includes both inspections. The same close cameras and light showed a thin yellow lip under each corner. Independent review found no change in scale or lighting. The chips remain angular and barely visible from across the apron. The ordinary Coastal drill 4 observer still showed both ships. The Blender and GLB check retained 14,117 carrier triangles and 10,329 in the distant mesh.

## Rescue 07 · P5 follow-up

The wheels looked suspended above a single soft shadow. Brightening the whole shadow would leave the tyre contacts indistinct. Each wheel now sits between ochre wedges in a shaded patch cut into the original deck gradient. Two orange doors carry the fictional number 07. The rotor crown and four joints give the folded blades a visible attachment.

[Previous apron](evidence/norwegian-decks/detail/P5-apron.jpg) · [Revised apron](evidence/norwegian-decks/rescue/P5-apron.jpg) · [Starboard](evidence/norwegian-decks/rescue/P5-rescue.jpg) · [Port](evidence/norwegian-decks/rescue/P5-portside.jpg) · [Coastal drill 4](evidence/norwegian-decks/rescue/observer.jpg)

An independent reviewer preferred the new treatment in both shuffled pairs at 1440 × 900. The orange doors separated the two dark panes and the wedges helped ground the tyres. The first port view lost the diagonal stroke of the seven. A winding correction and ray checks cover both numbers and all six wedges. The folded tips still overlap the tail visually from some angles. The orange patch is visible in the ordinary observer, but the small stencil needs close zoom. The aircraft stays parked.

At c77f78a the carrier used 14,473 near and 10,685 distant triangles, up 356 in each view, with 1,563,084 attribute bytes. Five matched inspection views kept the same draw counts. Repeating the Blender 4.3.2 round trip reproduced positions and colors exactly. Maximum normal error was 0.00031 or less, and the pennant passed 49 animation samples. The new paint and contact details remain in the distant mesh. This increases the submitted triangles even when the aircraft shrinks below a useful size. No native GPU comparison was made.

Run the detail and patrol commands above and compare [camera and draw records](evidence/norwegian-decks/rescue/report.json) with the [earlier pass](evidence/norwegian-decks/detail/report.json). Re-export the carrier alone with `node tools/deck-export.mjs /tmp/rescue P5`.

## Carrier distance pass

At less than 1.15 projected pixels per metre the carrier now omits small fittings, thin trim, tyre wedges and paint wear. The aircraft, folded blades, orange doors, tractor, cart, glazing and landing marks remain. The same hull mesh submits a shorter vertex range. Full detail holds at 14,473 triangles. The distant draw fell from 10,685 to 7,038 triangles (34.1%). Resident attributes stayed at 1,563,084 bytes. The escort remains at 10,014 and 6,566. Hardware frame time remains unmeasured.

The first cut to 6,970 triangles changed 23 pixels in the full-detail observer image. Keeping the seal and rubber in the original paint order restored those pixels. An independent geometry check matched both full meshes against c77f78a, including colors and normals. The [before](evidence/norwegian-decks/distance/before.json) and [after](evidence/norwegian-decks/distance/after.json) captures used identical cameras, lighting, time and draw counts. Four full-detail PNGs matched byte for byte at 15 m, 255 m, 920 m and again at 920 m after the switch at 925 m.

[Native crops, prior left and revised right](evidence/norwegian-decks/distance/pairs.png) follow the table order. [Pixel differences](evidence/norwegian-decks/distance/scores.json) count pixels where any 8-bit RGB channel changed in the 1440 × 900 SwiftShader captures.

| View | Changed | Change over 16 | Change over 32 |
| --- | ---: | ---: | ---: |
| Beam, 925 m | 200 | 31 | 6 |
| Quarter, 930 m | 223 | 30 | 4 |
| Raised, 1,000 m | 224 | 37 | 9 |
| Port, 1,250 m | 86 | 5 | 2 |

A blinded reviewer tied silhouette and clarity in all four pairs. The prior aircraft looked slightly fuller in the hazy port view. Deck occupancy tied in the other three views. Motion across the switch on native hardware still needs review.

Run both captures with the same browser and graphics backend. The sweep checks PNG hashes for the four full-detail pairs and the return to 920 m. The separate LOD1 Blender and GLB files contain the static distant geometry. The full exports retain animated pennants. [Blender 4.3.2 conversion checks](evidence/norwegian-decks/distance/export.jsonl) compared every exported triangle corner against the runtime geometry.

```sh
SWEEP=1 OUT=/tmp/deck-before node tools/deck-study.mjs --before
SWEEP=1 PAIR=/tmp/deck-before OUT=/tmp/deck-after node tools/deck-study.mjs
node tools/deck-range.mjs /tmp/naval-models
node tools/deck-export.mjs /tmp/naval-models P5 C06
```

## Escort 713

[Surface scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Port side](evidence/norwegian-decks/escort/port.jpg) · [Coastal drill 4](evidence/norwegian-decks/escort/observer.jpg) · [Both bows](evidence/norwegian-decks/escort/number.jpg)

The 123 m Krivak I used to lose its bridge depth in shade. Painting darker panes would have preserved the flat profile. Instead, 31 recessed windows wrap the existing wheelhouse. A cooler shadow falls under the roof, the decks have an oxide finish and the pale numerals follow the bow flare on both sides. The number 713 is fictional. Hull scale, roster identity and simulation state are unchanged.

The [broadside comparison](evidence/norwegian-decks/escort/beam.jpg) shows ae0f388 above the revision. The [wheelhouse sequence](evidence/norwegian-decks/escort/bridge.jpg) follows the four capture records in order. The two blinded reviews used eight shuffled pairs each at 1440 × 900 with the same clock, light and cameras. Both compared internal game images.

| Capture record | Near triangles | Distant triangles | Result |
| --- | ---: | ---: | --- |
| [ae0f388](evidence/norwegian-decks/escort/old.json) | 10,014 | 6,566 | Clear side windows, flat surrounds and an unmarked bow. |
| [First revision](evidence/norwegian-decks/escort/first.json) | 10,046 | 4,958 | Preferred in 8 of 8 pairs overall. The earlier windows read better from the beam. The new roof was bright, the numeral shadow heavy and the braces obscured some glass. |
| [Second revision](evidence/norwegian-decks/escort/final.json) | 10,390 | 4,958 | Softer paint, a guardrail, wipers and life rings. Preferred over the first revision in 7 of 8 pairs. The observer view tied. The reviewer spotted an open rail corner and some remaining overlap. |
| [Corrected model](evidence/norwegian-decks/escort/revised.json) | 10,470 | 4,958 | A separate unblinded recheck confirmed both rail returns meet the walls and the raised supports clear the windows. Life rings still look faceted at close zoom. |

Below 1.15 projected pixels per metre, one hull draw retains the windows and number while dropping small trim, louvers and deck fittings. Compared with ae0f388 this saves 1,608 submitted triangles at distance (24.5%) and adds 456 up close (4.6%). The resident attributes grew from 1,081,512 to 1,130,760 bytes. All 11 matched views retained their scene draw counts. The [range crops](evidence/norwegian-decks/escort/range.jpg) show 920 m and 925 m at twice the captured size, earlier model above revised. The return to 920 m reproduced the original 920 m image byte for byte in each run. Motion through the switch and hardware frame pacing on Mac remain untested.

The [Blender 4.3.2 checks](evidence/norwegian-decks/escort/export.jsonl) covered the full escort with 49 pennant samples and both static distant meshes. The full escort GLB is 1,173,388 bytes and its distant GLB is 468,540 bytes. Positions and colors matched exactly. Maximum normal error was below 0.000342.

For the player check, open Scenario setup → Coastal drill, enter scenario ID 4, begin battle and select Tern (Krivak I). Check both bows in orbit and return to normal observer zoom at 1×. Invincible remains available in the same drill. These observer checks leave the wider camera issue open.

```sh
node --test norwegian-decks.test.js
ESCORT=1 OUT=/tmp/escort-before node tools/deck-study.mjs --before
ESCORT=1 PAIR=/tmp/escort-before OUT=/tmp/escort-after node tools/deck-study.mjs
node tools/deck-export.mjs /tmp/escort C06
node tools/deck-range.mjs /tmp/escort
npm run offline
OUT=/tmp/escort-patrol node tools/deck-patrol.mjs
```
