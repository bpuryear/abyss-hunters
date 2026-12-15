# Convoy · Original review

## Why these three

The former liners had similar flat layers of windows, unconvincing lifeboat mounts and sparse working decks. At tug scale, foam and a bare foredeck distracted from its compact silhouette. More paint alone could not change the outline. We kept the original meshes as the lightweight tier and reserved detailed Blender geometry for the inspected subject. One indexed draw per ship was the performance target. The fallback stays available if the optional 1987 pack cannot load.

All three are original, fictional interpretations. Dimensions follow the game's traffic envelopes. Small projections include railings and fenders. Puffin carries a fictional Kelda registration. The artwork has no claimed one-to-one historical counterpart.

| Ship | Length × beam × draft, m | Air draft, m | Earlier triangles | Revised full / reduced rigging | Geometry bytes |
|---|---|---:|---:|---:|---:|
| Fjord | 148.09 × 22.13 × 8 | 31.72 | 12,862 | 26,398 / 25,790 | 1,406,413 |
| Bergen | 148.12 × 22.13 × 8 | 29.41 | 11,052 | 31,068 / 23,100 | 1,639,733 |
| Puffin | 42.34 × 11.55 × 3.8 | 17.76 | 9,324 | 22,712 / 19,928 | 883,347 |

## Visual review and losses

An artist-independent critique used the [Cold Waters study](../../COLD_VISUALS.md), manual pages 5 and 43, and the [Sea Power study](../../SEA_VISUALS.md) with its linked community screenshot. Those references informed framing, hull wear, contact shadows and water reflections. Different lighting and unknown modifications preclude a direct game ranking. No external artwork is packaged.

One separate reviewer saw nine independently shuffled A/B pairs without version labels. Each row below lists beam, quarter and four seconds underway, in that order. A second independent visual reviewer passed all three revised models for Balanced desktop. These are internal judgments at 1440 × 900. Widths from separate follow cameras measure readability, not relative scale.

| Model | Preferred side and revised side | What changed after criticism | Remaining losses |
|---|---|---|---|
| Fjord, ~920 px | B/B · B/B · B/B | Stepped loads, shaded galleries, crane cabs and hooks clarify scale. Closed the F–J gap, softened lettering and picked out forward drums. | Light stencils repeat. A crane merges with the aft bridge from one angle. Cables fade against the sea. |
| Bergen, ~930 px | B/B · A/A · A/A | Added lifeboat cradles, foredeck winches, side doors, companionways and occlusion. Open gantries and the forward glasshouse read well against the sky. | Uniform dark windows, repetitive hatch highlights and ~45 px of stern margin. The earlier light bridge stood out more. |
| Puffin, ~365 px | B/B · B/B · A/A | Curved bow rub strip, warm drum, suspended fenders, stack recesses and shaded deck detail make the work area legible. | Closest choice. Pale cabin was easier to see. Small nameboard, regular tyre spacing and occasional distant traffic behind mast. |

The two sampled times show restrained liner motion and more apparent movement on the tug. A nearly continuous white foam edge and weak broken hull-colour reflections remain visible. Still pairs cannot establish smooth motion. The nine-second reel uses the field guide's real-time scene sampled at fixed times. It illustrates the orbit and water motion separately from gameplay.

# Offshore · Original review

| Asset | Scale | Triangles | Animation | Review outcome |
|---|---|---:|---|---|
| Nordlys | 17 × 5 m hull, 1.65 m draft | 27,167 | Two-second ensign morph | Rescue gear, coiled lines, steps and panes help establish scale from aft. The HUD covered the stern on a short desktop. The compact orders card and shifted view restore it. |
| Havlys | 52 × 62 m deck, 73.38 m air draft | 42,952 | Twelve-second crane slew | Clear gaps between braces, a reinforced helipad and louvres distinguish the decks. The jacket stays fixed through the swell. Rails and repeated tank caps remain conspicuous. |
| Atlas | 56 × 19 m pontoon, 3.1 m draft | 34,878 | 24-second cycle, seven channels | Winches, falls, sheaves and hook block move together. Cable endpoints were checked over 577 samples. The scripted lift omits load swing and line sag. Thick ropes can dominate the lattice. |
| Valen | 12 m drum, 17 m above water, 22 m below | 24,690 | Two-second cup rotor cycle | Turning the landing toward the stop also exposed the sign. Glazing, rust band and rails break up the drum. Fine stays alias and foam can form a ring. |
| Heimdal | 97 × 20 m, 4.85 m draft | 37,924 | Hull motion only | Green funnel and boat cradles improve recognition. Long balcony tiers, repetitive streaks and faint stern lettering need another pass. |

An independent critic used the [Cold Waters study](../../COLD_VISUALS.md), the closest [Sea Power imagery](../../SEA_VISUALS.md), the manual illustrations and a community screenshot. They reviewed real 1440 × 900 frames from two angles plus the original angle 3.1 seconds later. They flagged dry surfaces, mismatch between sky and deck light, flat glass and unconvincing water contact. We corrected a cloned reflector uniform that generated a wake on a stationary launch, added local wet paint, broke up surface contact and shaded the glass.

Two independent reviewers each received ten version-hidden pairs in randomized order. Both tests held models, time and orbit constant. The baseline used the high light with the new contact shader. The first challenger aligned the direct light with the low sun and added the revised paint. The second used an intermediate light. Each score is the number of views where the challenger was preferred out of two. The comparisons are internal. They establish no ranking against another game.

| Lighting trial | Nordlys | Havlys | Atlas | Valen | Heimdal | Total |
|---|---:|---:|---:|---:|---:|---:|
| Low direct sun | 0 | 0 | 0 | 2 | 1 | 3 / 10 |
| Raised key | 0 | 1 | 0 | 1 | 2 | 4 / 10 |

**Decision.** Restore the brighter high key for legible working decks. Retain the new glazing, lower the hull staining contrast and keep wet paint. This trades strict alignment with the reflected sun for clearer small details. A separate reviewer passed all five models in the accepted desktop views. Pale upper latticework and the hard cloud edge still compete with the silhouettes. The scores above belong to the two earlier trials. The ten-second clip preserves the low-sun trial as evidence. It samples the game renderer at 20 frames per second and does not measure interactive frame rate.
