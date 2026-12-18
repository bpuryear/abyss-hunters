# Three US nuclear cruisers

Choose **New patrol → Custom → Coastal drill**. Set Transit to Long Beach, California or Virginia and choose encounter 4 in Advanced. Follow Transit in Contacts and pause at three seconds. In Photo, Deck detail looks at Long Beach’s upper Mk 10, California’s starboard Phalanx or Virginia’s aft Mk 26. Return to patrol to resume.

![Three crossings at the quarter and in Deck detail](evidence/cgn/patrol.webp)

[Old and new profiles](evidence/cgn/compare.webp) · [Close inspection](evidence/cgn/inspection.webp) · [Test records](evidence/cgn/results.txt)

The three existing 1987 choices keep their names, dimensions, routes and saved keys. The new Blender builds add six moving mounts apiece with independent training and elevation, staggered pauses and a twelve-second return to rest. The 50-star ensign moves separately. All three use 32-bit vertex indices. These are ambient clips. Target selection, tracking a live contact, launch events, damage and weapon effects remain outside this art change. Antennas, boats, Harpoon racks, ASROC boxes and armored launchers stay fixed.

## Building from photographs

The drawings use metres, +Y toward the bow and Z=0 at sea level. Positions come from scaling photographic features against the registered hull length. They represent a late-eighties fit. Heights, equipment on the hidden side, antenna patterns, weathering and the exact day of each refit are estimates. No photo textures or third-party models are included.

- **Long Beach CGN-9, 219.8 × 22.3 m.** The [overhead view](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_Long_Beach_%28CGN-9%29%2C_circa_1990.jpg) shows the tandem forward launchers, broadside guns, angled canisters and aft landing lines. Its page title says circa 1990, while the description says June 1989. The [head-on view](https://commons.wikimedia.org/wiki/File:USS_Long_Beach_%28CGN-9%29_underway_off_the_coast_of_Southern_California%2C_21_June_1989_%286445401%29.jpg) from 21 June 1989 shows how plain the plated tower actually was. Keep its two narrow window strips, small projecting wings, stacked dark directors and open after mast. The [1987 landing photo](https://commons.wikimedia.org/wiki/File:DN-ST-88-01860-SH-2_Sea_Sprite_lands_aboard_USS_Long_Beach_%28CGN-9%29%2C_1987.jpg) shows the quarter number and nets. The single 5-inch mounts use the angular Mk 30 model.
- **California CGN-36, 181.7 × 18.6 m.** The [14 November 1987 overhead](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_California_%28CGN-36%29_underway_at_sea%2C_14_November_1987_%286419090%29.jpg) fixes the white forward transfer box, ASROC magazine, paired towers, gun positions and offset landing circle. The [1986 bow view](https://commons.wikimedia.org/wiki/File:USS_California_%28CGN-36%29_underway_off_the_coast_of_Southern_California_%28USA%29_on_5_November_1986_%286449876%29.jpg) and [1987 starboard view](https://commons.wikimedia.org/wiki/File:USS_California_%28CGN-36%29_underway_at_sea%2C_in_1987.jpg) informed the bridge and Mk 13 silhouettes. The rear radar uses an existing open reflector as a proxy.
- **Virginia CGN-38, 178 × 19.2 m.** PH2 D. Kneisler’s [bow view](https://commons.wikimedia.org/wiki/File:USS_Virginia_%28CGN-38%29_elevated_starboard_view.jpg) and [quarter view](https://commons.wikimedia.org/wiki/File:A_starboard_quarter_view_of_the_nuclear-powered_guided_missile_cruiser_USS_VIRGINIA_%28CGN_38%29_underway_off_the_coast_of_Cape_Henry%2C_Virginia_%28VA%29_-_DPLA_-_3d5d1f020c332896cca3ae6f8756244c.jpeg) were taken off Cape Henry on 1 November 1985. Both views matter here. The twin rails, recessed forward racks, stepped directors, aft boxes on raised feet and white transfer lines distinguish her from California. A [1991 view](https://commons.wikimedia.org/wiki/File:USS_Virginia_%28CGN-38%29_underway_in_the_northeastern_Mediterranean_on_26_April_1991_%286478193%29.jpg) gives a later comparison. The lighter rounds and bands are a readability choice. They do not establish a particular loadout.

## Critique and changes

Two independent reviewers judged unlabeled beam and quarter pairs from the first pass with column order reversed for California. Each gave one score out of ten for identification, legibility and realism. The scores are subjective and the comparisons are internal. The table gives old → first pass.

| Ship | Judge A | Judge B | What changed after review |
| --- | --- | --- | --- |
| Long Beach | 6.5 → 8.5 | 5.5 → 8 | Kept the historically plain tower. Added wing braces, lights, mast whips and access detail near the second launcher. Replaced the borrowed landing marks with a centered fork and removed bollards from the landing area. |
| California | 5.5 → 8.5 | 5 → 8.5 | Reduced the magazine roof glare, cleared the landing grid and added safety nets. The aft gun still loses contrast against the horizon. |
| Virginia | 5.5 → 8 | 5.5 → 8.5 | The dark missiles disappeared against the deck. Lightened them and moved the tall foredeck whips away from the launcher. The aft boxes still overlap at broadside. |

![Earlier and corrected Virginia starboard bow at the same setting](evidence/cgn/bow.webp)

A further review found a dark wedge on Virginia and a smaller discontinuity on California. A thin scupper streak cast a baked shadow across an entire plate. At Virginia’s starboard frame 0.66, red channel values at the shared corner were 0.015 and 0.242. Skipping scupper marks and hull lettering as shadow casters brought those values to 0.246 and 0.242. A regression test checks the join. The reviewer confirmed that the discontinuities disappeared on both ships. The Long Beach bridge close-up still crops the highest director. Select Foremast for the upper structure. The hull-number tests check each painted triangle at both draw distances.

A separate, unlabeled comparison paired 1440 × 900 patrol shots with three official [Cold Waters](https://store.steampowered.com/app/541210/) stills. The reviewer preferred the [daylight ship](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734) for surface wear and shadow depth over California (8.5 vs 7), Virginia over the [backlit ship](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_a208ef57d2dc0e8d44053be7913cf34078050a04.1920x1080.jpg?t=1731022734) for legibility (7.5 vs 7), and Long Beach over the [stern view](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_4a77d000676aaed590d811f923f6686bcfbd953c.1920x1080.jpg?t=1731022734) for recognition (7.5 vs 7). Camera, lighting, subjects and interface coverage differ, so this does not establish an overall ranking. The [reference study](COLD_VISUALS.md) and full-size comparison point to the next improvements. Increase local shading below overhangs and vary the finish of large steel panels. Check the distant contact’s waterline in haze and reduce foreground glare with the renderer team.

## Cost and verification

| Ship | Old close / reduced triangles | New close / reduced | Side / plan overlap | CPU median / p95, ms |
| --- | ---: | ---: | ---: | ---: |
| Long Beach | 17,122 / 10,644 | 61,308 / 32,850 | 99.32% / 99.92% | 0.126 / 0.197 |
| California | 15,312 / 9,270 | 39,826 / 24,696 | 99.36% / 99.92% | 0.080 / 0.139 |
| Virginia | 14,570 / 8,654 | 37,679 / 21,071 | 99.25% / 100% | 0.063 / 0.118 |

Overlap compares each new reduced silhouette to its full mesh at 2.4 pixels per metre. The single-file game grew from 46,983,018 to 48,893,159 bytes. CPU times cover 2,160 animation updates per model under Node 24 on a shared CPU. Chromium ran SwiftShader. Native GPU frame times remain unmeasured.

The first reduction lost 578 of 10,404 mount contacts. Both Mk 10s lost their top rings in every frame. Extending the retained column to 2.31 m for those two stations restored all contacts. A new test requires all 28 ring points for each launcher. Blender checked the full hulls at every frame from 0 to 288, including the loop endpoint, with only the local bearing and sleeve intersections allowed. The inspector passed all 51 presets, scrubbing, playback and a portrait smoke test. Rebuilding all six records in cruisers.py reproduced the packed register byte for byte.

Source 80480a47 passed production and offline builds and 320 focused tests. The full suite passed 2,133 of 2,134. The Moss clear East forecast assertion also failed on the parent. The Art change leaves that forecast alone.

A temporary [#403 fleet builder](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-preview.mjs) used main e5a751f9 and this branch at 80480a47 with the three new six-mount counts. Production and offline builds and 339 focused tests passed. For each ship, the parent, standalone and combined Coastal drill 4 journals matched through Continue. Check the first bearing, 32-bit indices, US flag, reduced mesh and Deck detail framing when integrating. Build owns merge and live combat cues.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the control, copy this revision’s patrol script into a checkout of a3a41cd9, build offline there and run the same patrol loop with BEFORE=1.

~~~sh
npm ci
work=$(mktemp -d)
ships="longbeach california virginia"
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cruisers.py -- "$work" $ships
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
node tools/pack-naval.mjs "$work" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/eastern-parity.mjs "$work" $ships
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs --cgn "$work/animated/longbeach.glb" "$work/animated/california.glb" "$work/animated/virginia.glb" "$work/Inspect.html"
node --test carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for id in $ships
do
  MODEL=$id node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$id" || exit 1
done
npm test
~~~

To repeat the contact checks fetch [the fleet review branch](https://github.com/bpuryear/abyss-hunters/pull/403) first.

~~~sh
git show 0304746e:tools/fleet-contact.py > "$work/contact.py"
node --input-type=module -e 'import h from "./models/naval.json" with {type:"json"}
const {longbeach,california,virginia}=h
console.log(JSON.stringify({longbeach,california,virginia}))' > "$work/cruisers.json"
blender -b --factory-startup -t 2 --python-exit-code 1 -P "$work/contact.py" -- "$work/cruisers.json" --frames
~~~
