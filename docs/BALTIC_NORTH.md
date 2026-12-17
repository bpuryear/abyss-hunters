# Sweden, Finland and Poland · ten Baltic studies

Choose **New patrol → Custom → Coastal drill → Transit vessel** in 1987. Try encounter 4 and 5. Follow Transit from Contacts, press P and choose Quarter, then Deck detail. Select Keep angle and let the patrol run for 12 seconds. Home returns to Sable.

[See the ten vessels in patrol](evidence/skerry174/wide.webp) · [Compare the moving decks](evidence/skerry174/loop.webp) · [Fleet costs](evidence/skerry174/cost.csv)

The art branch now offers 174 optional crossings across the eras, including 147 in 1987. The [Wave 7 audit](evidence/skerry174/wave7.csv) finds all 16 family names in the [proposed register](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv). These are studies in the existing Norwegian Sea drill. Scheduling them in normal traffic needs a geography and date review from Build. No new map, combat rules, save format or player controls.

| Study | Length × beam (m) | Look for | Near triangles | Far triangles |
| --- | --- | --- | ---: | ---: |
| Näcken | 49.5 × 5.7 | A mitten rises above the dark casing while a cork fender swings. | 31,972 | 14,674 |
| Västergötland | 48.5 × 6.1 | Two sailors share the sail, one waving and one using binoculars. | 29,256 | 13,560 |
| Stockholm | 50 × 7.5 | Two sailors lift an oar together beside an orange dinghy. | 16,516 | 9,286 |
| Norrköping | 43.6 × 7.1 | Two hatch covers slide apart and a crewman appears with a mug. | 14,498 | 7,947 |
| Atle | 104.6 × 23.8 | Watch the deckhand signal as the crane carries the buoy cage outboard. | 16,384 | 8,731 |
| Helsinki | 45 × 8.9 | Two window washers work on different beats. | 12,682 | 4,780 |
| Turunmaa | 74.1 × 7.8 | Watch the sailor and the striped windsock move against the rail. | 15,112 | 5,952 |
| Pohjanmaa | 78.2 × 11.5 | Timber pallets rise through the opening in the marked deck lane. | 21,708 | 8,649 |
| Wodnik | 72.2 × 11.9 | Two cadets salute as the flag rises. | 14,518 | 5,471 |
| Project 206F | 58.2 × 7.72 | A lifebuoy drill between the stern reels. | 16,484 | 8,925 |

The eight surface ships also have animated searchlights. The loop sheet shows seconds 3, 6, 9 and 12. Helsinki's wash repeats every three seconds, so the sheet uses 3, 4, 5 and 6 instead. The run captured all six samples there.

## Visual review

Two independent AI reviewers chose **A B A B A B A A B A** and **A A A B A B A A B A** in the [shuffled camera test](evidence/skerry174/blind.jpg). A is the left pair in each row. Rows follow the table. Kept the nine shared choices and the closer A on Västergötland for crew readability. Stockholm's flag no longer covers the boat. Wodnik's mast clears both cadets. Atle's cage can still briefly hide the signaler.

[Recognition sheet](evidence/skerry174/match.webp) · [Ten profiles](evidence/skerry174/after.csv) · [All 16 Baltic profiles](evidence/skerry174/wave7-profiles.csv)

Number the top two rows 1–10 in reading order. Two further blind AI reviewers both matched the shuffled quarters below to 3, 7, 6, 10, 9, 5, 8, 2, 1, 4. These were cropped 960 × 600 game captures, with paint and sea cues visible. Both found the two submarines hardest. The low hulls lose contrast at sunset. With fixed above-water geometry alone rescaled to a common 192 px length, the submarines overlap by 70.5%. Pohjanmaa and Wodnik have the highest overlap at 80.6%. Human recognition under time pressure is untested.

## Reference limits

- The [Näcken study](https://raw.githubusercontent.com/h-i-sutton/h-i-sutton.github.io/2eaf2a7378b0994a3b5ef934997063d47a55822a/images/Swedish-Submarine-Nacken-AIP.jpg) uses dark finish and tail cues from a later dry-dock photograph. The [conversion account](https://github.com/h-i-sutton/h-i-sutton.github.io/blob/2eaf2a7378b0994a3b5ef934997063d47a55822a/_posts/2021-03-03-5-most-influential-submarine-designs-ever.md) dates conversion to 1988. The game shows a short hull. A [secondary game database](https://github.com/guiqulaxi/gcblueengine/blob/4cd3d1f57b80aec6f7d9751a34c1f36d4283bb9d/database/py/sub/Vastergotland.py#L12) suggests late 1987 for Västergötland. Do not assume either vessel was available throughout the year.
- Atle uses the Swedish [class grouping](https://github.com/dskrenta/harvix/blob/734e08e2a60cc1248ccc46a9afdb93797d65ed97/wikidb/Atle_class_icebreaker#L1) and tabulated [length](https://github.com/chabrowa/semantification/blob/a57d89253d57f9db56047a41eea4696be15dd1fa/benchmark/dbpediaTables/dbo_length-311.csv#L5016) and [beam](https://github.com/chabrowa/semantification/blob/a57d89253d57f9db56047a41eea4696be15dd1fa/benchmark/dbpediaTables/dbo_shipBeam-599.csv#L5062).
- A [Polish fleet image](https://raw.githubusercontent.com/dwhiffing/fury/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/pl/navy/image11.jpg) from an alternate-history archive served as general context only. Reliable 1987 photographs of each class remain outstanding. Dimensions, paint, individual markings and configurations are provisional. All crew scenes are fictional. No third-party images are bundled.

## Verification

[Build and capture checks](evidence/skerry174/checks.json) · [Cutoff sweep](evidence/skerry174/thresholds.csv) · [Contact shadows](evidence/skerry174/shadow.json) · [Native adapter probe](evidence/skerry174/native.json)

- The offline game combines the art branch with main at 97d9605c. Production built with a bundle size warning. All 2,313 tests passed. The viewer cycled all 174 entries. The previous 164 viewer records, 101 hull records and 121 anchor records were unchanged.
- All 20 GLBs and ten motion files reproduced byte for byte. Blender 4.3.2 reopened the 174-ship scene with 849 animated parts. The ten scenes passed 96 clearance poses for each of 36 assemblies. Maximum sampled runtime motion error was under 0.003 mm.
- All ten completed near, distant and return zoom checks and restored from saved patrols. Home cleared AI observation in both runs. Eight surface ships returned identical frames per run. The two submarines differed in small image patches with a maximum per-channel RMS difference below 0.1 on a 0–255 scale.
- Atle's suspended load moved its shadow across the deck. At 0, 3, 6, 9 and 12 seconds the viewer measured 7,492, 6,012, 675, 6,012 and 7,492 darkened pixels. The shadow returned to the original center and area.
- Near geometry totals 189,130 triangles. Distant geometry totals 87,975, down 53.5%. Minimum fixed silhouette overlap between levels is 99.26% side and 99.39% overhead. These are geometry measurements. The machine exposed only SwiftShader, leaving native GPU time unmeasured.
- [Repeat visits](evidence/skerry174/reuse.json) in one tab started with Sacramento and cycled the ten twice. JavaScript heap measured 27.79, 29.99 and 30.13 MiB after warmup and each cycle. Backing storage measured 41.06, 50.28 and 50.28 MiB. Median switch to helm was 330 ms in software Chromium. Longer-term retention is open.

## Reproduce

Use the repository npm dependencies, Blender 4.3.2 and Chromium. Start with `sh tools/eras/rebuild.sh` for a fresh model directory.

```sh
export FLEET_MODELS="$PWD/tools/atlantic12/models"
ships='nacken vastergotland stockholm norrkoping atle helsinki turunmaa pohjanmaa wodnik p206f'
blender -b --factory-startup -t 1 --python-exit-code 1 -P tools/wave3/clearance.py -- "$FLEET_MODELS" $ships
node tools/wave3/check.mjs "$FLEET_MODELS" > motion.json
node tools/check-naval.mjs "$FLEET_MODELS" > metrics.json
node tools/fleet-scorecard.mjs metrics.json > cost.csv
node tools/hull-cutoffs.mjs $ships > thresholds.csv
node tools/coastal-profiles.mjs north > after.csv
node tools/deck-contact.mjs > contacts.csv
npm test
npm run build
npm run offline
SEED=4 COMPACT=1 HOME_CHECK=1 OUT=results/small node tools/sea-trials.mjs $ships
SEED=5 LOOP_CHECK=1 HOME_CHECK=1 OUT=results/wide node tools/sea-trials.mjs $ships
OUT=results/zoom node tools/zoom.mjs $ships
node tools/transit-restore.mjs $ships
FLEET_CYCLE=nacken,vastergotland,stockholm,norrkoping,atle,helsinki,turunmaa,pohjanmaa,wodnik,p206f SOFTWARE=1 node tools/fleet-startup.mjs dist/Abyss.html
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
node tools/fleet-viewer/shadows.mjs
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/fleet-viewer/assemble.py
node tools/fleet-gpu.mjs $ships
```
