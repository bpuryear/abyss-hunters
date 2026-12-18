# Project Abyss · Model and environment roadmap

The immediate goal is to let the player judge size, distance and the condition of the boat from the normal patrol camera. The [art studio](https://github.com/bpuryear/abyss-hunters/pull/44) supplies 48 subjects, including six already in patrol. Its [inventory](https://github.com/bpuryear/abyss-hunters/blob/6fa9bdc13de0f4eaacd01834369e946583732ddc/docs/evidence/art-studio/art-manifest.json) lists the source set, geometry counts and clips. Twenty-four have animation clips. Some are studies that may stay in the studio.

## Fleet production

### Late Cold War surface detail

The [Mk 26](RAIL_WATCH.md), [Sea Cat](SEA_CAT.md) and [Bristol Sea Dart](SEA_DART.md) passes cover six ships on the art branch. Each has a patrol Photo angle and a replayable comparison. Keep Type 42 verification separate because the other escort branch supplies that rig. Measure pose time and the cost of retained small parts at both distances before extending the same treatment.

The art branch now covers the five [Mk 10 stations](MK10.md), three [single-arm launchers](SINGLE_ARM.md) and five [gun and launcher views on Adams and Knox](STEAM_WATCH.md). Keep the CPU cost and the blind review loss at distance visible. Verify native GPU frame time on the same patrol before widening the close shadow pass.

### Soviet escorts and cruisers · Proposed next comparisons

| Existing models | Reference and decision | What to verify in patrol |
| --- | --- | --- |
| [Vice-Admiral Drozd](KRESTA.md), [Groznyy](KYNDA.md) and [Smetlivy](SONAR_ESCORTS.md) | Compare the five Volna positions with empty rails against the present display rounds. The [July 1986 close view](https://commons.wikimedia.org/wiki/File:SA-N-1_launcher.jpg) and [Drozd from astern](https://upload.wikimedia.org/wikipedia/commons/4/42/Vitse-admiralDrozd1986a.jpg) show the gap beneath the beams. The [Groznyy overhead](https://upload.wikimedia.org/wikipedia/commons/a/a2/Groznyy1985a.jpg) crops the bow. Treat her load as uncertain. Preserve the loaded art for display. | In Deck detail inspect the arched cheeks, paired doors and open rail ends. In Quarter verify that the lower forward gun and the raised twin launcher remain distinct through the full loop. Compare both mesh levels and keep the existing ship numbers. |
| [SKR-87](COASTAL_PAIR.md), Smetlivy and Groznyy | The [AK-726 close-up](https://upload.wikimedia.org/wikipedia/commons/6/6d/AK-726.jpg) and [Groznyy](https://www.navweaps.com/Weapons/WNRussian_3-60_ak726_Grozny_pic.jpg) show close parallel barrels and a dark race under the sloped shield. The current Blender art already models the trough, doors and bores. | Test all six twins against bright water. Inspect the contact shadow, tube separation and the clearance of the after gun on the low [159A deck](https://russianships.info/pics/159a.gif). Compare the mast and paired exhausts with [the taller Project 61](https://upload.wikimedia.org/wikipedia/commons/e/e4/Strogiy.jpg). |

The [Project 61 register](https://russianships.info/eng/warships/project_61.htm) dates Smetlivy's conversion from 19 February 1987. Preserve the early interpretation with stern gun and flight deck until there is a separate refit. The precise date of the 717 pennant change is uncertain. Do not infer visible differences from conflicting ZIF subtype labels in the [Volna study](https://missilery.info/missile/m1) and [Project 58 register](https://russianships.info/eng/warships/project_58.htm).

### Register groups

[Wave 2](WAVE_TWO.md) adds the 25 carriers, cruisers and escorts from the second register group. All 63 exteriors now have a selectable crossing on this branch. Next focus on existing ships. Start with the five [blind comparison losses](evidence/wave2/blind.md), then compare Forrestal and Kitty Hawk at a common distance with markings obscured. For each family check a moving close view, low and high light, water contact, distant silhouette overlap, unpack time and memory. Preserve earlier revisions and report inconclusive results. Look for dated evidence for Garcia and the four tender families before making individual paint claims.

[Four eras](FOUR_ERAS.md) brings 26 further models from the [proposed register](https://github.com/bpuryear/abyss-hunters/pull/199) into the public crossing. This makes 38 Blender exteriors including the first 12. Ten existing AI slots also use the new art. Track the distant coast seam separately.

## Delivery order

The first three steps have working code. The remainder is a proposed sequence, with no delivery dates or promise to ship every study. Player boat and water work can proceed alongside scenery.

| Stage | Models and art | What changes in the sandbox | Decision before proceeding |
| --- | --- | --- | --- |
| Shipped in 0.215 | Atlantic herring and white-beaked dolphins | Motion close to the camera makes the distance to the hull easier to judge. | [Measured in patrol](WILDLIFE215.md). Recheck cold setup and motion on native hardware. |
| [Shipped in 0.216](CONVOY216.md) | Fjord, Bergen and Puffin tug | More distinctive cargo decks, bridge windows, rigging and fenders on the selected 1987 ship. Preserve service schedules, dimensions and heading. | Compare each ship broadside, at a quarter angle and underway. Check for a hitch when changing focus. |
| [Shipped in 0.217–0.219](KELP219.md) | Shelf material, shallow camera clearance and animated kelp | The first stands grow in the Norwegian and Icelandic charts. | Review transitions at the waterline and between mesh detail levels. |
| Next · Norwegian shelf and coast | Basalt, ledges, shingle, anemones, sea fans, the Mistral wreck, Lyra lighthouse, beacon and buoy | Give the seabed a readable slope and the coast recognizable landmarks. Start with a rock shelf and one navigation light. | Anchor placements to the same terrain as the chart. Check waterline, slope, parallax and clearance from multiple depths. Keep large obstacles out until collision, chart and exterior agree. |
| In parallel · Player boats and water | New exterior passes on Trafalgar, T class, Gato and E class. Revisit the sail, deck fittings, plating, wake and underwater shadows. | Make the player's own boat the visual benchmark. Connect local wear and escaping air to the existing damage history and compartment view. | Compare intact, scraped, leaking, contained and repaired states at normal zoom. Test camera handoff, pressure changes, pause and reload. |
| Working sea | Varda and Eider, Skerry coaster, Lofn and Sundby ferries, Ternholm, Nordlys, Havlys platform, Atlas and Heimdal | Different traffic roles should change where ships go, how long they stay, who queues for a berth and how a delayed departure propagates. | Give each moving vessel a job, dimensions, turning room and believable water interaction. Verify independent routes on multiple charts and a restored patrol. |
| Air and regional life | Kittiwake helicopter, Puffin floatplane, orca, cod, seal, skate, dogfish, wolffish and smaller seabed life | Add overhead movement, depth cues and region-specific life without cluttering the chart. | Review motion in flight and near water. Check that aircraft shadows, rotors and floats agree with height and movement. Keep ambient species tied to suitable waters. |
| Ice margin | Berg, Rime, Fjell, Floe and Snowcap | Add moving ice and submerged ice profiles to suitable waters, with visible clearance and a reason to change course. | Test grounding, drift, underwater visibility and chart consistency in the shared sandbox before proposing a dedicated ice patrol. |

## Parallel effects work

The [art team’s 1987 effects plan](https://github.com/bpuryear/abyss-hunters/blob/2d0280671433d94ad9002315fd8f6b542f0b1c56/docs/FX_ROADMAP.md) sits outside the 48-model inventory. First come two fictional torpedo exteriors and underwater trails. Next come a standalone vertical-launch visual study, smoke, mist and spray. The third batch covers splashes, disturbed sediment, wet and scorched surfaces, debris, steam and sound. These are proposed art assets. Their existence does not establish playable mechanics. Review motion across camera cuts, reduced effects, time changes and saves.

## Beyond the art library

The 48 models do not complete the historical fleet. A separate production track should cover distinct submarine silhouettes, merchant fleets, escorts and period aircraft for the WWII North Atlantic, WWII Pacific, Cold War Atlantic and 1917 Mediterranean. Start with one family per era, verify that it is recognizable at playing distance and then expand variants. Avoid dressing every theatre with the same 1987 traffic.

A later interior pass should make the compartment layout, flooding and crew work legible in one view. Prototype a cutaway of one player boat first. Keep the existing direct controls and a compact alternative until the cutaway proves faster to read under pressure. The [mechanics roadmap](https://github.com/bpuryear/abyss-hunters/pull/39) and the [scale study](https://github.com/bpuryear/abyss-hunters/issues/3) provide context. Campaign and individual encounter work remain deferred.

## How a model earns a place in patrol

1. Verify metres, origin, waterline, orientation, period and region against the simulation. A studio turntable alone cannot establish this.
2. Compare matched old and new gameplay in at least two views including motion. Review each model independently against the supplied Cold Waters and Sea Power references. Record readability losses.
3. Measure first use, focus changes, triangles, retained memory, frame pacing and offline size. Keep a cheaper distant or Economy representation. Verify the offline build with network access blocked.
4. Check that graphics never reveal hidden game state. Preserve player orders through camera changes. Test same-build saves and repeat at different time rates.
5. Require a separate high-detail run on the target M2 MacBook Pro for the 30 FPS minimum and 60 FPS aspiration. Linux CPU timings and software-rendered images leave this requirement open.
