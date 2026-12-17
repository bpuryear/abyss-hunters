# Petrel and Transit in the Norwegian Sea

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215), [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8). Build owns encounters, controls, combat and integration.

Choose **New patrol → Custom → Coastal drill** with scheduled traffic in 1987. In Advanced, enter **1** for Petrel or **53** for Transit. Launch, pause, press V and select the contact under Stations → Contacts. Run a second, pause, then use P for Photo. Try Beam and Quarter. Drag behind the boat to inspect the propulsion and dip the camera under Transit. Escape returns to the previous angle. Home returns to Sable, which retains the controls throughout.

## What changed on screen

Both boats used the same 1,992-triangle design scaled to their register dimensions. New paint alone would have left them indistinguishable against a bright horizon. The comparison below uses the same saved second, exposure, orbit settings and 1440 × 900 viewport. The new Oberon moves with the surface. The paired frames therefore differ slightly in relative camera angle.

| Contact | Earlier | Patrol | Second angle |
| --- | --- | --- | --- |
| C04 · Victor III · 106 × 11 m | [Beam](evidence/atlantic-pair/C04-old.webp) | [Beam](evidence/atlantic-pair/C04-beam.webp) | [Stern](evidence/atlantic-pair/C04-stern.webp) |
| P9 · Canadian Oberon · 90 × 8 m | [Beam](evidence/atlantic-pair/P9-old.webp) | [Beam](evidence/atlantic-pair/P9-beam.webp) | [Stern](evidence/atlantic-pair/P9-stern.webp) |

### C04

The swept fin and long pod above the rudder should identify the boat even in silhouette. The [October 1983 K-324 view](https://commons.wikimedia.org/wiki/File:Disabled_project_671_submarine_1983.jpg) informed the interrupted groups of flood openings and the short draught strokes. Compare the [1983 aerial](https://commons.wikimedia.org/wiki/File:P-3C_VP-23_over_Victor_III_sub_over_the_Atlantic_1983.JPEG) for the proportions. A [later quarter view](https://commons.wikimedia.org/wiki/File:Victor_III_class_submarine.jpg) shows the quartered rescue covers and smaller paired vents. The [671RTM class history](https://www.deepstorm.ru/DeepStorm.files/45-92/nts/671RTM/list.htm) distinguishes propulsion variants. Petrel takes the single seven-blade interpretation. The fittings combine class cues and do not establish an exact K-324 refit.

### P9

Compare the [Canadian training view](https://commons.wikimedia.org/wiki/File:Canadian_Oberon-class_boat_alongside_in_the_Caribbean.jpg), [Ojibwa from below](https://commons.wikimedia.org/wiki/File:HMCS_Ojibwa_at_Port_Burwell_(40099520345).jpg) and [side](https://commons.wikimedia.org/wiki/File:HMCS_Ojibwa_side.jpg). The bow dome rolls down onto a flared stem. Six holes follow the plating under the forward plane. The raised walk carries the open bridge and its low after rail. [Onondaga’s stern](https://commons.wikimedia.org/wiki/File:Onondaga_Poupe_Propulsion.JPG) informed the mirrored three-blade castings and red supports. Museum views leave the precise 1987 paint, blade geometry and bridge equipment uncertain. The 1.15 m surface offset is a visual choice. Only the displayed pose, light and water respond to it.

## Review log

Two internal reviewers each received masked desktop pairs in reversed order between classes and the [Cold Waters study](COLD_VISUALS.md). Both preferred the refits for identification. One scored the draft Victor III 8.5/10 against 6 and Oberon 8 against 6.5. The other scored silhouette, material and period detail respectively 9/7/8 and 8/6/7. These are subjective internal readings of stills. The external imagery supports composition comparisons only.

* Victor III had square slots and a bright cyan flash on its stern plane. Taller, narrower painted openings and less reflection on horizontal surfaces keep the attention on the hull. A separate Blender check found a blade-root intersection in the first pose. Moving the root outward inside the boss cleared the stern. The final patrol reader gave 8/10 and still found openings faint through deep water.
* Oberon looked dry and floated high. The revision steepened the fin’s trailing edge, lightened the overhang, added drainage streaks and put the hull into the shared roll, pitch, heave and wake pass. The final reader gave 8/10. The sail remains sparse at patrol distance. The strongest angle was the sunset broadside.
* The first detailed implementation broke catalogue geometry parity and its triangle limit. The patrol now opts into the animated version. Both generic meshes keep the original geometry. Distant Oberon hull triangles fell from 3,180 to 2,194 by simplifying the bridge, dome, planes and stem. The upper handrail disappears at distance. A second export check caught a normal mismatch on the coaming, which now retains its outer courses.

## Costs and boundaries

| Per visible contact | Full with screws | Reduced with screws | Distant hull only | Geometry bytes | Close draws |
| --- | ---: | ---: | ---: | ---: | ---: |
| Victor III | 4,610 | 2,862 | 1,940 | 531,648 | 2 |
| Oberon | 5,896 | 3,346 | 2,194 | 678,396 | 3 |

One shared set of hull attributes backs both index ranges. The reduced range starts below 2.5 projected pixels per metre, full detail returns at 2.7. Screws disappear below 3.5 pixels across and return above 4.5. Geometry bytes cover the typed arrays including the second index range, excluding driver copies, JS objects and materials. Close views used one draw before. Turning shafts cost one draw each.

The animation uses elapsed patrol time. Nine knots gives one display revolution in two seconds. Damage slows or stops motion without rewinding the shaft. The decorative phase is seeded on load. Previous changes of speed are not stored, so a damaged boat may resume at another phase. Blade orientation is artistic. There is no propulsion or combat simulation change.

### Timing and replays

[Measurements](evidence/atlantic-pair/checks.json) compare 49c9f922 with f3193b60. Linux Chromium 156 ran each construction in a fresh browser, four samples per class per batch, in baseline, candidate, candidate, baseline order. The timer ends before rendering. Median first construction increased from 16.30 to 23.85 ms for Victor III and from 14.55 to 33.45 ms for Oberon. One Oberon construction took 100.3 ms. Retain that outlier. Profile the two creased propellers and first upload separately before attributing the cost. Neither frame time nor first presentation was measured. The shared offline build grew by 19,541 bytes.

All 1,888 tests and both builds passed. Both contacts completed desktop and 960 × 600 replays with matching baseline journal hashes, visible shaft motion in the first second, held angles in Photo and correct focus on return. Both viewports submitted full detail in these shots. The reduced meshes were checked in the separate GLB viewer, Node geometry tests and Blender. The renderer reported SwiftShader throughout. Hardware frame time, Mac performance, shooting damage in live play and long-range transitions in motion remain open.

## Reproduce

With the repository dependencies installed, use Node 24, Blender 4.3.2 and Chromium. Set CHROME if Chromium is outside /usr/bin. The exporter writes editable metres-scale .blend and GLB 2.0 assets for each range. Blender faces +Y with +Z up. Game and GLB face −Z with +Y up. The game builds the mesh directly from the shared source. Blender preserves the rigid shaft hierarchy, vertex paint, split normals, four-metre tiled UVs and a two-second loop at 24 fps. UV islands intentionally overlap. Weather, foam and underwater lighting are runtime effects.

```sh
npm test
npm run build
npm run offline
RIG=1 OUT=/tmp/pair-wide node tools/pair-patrol.mjs
RIG=1 SMALL=1 OUT=/tmp/pair-small node tools/pair-patrol.mjs
node tools/pair-export.mjs /tmp/pair
blender -b --python-exit-code 1 -P tools/pair-clearance.py -- /tmp/pair
VIEW=stern blender -t 3 -b /tmp/pair/P9.blend -P tools/pair-portrait.py -- /tmp/portraits
SAMPLES=4 SLOTS=C04,P9 node tools/fleet-browser-cost.mjs /path/to/baseline
SAMPLES=4 SLOTS=C04,P9 CONTACT=1 node tools/fleet-browser-cost.mjs
```

For a matched baseline, build 49c9f922 separately, then use the candidate's patrol script with BUILD pointing to its predecessor’s HTML and omit RIG. Select NATIVE=1 to reject a software renderer on a hardware workstation. This checks renderer identity only. In the software runs Playwright fulfills the game from local bytes with external networking disabled. The script observes submissions in the actual WebGL renderer, freezes time during Photo, checks Sable after Home and restores the saved second after reload. The Blender clearance test checks triangle intersections at 49 discrete poses per asset, allowing the intended coupling inside each shaft collar. It does not prove continuous clearance.

## Next military support silhouettes

These are research leads for the other 1987 patrol slots, pending prioritization under #215. Neither model is included in this change.

* **Boris Chilikin class**. Use the [1983 broadside](https://commons.wikimedia.org/wiki/File:Proekt1559V%26Gnevnyy1983.jpg) and the Northern Fleet sister Dnestr’s [amidships](https://commons.wikimedia.org/wiki/File:A_starboard_view_of_the_amidships_section_of_the_Soviet_Boris_Chilikin_class_replenishment_oiler_DNESTR_-_DPLA_-_928badf7fc459bdc5caa3f35c198ddcf.jpeg) and [bow](https://commons.wikimedia.org/wiki/File:A_starboard_view_of_the_bow_of_the_Soviet_Boris_Chilikin_class_replenishment_oiler_DNESTR_-_DPLA_-_8740056bd86027f2e2ffd9686ec17082.jpeg). Keep daylight below the raised catwalk, hanging hose folds between the T frames and a stepped white house well aft. Try restrained hose sway under roll. Two empty forward platforms are visible in the bow photograph. [Class histories](https://russianships.info/eng/support/project_1559.htm) list different fits. Confirm the chosen ship and year before adding deck guns.
* **RFA Fort Grange A385**. Move the bridge forward in the earlier concept. The [1986 overhead](https://commons.wikimedia.org/wiki/File:RFA_Fort_Grange_(A385)_and_USS_Carl_Vinson_(CVN-70)_at_Pearl_Harbor_1986.JPEG) and [starboard view](https://commons.wikimedia.org/wiki/File:RFA_Fort_Grange_(A385)_at_Pearl_Harbor_1986.JPEG) show three replenishment stations per side, a long slotted gallery with open boats, a grey funnel with two short dark pipes and a separate aft hangar. Preserve circles at both levels. The [RFA history](https://historicalrfa.uk/rfa-fort-grange-ship-information/) identifies the roof as an emergency landing spot and records Norwegian operations in March 1987. Validate by asking a masked reader to distinguish the two auxiliaries in silhouette before adding small fittings.

## Integration after the four-era register

Build compared [1b988b6c](evidence/atlantic-pair/integration/base.json) and [the integration](evidence/atlantic-pair/integration/new.json) with Balanced graphics at 1440×900 and 120% UI. [Economy](evidence/atlantic-pair/integration/eco.json) used 1920×1080 at 100%. These are Chromium SwiftShader checks. Production and offline builds passed along with 1,888 tests. The offline file grew by 19,541 bytes. This brings the two studies from #356 and #358 into scheduled patrols through #384. No new selectable classes, player rigs or camera anchors.

Each run checked movement at 1×, pause, Photo, zoom, Home, chart and reload. The 21 corresponding subjects and clocks matched. Both journal hashes matched across all three runs. Petrel’s camera coordinates matched the earlier 1440 build. Oberon now heaves and rolls, changing relative camera coordinates. At maximum wheel distance (about 363 m) both hulls still used full detail in Photo. The Economy return switched back to the reduced hull with the same shaft angles. The checks do not cover the long-range transition in uninterrupted play.

| Subject | Earlier draws / triangles | New Balanced and Photo | New Economy outside Photo |
| --- | --- | --- | --- |
| Petrel | 1 / 1,992 | 2 / 4,610 | 2 / 2,862 |
| Oberon | 1 / 1,992 | 3 / 5,896 | 3 / 3,346 |

These counts include the screws, which remain visible at this range in Economy. One independent Astra reader per masked pair reviewed the 00:01 stills. Petrel’s reader preferred [Q](evidence/atlantic-pair/integration/Q.jpg) over [R](evidence/atlantic-pair/integration/R.jpg) for the swept sail and raised pod but found the lower hull dark. Oberon’s reader preferred [Z](evidence/atlantic-pair/integration/Z.jpg) over [W](evidence/atlantic-pair/integration/W.jpg) for the surfaced silhouette and white water. Both identified Sable. The Oberon reader flagged potential confusion over whose depth is displayed under [#381](https://github.com/bpuryear/abyss-hunters/issues/381). These still readings do not establish motion quality.

A separate [legacy journal replay](evidence/atlantic-pair/integration/damage.json) began [two seconds before impact](evidence/atlantic-pair/integration/C04-before.jpg). Petrel’s screw advanced 120° in the first game second, 54° across [the damage report](evidence/atlantic-pair/integration/C04-t18.jpg), then 27° per second through [00:20](evidence/atlantic-pair/integration/C04-t20.jpg). Home returned to Sable. Decorative phase after a speed change can differ on reload. Native hardware timing remains open.

```sh
SCALE=120 BUILD=/path/to/earlier.html OUT=results/base node tools/pair-patrol.mjs
SCALE=120 RIG=1 OUT=results/new node tools/pair-patrol.mjs
DESKTOP=1 QUALITY=economy RIG=1 OUT=results/eco node tools/pair-patrol.mjs
DAMAGE=1 RIG=1 OUT=results/damage node tools/pair-patrol.mjs
```
