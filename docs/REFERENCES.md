# Competitive research · 14 December 2026

## What to test first

Give the player a reason to reconsider a decision. A change in a contact estimate should alter the balance between continuing a patrol and preserving the boat. Ask a first-time player to describe what changed, their next order and what they stand to lose. Record the answer before explaining the interface. A successful mission with no such decision would fail this design test.

This is a hypothesis derived from the references below. No reference game was played here. Store descriptions document the intended experience. Mods reveal individual priorities. Neither establishes audience consensus or actual quality.

| Reference | Evidence observed | Design inference and possible failure |
|---|---|---|
| Cold Waters | The store copy explicitly asks whether an unseen opponent remains. A community tool aims to connect traffic to mission and campaign data. | Keep ambiguity alive beyond the opening. A fixed traffic pattern could turn a second run into memorization. Compare a repeat seed with a new one. |
| Silent Hunter III | The description pairs crew command with day and night at sea and stresses simplicity. | Test whether the player can read the sea and issue an order from the first view. Transitions that conceal controls risk breaking that continuity. |
| Silent Hunter IV | The Pacific installment promotes crew evolution. | A persistent name and remembered incident could make loss matter. Ask returning players whom they remember before adding skills or ranks. |
| Silent Hunter V | The description centers first-person command in a dynamic campaign. File parsers cover all three installments. | An embodied viewpoint may build attachment. Mandatory traversal may also delay urgent orders. Test a one-action return to the chart. The tools suggest interest in extensibility but do not explain retention. |
| Sea Power | A community mod screenshot shows a dark chart, dense blue label cluster and a lower-left ship view. Another tool varies civilian traffic along authored routes. | Preserve selection between views. Test label overlap at fleet convergence. Route variation should leave a coherent journey visible. The screenshot shows a modified build. |
| Dangerous Waters | The description pairs individual stations with an overhead view. PC Gamer praises mastery. Cyber Gaming Network describes initial frustration. The campaign page describes branching editor support. | Offer a useful default order before teaching specialist controls. Time the first deliberate course change without a manual. Test whether an unsuccessful outcome still informs the next run. |
| Sub Command | Three playable boats and two campaigns are advertised. PC GameWorld cites the title favorably in its Dangerous Waters review. | Specialization may encourage replay. First establish whether one hull supports distinct decisions across multiple runs. Evidence for specific weaknesses is missing. |
| Silent Waters | No unambiguous match established in the available records. | Leave the comparison open pending a verified publisher or title link. Do not substitute another game. |

The strongest evidence of friction here concerns the learning curve. Broader claims about repetition, audio, movement quality, AI fairness, modern player complaints and long-term retention need gameplay footage, direct play and a wider review sample. The network denied Steam and press access. No complete manual, developer interview or matched reference recording was verified. **All competitive verdicts remain inconclusive.**

## What the original gauntlet did

Shumer's published prompt calls for parallel ownership, harsh separate visual critics and blind side-by-side comparisons. The project README reports losses in every blind round and a score decline in one iteration. Its authors report that a later pass with one owner per coupled concern reduced defects from 66 to 26. This is their account, with no raw ballots reviewed here. Sequential work also benefited from earlier iterations, so these results cannot establish causation.

The published harness provides stronger evidence about measurement. The baseline script opens a fresh page for each shot and advances a fixed frame count. The profiler samples at a configured device scale and computes frame-time percentiles. Its comments warn that dropping the first 60 frames can lose startup stalls. Keep cold and warm figures separately. Lock seed, simulation tick, camera, viewport and device scale when inspecting a visual change. Preserve the previous frame and report regressions alongside gains. Keep sky, sea and grading under one owner through visual review.

Voyager's published agent code separates action feedback and critic evaluation, including a manual critic mode. It plays a game. Its use here is an analogy for replaying failed tasks with feedback. Passing an automated objective cannot measure suspense.

## Engineering candidates

- Three.js Water mixes four moving normal samples and uses angle-dependent reflectance. This is a flat reflector example. Check a low horizon in motion to judge displacement and a high view for repeated patterns. Profile reflection cost independently.
- Three.js ImprovedNoise exposes a continuous field suitable for coherent variation. Keep presentation noise independent from the patrol random stream. Compare identical orders with the renderer disabled.
- Three.js Octree illustrates spatial subdivision for triangle queries. At patrol scale benchmark direct checks first. For larger worlds, compare camera-relative GPU coordinates with absolute coordinates by replaying the same shot far from the origin.
- MDN's AudioParam example schedules gain changes against audio time. Test ramps during pause, perspective switches and mute with headphones. Capture audio alongside video for review.

## Source register

The [private reading index](PRIVATE_SOURCES.md) identifies inspected artifacts and provenance. Review excerpts were curated by a publisher and preserved in an unofficial mirror. They may overrepresent favorable opinions. Keep source material separate from shipping assets.

## Return decision research • 0.2

The store metadata corpus in PRIVATE_SOURCES.md describes time pressure and whom to save in 60 Seconds! (offset 144177) and remembered travel decisions in The Banner Saga (101933). These indicate design intent. We tested whether a later start could make the cost of a diversion matter. The paired runs in PLAYTESTS.md support that narrower hypothesis. Human investment remains unmeasured.

A researcher inspected a [community Sea Power exterior](https://github.com/brothermunro/heartsofoak/blob/02accce9fd1fec433f787b2d28b68538bc7307d3/Swiftsure%20Class/Screenshot%202024-11-29%20100541.jpg). The upward angle exposes more overhead texture and underside contrast than the first Sable orbit. Estimated vessel widths were 35% and 54% respectively. Different framing, unknown settings, a modified game and an unblinded researcher make this inconclusive. The source image is excluded from the game and repository.

## Interface research • 0.3

The earlier source restrictions still apply to direct storefront access. A later search located a [June 2017 Cold Waters Operations Manual mirror](https://github.com/pclaurent/ColdWaters/blob/HEAD/Docs/Cold_Waters_Operations_Manual.pdf). Pages 5–6 show narrow briefing and end-report overlays. Pages 15 and 19 describe compact own-ship data, a small chart, a larger chart, drag, zoom, recenter and a scale. [DotMod help images](https://github.com/DotModGroup/ColdWaters-DotMod/tree/HEAD/ColdWaters_Data/StreamingAssets/dotmod/language_en/help_images) show a modified interface with compact dark strips, green readouts and separate heading, depth and speed controls. Community issues [177](https://github.com/DotModGroup/ColdWaters-DotMod/issues/177) and [121](https://github.com/DotModGroup/ColdWaters-DotMod/issues/121) prompted checks for overlap and displaced controls. Mod imagery cannot establish the stock game's full appearance.

Retained the idea of a visible ship with an optional small plot and controls grouped by function. Created original art, navigation widget, instrument scales, chart symbols, docked layout and type system. No source imagery or code was imported. These observations support visual direction only. No comparable competitive trial took place.

## External camera review

Two independent agents attempted YouTube playback for Cold Waters and Sea Power. Both reported a browser tunnel failure and HTTP 403 on direct public requests, including alternate storefronts. No reference clip was attached. No video playback, timestamp, audio comparison or verified motion judgment resulted. The [Cold Waters manual](https://github.com/pclaurent/ColdWaters/blob/HEAD/Docs/Cold_Waters_Operations_Manual.pdf) documents camera focus, an expandable small plot and crew messages on pages 15–19. These supported retaining controls across camera changes. Camera tracking, crew reports, the original damage register and flooding effects were checked against our own build. Sea Power motion remains unreviewed.

## Campaign study · 0.12
Three reviewers looked for footage. YouTube access failed, as did Steam and MicroProse for Sea Power. No playback or timestamp claims. The earlier SeaPowerUX material remains a mod example. The multi-unit roster and optional escort are original experiments.

- The [Cold Waters DotMod campaign help](https://github.com/DotModGroup/ColdWaters-DotMod/blob/56571e8838d02ca51ca94292c63eed3a77c1053f/ColdWaters_Data/StreamingAssets/dotmod/language_en/help/HelpCampaign.txt) connects orders, transit, encounter reports and time spent in port. Breakwater spends a day on a refit.
- A community translation of [Silent Hunter III menus](https://github.com/Kernal77/Lili_Marlene/blob/cf059c3415c2e95d60c13e7f22cbcb32af89b505/SH_III/data/Menu/en_menu.txt#L149-L157) includes dated patrol records and cumulative losses. The [IV menus](https://github.com/Kernal77/Lili_Marlene/blob/cf059c3415c2e95d60c13e7f22cbcb32af89b505/SH_IV/Data/Menu/menu.txt#L948-L973) suggest persistent qualifications. Menu text alone cannot confirm behavior. Breakwater keeps a five-day journal. Crew careers remain open work.

## Geography and period cast
See [Natural Earth clipping and license](COASTS.md), [wartime estimates](WWII.md) and [1917 and 1987 estimates](LATE.md). The class capsules are provisional. The shoreline data is generalized modern land. No bathymetry, historical reclamation or measured elevations are included.

## Water rendering and dynamics
[Water research](WATER_RESEARCH.md) reviews Crest, GodotOceanWaves, Namhae Sail, Contril, a Three.js FFT sample, OpenMW and two WebGL approaches to underwater lighting. See the report for individual source links, provenance, performance tradeoffs and unsuccessful trials.
