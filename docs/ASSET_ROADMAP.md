# Project Abyss · Model and environment roadmap

The immediate goal is to let the player judge size, distance and the condition of the boat from the normal patrol camera. The [art studio](https://github.com/bpuryear/abyss-hunters/pull/44) supplies 48 subjects, including six already in patrol. Its [inventory](https://github.com/bpuryear/abyss-hunters/blob/6fa9bdc13de0f4eaacd01834369e946583732ddc/docs/evidence/art-studio/art-manifest.json) lists the source set, geometry counts and clips. Twenty-four have animation clips. Some are studies that may stay in the studio.

## Fleet production

### Late Cold War surface detail

The [Mk 26](RAIL_WATCH.md), [Sea Cat](SEA_CAT.md) and [Bristol Sea Dart](SEA_DART.md) passes cover six ships on the art branch. Each has a patrol Photo angle and a replayable comparison. Keep Type 42 verification separate because the other escort branch supplies that rig. Measure pose time and the cost of retained small parts at both distances before extending the same treatment.

The art branch now covers the five [Mk 10 stations](MK10.md), three [single-arm launchers](SINGLE_ARM.md) and five [gun and launcher views on Adams and Knox](STEAM_WATCH.md). Keep the CPU cost and the blind review loss at distance visible. Verify native GPU frame time on the same patrol before widening the close shadow pass.

[Kidd’s two Phalanx cameras](KIDD_GALLERY.md) now follow the staggered 1987 fit. [Kiev’s forward starboard pair](KIEV_BOW.md) now sits on two island platforms. [The lower port pair](KIEV_PORT.md) now steps outboard aft of 051. Next compare contact shadows under the parked aircraft and paint runoff below hull openings at patrol distance. The [Groznyy photograph study](GROZNYY_GALLERY.md) places the circular screen inboard and the low rail outside the bases. The lower centred Photo view won the blind muzzle comparison. Next compare local shading around the bases, handrails and drains against the current uniform speckling. Preserve all nine pivots.

### West German destroyers

[Rommel D187](ROMMEL.md) joins the 1987 art register as the 64th transit model. A reviewer distinguished the 1986 Type 103B fit from Adams with the hull numbers covered. The [paint and bow pass](ESCORT_STEEL.md) improved both destroyers in the blind review. Cold Waters still led on materials and sea contact. The [stern wash](PROPELLER_WASH.md) now follows the shafts on Adams, Rommel and Kidd. Check the remaining flat patch on Kidd in rougher seas and at water level. Obtain a dated port view of the boat bays before building a second 103B. Check each sister’s refit date, aerials and bridge fittings individually. Keep later RAM installations out of the 1987 lineup.

### Soviet escorts and cruisers

[Vice-Admiral Drozd 097](DROZD_GALLERY.md) now carries two matching enclosed mounts on each shelf and three ship’s boats across the open bays. Sources disagree on the gun inventory. Keep the open mounts provisional. At patrol distance test deeper shading below the bridge wings, radar platforms and launcher banks. At boat scale check the cabin windows, access door and handrail against close photography.

[Volna and AK-726](VOLNA.md) covers the eleven positions on [Vice-Admiral Drozd](KRESTA.md), [Groznyy](KYNDA.md), [Smetlivy](SONAR_ESCORTS.md) and [SKR-87](COASTAL_PAIR.md). Both mesh levels keep the paired tips. The blind comparison favored loaded Volna silhouettes, so the game retains the display rounds. Blender can also export the empty guides. Test localized wear around handles, access seams and rotating joints without bringing back the large moving paint flecks.

The [Shtorm refit](SHTORM.md) covers both empty launchers on [Admiral Yumashev](KRESTA.md), the two aboard [Kiev](KIEV.md) and Kiev’s AK-726 twins. The six close views improved in blind review. Neither ship gained at quarter distance.

[Yumashev 688](YUMASHEV.md) now has a projecting bridge, four covered openings on each side and a curved hull number. Both mesh levels retain the identifying shapes. Use **Bridge wing** for the shoulder or **Deck detail** for the mast. The offline viewer lets reviewers compare the old and new ship from the same angle.

The [surface wake comparison](CARRIER_WASH.md) addresses the lack of displacement at quarter distance. The first pass made the cruiser look small. Beam-dependent breakup won the second blind review on Kiev, Nimitz and Yumashev. Check the detached crests astern of Kiev and the density of Nimitz’s wash at the transom on native hardware.

[Kiev’s starboard gallery](KIEV_GALLERY.md) now has two stepped gun platforms, stacked launches and raft banks beneath the deck rail. Compare **AK-630 aft pair** in Photo and **Boat bays** under studio light. The [1980 quarter view](https://catalog.archives.gov/id/6406991) predates the modeled fit. Verify the bay order against a dated starboard photo of 051 before moving any gun pivots. Taper the bay corners and make the lifting gear easier to read.

The [Kresta gallery pass](KRESTA_WATCH.md) animated the original 27 AK-630s. The [Drozd revision](DROZD_GALLERY.md) brings the six ships to 29. The first blind review preferred the older paint and silhouette. A second trial improved both installations at inspection distance. Measure the cost of transferring intervening fixed geometry before extending the technique. Check low-sun lighting at the scale of the whole ship.

[Yumashev 688](YUMASHEV_BRIDGE.md) now has grouped bridge lights, rounded aerial covers and a furnished forecastle. Both detail levels retain the twelve raft cradles and all eight lids. The new mesh costs 1,820 more triangles at distance.

**Next Soviet escort comparison** · Check the starboard boat on Yumashev against [US Navy, 1 May 1982](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1982a.jpg). In the 2400 × 2332 original, inspect x 370–550 and y 1130–1350 for the pale crown, dark lower hull, open support and lifting arm. Compare a covered option against the glazed cabin under both lighting conditions. The photo shows pennant 657. The cover on 688 in 1987 remains unconfirmed. Keep the port boat and gun pivots unchanged in the comparison.

The [Grom comparison](YUMASHEV_SCREENS.md) favoured the reinforced open grids on both Yumashev installations. Check distant shimmer on a native GPU. At Quarter, isolate the distant contact above the horizon and separate side foam from the bow spray. Require a dated photograph before placing the small saluting guns.

[Kirov’s forward galleries](KIROV_GALLERIES.md) now carry enclosed sloping sides and two raft banks. Use the AK-630 pair angle to compare the new foundations and the stepped apron under way. Test a grazing light angle and a closer quarter framing at roughly 70% viewport width. Check native GPU cost.

[Kirov’s aft pairs](KIROV_AFTER.md) now sit higher beside the director house. Compare the port stair and open boat in **Aft AK-630 pair**, then check the unobstructed passage on both sides.

[Kirov’s hull](KIROV_HULL.md) gained recessed anchor pockets, a raised strip, revised scuttle groups and a lighter side above the boot topping. Check thin highlights and pennant visibility in daylight on native hardware. Reserve the stowed anchor shape for confirmation from an underway detail photograph.

### US nuclear cruisers

[Cruiser light](CRUISER_LIGHT.md) compared both beams, close deck, Economy and damage under the patrol’s fixed warm sun. The gray hulls gained definition against the water. Sea Power still separates the towers better. Compare California’s green-tinted domes with the ivory of Kidd and try stronger contact shade under outboard platforms. Check independent daylight when a second surface lighting preset is available.

[California’s Phalanx platforms](CALIFORNIA_GALLERY.md) now sit above and aft of her quad racks. Stations 5 and 6 retain their motions. Check the shadow under the platform, the cast on the white cover at dusk and the cost of the reduced mesh on native hardware. Confirm the station against a deck plan before treating the position as surveyed.

[Virginia’s open platforms](VIRGINIA_GALLERY.md) now stand above separate landings. Her aft-facing pause angle hid the gun barrels, so inspect from forward on both sides. Use the 1985 photographs for the open frames and later views for the loaded option. Confirm a 1987 load before locking the fit.

[Long Beach’s two aft platforms](LONG_BEACH.md) now follow the centerline. The higher gun sits forward of the lower one. Both train independently, with the tube racks beside the lattice mast. The June 1989 views leave uncertainty about exact offsets and the 1987 fit.

[Long Beach’s after boats](CGN9_BOATS.md) follow the 1989 overhead. A whaler hangs below each launcher gallery and a larger open launch sits at an angle on the starboard deck. Confirm the exact boat types and derrick rig if better imagery surfaces.

[Long Beach’s bridge galleries](CGN9_GANTRIES.md) now carry five boats under the former radar arrays. The starboard gantry has a single lower launch. The port stack is an inference from other dates. Use **Port gallery** and **Starboard gallery** in the model comparison to check the davits, cabin colors and winch drums.

**Next CGN-9 comparison** · Check the bare after-house walls at player height. Use the [1987 helicopter view](https://commons.wikimedia.org/wiki/File:DN-ST-88-01860-SH-2_Sea_Sprite_lands_aboard_USS_Long_Beach_(CGN-9),_1987.jpg) for the stern numeral, segmented safety nets and capped deck cylinders.

### Register groups

[Wave 2](WAVE_TWO.md) adds the 25 carriers, cruisers and escorts from the second register group. With Rommel, all 64 exteriors have a selectable crossing on this branch. Next focus on existing ships. Start with the five [blind comparison losses](evidence/wave2/blind.md), then compare Forrestal and Kitty Hawk at a common distance with markings obscured. For each family check a moving close view, low and high light, water contact, distant silhouette overlap, unpack time and memory. Preserve earlier revisions and report inconclusive results. Look for dated evidence for Garcia and the four tender families before making individual paint claims.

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
