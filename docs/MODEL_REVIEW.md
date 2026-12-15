# Model reviews · 0.38

The [Cold Waters study](COLD_VISUALS.md) provides visual criteria for these internal reviews. The available manual art and editorial stills cannot establish parity in moving gameplay. No marks, textures or models from another game are included.

## Underwater insert

Two independent reviewers inspected the new model. One preferred the top of the [unlabeled pair](evidence/core38/pair38.jpg) for its proportions and metal finish but lost the bottom edge against the dark sea. The other judged the specks too much like stars and asked for a visible source of light above. We increased the edge reflection and brought the rippled surface into frame. Both reviewers preferred the new separation and the softer surface in motion. Strong swirls in the initial frame remain distracting.

[Initial view](evidence/core38/paused.png) · [Live](evidence/core38/live.png) · [Side view](evidence/core38/middle.png) · [Outcome](evidence/core38/end.png)

The final UI changed after the lighting review. The three paint accents share one model. Echo received detailed in-game inspection. Drift and Tide need separate paint checks in motion.

## Existing library

- [Individual findings for 36 gallery slots, six legacy vessels and four shore variants](evidence/core38/vessel-review38.md). The main weakness is silhouette repetition. Start with King George V and Bismarck and the three 1987 submarine profiles at 200 pixels. Gallery evidence covers intact views. It leaves damaged states, distance transitions and motion unverified.
- [Six room assessments](evidence/core38/interior-review38.md). It is hard to tell where the crew is working. Compare the [support deck](evidence/core38/support-working.png) and [damage view](evidence/core38/damage-room.png). Only Helm had a second angle available.
- [Additional objects, terrain and effect coverage](evidence/core38/other-review38.md). This audit used earlier stills. Referenced local results paths are working captures, only selected examples are archived here.

Future model changes require independent desktop review under AGENTS.md. Track missing views separately from judged captures.

## 0.41 · Civilian silhouettes and the supply tanker

[Geometry measurements, review limits and paired captures](evidence/core41/models41.md) cover four original models. The comparisons used internal reviewers and the reference studies above.

- **Fjord.** The revised [funnel bands](evidence/core41/G1-quarter.jpg) appear cleanly separated in the quarter view. Broadside paint variation remains subtle.
- **Bergen.** The forward house and two open gantries distinguish it from Fjord in the [small silhouette comparison](evidence/core41/sheet.png). The [green hull](evidence/core41/G2-beam.jpg) shares Fjord’s underwater form. Review prompted softer, irregular runoff marks.
- **Puffin.** [Forward glazing and side doors](evidence/core41/G3-quarter.jpg) give the tug’s cabin a clearer scale. Some close-up weathering still resolves into wedges.
- **Kelda.** Compare the [previous deck](evidence/core41/tanker-before/deck.png) and [raised walkways](evidence/core41/tanker-after/deck.png). The reviewer preferred all three revised angles. The bright pipes still draw the eye overhead, and the wash is hard to see [broadside](evidence/core41/tanker-after/beam.png).

## 0.44 · Civilian fleet at sea

**Independent, unblinded review.** I knew which build I was viewing. I inspected seven final 1280 × 720 in-game stills with the interface hidden. All three ships pass this visual check. I saw no obvious clipping, floating hulls or paint applied to the wrong surfaces.

- **Fjord · Accepted.** The [broadside](evidence/core44/B/G1-beam.png) occupies about 55% of the frame width, close to the 54% example in the [Sea Power study](SEA_VISUALS.md). The gaps between the three cranes keep the skyline legible. In the [quarter view](evidence/core44/B/G1-quarter.png), ribbed containers and dark recesses beneath the cargo give the deck depth. The yellow crane faces look flat and the rust streaks are too evenly spaced.
- **Bergen · Accepted.** The forward house, green hull and two open gantries distinguish Bergen from Fjord [broadside](evidence/core44/B/G2-beam.png). The [quarter view](evidence/core44/B/G2-quarter.png) shows a narrow ochre rail above the worn hull. The [overhead view](evidence/core44/B/G2-overhead.png) separates the hatch covers, hinges and gantry shadows clearly. Repeating rows of whitecaps are most conspicuous from this angle.
- **Puffin · Accepted.** The [quarter view](evidence/core44/B/G3-quarter.png) gives the strongest sense of distance. The dark glass, white wake and hazy ship near the horizon create distinct layers, as in the [Cold Waters briefing study, page 5](COLD_VISUALS.md). In the [broadside](evidence/core44/B/G3-beam.png), the tires look evenly stamped and a bright foreground crest competes with the tug. Both views use the nearest zoom stop, so apparent width across these captures cannot establish relative vessel scale.

**Next visual test.** Compare short matched sequences with broken hull reflections and localized bow spray, two cues visible in the Sea Power reference. Keep the orbit, weather and elapsed time fixed. Check whether the waterline stays readable at half size and whether seams or glass shimmer during a turn. These stills cannot establish motion quality, performance or parity with either reference game.

[Separate blind comparison of the two internal builds](evidence/core44/blind.md)

## 0.49 · Cargo ships at economy resolution

An independent internal reviewer scored eight anonymous 1280 × 720 gameplay stills before learning that A was 0.49 and B was 0.48. Each score covers both economy views on a ten-point scale. Higher is better throughout. The [Cold Waters briefing](COLD_VISUALS.md) informed the composition review only.

| Model | Build | Scale | Silhouette | Materials | Lighting | Water contact | Freedom from visible flaws |
|---|---|---:|---:|---:|---:|---:|---:|
| Fjord | A | 6 | 7 | 5 | 6 | 5 | 5 |
| Fjord | B | 6 | 7 | 5 | 6 | 5 | 4.5 |
| Bergen | A | 6 | 7 | 5 | 6 | 6 | 5 |
| Bergen | B | 6 | 7 | 5 | 6 | 6 | 5 |

**Fjord (G1) · Slight preference for A.** In the [B broadside](evidence/core49/B/G1-beam-economy.png), thin dotted lines above the cranes appear detached against the sky. The [A broadside](evidence/core49/A/G1-beam-economy.png) keeps the crane outlines cleaner. The quarter views in [A](evidence/core49/A/G1-quarter-economy.png) and [B](evidence/core49/B/G1-quarter-economy.png) look nearly identical.

**Bergen (G2) · Tie.** The forward house and gantries read equally well in the [A broadside](evidence/core49/A/G2-beam-economy.png) and [B broadside](evidence/core49/B/G2-beam-economy.png). Bow foam in both quarter views, [A](evidence/core49/A/G2-quarter-economy.png) and [B](evidence/core49/B/G2-quarter-economy.png), gives Bergen a clearer waterline than Fjord.

Oversized foreground waves weaken the sense of scale on both ships. Hull paint looks flat and fine edges remain blurry. A separate byte comparison confirmed that the native broadside PNGs matched exactly across builds for each ship. Native quarter views and motion remain unreviewed. A useful follow-up would count frames with detached rigging during the same slow orbit in each build.
