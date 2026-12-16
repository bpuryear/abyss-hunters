# A historical fleet for Abyss

[Updated production atlas and individual ship candidates](FLEET_ATLAS.md)

Start with **six submarines and six escorts** that can share visual research across the 1984 North Atlantic design brief and the 1987 sandbox. Produce one contrasting pair at a time. Keep the existing WWII model commitments in parallel. The [register](FLEET_REGISTER.csv) proposes **250 new military and naval service families**, including 174 assigned to Cold War waves. The register is a research list. [Issue #1](https://github.com/bpuryear/abyss-hunters/issues/1) controls build priority, including the UI work in #102. This proposal supports [comparative research #8](https://github.com/bpuryear/abyss-hunters/issues/8) and [scale review #3](https://github.com/bpuryear/abyss-hunters/issues/3).

## What the comparison actually counts

| Game | Observed figure | What is being counted |
| --- | ---: | --- |
| Sea Power | 283 | Shared vessel IDs in two community catalogs, including 183 surface entries outside the civilian prefix, 44 civilian entries and 56 submarines. 239 remain outside the civilian prefix. |
| Cold Waters | Over 40 | Combined ship and submarine classes advertised in the archived store listing. |
| Cold Waters | 84 | Distinct class labels in a separate translation archive. 36 submarine and 48 surface labels across 110 records, including merchants. |
| Atlantic Fleet | 62 | Advertised historical classes representing over 630 ships and 450 submarines. |
| War on the Sea | Over 50 | Advertised playable ship classes. |
| Silent Hunter III | 4 named | Playable submarine families named in the listing. Fleet total unknown. |
| Silent Hunter IV | Over 75 mixed | The advertised total includes aircraft. Ship-only total unknown. |

**Why this changes the plan.** Sea Power rewards looking beyond headline ships. Its IDs include fleet support, coastwise craft, period variants and multiple countries. Cold Waters shows how a much smaller set can carry an encounter. Atlantic Fleet illustrates the value of separating named ships from underlying classes. Give siblings date-specific decks and markings, then judge whether the player can distinguish the family at normal zoom. A count of 279 planned art families cannot establish that Abyss has matched any competitor's playable roster or quality.

### Audit trail

- [Sea Power inventory](https://github.com/Shishir98/Campaign-SeaPower/blob/3e3398e8c935de4416a3c052382b41cc7856dab9/Unit-Inventory.csv) and [Atlas](https://github.com/JuanjitoDevelop/SeaPower-Atlas/blob/059bf304580be49ab7842112363f661b2d5b28b2/catalogo_completo_1985.json). Filter vessels with the original provider. The 3,885 variant rows reduce to 291 IDs. Drop four untyped IDs, a raft, a mine and two targets. All 283 retained IDs occur in the second catalog. Collapsing common year, batch, early and late suffixes across 239 non-civilian-prefix IDs yields **215 national name stems**. This rough proxy can both split a design and combine different designs. Community sources may share upstream data. Neither specifies an authoritative game build.
- [Cold Waters translation](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/French%20text%20files.zip). Use the override language folder alone. Exclude two whales and two rigs. Count trimmed ShipClass labels, including separately labeled variants. Generic labels can combine different ships. The 40 submarine and 70 surface records include a duplicated spelling. No optional fleets or DotMod.
- [October 2024 Steam archive](https://github.com/win7guru/steam-dataset-2024/tree/4530e75befa1a01da33d77ffaab3d4e76fdaa766), the same snapshot used in [earlier research](COMPARATIVE_RESEARCH.md). Join games and descriptions by app ID. Cold Waters 541210, Atlantic Fleet 420440, War on the Sea 1280780, Silent Hunter III 15210, IV 15200. The Sea Power listing predates release. Live store access was unavailable. None of these counts establish the current installed fleet.
- Run `python3 docs/fleet_census.py` from the repository root for the register. To reproduce the two community counts, supply the three linked community files in order after the script name, keeping the French archive zipped. The [counter](fleet_census.py) reads local files. No third-party game content is bundled.

## Where Abyss stands

At [5c7239f9](https://github.com/bpuryear/abyss-hunters/tree/5c7239f907d7949dab25fc9dc59d68d8a45d4094), [fleet.js](../fleet.js) and [fleet-late.js](../fleet-late.js) contain **36 vessel slots**, nine per era, plus four sites. Remove six commercial or liner slots (Liberty, Britannic, Type 1A, Victory, Royal Viking Star, Kaiser Franz Joseph I). The remaining 30 naval slots include Iowa twice. That leaves **29 naval families**. The 48-subject studio library includes scenery and wildlife. Its total cannot serve as a ship count.

| Status in the register | Count | Evidence and next work |
| --- | ---: | --- |
| Existing art | 8 | Trafalgar and seven 1987 contacts. See [player study](MAST_ART.md), [four contacts](https://github.com/bpuryear/abyss-hunters/pull/100), [carrier and escort](https://github.com/bpuryear/abyss-hunters/pull/107) and [Iowa](https://github.com/bpuryear/abyss-hunters/pull/117). The combined art preview includes open PRs. Confirm acceptance on main separately. |
| Player art | 3 | T, Gato and E have partial treatments. Keep the shared E hull visible in the coverage assessment. |
| Roster only | 18 | A named design and generic shape in the roster do not establish a reviewed dedicated model. The missing wartime Iowa fit is additional work within its existing family. |
| New family | 250 | 62 escorts, 49 submarines, 36 support, 30 coastal, 29 cruisers, 16 carriers, 16 landing ship families and 12 other capital ships. No new civilian or wildlife allocation. |

A family is one art research entry, usually a class and occasionally a singular design or a closely related group. Use the lead research navy in the nation column. Keep other flags, sister names, refits and shared derivatives in the review notes. Start with shared studies for Bogue and Attacker, Leander and Van Speijk, and Independence and Dédalo. Split geometry where the evidence requires. Keep the 1917 Flower sloop separate from the 1943 corvette. Haldor and Kestrel are fictional studies. A distant mesh, damage state or animation never increments the total.

## Production order

| Wave | Families | Scope and decision |
| --- | ---: | --- |
| 0 | 8 | Review the combined 1987 set. Compare repeated ships in one moving formation at matched waterline scale. Measure native frame pacing before expanding the active set. |
| 1 | 12 | Prove the six pairs below. Ship small reviewed batches. |
| 2 | 25 | Larger decks and silhouettes. Nimitz, Kiev and major escorts follow only after the close pass and horizon remain readable together. |
| 3 | 21 | Submarine generations. Compare sail, casing and stern at equal scale. Verify which variants warrant new geometry. |
| 4 | 30 | Support and landing ships. Prioritize Emory S. Land and Ugra for the tender pair. Prototype one visible working-deck cycle, then compare with the existing oilers. |
| 5 | 41 | Norwegian and neighboring fleets. Start Oslo, Hauk and Kobben. Compare small hulls against the same coast. Keep coast guards and national markings distinct. |
| 6 | 29 | Wider Atlantic and later fits. Review Slava, French decks and regional support. Separate year eligibility from location. |
| 7 | 16 | Baltic appendix. Keep regional and neutral fleets out of the generic Atlantic pool. |
| 8 | 29 | 1943 Atlantic. Finish Type 1936A and Flower first. Then consider the other five existing and 22 new families. |
| 9 | 45 | 1944 Pacific. Prioritize Essex, a separate WWII Iowa fit and North Carolina. Iowa is counted in wave 0. Six existing plus 39 new families here. |
| 10 | 23 | 1917 Mediterranean. Begin with Huszár and the Flower sloop. Keep period rigging and converted ships separate. Eight existing plus 15 new. |

The period field is a research window. Waves 1–4 screen 88 families for both 1984 and 1987. Review the existing eight separately for 1984. A 1987 tag only indicates the planned pass. Hold Long Beach, Ivan Rogov and early Akula outside the Atlantic pool pending evidence. Check the individual month for Matsu, Taihō and Type C1. Confirm which sister survives the chosen month. A surviving class elsewhere is insufficient. The 1943 and 1944 commitments from the [earlier art branch](https://github.com/bpuryear/abyss-hunters/blob/63477beece22237c7aa7408b6755b24e781b99bd/docs/ASSET_ROADMAP.md) can proceed without waiting for waves 1–7.

### First twelve, in proposed review order

| Pair | First comparison | What would fail the review |
| --- | --- | --- |
| Los Angeles and Sturgeon | Equal-scale side and rising bow-quarter views with Trafalgar for scale | The two classes appear different only because the camera reframes them |
| Udaloy I and Sovremenny | Same weather, both moving past Krivak I | Adjacent decks visually merge at patrol zoom |
| Type 42 and Type 22 | Early sisters, broadside and overcast stern quarter | Identity depends entirely on the hull number |
| Tango and Foxtrot | Surfaced and shallow views in the same sea | Water hides the differences in casing height and profile |
| Oliver Hazard Perry and Spruance | Compare stern volume, bridge proportions and wake width | A generic wake or identical deck layout erases scale |
| Swiftsure and Oscar I | Frame beside Trafalgar and Victor III without resetting zoom | Changing focus shrinks a large silhouette or moves the waterline |

All twelve have name matches in the Sea Power inventory, including Sheffield and Broadsword under class names. Seven also appear in the translation filenames for Cold Waters (Los Angeles, Sturgeon, Tango, Foxtrot, Oscar, Udaloy and Sovremenny). This cross-check helps prioritize recognizable families. It provides no proof of service dates or model accuracy.

## Acceptance before fleet placement

1. **Research.** Record navy, hull, month, region, service interval, refit and two dated visual sources with credits and reuse terms. Look for an abeam view and a second angle of the same fit. Start with [wartime notes](WWII.md), [1917 and 1987 notes](LATE.md) and the [wartime sample](https://github.com/IseNour/ww2-ships/blob/d3f8ada3807945ae58d6a88e8a626206e6deaa81/database/data/ships.json). Check Jane’s Fighting Ships 1984–85 and 1987–88, Conway’s by era, DANFS, IWM, national museums and dated ship histories. Most are leads. Public historical archive access was limited. Every new row remains provisional. Mark contradictions and hold placement until resolved.
2. **Art.** Author original Blender hulls in metres with separate dated topsides, UVs, material IDs and animated objects. Check launch cradles, rigging, crew-scale details, wear, wake and deck shadows. Export GLB and cheaper distant meshes. Keep appearance states such as wet paint and repaired scars independent of hull identity. Gameplay owns the state, slot assignments and motion.
3. **Critique.** Use the [Cold Waters](COLD_VISUALS.md), [Sea Power](SEA_VISUALS.md) and [Silent Hunter](HUNTER_VISUALS.md) studies within their evidence limits. Test two matched views and a motion clip. Randomize unlabeled old and new captures. Log silhouette, materials, animation, wake, lighting, defects and losses per part. Proposed first gate is four correct family matches in five blind trials with a labeled reference sheet. Repeat at dusk and check that overlapping ships separate. No new human trial has been run for this proposal.
4. **Cost and persistence.** Compare first load, focus cost, draw calls, memory, offline size and p95 frame time with the same ships, weather and camera. Use four current distant meshes as a reference. Their internal side and top tests retained at least 99.21% silhouette intersection over union at 2.4 pixels per metre while cutting triangles by 33–53%. Test motion, shimmer and missing pennants separately. Verify current-build save, pause, reload, camera switches and time changes. Preserve the 30 FPS minimum and 60 FPS aspiration on the target M2 MacBook Pro. A triangle count cannot certify either.
