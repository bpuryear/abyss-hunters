# Norwegian Sea patrol · 1987

In **New patrol → Custom → Coastal drill**, leave **Scheduled traffic** selected. Use Advanced to set encounter 4 for Invincible (Transit) and Krivak I (Tern), or 5 for Iowa (Transit). Select the ship under Contacts, then use **P → Deck detail**. Compare the aft profile in Quarter and use Mount for the moving assembly.

![Blender studies at left and compact patrol captures at right](evidence/norway-1987/review.webp)

## What the photographs changed

[Krivak I before and after, top to bottom](evidence/norway-1987/krivak.webp) · [Iowa before and after, left to right](evidence/norway-1987/iowa.webp)

**Krivak I** · The [20 March 1987 view of Poryvistyy](https://commons.wikimedia.org/wiki/File:Poryvistyy1987.jpg) shows two stepped stern gunhouses. Both face aft. The previous model carried a hangar and landing circle. The new quarterdeck has a fixed lower twin and an animated upper twin on the lowered roof. The [1987 view aboard Zharkiy](https://commons.wikimedia.org/wiki/File:AK-726.jpg) shows the twin barrels and recessed face. The [June 1988 view of Zadornyy](https://commons.wikimedia.org/wiki/File:Zadornyy1988.jpg) informed the four rounded forward casings and mast screen. The hull number 713 belongs to the game.

**Iowa** · [Mount 23, Norfolk, 7 June 1986][iowa] and [USS America, DN-SC-82-05394][america] show a low rectangular cabinet, sloping cheeks, a pale clipped dome and small steps. The Blender model now uses these features. The conspicuous round side cover from the [previous study](DECK_PATINA.md) is gone. This shared design reaches Iowa, Invincible and 16 selectable transits. The photographs establish the shape on US ships. Placement and availability on other ships remain estimates.

**Invincible** · The [refit history](https://en.wikipedia.org/wiki/HMS_Invincible_(R05)#Modifications) places her in refit in 1986–89, when the earlier Phalanx pair gave way to Goalkeepers. The scheduled 1987 sailing uses a fictional pre-refit appearance. A [1991 photograph](https://commons.wikimedia.org/wiki/File:HMS_Invincible_1991_DN-ST-92-01125s.jpg) is too late to verify the earlier deck. Build owns the patrol dates and roster.

[iowa]: https://upload.wikimedia.org/wikipedia/commons/3/3f/The_mount_No._23_Mark_16_20mm-76-caliber_Phalanx_close_in_weapons_system_on_the_05_level_deck_area_of_the_battleship_USS_IOWA_%28BB-61%29_-_DPLA_-_8638eca27b0a1774eda1144396d1539e.jpeg
[america]: https://upload.wikimedia.org/wikipedia/commons/7/70/A_right_side_view_of_one_of_three_Mark_15_%283X1%29_Phalanx_weapons_systems_installed_aboard_the_aircraft_carrier_USS_AMERICA_%28CV-66%29_in_June_1980._The_3%2C000_rounds-per-minute_system_si_-_DPLA_-_30ed1ba515298daf9c62cc4ca82c2a41.jpeg
[missouri]: https://upload.wikimedia.org/wikipedia/commons/3/34/A_side_view_of_a_Phalanx_Mark_16_20_mm-76-cal._close_in_weapons_system_being_fired_during_anti-aircraft_gunnery_training_aboard_the_battleship_USS_MISSOURI_%28BB_63%29._The_ship_is_on_a_-_DPLA_-_1434d05fc93e5a4055e12875d20c2d9b.jpeg

## Remaining visual differences

* In the [November 1986 Missouri photograph][missouri] the dome tilts with the barrels. This first rig kept the dome upright. The [subsequent Blender revision](MERLIN.md) couples the two parts.
* Krivak's first pass made the upper housing too small. Enlarging it by 70% brought the two closer, though the upper barrels remain shorter. The lower gun is static. The upper one still disappears at the existing 650 m detail cutoff.
* The searchlight positions, weathering and motion are artistic choices. No combat events, firing rules, saves or patrol schedules changed.

## Checks

The first 960 × 600 pass clipped Krivak's assembly by 8.32 px. Moving the camera back and lowering its focus restored 74.94 px of clear space at the tightest sampled pose. Each ship was exercised in the paused patrol across 48 poses per viewport, followed by a return to Sable. The game clock held. The Perry and Knox passes also exercised the tracking preview.

| Ship | Hull near / far | Near deck solids | Minimum free px at 960 × 600 / 1440 × 900 |
|---|---:|---:|---:|
| Iowa | 19,998 / 15,682 | 3,160 | 103 / 189 |
| Invincible | 14,473 / 7,038 | 3,048 | 88 / 167 |
| Krivak I | 10,444 / 4,972 | 3,180 | 74 / 146 |

The US assembly saves 24 triangles per installation. Each deck pair still takes one solid draw and one transparent beam. The Blender sweep found no moving-part intersections across 67 samples for Merlin or Skua. Fulmar and Cormorant retain modeled pivot contacts. Reopening the three animated GLBs and comparing 288 frames per ship gave a maximum transform difference below 0.000003. The patrol captures used Chromium and SwiftShader. Hardware frame times remain unmeasured.

[Compact](evidence/norway-1987/compact.json) · [Wide](evidence/norway-1987/wide.json) · [Perry and Knox](evidence/norway-1987/optional.json) · [Hull exports](evidence/norway-1987/hulls.jsonl) · [Animated exports](evidence/norway-1987/rigs.jsonl) · [Overlap sweep](evidence/norway-1987/overlap.json) · [Build hashes](evidence/norway-1987/SHA256SUMS)

Reproduce on the combined tree with main at 69727eb3 using Node 24, Blender 4.3 and Chromium. Follow the [previous Blender rebuild](DECK_PATINA.md) for the source parts. The game already includes their packed meshes.

```sh
npm test
npm run build
npm run offline
node tools/deck-contact.mjs
node tools/deck-export.mjs /tmp/norway
node tools/quay-blend.mjs /tmp/norway /tmp/Norway.blend
SMALL=1 OUT=/tmp/compact node tools/quay-photo.mjs
OUT=/tmp/wide node tools/quay-photo.mjs
TRACK_CHECK=1 OUT=/tmp/transit node tools/mount-patrol.mjs perry knox
```
