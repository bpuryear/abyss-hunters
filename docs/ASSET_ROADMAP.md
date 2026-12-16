# Project Abyss · Model and environment roadmap

The immediate goal is to let the player judge size, distance and the condition of the boat from the normal patrol camera. The [art studio](https://github.com/bpuryear/abyss-hunters/pull/44) supplies 48 subjects, including six already in patrol. Its [inventory](https://github.com/bpuryear/abyss-hunters/blob/6fa9bdc13de0f4eaacd01834369e946583732ddc/docs/evidence/art-studio/art-manifest.json) lists the source set, geometry counts and clips. Twenty-four have animation clips. Some are studies that may stay in the studio.

## Naval exterior priorities

Keep new civilian and wildlife work on hold. The earlier scenery sequence below records the original plan. This pass prioritizes military ships already in the Norwegian Sea roster. Review status applies to individual branches. A local combined build also exercised all seven replacements together.

| Naval work | Current evidence | Next art check |
| --- | --- | --- |
| 1987 capital ship | [Iowa review and paired captures](CAPITAL_DECK.md) | Test warmer grazing highlights and deeper window reveals in both dusk and overcast light. Preserve readability at ordinary zoom and one hull draw. |
| Aviation ship and escort | [Invincible and Krivak I, #107](https://github.com/bpuryear/abyss-hunters/pull/107) | Compare gallery shadows, deck traffic and wake contact at equal speed. Verify the small deck silhouettes during a continuous orbit. |
| Naval auxiliaries | [Fort Grange and Boris Chilikin, #100](https://github.com/bpuryear/abyss-hunters/pull/100) | Check cable shimmer through the distance transition. Compare the two working decks in low light. |
| Repair tender | [Haldor study, #100](https://github.com/bpuryear/abyss-hunters/pull/100) | Exercise the six-second hoist loop alongside a smaller hull. Review fenders, boat overhang and line attachment. Keep the tender in the studio until its footprint and role are agreed. |
| Submarine hulls | [Oberon and Victor III, #100](https://github.com/bpuryear/abyss-hunters/pull/100), [Trafalgar mast, #110](https://github.com/bpuryear/abyss-hunters/pull/110), [keel wear, #112](https://github.com/bpuryear/abyss-hunters/pull/112) | Compare in dark water and at the surface. Track mast pose and the legibility of persistent wear after a save and camera return. |

Before adding another hull family, measure a moving formation on native hardware and review silhouette, deck shadows and foam at the same sea state. For subsequent military batches, prioritize the 1943 North Atlantic escort pair and the 1944 carrier and capital ships at their own register dimensions. Keep each period's distinct architecture and deck finish. The gameplay team owns contact slots, jobs and state.

## Earlier delivery order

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
