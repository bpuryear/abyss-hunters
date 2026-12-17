# What to test in Abyss Hunters

Use this comparison to choose a test for the [sandbox roadmap](ROADMAP.md). The [research register](https://github.com/bpuryear/abyss-hunters/issues/8) tracks follow-up work. Borrow questions from other games and design original interactions for one captain and an automatic crew.

[Wartime patrol research](WARTIME_RESEARCH.md) covers combat orders, evidence for enemy losses, tonnage and visibility at sea.

## Three decisions

**Where should the player look?** The [Cold Waters study](gap51/cold-waters.md) describes the value of seeing events unfold while retaining control. The [Sea Power preview](gap51/sea-power.md) shows how chart size can vary with context. In Abyss, the [early opening frame](evidence/core182/play/initial.jpg) featured Auto helm. [Manual selection](MANUAL185.md) changed the interaction. Test whether players understand the present objective, the selected exit and their actual course. Keep the existing layout if the new one slows deliberate planning without improving understanding.

**What makes a long passage worthwhile?** One [Silent Hunter IV reviewer](SH4_REVIEW.md) valued radio updates, changed plans and port stops. Stability and learning were concerns. Compare a quiet crossing with one where a public delay matters. Ask why the captain changed plans or continued. A longer timer alone gives no evidence of a better voyage.

**What should the captain remember?** Try a retrospective that pairs a dated career record with the world timeline. Ask the player to explain one opportunity they earned, one they missed and one development outside their control. Check the attribution against saved events before expanding the summary.

## Reference evidence

The [October 2024 Steam catalog archive](https://github.com/win7guru/steam-dataset-2024/tree/4530e75befa1a01da33d77ffaab3d4e76fdaa766) supplies historical store descriptions and review counts. Match games, descriptions and reviews by app_id. Counts below are positive / total for that snapshot. They cannot explain why players liked a feature. The Sea Power listing was pre-release. The linked studies above capture individual impressions. Current builds, fresh review samples and comparative hands-on trials remain unverified.

| Game and app ID | Archive + / total | Evidence from the listing or linked study | Abyss experiment and risk |
|---|---:|---|---|
| Cold Waters · 541210 | 3,835 / 4,398 | Real-time play and a campaign affected by results. The linked study flags unclear controls and repeated supervision. | Keep the immediate task visible. Check that selecting an exit leaves manual orders alone. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) |
| Sea Power · 1286220 | No sample | Pre-release description includes pause, time compression, changing weather and daylight. The preview shows a variable inset. Planned features in that listing remain unverified. | Change chart size without changing the selected subject or boat. Test loss of context at small desktop sizes. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) |
| Silent Hunter III · 15210 | 2,058 / 2,348 | An unscripted career, changing weather, light and audio connect a sequence of patrols. | Return to the same harbor at another hour. Check whether the player recognizes it and sees what changed. Exclude interiors. [#3](https://github.com/bpuryear/abyss-hunters/issues/3) |
| Silent Hunter IV · 15200 | 695 / 1,004 | Career and single patrols coexist. The individual SUBSIM reviewer valued radio and varied assignments while questioning stability. | Save after a new report, resume later and explain the next choice. Check stale or duplicate updates. [#6](https://github.com/bpuryear/abyss-hunters/issues/6) |
| UBOAT · 494840 | 17,186 / 20,688 | The description connects a survival sandbox, assignments, reputation and individual crew work. | Keep the consequence of time away through one crew summary. Count interruptions and eliminate staffing chores. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) and [#6](https://github.com/bpuryear/abyss-hunters/issues/6) |
| Dangerous Waters · 1600 | 284 / 362 | A top-down command perspective coexists with detailed station views. | Compare chart and exterior round trips while holding command of one boat. Check whether inspecting another subject is mistaken for changing control. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) |
| Command: Modern Operations · 1076160 | 1,118 / 1,312 | Configurable map layers, information windows and recent saves support complex sessions. | Give one useful default map and optional layers. Restore the last useful view without requiring a window setup ritual. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) and [#5](https://github.com/bpuryear/abyss-hunters/issues/5) |
| War on the Sea · 1280780 | 2,121 / 2,751 | A theatrical exterior view accompanies real-time play and a dynamic campaign. | Compare a voluntary exterior cut with uninterrupted chart play. Record missed updates and failed returns to the previous view. [#3](https://github.com/bpuryear/abyss-hunters/issues/3) |
| Atlantic Fleet · 420440 | 1,232 / 1,439 | A turn-based campaign links historical availability, limited resources and weather across years. | Check command eligibility against the calendar and service record. Explain why a command is unavailable. Preserve continuous patrol time. [#5](https://github.com/bpuryear/abyss-hunters/issues/5) |
| Wolfpack · 490920 | 1,645 / 1,834 | Cooperative roles and manual interaction sit alongside a solo mode. | Test whether brief spoken acknowledgments and captions make an automatic crew feel present. Count repetitive callouts. Keep single-player exterior play. [#2](https://github.com/bpuryear/abyss-hunters/issues/2) |

## How to update a finding

Record the player question, source and version, what the evidence shows, and a downside. Compare one change against the same start, viewport and time rate. Ask an independent reviewer to try both versions in varied order. Preserve negative observations and distinguish scripted checks, human play and hardware measurements. Link the result to the feature issue and revise priorities only when the evidence warrants it.
