# Cold Waters and the Abyss exterior

## Evidence available on 15 December 2026

The [Steam page](https://store.steampowered.com/app/541210/Cold_Waters/) was the requested source. The network proxy rejected the listing, trailer metadata, both review samples and the news feed. The browser exposed only the cloud session and could not load the storefront. The in-app tab URL was visible but its contents were unavailable. No Steam footage, review count, player consensus or patch claim is attributed to this audit.

The [June 2017 Operations Manual](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) is the primary historical reference. The copy is hosted in a community repository. The supplied [SUBSIM review](COLD_REVIEW.md) describes a single author's experience. See also the [image audit](COLD_VISUALS.md). No third-party artwork is included in the game.

| Reference finding | Current Abyss gap | Decision |
|---|---|---|
| Manual pp. 15–19 groups readouts, puts helm notifications in a log and distinguishes the inset from the full map. | A close-up competes with the inset, complete sidebar, exit timings and repeated status. | During the event, put secondary detail behind one control. Keep camera identity, return action, time, helm and urgent cues. Verify restoration. |
| The supplied review values the ability to see an event unfold in the exterior. | The old shot started in empty water. A player could see motion without seeing where it began. | Begin beside the player's boat and track continuously into the existing close-up. Compare matched video frames. |
| Manual pp. 4–7 distinguishes choosing a playable vessel, browsing reference material and contextual help. | Inspecting another ship in Theatres and ships does not select it in Scenario setup. | A future boat picker should show the actual playable hull, with distinct handling, clearance and endurance carried through forecast, live play and restore. |
| Manual pp. 9, 10 and 14 mention VLS. | The new animation covers the existing underwater event. | Track vertical launch presentation separately. No VLS feature was added here. |
| Manual pp. 42–45 describes changing events and time costs. | Regional conditions do not consistently follow the player into other assignments. | Share environmental systems first. Defer campaign work until sandbox choices persist. |

## Sandbox finding

An agent compared nine starts in Node. All four standard regional starts used distinct seabeds with current and pressure. Broken convoy, Sealed watch, crossing, pilot slots and coastal drill lacked those systems. All nine used the 1987 Sable hull. Relevant entry points include `planner-ui.js` (`chooseEncounter`), `planner.js` (`startEncounter`), `region-ui.js` (`registerSheet`) and `regions.js` (`vesselFor`).

Test future changes by holding region and weather constant while varying assignment. Compare depth, shore clearance, drift and wear from the same position. Then change only the hull, compare the helm response with the forecast and restore both saves. Retain old journal behavior. This is a proposed test, not a completed capability.
