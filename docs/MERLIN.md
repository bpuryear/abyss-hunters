# Merlin · 1987 close-in mount

[In-game comparison](evidence/merlin/compare.webp) · [Iowa and Invincible](evidence/merlin/scheduled.webp) · [Previous study](NORWAY_1987.md) · [Follow-up on the cabinet shadow](CABINET.md)

![Knox in Coastal drill, showing the radome and barrel cluster moving together](evidence/merlin/knox.webp)

The [November 1986 Missouri photograph][missouri] shows the dome leaning aft as the barrels rise. In the previous model the dome stayed upright on a fixed shelf. The new Blender model carries the dome, handholds and barrel group on one tilting saddle inside the turning cheeks. The clip shows a four-second test cue applied to the real Knox rig during a paused Coastal drill. The simulation receives no new contact. The game retains its idle motion, presentation cues and damage response.

Use **New patrol → Custom → Coastal drill → Transit vessel → Knox**. Set encounter 5 under Advanced. Follow Transit in Contacts and select **P → Mount** in the exterior. Try Oliver Hazard Perry at the same encounter for an angle across the muzzle. With Scheduled traffic, use encounter 5 for Iowa and 4 for Invincible, then **P → Deck detail**.

## Review and corrections

Two independent AI reviewers compared shuffled 1440 × 900 game frames at two poses per ship, the [Cold Waters study](COLD_VISUALS.md) and the three period close-ups in the [previous study](NORWAY_1987.md). Both chose the tilting model on Perry and Knox. In the [first trial](evidence/merlin/trial.webp) that was the upper left and lower right. The comparison measures visual preference between internal variants. No external player or competing game was scored.

The trial exaggerated the axle covers, lost half the upper clips and left a dark gap at the rear. I replaced the discs with shallow latches, restored all 16 clips, smoothed the enamel by joining only the shell vertices and deepened the saddle. It then struck the fixed rear panel in 20 of 67 test poses. Lowering that panel cleared [all 67 samples](evidence/merlin/sweep.json). A returning reviewer preferred both revised escorts and the compact reviewer saw no loss of framing. In the [final comparison](evidence/merlin/compare.webp) the previous version is on the left in both rows.

| Patrol view | Final deck triangles | Minimum clear space in px | Remaining weakness |
|---|---:|---:|---|
| Perry, 1440 × 900 | 3,040 | 135.9 | Broad circular shadow under a square cabinet |
| Knox, 1440 × 900 | 3,324 | 113.9 | White dome crosses the pale deckhouse during the turn |
| Iowa, 960 × 600 | 3,152 | 103.3 | Dark muzzle tips blend into the sea |
| Invincible, 960 × 600 | 3,040 | 88.6 | Searchlight dominates the forward view |

Escort margins measure the opening Mount view. The compact Deck detail check takes the minimum over 48 poses. [Before](evidence/merlin/before.json) · [After](evidence/merlin/after.json) · [Scheduled](evidence/merlin/scheduled.json) · [Flyby](evidence/merlin/cue.json)

## Which ships carried it?

The game shares one model across 16 selectable ships and two scheduled ships. These references guide the next individual refits. They do not establish a uniform 1987 fit.

| Subject | Dated observation | Next art decision |
|---|---|---|
| Perry | [Stark in May 1987](https://commons.wikimedia.org/wiki/File:USS_Stark.jpg) shows a pale dome above the hangar doors. | Retain the current hangar position for that appearance. |
| Knox | [Badger in 1985][badger] has a rectangular stern launcher. [Reasoner in 1991][reasoner] shows a pale dome at the stern. | Keep the low stern position provisional. Distinguish the two outlines when a specific hull and refit date are established. |
| Ticonderoga | [March 1985](https://commons.wikimedia.org/wiki/File:USS_Ticonderoga_%28CG-47%29_1985.jpg) shows a starboard platform by the forward stack. The game has one port roof position. | Check the opposite side before adding a platform. Compare mast heights and aft launcher shape with the [September 1987 silhouette][cg]. |
| Nimitz class | The model carries Eisenhower's number 69. The [1983 view][ike] shows a separate radar tower aft of the island. The [ship history][history] dates three installations to the 1985–87 overhaul. | Preserve 69, check the radar tower and find post-overhaul views before relocating the single roof fitting. |

Invincible retains the [fictional pre-refit patrol appearance](NORWAY_1987.md). Build owns scheduling.

## Reproduce

The moving pair uses 1,868 triangles and 3,416 packed vertices, down from 1,876 and 3,620. The existing rig and draw count are unchanged. The clearance test now reserves a 0.76 m radius above 2.5 m for the swept dome and checks that the packed crown and tips actually move. The 16 animated mount exports and two full ship exports matched the game within 0.000003 over each 288-frame loop. [Export checks](evidence/merlin/exports.jsonl)

On the combined tree with main at 34c6ebcb, 2,349 tests passed. The production and offline builds passed. Chromium used SwiftShader on Linux. Native GPU cost remains open. Use Node 24, Blender 4.3 and Chromium. FFmpeg with libwebp_anim is needed only for REEL. To rebuild packed source, follow the [Blender instructions](DECK_PATINA.md).

```sh
npm test
npm run build
npm run offline
WIDE=1 TRACK_CHECK=1 OUT=/tmp/merlin-wide node tools/mount-patrol.mjs perry knox
SMALL=1 OUT=/tmp/merlin-decks node tools/quay-photo.mjs
REEL=1 OUT=/tmp/merlin-reel node tools/mount-patrol.mjs knox
node tools/fleet-mounts.mjs /tmp/merlin-rigs perry knox spruance ticonderoga belknap leahy california adams nimitz forrestal kittyhawk tarawa iwojima longbeach virginia kidd
node tools/deck-export.mjs /tmp/merlin-hulls
node tools/quay-blend.mjs /tmp/merlin-hulls /tmp/Norwegian-Sea.blend P5 P6
```

[badger]: https://upload.wikimedia.org/wikipedia/commons/a/ac/USS_Badger_%28FF-1071%29_underway_in_the_Pacific_Ocean_on_1_December_1985_%286418976%29.jpeg
[reasoner]: https://upload.wikimedia.org/wikipedia/commons/9/9f/USS_Reasoner_%28FF-1063%29_underway_off_San_Diego%2C_California_%28USA%29%2C_on_14_June_1991_%286640071%29.jpg
[cg]: https://commons.wikimedia.org/wiki/File:Port_quarter_silhouette_view_of_USS_Ticonderoga_%28CG-47%29,_USS_Iowa_%28BB-61%29,_and_USS_Dewey_%28DDG-45%29_underway_September_1987_DN-SC-88-05511.jpg
[ike]: https://commons.wikimedia.org/wiki/File:USS_Dwight_D_Eisenhower_in_Med_1983.jpg
[history]: https://www.seaforces.org/usnships/cvn/CVN-69-USS-Dwight-D-Eisenhower.htm
[missouri]: https://upload.wikimedia.org/wikipedia/commons/3/34/A_side_view_of_a_Phalanx_Mark_16_20_mm-76-cal._close_in_weapons_system_being_fired_during_anti-aircraft_gunnery_training_aboard_the_battleship_USS_MISSOURI_%28BB_63%29._The_ship_is_on_a_-_DPLA_-_1434d05fc93e5a4055e12875d20c2d9b.jpeg
