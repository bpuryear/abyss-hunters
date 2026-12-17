# Two departures in 1984

[Campaign #223](https://github.com/bpuryear/abyss-hunters/issues/223) · [Chart and port #5](https://github.com/bpuryear/abyss-hunters/issues/5) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

Choose **New campaign**, [name the commanding officer](evidence/captain-1984/name.jpg) and compare [Ferry request](evidence/captain-1984/preview-ferry.jpg) with [Free patrol](evidence/captain-1984/preview-free.jpg). The first playable service is the Royal Navy. HMS Sable uses the existing Trafalgar artwork and Norwegian Sea setting in a fictional 1984 conflict. The departure chart is schematic. Faslane is the home port and the voyage starts at sea.

Previewing orders leaves the campaign untouched. Sailing saves the departure and opens the [paused chart](evidence/captain-1984/departure.jpg). Press Esc for **Save patrol**. [Continue campaign](evidence/captain-1984/continue.jpg) restores the named captain and the same mechanical state. Single patrol and Operations use their own saves. After losing Sable, see [Loss of command](#loss-of-command).

## Evidence

- [Four browser runs](evidence/captain-1984/departure.json) covered both choices at 1440×900 with 120% text and 1920×1080 with 100% text. Each changed speed, advanced five seconds, saved, reloaded and checked Orders, appointment, date, boat and public event IDs. The separate 08:52 Bergen save remained byte-identical.
- [Transfer run](evidence/captain-1984/transfer.json) used the helm and time compression. At [07:30 elapsed](evidence/captain-1984/approach.jpg) the boat was still 405 m away. [One second later](evidence/captain-1984/transfer.jpg) passengers were aboard. The [restored Watch](evidence/captain-1984/restored-watch.jpg) recorded one transfer. Comparing UTC and elapsed time had confused a reviewer, so the helm now counts down and Orders labels route times.
- An independent Astra agent using screenshots, mouse and keyboard at 1440×900 saved and continued a free patrol on the first try. The tester guessed Esc. The departure briefing now names that key. No human usability claim.
- At identical elapsed time, reaching the rendezvous credits Sable even on free patrol. Without intervention Lark covers if available. With no responder the request stays unresolved. The same storm occurs at 06:20 UTC. The alternate availability case is a simulation control. There is no player toggle.
- A replay test passed 7,199 to 7,201 seconds through save and reload, preserving the reports once each. The standalone two-hour rule still applies to its own mode. See [the real-time runs](#two-hours-at-normal-speed) for the later Linux check. Target Mac testing remains open.

Run `npm test`, `npm run build`, `npm run offline`, `node tools/captain-first.mjs` and `node tools/captain-transfer.mjs`. The browser tests used software Chromium on Linux with controlled time.

## Scenario seeds and relief availability

Choose **New campaign → [Advanced](evidence/campaign-seeds/1440-8-ferry-advanced.jpg) → Scenario seed** before selecting a patrol. Seed 7 remains the default. These three tested starts vary local conditions and the availability of the relief vessel. The departure board and the retrospective project the exit positions from the selected world. The selected exit’s hold time can change from 12 to 210 seconds.

| Seed | East / West distance | When Sable brings the passengers home | When Sable stays away |
| --- | --- | --- | --- |
| 7 | 6.7 / 8.1 km | [Lark carries mail](evidence/campaign-seeds/1440-7-ferry-port.jpg) | Lark takes passengers |
| 8 | 7.4 / 8.3 km | [Lark unavailable](evidence/campaign-seeds/1440-8-ferry-port.jpg), [West Pier needs supplies moved](evidence/campaign-seeds/1440-8-ferry-orders.jpg) | [Request stays open](evidence/campaign-seeds/1440-8-free-port.jpg) |
| 10 | 7.4 / 8.5 km | Lark carries mail | Lark takes passengers |

The second offer follows the actual responder and relief schedule. Across twelve simulated careers, four offered island mail and eight offered pier supplies. All twelve also offered free patrol. The two seed 8 cases with passengers still waiting offered a weather survey alongside supplies. Every chosen pickup was feasible. The storm and ceasefire still follow a fixed schedule.

An independent Astra reader predicted both assignments but was unsure whether a second request had been accepted. The report now labels the original duty at departure. A second reader distinguished Lark’s prior unavailability from the player freeing her for mail, but could not tell what West Pier needed. The final report names supplies and the collection date. Both readings used port screenshots.

- `node --test captain-seeds.test.js captain-save.test.js` checks both departures through the accord, replay before and after the ferry deadline and continuity from 7,199 through 7,201 simulated seconds in all three worlds.
- After `npm run build` and `npm run offline`, run `node tools/captain-seeds.mjs`. The [matrix](evidence/campaign-seeds/report.json) compares five starts each at 1440×900 with 120% UI and 1920×1080 with 100% UI. Chromium selects and launches both departures. Node drives the first return from the actual launch packet. The runner compares preview distances, selected holds and both chart markers with the live departure and reloads the saved patrols.
- `SCENARIO_SEED=8 node tools/captain-transfer.mjs` uses the [browser helm and watch log](evidence/campaign-seeds/transfer.json) with controlled time. The boat was 405 m away at 06:07:26 UTC. One second later the transfer succeeded. [After reload](evidence/campaign-seeds/restored-watch.jpg), a single watch entry recorded the transfer and Lark’s unavailability.

## Why Morrow is still waiting

[Roadmap’s comparison](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7779302345) exposed a missing report. Before the fix, both seed 8 histories without a transfer jumped from departure to the storm. Run `node --test captain-seeds.test.js captain-timeline.test.js` to compare both duties, with and without a transfer, across three seeds. On the six trips where Sable stayed away, Lark handled four transfers and Morrow reported no relief twice. Returning before the deadline without a recorded time creates no report.

- [18 June at 06:15 UTC](evidence/morrow-history/1440-no-relief.jpg) · Morrow still needed passenger transport. Lark had been unavailable since departure.
- [18 June at 06:20 UTC](evidence/morrow-history/1440-storm.jpg) · The storm closed North Haven five minutes later.
- [19 June orders](evidence/morrow-history/1440-orders.jpg) · West Pier needs supplies in both seed 8 outcomes. Only the waiting passengers prompt the weather request.
- [19 June at 06:09:09 UTC](evidence/morrow-history/1440-timeline.jpg) · Sable sent the report. The passengers still needed transport.

Two fresh Astra readers saw one outcome each. The first distinguished the unmet passenger request from the later storm and understood that the survey supplied information only. That reader was unsure whether Morrow was a place or a boat, so the final report names the ferry and Linden Roads together. The other reader saw the [completed transfer](evidence/morrow-history/1440-8-ferry-port.jpg) and correctly identified the independent pier job. Neither comparison establishes a human success rate.

The [browser replay](evidence/morrow-history/report.json) checks every entry before and after reloading the accord at 1440×900 with 120% UI and 1920×1080 with 100% UI. Run `node tools/captain-survey.mjs` after the offline build. The [offer matrix](evidence/morrow-history/offers.json) from `node tools/captain-seeds.mjs` checks the pier and weather text against the saved outcome.

## Weather survey at Linden Roads

Start on seed 8 and leave Morrow’s passenger request unanswered. Return to Faslane and open **Review orders**. Lark was unavailable and the passengers are still waiting. Morrow needs a weather report to plan a crossing. [Weather survey](evidence/morrow-survey/1440-orders.jpg) competes with the pier pickup and free patrol. If another crew handled the transfer or Sable already brought the passengers home, the survey is absent.

Reach the Linden Roads circle. Remain within 500 m at 4 kn or less for 60 consecutive seconds by 06:20 UTC. Leaving the circle or exceeding the speed limit resets the count. Completion on the deadline counts. The report goes out automatically and earns credit at sea. The passengers still need transport. Cargo assignments still require a return.

The [offline run](evidence/morrow-survey/report.json) starts from a simulated first return. Chromium selects the survey, cancels a stay in port and sails using the on-screen helm. At [59 seconds](evidence/morrow-survey/1440-restored.jpg), save and reload preserves the remaining second. Watch records one report at 06:09:09 UTC. Another save and reload preserves that single entry. The run uses a controlled clock at 1440×900 with 120% UI and 1920×1080 with 100% UI. Both runs continued at sea until the accord. The [service record](evidence/morrow-survey/1440-ending.jpg) showed one completed assignment and no passenger assist. The [timeline](evidence/morrow-survey/1920-timeline.jpg) recorded one transmission.

A fresh Astra reader understood the survey and the remaining second but confused a port booking with the deadline. Orders now gives elapsed times from 06:00 UTC, labels the exit booking optional and explains how traffic interrupts a hold. A second reader identified the report time, the East closure and the optional booking from Orders. These were screen readings.

Run `node --test captain-survey.test.js` for offer eligibility, speed, position, deadline, save recovery and sent or missed reports at sea and in port. After `npm run build` and `npm run offline`, run `node tools/captain-survey.mjs`. This assignment adds one conditional choice in the existing two-day conflict. The [offer comparison](evidence/morrow-survey/offers.json) uses `node tools/captain-seeds.mjs` to verify all three seeds and sail the original alternative on both displays.

## Volunteering from West Sound

On 19 June choose **Free patrol** after returning with Morrow’s passengers still waiting and Lark unavailable. At 06:03 UTC the ferry calls again. Open [Orders](evidence/volunteer-survey/1440-accepted-offer.jpg) to see Linden Roads, its distance and the time left to start. The mint circle is an invitation. The gold route still leads to the selected exit.

**Volunteer for weather survey** changes the [chart destination](evidence/volunteer-survey/1440-accepted-decision.jpg). The boat keeps its heading, speed, depth and return exit. The existing survey requires a full minute inside 500 m at 4 kn or less, so the last possible start is 06:19 UTC. The offer expires a second later even if Orders is open. Time left to start does not guarantee the site is reachable from every position.

| Same course and stop, different decision | Morrow at 06:25 | Free patrol credit |
| --- | --- | --- |
| [Volunteer and send at 06:09:09](evidence/volunteer-survey/1440-accepted-ending.jpg) | Sails and reserves West | One assist at transmission |
| [Continue without volunteering](evidence/volunteer-survey/1440-ignored-ending.jpg) | Waits at Linden Roads | None |
| Volunteer but miss the window | Waits at Linden Roads | None |

The first two rows use the [same saved decision](evidence/volunteer-survey/report.json) in Chromium. In each run the player takes heading 022 at 9 kn and stops at 08:00 elapsed. The second run restores the checkpoint from before volunteering. The third row is a simulation test with a different stop. None creates a new assigned mission or a passenger transfer. The [service record](evidence/volunteer-survey/1440-accepted-event.jpg) opens at transmission and the previous event shows when Sable volunteered.

Run `node --test captain-volunteer.test.js` to compare returning to Faslane and remaining at sea, the last qualifying minute, duplicate orders and invalid credit. Run `npm run build && npm run offline && node tools/captain-volunteer.mjs` to repeat both browser paths with a controlled clock at 1440×900 with 120% UI and 1920×1080 with 100% UI.

An Astra reader could not find the site before accepting. A second identified the assist but questioned when credit took effect. After adding the preview, a fresh reader located the site and explained the automatic report. The mixed clock formats still needed interpretation, so Orders now counts down to the last start and explains which controls stay unchanged. These were screen readings. The choice currently applies only to Morrow’s unresolved seed 8 request on the second free patrol.

## Morrow’s sailing on 19 June

A timely survey lets Morrow’s crew sail with the waiting passengers at 06:25 UTC. The [chart shows the ferry moving toward West](evidence/morrow-passage/1440-midway.jpg). East reopens at 06:35 after the North Haven diversion. [West closes for Morrow](evidence/morrow-passage/1440-west-reserved.jpg) from 06:37 until 06:39. An unfinished hold resets. Either head east or start a new hold when West reopens. The service clock keeps running if Sable returns early.

| Second morning from the same seed 8 return | Morrow | Sable’s credit |
| --- | --- | --- |
| [Report sent at 06:09:09](evidence/morrow-passage/1440-sent.jpg) | Sails and clears West | Weather survey only |
| [Survey missed](evidence/morrow-passage/1440-missed.jpg) | Stays at Linden Roads | No assignment completed |
| Pier supplies, free patrol without a report or [stay in port](evidence/morrow-passage/1440-stay.jpg) | Stays at Linden Roads | No passenger assist. A pier delivery still earns its own credit. |

Run `node --test captain-passage.test.js` for a return via West. The recorded helm reaches 177 of 210 seconds at 06:36:59, resets to zero at 06:37 and finishes at 06:42:29. Seven checkpoints replay identically through the return. A journal from before this change keeps its original rules and finishes at 06:37:32. A new decision from an existing first return receives the new schedule.

After `npm run build` and `npm run offline`, run both browser checks at 1440×900 with 120% UI and 1920×1080 with 100% UI.

- `node tools/captain-survey.mjs` drives the [live helm run](evidence/morrow-passage/report.json) from a simulated first return using a controlled clock. Watch has no departure one second before sailing and [one after reload](evidence/morrow-passage/1440-sailing-restored.jpg). The [timeline](evidence/morrow-passage/1440-timeline-reserved.jpg) preserves the departure, reservation and reopening through another reload.
- `node tools/captain-passage.mjs` opens [five simulated endings on each display](evidence/morrow-passage/comparison.json), checks credit and counts the 06:25 event. These cases exercise restored screens. Only the survey success above used the live helm.

One Astra reader found the initial summary ambiguous about the date and why Morrow sailed. After revision, two fresh readers each saw one ending and identified the sailing or delay and the credit correctly. One still questioned the status of the earlier request. After the first patrol summary was put in past tense, a fourth reader separated the two days and credited the ferry crew. The crossing ends at West. It does not establish arrival at a destination or simulate further service after the accord. Human comprehension and Mac performance remain unverified.

## Pickup and return

The dashed gold line shows the current destination. It does not change heading or predict where a moving ship will be. The solid line shows the boat’s projected movement. Select **Compare exits** with Q to change the return independently of the pickup.

| Assignment | Before sailing | At departure |
| --- | --- | --- |
| Island mail | [Lark to the northeast](evidence/pickup-chart/B-onward-preview.jpg) | [East selected for return](evidence/pickup-chart/B-onward-chart.jpg) |
| Pier supplies | [West Pier to the northwest](evidence/pickup-chart/A-replacement-preview.jpg) | [West selected for return](evidence/pickup-chart/A-replacement-chart.jpg) |
| Free patrol | [No pickup](evidence/pickup-chart/B-explore-preview.jpg) | [Lark sails independently](evidence/pickup-chart/B-explore-chart.jpg) |

The [prior build](evidence/pickup-chart/baseline.json) drew a horizontal line west even while previewing Island mail. Its live chart drew the gold line to East past Lark. The [revised comparison](evidence/pickup-chart/report.json) measures actual canvas strokes against the corresponding SVG directions at 1440×900. Switching the return from East to West and [reloading](evidence/pickup-chart/B-onward-restored.jpg) preserves the Lark objective and helm orders. Free patrol retains its selected return line. The inset is schematic and uses fictional coast outlines.

Two fresh Astra readers saw only unlabeled versions X and Y, with the revised build second for West Pier and first for Lark. Both preferred the revised directions. Each identified the pickup first and the correct return. Both described the previous live line as pointing to the exit too early. These were paired stills, one reader per mission, without human participants or external game comparisons.

In the [ferry replay](evidence/pickup-chart/transfer.json) the target changes from [Morrow at 07:30 elapsed](evidence/pickup-chart/approach.jpg) to [East at 07:31](evidence/pickup-chart/transfer.jpg) when the passengers come aboard. Canvas tests cover moving pickups, expiration and voluntary assistance.

Run `node tools/captain-chart.mjs` after the offline build. For the baseline use `BUILD=/path/to/4150170.html OUT=/tmp/baseline node tools/captain-chart.mjs --baseline`. Both runs start from the same two first returns. The old screenshots in earlier campaign studies below document their original builds.

## Who handled the transfer?

For the [Roadmap comparison](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7777789219), show each reader one port screen, then its preview. Ask which vessel they commanded, whether the transfer was assigned, who handled it and what changed between the two dates. Keep the report and other pairs hidden until after the reading.

| Pair | Return | Orders | Final record |
| --- | --- | --- | --- |
| A | [Port](evidence/captain-credit/A-port.jpg) | [Preview](evidence/captain-credit/A-preview.jpg) | [Ceasefire](evidence/captain-credit/A-ending.jpg) |
| B | [Port](evidence/captain-credit/B-port.jpg) | [Preview](evidence/captain-credit/B-preview.jpg) | [Ceasefire](evidence/captain-credit/B-ending.jpg) |
| C | [Port](evidence/captain-credit/C-port.jpg) | [Preview](evidence/captain-credit/C-preview.jpg) | [Ceasefire](evidence/captain-credit/C-ending.jpg) |
| D | [Port](evidence/captain-credit/D-port.jpg) | [Preview](evidence/captain-credit/D-preview.jpg) | [Ceasefire](evidence/captain-credit/D-ending.jpg) |

<details>
<summary>Outcomes and test method</summary>

| Patrol | Who took the passengers | Credit | Available alongside Free patrol |
| --- | --- | --- | --- |
| Free patrol | Lark | No duty missed | Pier supplies |
| Ferry request | Sable | Request completed | Island mail |
| Free patrol | Sable | Voluntary transfer | Island mail |
| Ferry request | Lark | Transfer missed | Pier supplies |

[Replay report](evidence/captain-credit/report.json) includes two controls with Lark unavailable. In one [the request remains open](evidence/captain-credit/E-ending.jpg). In the other [Sable still helps](evidence/captain-credit/F-ending.jpg). Neither produces a Lark sailing. The original choice stays on the record. The responder and available vessel determine the next offer.

Run `npm run build`, `npm run offline` and `node tools/captain-credit.mjs`. The runner simulates the first return in Node, restores the slot in Chromium at 1440×900, checks the service record and launches the next assignment in the game. It drives the restored second patrol through the simulation in Node, reloads at port, waits for the accord in Chromium and reopens the ending. This comparison uses seeded checkpoints and a controlled clock. The earlier all-browser helm runs below are separate evidence.

In the first blind reading, all four Astra readers identified Sable. The readers of the voluntary pickup and missed assignment could not tell for sure whether the transfer was owed. Both island mail readers noticed the westbound line competing with the East exit instruction. The chart has been left for the separate #5 and #102 comparison.

After adding “Ferry request accepted” and “Free patrol · Transfer optional”, four fresh Astra readers saw one pair each, port first. All four identified the vessel, duty and responder and distinguished yesterday’s event from today’s pickup. This is a reading check on still images, with one reader per case. Human play and route choice remain untested.

</details>

## Returning to Faslane

A safe return replaces the at-sea replay with a dated port report in the same campaign slot. **Continue campaign** opens that report. **Service record** identifies the responder. **Review orders** previews the 19 June departure. Only sailing changes the save. After the second return, Continue opens the final report and service record.

| 18 June | 19 June at 06:00 UTC | Result at port |
| --- | --- | --- |
| [Sable brings the passengers home](evidence/captain-1984/ferry-port.jpg) | [Island mail](evidence/captain-1984/ferry-preview.jpg) opens. [Lark moves east](evidence/captain-1984/ferry-second.jpg) until 06:15. | [Mail delivered](evidence/captain-1984/ferry-history.jpg) |
| [Lark covers the ferry](evidence/captain-1984/free-port.jpg) | [Pier supplies](evidence/captain-1984/free-preview.jpg) replaces the crossing. [West Pier](evidence/captain-1984/free-second.jpg) has a 06:20 deadline. | [Supplies delivered](evidence/captain-1984/free-history.jpg) |

The [browser replay](evidence/captain-1984/returns.json) uses the offline build at 1440×900 in Linux Chromium with controlled time. Run `node tools/captain-return.mjs` after building the offline file. Both runs start with the same appointment and seed. Each reloads before the first arrival, in port, five seconds after departing again, before delivery and after settlement. The first returns occur at different times. Compare both second departures at the same UTC. The second service record must list each patrol once.

The automated tests also cross the choices. Free patrol can rescue Morrow. Accepting the ferry request and sailing elsewhere leaves the transfer to Lark if available. The original unavailable-vessel comparison used a simulation fixture. Seed 8 now exercises that case from the appointment screen. A second Free patrol can observe Lark's scheduled crossing without collecting anything. A stale tab with an older checkpoint cannot overwrite an already committed return in the sequential write test.

An independent agent reviewing the replacement report and preview identified the cargo and next steps. The reviewer questioned which sailing was cancelled and whether the patrol estimate was travel time to the pier. The revised screens name Lark and label total patrol time. Human comprehension remains untested.

## Sail or stay at Faslane

Review the [19 June restrictions](evidence/faslane/1440-Sable-orders.jpg) before committing. North Haven traffic closes East from 06:30 to 06:35 UTC. The pickup comes first. Either exit can deliver the cargo. West retains its own local traffic rules.

**Stay in port** opens a [confirmation](evidence/faslane/1440-Sable-confirm.jpg). **Back to orders** preserves the selected preview, focus and saved checkpoint. **Stay and advance time** skips the second departure and saves at the [radio watch](evidence/faslane/1920-Lark-waiting.jpg) at 06:44:55 UTC. This is a fixed time jump. Sable cannot sail again that morning.

- If Sable handled the ferry and Lark is available, [Lark sails with the mail](evidence/faslane/1440-Sable-ending.jpg).
- If Lark covered the ferry, [the West Pier pickup window closes](evidence/faslane/1920-Lark-restored.jpg). Sable accepted no pickup. The record shows one patrol and one return.

[Four desktop replays](evidence/faslane/report.json) used the offline game with simulated first returns at 1440×900 with 120% text and 1920×1080 with 100% text. Each responder was checked at 1× and 32×. The first build threw a browser error when restoring keyboard focus. The revised runs checked focus, unchanged storage on cancellation, radio watch recovery, the final record after reload, clipping and browser exceptions. Reproduce with `node tools/captain-stay.mjs` after the offline build. The simulation tests also cover unavailable relief, stale tabs and delivery of both cargoes via the alternate exit.

A fresh Astra reader understood the deadline, both exits and the cost of staying from two stills. The reader remained unsure how to change exits and noticed the westbound line competing with the selected East exit. This remains part of the separate chart comparison under #5 and #102.

## Diversion and ceasefire

On 19 June North Haven’s storm diverts traffic through East. Watch gives two minutes of warning. From 06:30 until 06:35 UTC the exit cannot accrue a return hold. West keeps its ordinary traffic rules. A restored boat [inside East at 06:34:59](evidence/captain-1984/diversion-1x-closed.jpg) has zero progress. [One second later](evidence/captain-1984/diversion-1x-open.jpg) the hold begins. The simulation test completes it at 06:35:11. The same time window on 18 June stays open.

The fictional Reykjavík accord takes effect at 06:45 UTC on 19 June. Both delegations ratify it independently of Sable. A captain still [at sea](evidence/captain-1984/sea-1x-ending.jpg) receives no credit for undelivered cargo. After a second return, select **Wait for the 06:45 report** in Faslane. This saves a [radio watch](evidence/captain-1984/port-1x-waiting.jpg) five seconds before the announcement, or at the actual return if later. Listen at either speed for the [port ending](evidence/captain-1984/port-32x-ending.jpg). Continue campaign restores the dated record. Older saves already at or beyond the accord time retain their previous return rules.

[Browser evidence](evidence/captain-1984/ending.json) uses simulated checkpoints loaded into the offline game at 1440×900. Run `node tools/captain-ending.mjs` after building the offline file. The at-sea branch left the second helm untouched. The port branch collected and delivered mail. Each branch restores before the event at 1× and 32×, compares the resulting records across speeds and reopens the ending through reload and the title screen. The save tests separately cover mail still aboard and a legacy checkpoint at 06:45:01.

## Service record and patrol credit

Open **Service record** in Faslane. Each patrol shows the duty accepted at departure, what happened, and the time at sea. The same entries carry into the ceasefire review. The command clock includes time in port. Sea time stops on return or at the accord for a boat still out. The record is calculated from the loaded campaign and adds no saved fields.

| Offline case | Completed assignments | Free patrol assists | What counted |
| --- | --- | --- | --- |
| A | 1 of 1 | 0 | Lark took the passengers. Sable delivered pier supplies. |
| [B](evidence/service-ledger/1440-B-ending.jpg) | 1 of 2 | 0 | Sable brought the passengers home. Mail remained aboard at the accord. |
| [C](evidence/service-ledger/1440-C-ending.jpg) | None assigned | 1 | Sable volunteered for the transfer and stayed in port the next day. |
| D | 0 of 2 | 0 | Lark covered the accepted request. Sable missed the supplies. |
| [Long](evidence/service-ledger/1920-Long-second.jpg) | 2 of 2 | 0 | Both deliveries reached port. The captain has a 40-character name. |

Run `node --test captain-ledger.test.js` for six recorded returns and the undelivered cargo case. After `npm run build` and `npm run offline`, run `node tools/captain-ledger.mjs`. The [Chromium report](evidence/service-ledger/report.json) records each case at 1440×900 with 120% UI and 1920×1080 with 100% UI. It uses simulated saves, opens the records with the keyboard, checks displayed times and totals, then replaces the slot with the earlier checkpoint in the same tab. The restored first record must match its original text, dates, focus and totals. A scheduled sailing can be known in advance. Later departures, deliveries and the accord must disappear.

An initial Astra reader could not distinguish two possible mail sailings. After dating the run, two fresh Astra readers each saw one ending (B or C). Both identified Commander Reid, the effect on Lark, the correct credit and the independent accord. They asked how the transfer freed Lark and where delivery counted. The final copy links the transfer to Lark’s availability and explains the return via either exit. These were screen readings. Human comprehension, longer careers and command changes remain untested.

## Why a patrol earned credit

From **Service record** in Faslane or the [ceasefire review](evidence/patrol-evidence/1440-sent-review.jpg), open the event beside a patrol. The timeline starts on the entry that explains that patrol’s result. Use the arrow keys to compare nearby reports. Back restores focus to the same patrol button. **Campaign timeline** still starts on the first departure.

| Record | What the link shows |
| --- | --- |
| First patrol | The actual transfer by Sable or Lark, the no-relief notice or a return before the deadline |
| Weather survey | The [transmission](evidence/patrol-evidence/1440-sent-event2.jpg) that earned credit, the expired window or an early return without a report |
| Pier supplies or island mail | The [expired pickup](#pickup-deadlines-in-the-record), the [return](evidence/patrol-evidence/1440-interim-event2.jpg) that decides delivery, or the [accord at sea](evidence/patrol-evidence/1440-aboard-event2.jpg) if the patrol ended before delivery |
| Second free patrol | The voluntary report or expired survey if you volunteered. Otherwise the link opens Sable’s departure decision, including when another vessel sailed that same second. |
| Stay in port or miss the sailing | Only the first patrol has a link |

An [earlier return](evidence/patrol-evidence/1440-earlier-end1.jpg) limits the slider to what had already happened. The view reads the loaded record without saving. A scheduled job can be known before sailing. Its outcome cannot.

Two independent Astra readers saw separate reviews with a generic **View event** button. Both chose the second patrol. One questioned whether credit depended on Morrow’s later sailing. The other wondered whether the link opened the mail pickup or the accord. The revised buttons name their destinations and the survey record specifies when credit was earned. Two fresh readers picked View report and [View accord](evidence/patrol-evidence/1440-aboard-review.jpg) and identified the right times. One needed a second reading to recognize Morrow as the ferry. These were screen readings, without a human success rate.

Run `npm run build && npm run offline`, then `node tools/captain-evidence.mjs` and `node tools/captain-ledger.mjs`. The [keyboard replay](evidence/patrol-evidence/report.json) checks destinations, visible focus, save bytes and timeline limits on 18 restored screens at 1440×900 with 120% UI and 1920×1080 with 100% UI. This is a service review of one command. Promotion and reassignment remain open under [#9](https://github.com/bpuryear/abyss-hunters/issues/9).

## Campaign timeline

From **Ceasefire**, select **Campaign timeline**. Use Previous event and Next event or move the slider. With the slider focused, Home and End jump to departure and the accord. Steps are events, so two events can share the same time. Back to ceasefire returns focus to the timeline button.

Compare the [return before the diversion](evidence/campaign-timeline/1440-A-88200.jpg) with [Sable still at sea](evidence/campaign-timeline/1440-B-88200.jpg). North Haven closed independently on 18 June at 06:20. East closes the following day at 06:30 and [reopens at 06:35](evidence/campaign-timeline/1440-B-88500.jpg). The harbor stays closed. In the [Faslane case](evidence/campaign-timeline/1440-C-86400.jpg), Lark sails at 06:00 on 19 June while Sable remains in port.

The schematic reuses the departure coastline. Gold marks the subject of the event. These older saves contain no track or exit. [Later returns](#which-exit-did-sable-use) record the exit alone. The map cannot reconstruct a continuous route or attribute a missed delivery to a diversion. A first Astra reader identified the five-minute closure but found the gold marker ambiguous. The revised chart names the focus and the closure report gives Sable’s status. A second independent Astra reader distinguished the two locations, correctly read the reopening and saw no evidence that the diversion caused Sable’s different whereabouts.

Run `node --test captain-timeline.test.js`, then `npm run build`, `npm run offline` and `node tools/captain-timeline.mjs`. The [browser report](evidence/campaign-timeline/report.json) uses five saved outcomes at 1440×900 with 120% UI and 1920×1080 with 100% UI. It checks event times against the campaign packets, checks the visible and accessible dates, steps backward, seeks by keyboard, restores the review and loads the earlier return. The test uses offline Chromium with simulated saves. It does not measure human comprehension or target hardware performance.

## Returning after the next departure

[Roadmap’s seed 7 reproduction](https://github.com/bpuryear/abyss-hunters/pull/227#issuecomment-7779583112) failed on 3d71c53. At 86,400 seconds the first patrol was active but could no longer save. The game reached a successful return at 90,948 seconds and refused to record it. Continue still pointed to the original 18 June departure.

The departure on 19 June remains available to a boat that returns at [06:00:00 UTC](evidence/late-return/1440-86400-board.jpg). At [06:00:01](evidence/late-return/1440-86401-arrival.jpg) it has passed. Wait in Faslane for the accord if it is still pending. A boat still on its first patrol hears the diversion and ceasefire at sea and can finish its return. The record uses the later of the actual return and the accord. It gives no credit for the missed departure.

The seed 7 simulation starts at rest on the ferry assignment after an immediate stop order. At 24 hours, select 16 kn and adjust heading toward the selected exit every 300 simulated seconds. Lark handles the passengers. In the [timeline](evidence/late-return/1440-90948-accord.jpg), Sable is at sea at 06:45. The [service record](evidence/late-return/1440-90948-ending.jpg) shows one patrol, one return at 07:15:48, zero completed assignments and zero assists.

Reproduce with the project dependencies and Chromium installed.

```sh
LATE_FIXTURES=/tmp/late-fixtures.json LATE_SEA=/tmp/late-sea.json node --test captain-late.test.js
npm run build
npm run offline
FIXTURES=/tmp/late-fixtures.json SEA=/tmp/late-sea.json node tools/captain-late.mjs
```

The test restores the full simulation at 86,399, 86,400 and 86,401 seconds. A simulated quota failure leaves the previous checkpoint intact. Repeating settlement with the old checkpoint fails. The exact port boundary cases use controlled return times. The 90,948-second case runs the simulation to a win. The [browser comparison](evidence/late-return/report.json) uses a controlled clock at 1440×900 with 120% UI and 1920×1080 with 100% UI. The long case resumes [one second before arrival](evidence/late-return/1440-90948-at-sea.jpg) and compares the game’s saved result byte for byte with the simulation. This measures simulated time. A real-time endurance test remains open.

## Remaining campaign work

The current conflict allows one or two patrols and has one fixed diplomatic outcome. The second sailing has a fixed departure time and requires completed yard work. North Haven itself has no selectable harbor route. The diversion uses a timed restriction without new ship models. Morrow and Lark use chart symbols only. More services, broader supply accounting, longer campaigns, command progression, other war outcomes and the fate of a captain after losing a boat remain open. A lost command preserves the previous checkpoint for an explicit rewind. At-sea journal replay is bounded to less than 48 simulated hours on the first patrol and 24 on the second. A first return commits without replay, including after the journal limit. Simultaneous cross-tab writes, recovery from a damaged slot, a two-hour human session and target Mac performance remain unverified.

## Comparing time away

The departure board estimates the time from sailing to a completed return. Pick another assignment to recalculate both exits before committing. Gold marks the selected exit. The local deadline is for the task, not the return.

| Controlled patrol at 9 kn | First estimate without current | Revised preview | Actual return |
| --- | --- | --- | --- |
| [8 · Weather survey via East](evidence/patrol-estimates/1440-morrow-survey.jpg) | 27 min | 23–28 min | 23:59 |
| [7 · Pier supplies via West](evidence/patrol-estimates/1920-pier-replacement.jpg) | 29 min | 25–30 min | 29:25 |

An independent Astra simulation run found that West changed from a 12 s hold to 210 s on the pier voyage. Both revised ranges allow for the pilot to move. The estimate uses the current at departure depth, straight legs through the initial task position, the survey minute when applicable and the hold from the edge of each exit. On seed 10 the longer East hold after West Pier overlaps the diversion. The estimate includes restarting that hold after reopening, giving 26–39 minutes via East against 27–31 via West.

These are planning estimates. A moving pickup, time spent turning, a different depth or speed, unscheduled traffic and side trips can change the result. [Free patrol](evidence/patrol-estimates/1440-morrow-explore.jpg) shows a direct return before optional diversions. Guide sets a higher speed, so the comparison resets it to 9 kn.

Run `node --test captain-estimates.test.js` for both voyages and the seed comparisons. Run `npm run build && npm run offline && node tools/captain-estimates.mjs` for the [browser checks](evidence/patrol-estimates/report.json). Across 18 previews the campaign save stayed byte-identical, the estimates and sail action were visible together, and all eight launches opened the selected mission at 00:00. The browser checks cover selection and departure. The timed returns use the simulation.

## Pickup deadlines in the record

On 19 June, **View deadline** now opens the event that ruled out delivery. The same public pickup can close while the captain is doing another job. The record counts only assignments the captain accepted.

| What happened | What the player can review |
| --- | --- |
| No mail collected by 06:15 | [Lark’s pickup closed](evidence/pickup-history/sea-32x-deadline.jpg) |
| No supplies collected by 06:20 | [Patrol 2](evidence/pickup-history/1440-replacement-review.jpg) links to [West Pier](evidence/pickup-history/1440-replacement-event2.jpg), even if the survey also expired at 06:20 |
| Returned before the pickup expired | The return ends the assignment. The port record stops there. |
| Collected cargo and remained at sea | [The accord](evidence/pickup-history/1920-aboard-event2.jpg) ended the chance to deliver. |
| Stayed at Faslane | [The public window closed](evidence/pickup-history/1440-C-pickup.jpg) without creating an assignment or a second patrol. |

A separate Astra reader saw the stay in port and correctly reported one assist and no failed job. The heading “Mail pickup closed” briefly suggested a missed duty before the reader checked the detail. A fresh Astra reader identified the accepted job, the 06:20 miss and the separate 06:45 accord. The reader could not tell where Sable was at 06:20 or why it missed the pickup. The saved summary contains neither fact. The marker locates the opportunity. It does not reconstruct Sable’s track.

Run `node --test captain-timeline.test.js` for simultaneous events, early returns and controlled final-second pickups through save and reload. After `npm run build && npm run offline`, repeat the Chromium runs with `node tools/captain-evidence.mjs` for [service links](evidence/pickup-history/links.json), `node tools/captain-ending.mjs` for [1× and 32× endings](evidence/pickup-history/accord.json) and `node tools/captain-timeline.mjs` for [forward and reverse review](evidence/pickup-history/timeline.json).

## Loss of command

If Sable is lost, the [dated report](evidence/lost-command/1440-replacement-loss.jpg) ends that command. **Continue campaign** reopens the report after a reload. There is no port return, extra service credit or automatic reassignment. The simulation establishes the boat’s loss. The captain’s fate remains unresolved.

- **Load earlier save** clears the loss and [restores the paused patrol](evidence/lost-command/1440-replacement-recovered.jpg) at the displayed checkpoint. Progress since that save is discarded.
- **New campaign** allows a preview. Back returns to the report. At the [replacement warning](evidence/lost-command/1920-free-warning.jpg), Keep campaign is focused. Only Replace and sail discards both the old report and the earlier save.

The loss time and reason are included in the campaign checksum alongside the previous appointment and journal. Existing healthy checkpoints keep their format. If the browser refuses the write, the earlier save may still be available and the report warns that the loss could not be stored. A stale tab cannot replace an already changed checkpoint. Truly simultaneous writes remain untested.

Run `node --test captain-loss.test.js` for nonzero checkpoints, changed slots, corrupt reports and failed writes. After `npm run build && npm run offline`, run `node tools/captain-loss.mjs` for the [four browser comparisons](evidence/lost-command/report.json). These start from saved departures on 18 and 19 June. A keyboard run in offline Chromium with a controlled clock reaches flooding loss at 06:05:05, then tests reload, both cancellation paths, rewind and confirmed replacement. The standalone save remains unchanged. A separate Astra reader of the first draft could not predict the result of Continue or New campaign. A fresh reader of the [revised report](evidence/lost-command/1440-free-loss.jpg) predicted all three choices, but needed to see setup to find Back.

## Time in Faslane

For a first return by 06:00 UTC on 19 June, missing hull points and repair kits consume time in port. The yard has until the scheduled departure. Finishing at 06:00 allows sailing. Finishing one second later leaves the boat in Faslane. Reviewing orders preserves the saved return. Committing to the sailing advances the calendar and starts Sable with full hull and two kits.

| First return on 18 June | Time in port | Boat ready, UTC | Next playable outcome |
| --- | --- | --- | --- |
| [06:21:04 · 8 points missing](evidence/faslane-yard/1440-light-port.jpg) | 4 h | 18 June 10:21:04 | [Island mail](evidence/faslane-yard/1440-light-onward.jpg) or Free patrol on 19 June |
| [06:23:19 · 74 points missing](evidence/faslane-yard/1440-heavy-port.jpg) | 37 h | 19 June 19:23:19 projected | [Lark sails](evidence/faslane-yard/1920-heavy-mail.jpg) while [Sable stays in the yard](evidence/faslane-yard/1920-heavy-yard.jpg) |

Both voyages transferred the passengers at 06:07:31. Both earned the same assignment credit. On the longer stop the accord arrived before yard work finished. The [review](evidence/faslane-yard/1440-heavy-ending.jpg) records one patrol. No completed work appears in the timeline after the accord.

Run `node --test captain-yard.test.js` for three branches from the same 21:50 elapsed checkpoint. Remaining work took 37 h, 25 h 30 min and 14 h. Only the last branch made the sailing. Its second return preserved two assignments and excluded time in port from sea time. The exact cutoff cases use controlled returns. After `npm run build && npm run offline`, run `node tools/captain-yard.mjs` for the [Chromium comparison](evidence/faslane-yard/report.json). The simulation generated the two returns above. Browser checks at 1440×900 with 120% UI and 1920×1080 with 100% UI began in port.

The fictional pacing uses 30 minutes per missing hull point rounded up to whole points and one hour per missing kit. This is a balance choice for the current two-departure campaign. Previous saves without a yard record retain their old schedule. The first draft confused boat readiness with the next departure. The revised port report dates both and explains that previewing orders takes no time.

## Free patrol areas

On either departure, choose **Free patrol** and compare [West Sound](evidence/free-areas/1440-explore-west.jpg) with [Linden Roads](evidence/free-areas/1440-free-linden.jpg). Both use the same chart. West orders 338° and selects West exit. Linden orders 022° and selects East exit. The boat turns when you start the clock. You can change the heading immediately, even while paused. Q lets you compare and change exits without changing course. Steer to keep the boat inside the selected circle for the full hold, even if you skip Morrow.

On 18 June, stay on the Linden course to [take passengers aboard](evidence/free-areas/1440-free-result.jpg) within 400 m by 06:15. Steer away to pass up the transfer. On 19 June, if Morrow is still waiting with no relief, [the call at 06:03](evidence/free-areas/1920-explore-offer.jpg) leaves the decision to you. Select the survey in Orders to volunteer. Sailing to Linden alone earns no service credit. The record keeps each departure area even after you switch exits. Previous saves retain their original helm orders.

Run `node --test captain-areas.test.js` for twelve first returns across seeds 7, 8 and 10, including immediate course reversals between the two routes. Sable reached Morrow on the eastward runs. On the westward runs Lark responded in 7 and 10, and nobody responded in 8.

After `npm run build && npm run offline`, run `node tools/captain-areas.mjs` and `node tools/captain-volunteer.mjs`. The [Linden runs](evidence/free-areas/report.json) start a new campaign or load the recorded seed 8 port, restore the departure and check the pickup or optional call. The [West runs](evidence/free-areas/west-volunteer.json) compare accepting and ignoring the call. Both use offline Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI. An independent agent reading the earlier Linden preview identified the pickup but could not tell how to switch exits or whether the boat would stop. The revised brief explains both. Human comprehension and Mac performance remain unverified.

The 1,561-test suite ran before the last copy and map corrections. Both browser reports precede the final service-history map correction. The final source passed all 138 captain tests, a fresh build and offline packaging, and a repeat of the 24 area and timeline tests. The West Sound departure now highlights West Sound in history. The following passenger event still shows Morrow.

## Service record after command loss

[Roadmap reproduction for #9](https://github.com/bpuryear/abyss-hunters/issues/9#issuecomment-7781159267) · From **Continue campaign** open [Command lost](evidence/loss-record/1440-replacement-empty-loss.jpg) and choose **Service record**. Back or Escape returns focus to that button. Loading the earlier save remains a separate decision.

- [First patrol](evidence/loss-record/1440-free-empty-record.jpg) shows the loss on 18 June at 06:05:05 UTC. There is no prior return.
- [Second patrol](evidence/loss-record/1440-replacement-empty-record.jpg) retains the first return at 06:36:59 on 18 June. Lark took Morrow’s passengers. The captain gets no assist for that transfer. The Pier supplies patrol ends on 19 June at 06:05:05 UTC. Both earlier saves were at 06:00:00.
- **Reference → Standalone results** reads the existing operations history. Compare [empty](evidence/loss-record/1920-replacement-empty-results.jpg) and [populated](evidence/loss-record/1920-replacement-populated-results.jpg) history with the same captain.

The record uses the settled patrol and the stored loss timestamp. It does not reconstruct events between the earlier save and the loss. A blind Astra reader of the second record identified Lark, both patrol dates and the time of loss. The reader could not tell why command ended or what to do beyond Back from that image alone. The preceding screen gives the reason and available choices. The captain’s fate remains open.

After `npm run build && npm run offline`, run these from the repository root.

- `node tools/captain-loss.mjs` plays forward from saved departures through loss, reload, cancellation, deliberate rewind and confirmed replacement. [Live runs](evidence/loss-record/live.json)
- `node tools/captain-loss-record.mjs` opens the two saved loss reports at 1440×900 with 120% text and 1920×1080 with 100% text, each with and without prior standalone results. It compares the stored campaign, standalone save and history at each step, including cancellation and reload. [Read-only runs](evidence/loss-record/report.json)
- `node tools/dialog-reference.mjs` checks keyboard access, dialog naming, focus restoration and unchanged storage at 1440×900. [Reference checks](evidence/loss-record/reference.json)

The eight read-only runs made 120 storage comparisons. A separate live rerun initially timed out on Chromium navigation at five seconds while the suite was running. The harness now permits 30 seconds for navigation while retaining the five-second action timeout. These controlled-clock checks do not measure real-time performance.

## Final headlines

[Career review #9](https://github.com/bpuryear/abyss-hunters/issues/9) · On the [ceasefire screen](evidence/accord-headlines/1440-sent-review.jpg), choose **Final headlines**. Open any story to see its dated map event, then use Back to return to that story. The ending date and duration describe the 1984 scenario. A captain who returned after the accord can have a longer time in command. The review now shows where Sable was when the ceasefire took effect, even if the last save was in port.

Compare the two right-hand stories across these endings.

- [Lark covered the ferry](evidence/accord-headlines/1440-A-headlines.jpg). Sable later [delivered pier supplies](evidence/accord-headlines/1440-A-outcome.jpg). The record establishes delivery to Faslane. How much of the cancelled supply run it replaced is unknown.
- [Sable took the passengers](evidence/accord-headlines/1920-B-headlines.jpg). Lark kept the mail run. Sable collected the mail but was still carrying it when the accord took effect.
- From one seed 8 return, compare [sending the weather report](evidence/accord-headlines/1440-sent-headlines.jpg) with [missing the window](evidence/accord-headlines/1440-missed-headlines.jpg). The ferry’s crew sailed only after the report. The storm and the Reykjavík accord occurred in both histories.

A blind Astra reader of the first version identified Lark’s cancellation and the independent ceasefire, but could not identify the player decision or the replacement pickup outcome. After the revision, a fresh reader identified the optional transfer, Lark’s diversion, the delivery and the independent ceasefire. These were separate readings of still images.

Run `node --test captain-headlines.test.js` for the dated links, discarded futures and late returns. After `npm run build && npm run offline`, run `node tools/captain-headlines.mjs` for the [headline comparisons](evidence/accord-headlines/report.json) and `node tools/captain-late.mjs` for [returns around the morning departure and after the accord](evidence/accord-headlines/late.json). The browser comparisons start from recorded saves. Both use 1440×900 at 120% and 1920×1080 at 100%.

## Continue campaign at sea

[#6 resume](https://github.com/bpuryear/abyss-hunters/issues/6) · [#223 captain](https://github.com/bpuryear/abyss-hunters/issues/223)

Focus **Continue campaign** before loading a saved watch. The first line identifies the captain, boat, assignment and campaign date. The second names the selected exit and says the chart opens paused. Active tasks use the same distance, countdown or work in progress as the watch. The selected exit is a return choice. It does not steer the boat.

Compare [West](evidence/captain-preview/1440-free-West-title.jpg) with [East](evidence/captain-preview/1440-free-East-title.jpg), then check the [restored East chart](evidence/captain-preview/1440-free-East-chart.jpg). The captain chose West Sound and kept a heading order of 338° in both saves. Only the selected exit changed at 00:05. The [second departure](evidence/captain-preview/1920-explore-East-title.jpg) uses the next day's date.

[Baseline](evidence/captain-preview/before.json) · [Revised comparisons](evidence/captain-preview/report.json). The original East and West hints were identical. The first revision repeated Free patrol. After that was fixed a blind Astra reader identified West Sound, East exit and the paused clock, but flagged a split phrase. The final layout starts the route on its own line.

Run `node --test captain-preview.test.js` to cover the ferry handover, missed mail, traffic closure, exit change, port, loss and ceasefire. After `npm run build && npm run offline`, run `node tools/captain-preview.mjs`. For the original comparison set BUILD to the offline file from 3277c8c and pass `--baseline`. The browser checks save and restore both choices on both days at 1440×900 with 120% UI and 1920×1080 with 100% UI. A second tab writes each of the paired saves in turn while the title remains focused. This checks sequential changes only.

## Two hours at normal speed

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#6](https://github.com/bpuryear/abyss-hunters/issues/6) · Two concurrent automated watches used offline Linux Chromium 156 at 1440×900, 120% UI and 1×. Each started Jamie Ellis on Sable’s 18 June ferry patrol in seed 7, ordered zero speed and left the chart running with automatic crew. The boat drifted with the current.

- [Split run](evidence/real-watch/split.json) · 7,201.76 active seconds, excluding saves and reloads. Restored at [601 seconds](evidence/real-watch/restored-601.jpg), [3,600 seconds](evidence/real-watch/restored-3600.jpg) and 7,201 seconds.
- [Continuous run](evidence/real-watch/continuous.json) · 7,201.33 active seconds before the only [save and reload](evidence/real-watch/restored-7201.jpg). Reload through Continue took 2.80 seconds including title navigation.
- [Equal-time comparison](evidence/real-watch/comparison.json) · Both ended this check at 08:00:01 UTC on the same unfinished voyage with identical 391-byte saves. Lark took the passengers at 06:15 and the storm closed North Haven at 06:20, each once. All 480 sampled tasks and helm orders matched a replay advanced to the corresponding simulated second. Complete reconstructed states matched at each save, including position, condition, crew, schedules and log. Clock sampling can overshoot a target by a second.

The continuous chart recorded 427,140 animation callback intervals. The worst 30-second window had a 95th percentile of 33.3 ms. The longest interval was 466.6 ms and 91 of 240 windows had a gap of at least 100 ms. Concurrent browser and build work shared the host. The cause of the stalls is unresolved. Sampled JS heap fell from 26.21 MB to 15.79 MB at its minimum and ended at 18.76 MB. These samples exclude GPU resources. They establish neither a leak-free renderer nor target Mac FPS.

The two runs used successive preview builds during #262. The second removed duplicate Free patrol wording. Simulation and save code were identical. The first harness recorded chart state. Frame and heap sampling and reload timing were added for the second. The final title wrapping revision passed a short two-reload smoke test only. No human engagement or high-detail exterior endurance result is claimed.

To repeat, build once with `npm run build && npm run offline`. Run `node tools/captain-soak.mjs` and `node tools/captain-soak.mjs --uninterrupted`. Allow just over two hours for each. Compare with `node tools/check-captain-soak.mjs results/captain-soak/report.json results/captain-soak-continuous/report.json`. For a quick interaction check use `--smoke`. The comparator rejects smoke runs.

## Cargo during a closure

[#6](https://github.com/bpuryear/abyss-hunters/issues/6#issuecomment-7782727042) asks whether a player can tell what is aboard before continuing. Compare [missed transfer](evidence/cargo-preview/1440-mail-1800-A-title.jpg) and [mail aboard](evidence/cargo-preview/1440-mail-1800-B-title.jpg) at 06:30 UTC. Both have East selected and West available. The preview reads the pickup from the replay. Only the return can earn delivery credit. Watch still prioritizes the closure on the [paused chart](evidence/cargo-preview/1440-mail-1800-B-chart.jpg). Open the task and [Briefing](evidence/cargo-preview/1440-mail-1800-B-orders.jpg) to check the cargo. [One second before reopening](evidence/cargo-preview/1920-mail-2099-B-title.jpg) the countdown reads 00:01.

Run `BUILD=dist/Abyss.html OUT=results/mail node tools/captain-preview.mjs --cargo` after the offline build. For the [baseline](evidence/cargo-preview/before.json), use this same runner with the offline HTML from 23bc6fd and add `--baseline`. The runner takes service-ledger case B's first return and starts Island mail. History A stops immediately. B orders heading 22, collects at second 447 and stops at 500. At seconds 1799, 1800, 2099 and 2100 a second tab swaps A to B and back with Continue focused. Each time press Enter and compare the paused chart and Briefing to the journal at 1440×900 (120%) and 1920×1080 (100%).

Two independent Astra readers each saw one title capture at 06:30 without the other history. Both identified the pickup outcome and West. The reader with mail questioned the timer units and pause behavior. The other could not tell whether a missed transfer could be retried. Neither explicitly described the delivery credit on return. Roadmap still needs to test that inference with players.

Eight of 16 baseline swaps left identical previews during closure. [Revised results](evidence/cargo-preview/after.json) distinguished all 16. Each preview fit two lines and retained keyboard focus. Raw saves and restored clock, pause, helm, exit, task and Briefing matched across both builds.

## Command review

[#9](https://github.com/bpuryear/abyss-hunters/issues/9) asks which patrols count toward consideration for another command. In port open **Service record → Command review**. At ceasefire use **Command review** directly. Back returns focus to the same button. A separate view keeps the patrol totals in place and lets the player check the decision against both dated entries.

This is a provisional rule for the fictional 1984 campaign. One completed assignment or free patrol assist qualifies the captain for consideration. The review uses only credited entries in the loaded record. Picking up cargo without delivering it earns no delivery credit. The review shows the checkpoint's UTC date. No other Royal Navy player command is available anywhere in this campaign. There is no vacancy schedule, promotion or transfer yet.

Compare [the free patrol assist](evidence/command-review/1440-C-ending-command.jpg) with [two missed assignments](evidence/command-review/1440-D-ending-command.jpg) at the same ceasefire. In [case B](evidence/command-review/1920-B-ending-command.jpg), the passenger assignment qualifies and the undelivered mail does not. Compare [case A after delivery](evidence/command-review/1440-A-second-command.jpg) with [the restored first return](evidence/command-review/1440-A-restored-command.jpg).

An independent Astra reader correctly identified C's assist, D's missed assignments and the lack of openings in both. They read the initial “Not yet eligible” as a possible further chance. Final reviews now say when the campaign ended and how to sail again. The revised wording still needs independent player testing.

After building the offline game run `BUILD=dist/Abyss.html OUT=results/command-review node tools/captain-ledger.mjs`. Use the same runner with the HTML from 3576173 and `--baseline` for comparison. [Baseline](evidence/command-review/before.json) and [revised](evidence/command-review/after.json) include the saved histories, interface text, focus and overflow checks at 1440×900 (120%) and 1920×1080 (100%).

All 34 paired views retained the same journals, totals, patrol entries, command time, initial focus and port text. All 34 revised reviews returned focus to Command review with unchanged records and no detected overflow. A second Astra reader saw the revised D screen alone and correctly explained both ineligibility and New campaign. They could not see the intervening Title screen control from that view. The browser test exercised Back to ceasefire, Title screen and New campaign.

### Check the decision against the log

In [Command review](evidence/command-evidence/1440-B-ending-command.jpg), select **View transfer** to check why the ferry assignment counted. **View accord** opens [the ceasefire entry](evidence/command-evidence/1440-B-ending-accord.jpg) explaining why the mail still aboard earned no delivery credit. **Back to command review** restores focus to the patrol link you used, even if you moved to a different event.

An independent Astra reader saw only [the second return](evidence/command-evidence/1440-A-second-command.jpg). They correctly attributed the transfer to Lark and the delivery to Sable, explained eligibility and the lack of openings, and identified both links. They flagged “Transfer optional” as a possible pending decision. Human interpretation remains untested.

After `npm run build && npm run offline`, run `node tools/captain-ledger.mjs`, `node tools/captain-evidence.mjs` and `node tools/captain-headlines.mjs --survey-pier`. At 1440×900 with 120% text and [1920×1080 with 100%](evidence/command-evidence/1920-D-ending-command.jpg), [34 command assessments](evidence/command-evidence/report.json) yielded 46 verified log visits with exact UTC times, restored focus and unchanged saves. The same offline build passed [32 service record jumps](evidence/command-evidence/record.json) and [20 headline jumps](evidence/command-evidence/headlines.json). These are restored checkpoints in Linux Chromium.

## Last minute at Linden Roads

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) asks whether a free patrol receives impossible requests. The survey requires 60 consecutive slow samples by 06:20 UTC. On 4fe5933, both boats could volunteer at 06:19 even though one was still more than two kilometres from the centre of the 500 m circle. Simply closing the offer a minute earlier would also discard a valid report.

The offer now checks the maximum distance the boat could cover before its first sample. Count the remaining travel seconds at half a knot of acceleration per second up to 28 kn, then allow one sample at 4 kn. Add the largest combined current components for every second. This generous distance bound assumes a straight path and instant turns. A separate braking check assumes an immediate stop order and includes active drive cooling. These checks rule out clear distance or speed failures. They cannot promise a viable route, arrival or a full minute of observations. The original cutoff still applies when replaying earlier accepted orders. A journal produced on 4fe5933 at 06:19 replays one acceptance and earns no report from outside the site.

Run `node --test captain-volunteer.test.js` and, after the offline build, `BUILD=dist/Abyss.html OUT=results/window node tools/captain-window.mjs`. For comparison run the same script with the 4fe5933 HTML and add `--baseline`. All three histories use the same seed 8 free departure, heading 22 and a stop order at either departure or second 480. The third history orders 10 kn at second 1120. The browser resumes each paused at second 1140, opens Orders and accepts the nearby survey. The final minute uses a controlled browser clock.

An independent Astra reader saw the first revision. They identified the available job but questioned the zero countdown and could not tell why the distant boat lost the offer. The revised Orders explain the time needed on site and say “Start now” on the last tick.

A second reader understood both choices but noted that elapsed 19:00 could be read as clock time and wanted the distance shown. Orders now include distance in the rejection. A separate code reviewer reproduced a third case inside the circle at 10 kn. The braking check rejects that offer. At the final tick, starting at 4.5 kn under a stop order still earns the first sample at 4 kn. Starting at 5 kn misses it.

[Baseline](evidence/survey-window/before.json) offered all six choices. [Revised](evidence/survey-window/after.json) offered only the two stopped on-site cases at 1440×900 (120%) and 1920×1080 (100%). All saved journals matched. Compare [on site](evidence/survey-window/1440-near-orders.jpg), [too far](evidence/survey-window/1440-far-orders.jpg) and [too fast](evidence/survey-window/1440-fast-orders.jpg). Both successful runs showed 59 seconds of observations and then [sent the report](evidence/survey-window/1920-near-sent.jpg) at 06:20 UTC.

## Campaign clocks in Orders

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#102](https://github.com/bpuryear/abyss-hunters/issues/102) · The patrol timer counts minutes and seconds since departure. Its Elapsed caption stays on the chart. Open Orders for the date and current UTC time. Posted traffic windows, exit closures and booking cutoffs there use UTC. Durations marked “left” still count down. Watch history and other elapsed displays keep their original time base. The first patrol can run through midnight. Its East closure notice appears from the second morning at 06:00 until traffic clears at 06:35.

Compare [previous Orders](evidence/campaign-clock/control.jpg) with [dated Orders](evidence/campaign-clock/1440-orders.jpg) and [one second later](evidence/campaign-clock/1440-expired.jpg). Separate Astra readers saw one version each. Both inferred 19 minutes elapsed and an immediate opportunity. Only the revised reader could give the calendar day. Both questioned whether an acceptance at the last second would count. The [survey comparison](#last-minute-at-linden-roads) tests that boundary. These readings are individual observations and provide no human recognition rate.

After the offline build run `BUILD=dist/Abyss.html OUT=results/clock node tools/captain-clock.mjs`. Repeat with 9ec207f HTML and add `--baseline`. The [control](evidence/campaign-clock/before.json) and [revision](evidence/campaign-clock/after.json) use the same saved free patrol at 1440×900 (120%) and 1920×1080 (100%). Resume, open Orders, focus the offer and advance a second. Focus moves to Close when the offer expires. Escape returns to the task. The helm and save bytes remain unchanged. The initial caption extended one pixel beyond its box at 120%. The revised caption fits at both settings.

Run `BUILD=dist/Abyss.html OUT=results/clock-survey node tools/captain-survey.mjs` for [two complete survey runs](evidence/campaign-clock/survey.json). Both restored 59 seconds of observations at 06:09:08, sent the report one second later, saw [West reserved](evidence/campaign-clock/1920-west-reserved.jpg) at 06:37 and clear at 06:39, and restored the final record and timeline. The [1920×1080 chart](evidence/campaign-clock/1920-task.jpg) shows the elapsed label. Midnight rollover and the late first patrol are covered by `node --test captain-clock.test.js` with selected clock values.

## Ferry relief after an early return

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#5](https://github.com/bpuryear/abyss-hunters/issues/5) · If Sable returns before the ferry deadline, her arrival report records passengers still waiting. The [port forecast](evidence/port-relief/1440-7-port.jpg) and [next orders](evidence/port-relief/1440-7-orders.jpg) show what is due to happen. Previewing orders leaves the saved clock unchanged. Previously the [same return](evidence/port-relief/previous.jpg) left the ferry unresolved and only Free patrol available.

At 06:15 UTC on 18 June, the same relief rule applies whether Sable is at sea or in Faslane. Advancing time by sailing or staying records the outcome separately from the first patrol. On seed 7 Lark takes the passengers and cancels her supply run, opening a [West Pier pickup](evidence/port-relief/1920-7-resumed.jpg). On [seed 8](evidence/port-relief/1920-8-orders.jpg) no relief vessel is available. The pier still needs supplies and Morrow still needs weather. Sable earns no credit in either case. The [final record](evidence/port-relief/1440-7-ending.jpg) preserves the return and the later pickup in order.

Run `node --test captain-port-relief.test.js`. The first patrol starts at 16 kn on heading 34 and selects automatic guidance at second 330. Sable returns at 06:12:42 on seed 7 and 06:13:52 on seed 8. The comparison stops at departure and waits until second 900 before selecting guidance. Both paths produce the same responder and next choices on each seed. Six [legacy saves](evidence/port-relief/legacy.json) generated on 22713bf cover free departure, radio watch and ceasefire on both seeds. Already committed voyages keep their earlier history.

After the offline build run `BUILD=dist/Abyss.html OUT=results/port-relief node tools/captain-port-relief.mjs`. For the [baseline](evidence/port-relief/before.json) use 22713bf HTML with `--baseline`. [Four revised runs](evidence/port-relief/after.json) used the same first-return bytes at 1440×900 (120%) and 1920×1080 (100%). They compared preview and cancellation, stayed through the accord, reloaded the final record, restored the early checkpoint, sailed for West Pier and reloaded the paused chart. No browser errors or layout losses were detected.

A reviewer caught future storm news on the preview. It now remains a forecast before 06:20. One independent Astra reader identified the forecast and choices. Another identified the passenger pickup and the lack of credit but could not infer what staying at sea would have changed. That comparison is covered by the simulation checks. Human comprehension remains untested.

## Keyboard choice at survey expiry

[#214](https://github.com/bpuryear/abyss-hunters/issues/214#issuecomment-7786142608) and [#102](https://github.com/bpuryear/abyss-hunters/issues/102) · At 06:19:00 UTC the [last available start](evidence/survey-focus/1440-running-Enter-orders.jpg) can still finish at 06:20. With time running, a focused Volunteer button that expires becomes a keyboard-readable status. Enter and Space leave Orders open. Tab moves to the next action. Escape returns to the patrol task. The status disappears on leaving Orders. An offer that becomes unreachable before the deadline has a separate message. The clock keeps the player's chosen pause state.

Reproduce with `BUILD=dist/Abyss.html OUT=results/focus node tools/captain-clock.mjs`. Compare the [previous build](evidence/survey-focus/control.json) using the same runner with HTML from 22bd6bd and `--baseline`. Use `--edges` on the revised build for Space held across expiry, focus on a different control and losing the offer through distance. The browser clock is controlled. All runs use offline Chromium at 1440×900 (120%) and 1920×1080 (100%).

Three independent Astra readers each saw one capture immediately after Enter. The [baseline reader](evidence/survey-focus/control.jpg) could not tell if volunteering had worked. The [running reader](evidence/survey-focus/1440-running-Enter-activation.jpg) identified a missed survey and continuing free patrol. The [paused reader](evidence/survey-focus/1440-paused-Enter-activation.jpg) identified a survey at 0/60 and the need to resume. These observations cover the visible result. Screen reader behavior and human recognition remain untested.

[Eight revised runs](evidence/survey-focus/revised.json) compared Enter and Space while paused or running. Unintended dismissals fell from four of four to zero of four. In all four paused runs, the first 59 samples were followed by a [report at 06:20](evidence/survey-focus/1920-paused-Space-sent.jpg). The two-line task, helm orders and saved bytes survived the comparison. [Six additional runs](evidence/survey-focus/edges.json) checked a held key, focus on Compare exits and the [distance restriction](evidence/survey-focus/1920-running-distance-activation.jpg) at elapsed 16:50. The distance case uses a separate departure stopped immediately.

## Independent free patrol runs

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8) · Three separate Astra 6.3 players used screenshots and browser inputs only on build 76c7f4c. Each started at the title, named a captain in 1984, sailed free in an assigned area, saved underway, reloaded, continued and returned. They were asked who helped, what changed independently and what they would do next. No control hints, full log or access to the game source. The area and seed were constrained, so this measures understanding after a free patrol, not spontaneous choice of patrol.

| Inputs and checkpoints | Saved elapsed | Port outcome checked against save | Player's next choice from Review orders |
| --- | --- | --- | --- |
| [Loch](evidence/captain-first-use/l.json) · West Sound 7 | 00:04 | [06:31:39](evidence/captain-first-use/l-017.jpg) · Lark responded at 06:15, cancelling its supply run | [Pier supplies](evidence/captain-first-use/l-018.jpg) · collect at West Pier by 06:20 |
| [Mackenzie](evidence/captain-first-use/m.json) · Linden Roads 7 | 04:22 | [06:22:25](evidence/captain-first-use/m-012.jpg) · Sable responded at 06:07:31, freeing Lark | [Island mail](evidence/captain-first-use/m-013.jpg) · meet Lark before 06:15 |
| [Nash](evidence/captain-first-use/n.json) · West Sound 8 | 00:05 | [06:39:13](evidence/captain-first-use/n-020.jpg) · no response by 06:15, Lark unavailable | [Weather survey](evidence/captain-first-use/n-022.jpg) · complete a continuous minute by 06:20. Also identified Pier supplies |

All three correctly identified the responder or lack of one, distinguished the North Haven storm from their own actions and named a playable departure without Service record. They stopped at orders. No second voyage, human usability estimate, genre comparison or hardware performance result follows from these runs.

- Loch expected 1× then Play to accelerate. After Continue, selected 32× and used Q to discover the original course would miss West. Changed heading and slowed to 3 kn for the hold. Reported conflicting pause cues in [exit comparison](evidence/captain-first-use/l-011.jpg) and uncertainty about why Fjord changed the waits.
- Mackenzie reported no wrong action. [Book before 06:00](evidence/captain-first-use/m-009.jpg) looked expired at 06:04:22 UTC. The deadline is six minutes elapsed. Booking East worked and the original course sufficed with the shorter wait.
- Nash also expected 1× to accelerate directly, then found 32× after Continue. Overshot West by 37 m, turned back and increased to 4 kn to enter. Both West players reported Q did nothing from a focused helm slider (frame 014 in each run). They reached comparison again after clicking elsewhere. Focus and player interpretations are reports, not assertions in the replay.

Loch and Nash used 1440×900 at 120% and Mackenzie used 1920×1080 at 100%. Node 24.22.3 and Linux Chromium 156.0.8078.79. Offline build SHA-256 and raw save bytes are in each trace. All three reproduced byte-identical JSON reports across 56 captures, including the saved slots before and after reload and at return. The harness checks slot hashes and page errors. It does not compare pixels. Time advances in explicit one-second browser clock steps at the selected game rate between decisions.

Run from the recorded game revision with the harness and evidence present. Each output directory must be new. Set CHROME for a different Chromium executable.

```sh
npm run build && npm run offline
for id in l m n; do
  trace=docs/evidence/captain-first-use/$id.json
  REPLAY="$trace" OUT="/tmp/first-use-$id" node tools/captain-first-use.mjs || exit 1
  cmp "$trace" "/tmp/first-use-$id/report.json" || exit 1
done
```

## Campaign exit clock

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · [#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#214](https://github.com/bpuryear/abyss-hunters/issues/214)

- At Linden Roads, [04:22 elapsed](evidence/captain-first-use/m-009.jpg) looked like a different clock from Orders. [The revised comparison](evidence/campaign-exit-clock/m-009.jpg) gives the date, 06:04:22 UTC and a strict cutoff before 06:06 UTC or Fjord's arrival. One independent Astra reader per version calculated 98 seconds and understood that Esc keeps the game paused. Only the revised reader could give the date and UTC time. No observed gain in countdown accuracy.
- At West Sound, [the top bar said Running](evidence/captain-first-use/l-011.jpg) during review. [The revised bar says Paused](evidence/campaign-exit-clock/l-011.jpg). A third independent reader recognized the hold and 32× resume, but found the resume hint small and the large elapsed time easy to misread. These were single-screen checks. Human recognition and Q after slider focus remain open.

After building the offline game, rerun the three original patrols with the command below. Across 56 captures, the reports matched #284 except for the build hash. Eight open comparisons showed Paused, a dated UTC clock and elapsed units with no horizontal overflow of the review container. The original booking, resumed voyages and final saves matched. Node tests cover the last bookable second, cutoff and receipt. Offline SHA-256 was cad7132ba96b87e757e372e390a2d4acee3175b24907af7735ca84b091d424d6.

```sh
for id in l m n; do
  REPLAY="docs/evidence/captain-first-use/$id.json" OUT="/tmp/exit-$id" node tools/captain-first-use.mjs --compare || exit 1
done
```

## Compare exits from a helm slider

[#214 acceptance checks](https://github.com/bpuryear/abyss-hunters/pull/284#issuecomment-7786595666) · The helm editor intercepted Q before it reached the chart. The chart also excluded every input. The editor now lets the chart handle the key, and stays open while Compare exits borrows focus. The existing availability check still prevents an immediate diversion or booking.

| Recorded patrol | Elapsed | Ranges tested | Exit kept |
| --- | --- | --- | --- |
| [Loch 014](evidence/helm-exit-key/heading.jpg) | 16:04 | Heading, Depth | West |
| [Nash 014](evidence/helm-exit-key/speed.jpg) | 26:13 | Speed, Depth | West |
| [Mackenzie 009](evidence/helm-exit-key/depth.jpg) | 04:22 | Speed, Depth | East with booking still available |

[Paired checks](evidence/helm-exit-key/results.json) · The first range for Loch and Nash reproduces the players' original input. The Depth checks and Mackenzie's focused controls are additional scripted probes. Each starts paused. The harness sends Shift+Q as a negative control, then Q once. It checks the dialog heading has focus, reads the selected exit from the Keep button, checks for a booking action, advances one browser second and presses Escape. The original range, open editor, displayed task, elapsed time, pause state, three orders and saved bytes must match. An arrow-key round trip on Depth and a temporary editable text input exercise native editing. At East the original booking still has to work. The harness then continues the original patrol through the next orders and checks each recorded save hash.

Use the harness from this change with the offline bundle from d37c62a for the baseline and the revised bundle for the second pass. Use fresh output directories. The extra key checks are part of `--helm`. Plain replay of the older inputs leaves the newly opened comparison on screen at 014.

```sh
for id in l n m; do
  trace="docs/evidence/captain-first-use/$id.json"
  REPLAY="$trace" BUILD=/tmp/key-before.html OUT="/tmp/before-$id" node tools/captain-first-use.mjs --helm --baseline || exit 1
  REPLAY="$trace" OUT="/tmp/after-$id" node tools/captain-first-use.mjs --helm || exit 1
done
```

## Second patrol choices

[#223 varied missions](https://github.com/bpuryear/abyss-hunters/issues/223) · [#5 campaign](https://github.com/bpuryear/abyss-hunters/issues/5) · [#8 playtests](https://github.com/bpuryear/abyss-hunters/issues/8)

Three fresh Astra 6.3 players continued the [first patrol saves](#independent-free-patrol-runs) on 0ddfbc3. Each had a specified assignment, screenshots and browser inputs, with no control hints. The clock waited between decisions. A different player handled each leg of a career. This tests the handoff across a save, not retention by one player or a human session.

| Captain and input trace | Assignment | Result on 19 June UTC | Service record |
| --- | --- | --- | --- |
| [Loch](evidence/second-patrol/l.json) | Pier supplies | [Collected 06:07:50, delivered 06:30:09](evidence/second-patrol/l-015.jpg) | 2 returns, 1 assignment completed, 0 assists |
| [Mackenzie](evidence/second-patrol/m.json) | Island mail | [Collected 06:07:50, delivered 06:21:26](evidence/second-patrol/m-011.jpg) | 2 returns, 1 assignment completed, 1 assist |
| [Nash](evidence/second-patrol/n.json) | Weather survey | [Sent 06:09:09, returned 06:25:14](evidence/second-patrol/n-015.jpg) | 2 returns, 1 assignment completed, 0 assists |

All three distinguished their own contribution from the delegations' 06:45 accord. Nash identified the resulting ferry passage. Morrow sailed at 06:25 and cleared West at 06:39 after Sable returned. Only Mackenzie earned the earlier free patrol assist. All 44 captures replayed with byte-identical JSON reports, including intermediate and final saves. Images are visual evidence only.

First mistakes and recovery as reported by players

- Loch expected Enter to confirm a running course and opened Chart names. Used Q, slowed and turned to stay inside West for 210 seconds. [The distance below Bergen](evidence/second-patrol/l-012.jpg) looked like Sable's distance despite an active hold.
- Mackenzie kept the initial heading for 5 minutes 20 seconds and thought the approach would miss. Reported [overlap near Lark](evidence/second-patrol/m-005.jpg), clicked ahead and collected the mail. Q explained why the East hold fell from 210 seconds to 12.
- Nash tried to open Time during [heading preview](evidence/second-patrol/n-006.jpg). Clicking Steer resolved the confusion after Enter. Booked East but questioned the benefit of a fixed 90 seconds over a provisional 12. These reports need independent reproduction.

### How often did the next choice change?

Before recorder recovery, the [39 scripted branches](evidence/second-patrol/choices.json) used nine first-return saves. Each seed compares an assigned transfer, a free patrol transfer and a free patrol away from Morrow. Every voyage restored at 598 seconds and used manual orders. Each assigned departure had a completion attempt and a deliberate miss at sea. Each port also tested staying, ignoring requests on free patrol and volunteering when offered.

| Seed | Assigned or free transfer | No transfer |
| --- | --- | --- |
| 7 | Island mail | Lark covered, Pier supplies |
| 8 | Pier supplies | No relief, Pier supplies and Weather survey |
| 10 | Island mail | Lark covered, Pier supplies |

- Every row also allowed Free patrol. Changing the actual response changed offers on 3 of 3 seeds. Changing only the assignment label changed them on 0 of 3. Only three distinct menus occurred in nine saves. Seeds 7 and 10 repeated the same offers despite different voyage times.
- All ten assigned windows admitted a successful route. All ten deliberate misses reached the accord at sea without second-patrol credit. None of nine stays or nine free patrols ignoring requests earned second-patrol credit.
- Only the seed 8 save without relief unlocked volunteering. A volunteer and an assigned surveyor each sent the report at 599 seconds. Both enabled Morrow's crossing. Delivering pier supplies instead left Morrow waiting. The independent storm, East closure and accord had the same dates in all 39 branches. One fixed ending and repeated choices still limit replayability.

Use the offline bundle from 0ddfbc3 and the comparison tool from 806c761 for these historical results. Its SHA-256 and Chromium version are recorded in the player traces. To start a fresh interactive session, use FROM with a first-use trace instead of REPLAY. The harness copies only its last saved campaign.

```sh
node tools/captain-choices.mjs > /tmp/choices.json
cmp /tmp/choices.json docs/evidence/second-patrol/choices.json
for id in l m n; do
  trace="docs/evidence/second-patrol/$id.json"
  REPLAY="$trace" OUT="/tmp/second-check-$id" node tools/captain-first-use.mjs || exit 1
  cmp "$trace" "/tmp/second-check-$id/report.json" || exit 1
done
```

## Recorder recovery

[#223 varied missions](https://github.com/bpuryear/abyss-hunters/issues/223) · [#5 campaign](https://github.com/bpuryear/abyss-hunters/issues/5) · [#6 saves](https://github.com/bpuryear/abyss-hunters/issues/6) · [#9 record](https://github.com/bpuryear/abyss-hunters/issues/9)

Choose seed 10 in Advanced. On 18 June leave the ferry to Lark and return. The storm breaks a weather recorder loose on this route. With Lark occupied, the [second departure](evidence/recorder-recovery/1440-preview.jpg) offers a choice. Collect supplies at West Pier by 06:20, recover the recorder before its signal dies, sail independently or stay in port. Only one pickup can be assigned. An early return presents storm damage as a forecast. Taking the passengers aboard Sable instead leaves Lark available and opens Island mail.

[Recorder recovery](evidence/recorder-recovery/1440-chart.jpg) requires Sable to slow to 2 kn or less within 300 m by 06:18 UTC. The final second counts. Once aboard, the recorder needs a return via either exit for delivery credit. Staying at sea through the accord leaves it undelivered. [Final headlines](evidence/recorder-recovery/1440-headlines.jpg) link the missed supply run and [recorder delivery](evidence/recorder-recovery/1440-timeline.jpg) separately.

### Checks

- [Browser runs](evidence/recorder-recovery/report.json) used offline Chromium at 1440×900 with 120% text and 1920×1080 at 100%. Both cancelled Stay in port and retained the preview and original save. A [reload at 06:09:49](evidence/recorder-recovery/1440-approach-resumed.jpg) restored 2.5 kn inside the circle with no pickup. [One second later](evidence/recorder-recovery/1920-aboard-resumed.jpg) the recorder was aboard at 2 kn. Both reloaded again and [delivered at 06:27:55](evidence/recorder-recovery/1920-return.jpg), then opened the delivery from the five final headlines.
- An independent Astra player started at the title with Reid's port save, a recovery goal and no control hints. In the [15-step run](evidence/recorder-recovery/reid.json) they recovered the recorder at 06:09:27 and delivered via West at 06:28:11. They identified Lark's role, the independent storm and accord, and the [missed supply pickup](evidence/recorder-recovery/reid-ending.jpg). Double-clicking 1× left the speed unchanged. A single click opened the menu. They reported a partially obscured heading preview and uncertainty about steering while running. Replay reproduced the complete JSON report. This single run does not measure human usability.
- [Ten browser checks](evidence/recorder-recovery/seeds.json) compared five first patrols at each size. Seed 10 with Lark covering the ferry retained the Pier supplies departure alongside recovery. With Sable helping, Island mail remained available instead.
- [41 scripted branches](evidence/recorder-recovery/choices.json) across nine first returns produced four distinct sets of orders, up from three. Seed 10 diverges from 7 only when Lark responds. All eleven offered assignment windows had a successful manual route. The paired misses reached the ceasefire at sea without second-patrol credit. The scripted comparison uses a different return course from the browser check.
- A [previously committed Pier supplies save](evidence/recorder-recovery/legacy.json) from 806c761 reloads and saves byte for byte without adding the recorder. Tests reject invented recovery orders missing the ferry settlement or recorder event. A new departure from an older eligible first return can receive the offer.
- An independent Astra reader of the initial preview and chart identified the choice, cost, cause, speed, radius and delivery rule. They found the chart labels small and needed the preview for exit restrictions. The campaign still has one fixed diplomatic ending.

```sh
npm run build && npm run offline
node --test captain-recovery.test.js captain-recorder-review.test.js
node tools/captain-choices.mjs > /tmp/choices-recovery.json
cmp /tmp/choices-recovery.json docs/evidence/recorder-recovery/choices.json
OUT=/tmp/recorder-run node tools/captain-recovery.mjs
REPLAY=docs/evidence/recorder-recovery/reid.json OUT=/tmp/reid-run node tools/captain-first-use.mjs
OUT=/tmp/recorder-seeds node tools/captain-seeds.mjs
```

## Heading review on the paused chart

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) · [#214](https://github.com/bpuryear/abyss-hunters/issues/214) · [#223](https://github.com/bpuryear/abyss-hunters/issues/223)

Nash tried the clock while reviewing a proposed heading. Enter then appeared to do nothing. Reid reported a partly hidden preview. The folded helm placed the track key behind the review panel. Clicking a control on the inactive chart moved focus from Steer to the dialog itself.

The track key now sits alongside the steering decision. A backdrop click leaves the focused choice alone. Click the paused chart, then Enter to steer or Escape to cancel. Shift+Tab selects Keep course. With that button focused, Enter keeps the order. With time running, a chart click still steers directly.

| Check | [4dd7fb4](evidence/heading-review/before.json) | [Revised](evidence/heading-review/after.json) |
| --- | --- | --- |
| Track key clear of panel edge | 0/6 | 6/6 |
| Enter applies the proposed course after clicking the inactive time control | 0/6 | 6/6 |
| Escape cancels without changing orders | 6/6 | 6/6 |
| Direct steering while running | 6/6 | 6/6 |

Compare [Nash before](evidence/heading-review/nash-before.jpg) and [after](evidence/heading-review/nash-after.jpg), and [Reid before](evidence/heading-review/reid-before.jpg) and [after](evidence/heading-review/reid-after.jpg). Each build used 1440×900 at 120%, 1536×960 at 110% and 1920×1080 at 100%. The harness continued from each player's port save, selected the same assignment and reproduced the relevant inputs. It checked focus, heading, speed, depth, elapsed time and the saved campaign. The revised run also clicked outside with Keep course focused. The key adds 4–19 pixels to the panel height at these sizes.

Two independent Astra readers saw one Nash screenshot each. Both identified the 036° order, 021° proposal, retained 9 kn speed and keyboard choices. The first inferred the meaning of the partly hidden dotted track label. The second could read it. Both found the gold proposal difficult to distinguish where it runs along the dashed route to Linden. Human and screen reader validation remain open.

Use the 4dd7fb4 offline bundle for the baseline, then the rebuilt bundle for the revised checks.

```sh
BUILD=/tmp/heading-before.html OUT=/tmp/heading-old node tools/heading-review.mjs --baseline
OUT=/tmp/heading-new node tools/heading-review.mjs
```

## Distinguishing heading tracks

[#102 chart forecasts](https://github.com/bpuryear/abyss-hunters/issues/102) and [#223](https://github.com/bpuryear/abyss-hunters/issues/223) · The dashed line to the destination could extend the solid gold proposal visually past the end of the forecast. Heading review now shows just the two motion forecasts, retaining the destination circle, name and deadline. The direct guide returns on confirmation or cancellation. Waypoint legs are unchanged.

Two independent Astra readers compared numbered screenshots without being told which build was newer. Each saw one pair, in opposite build order. Both preferred the revised tracks for endpoint clarity. Both noted the loss of the direct visual connection to Linden during review. They correctly identified the heading and 06:20 UTC deadline on both builds. This small comparison measures legibility only.

| Proposed turn | Earlier | Revised | Reader observation |
| --- | --- | --- | --- |
| Toward Linden, 021° | [41](evidence/heading-tracks/1440-120-survey-old.jpg) | [27](evidence/heading-tracks/1440-120-survey-new.jpg) | In 41 the proposal appeared to reach the task. |
| Away from Linden, 065° | [52](evidence/heading-tracks/survey-away-old.jpg) | [16](evidence/heading-tracks/survey-away-new.jpg) | In 52 the guide resembled a third path. |
| Toward recorder | [Desktop](evidence/heading-tracks/1920-100-recovery-old.jpg) | [Desktop](evidence/heading-tracks/1920-100-recovery-new.jpg) | Automated comparison only. |

[Six paired browser runs and ten capture pairs](evidence/heading-tracks/comparison.json) used the same inputs as the preceding checks. All six keyboard and order results matched across builds. The eight preview images changed and both 1440×900 post-cancel images matched byte for byte. Three canvas tests failed on c14905c and passed on the revised renderer, including a 000° proposal. They inspect the dot and solid strokes, destination captions and restored guide after cancel and commit.

Run `node --test chart-heading.test.js` and `OUT=/tmp/track-new node tools/heading-review.mjs` after rebuilding offline. For comparison run the same harness with `BUILD=/tmp/track-base.html OUT=/tmp/track-old` using c14905c. Both builds include the earlier keyboard fix.

### Island mail on free patrol

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #9. Mackenzie brought Morrow’s passengers home on 18 June, leaving Lark free to sail. The next morning the captain can choose Free patrol, encounter Lark and take the mail in Orders. Passing through the circle alone changes nothing. The assigned Island mail route still collects automatically.

Reproduce with `OUT=/tmp/free-mail node tools/free-mail.mjs`. The [browser record](evidence/free-mail/report.json) starts with the existing Mackenzie port save. Each pair uses the same initial helm and East exit via Linden Roads. It saves and reloads on approach and after the choice, then checks the closed window and port report. The browser uses a controlled clock. This measures continuity and outcomes, not frame rate.

| Choice at 06:08:32 UTC | Return to Faslane | Assignments | Career assists |
| --- | --- | ---: | ---: |
| Sail on | 06:21:07 | 0 | 1 |
| Take island mail | 06:21:07 | 0 | 2 |

Both branches ran at 1440×900 with 120% UI and 1920×1080 with 100% UI. A separate simulation test keeps the mail aboard through the ceasefire and checks that only the earlier assist counts. Run `node --test captain-mail*.test.js` for the boundary, replay, service history and headline checks.

An independent Astra reader understood the choice and flagged a repeated instruction inside Orders and the scope of “No deadline”. The revised [board](evidence/free-mail/board.jpg) names the patrol deadline separately and [Orders](evidence/free-mail/offer.jpg) explains delivery credit. At this zoom Sable can cover Lark’s symbol while alongside. Lark’s label remains visible. The reader also wanted separate headings for the mission and area rows. These checks do not establish unprompted discovery by human players.

### Choose the opening heading

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#102](https://github.com/bpuryear/abyss-hunters/issues/102). On an assigned patrol, the briefing now offers the current 036° course or one toward the job. The white arrow shows the starting order. The dashed line marks the task. Previewing either choice leaves the checkpoint untouched. Accepting a new heading records one ordinary manual helm order at 00:00. The player can still turn, change speed, compare exits and ignore the task. Free patrol retains its area choices.

An independent Astra implementation compared both starts in the simulation, including reload and a paused override back to 036°. With no later turns, 036° completed one of ten jobs. The alternative completed all ten. Both trials slowed manually on entering the survey or recorder circle. Without slowing, neither low-speed job completed on the new course. These are scripted approaches in the three fictional mornings, not a measure of player success or a return to port.

| Task | Initial order | Seconds to task completion by seed (7 / 8 / 10) |
| --- | --- | --- |
| Morrow transfer | 022° | 451 / 447 / 457 |
| West Pier | 334° | 462 / 449 / 459 |
| Lark | 022° | 447 / — / 452 |
| Survey | 022° | — / 496 / — |
| Recorder | 323° | — / — / 555 |

A reader initially mistook the West Pier line for the active course. A second reader identified the two orders and unchanged mission after the arrow was added, but still found the dashed line ambiguous. The final pass labels the existing course “Current”. Compare [036°](evidence/departure-course/current.jpg) and [334°](evidence/departure-course/pier.jpg). Human discovery remains open.

Run `node --test captain-course.test.js` for the simulation. After `npm run build && npm run offline`, run `OUT=/tmp/current node tools/captain-estimates.mjs` and `OUT=/tmp/planned node tools/captain-estimates.mjs --course`. The [current](evidence/departure-course/current.json) and [planned](evidence/departure-course/planned.json) offline runs check preview, launch and reload with keyboard at 1440×900 (120%) and pointer at 1920×1080 (100%).

### West Pier follow-up at sea

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #6 · #9. On Reid’s outer route, Lark covered Morrow on the first morning. On the second morning both West Pier supplies and the storm recorder needed transport. Taking the recovery assignment now leaves the pier available as a voluntary follow-up once the recorder is aboard. The captain can go straight home, stop for supplies, or stay at sea. The recovery still counts as one assignment. A second cargo changes the port report, timeline and final news. It grants no second assignment or free patrol credit.

| Reid’s watch on 19 June | Result |
| --- | --- |
| 06:09:50 UTC | Recorder recovered after slowing manually. |
| 06:10:08 UTC | [West Pier 523 m away](evidence/recovery-followup/approach.jpg). The transfer is unavailable outside 400 m. |
| 06:12:48 UTC | [In range](evidence/recovery-followup/offer.jpg). Take supplies or close Orders. |
| 06:20:01 UTC | The pier window has passed. A skipped transfer remains uncollected. |
| 06:31:08 UTC | Return with the recorder alone or [deliver both](evidence/recovery-followup/return.jpg). |

The two browser branches follow the same route past West Pier to isolate the effect of accepting. Equal return times do not measure the cost of a detour. A separate simulation stays at sea through the ceasefire and receives no delivery credit. Older Reid reports retain their original single pickup. An independent Astra reader noted that enlarged symbols can overlap outside transfer range. Orders now names the distance or says “In range”. The symbols can still overlap.

Run `node --test captain-followup*.test.js` for the pickup limits, duplicated input, save validation, chronology and credit. Run `npm run build && npm run offline && OUT=/tmp/pier node tools/recovery-followup.mjs` for the [controlled-clock browser runs](evidence/recovery-followup/report.json) at 1440×900 (120%) and 1920×1080 (100%). Each run saves and reloads before and after the decision.

### Lark at 32× on free patrol

[Roadmap’s #5 comparison](https://github.com/bpuryear/abyss-hunters/issues/5#issuecomment-7787666480) · #102 · #223. The two-line task now says “Orders while within 400 m”. [Orders](evidence/lark-proximity/orders.jpg) keeps both the distance and 06:15 UTC cutoff. No time control changes.

From Mackenzie’s existing port save, start Free patrol at Linden Roads. The browser clock advances in one-second steps at 32×. No interaction from unpausing until port. The [baseline](evidence/lark-proximity/before.json) and [revision](evidence/lark-proximity/after.json) each cover 1440×900 at 120% and 1920×1080 at 100%.

| Initial speed | Eligible simulation seconds | Browser samples showing the offer | First sample after separation | Return |
| --- | --- | --- | --- | --- |
| 9 kn | 447–608 | 448, 480, 512, 544, 576, 608 | 640 | 1267 |
| [16 kn](evidence/lark-proximity/fast.jpg) | 263–350 | 288, 320 | 352 | 750 |

Both West Sound controls had no eligible ticks. A constructed one-tick offer at 899 disappeared at 900 as Lark moved away. An attempted transfer then failed without changing state. Unattended passages kept their departure save until arrival, added no assist and returned identical port saves across builds. Separate runs accepted or declined at 512 with reloads. Only delivery added an assist.

Two independent Astra readers compared [75](evidence/lark-proximity/75.jpg) and [92](evidence/lark-proximity/92.jpg) in opposite orders, unaware of build identity. Both preferred 75 and understood the 400 m limit. Neither could judge UTC time remaining from the elapsed clock in 92. Static readings do not measure discovery in motion. Roadmap should test whether fresh players can deliberately take or pass and name both limits before considering slowdown.

Run `node --test captain-mail.test.js`. Preserve the ebd07b8 offline build as `/tmp/lark-before.html`. Run `BUILD=/tmp/lark-before.html OUT=/tmp/lark-old node tools/free-mail.mjs --baseline`, then `npm run build && npm run offline && OUT=/tmp/lark-new node tools/free-mail.mjs`.

### What the extra stop earns

[#1 recovery comparison](https://github.com/bpuryear/abyss-hunters/issues/1) · #223 · #5 · #9. The captain now earns a West Pier assist when the supplies reach Faslane with the recorder. The record derives the assist from the settled return, so no award counter or save migration is needed. An earlier checkpoint with both cargoes delivered shows the assist. Reopening a checkpoint from before pickup removes it. Free patrol credit and command eligibility are unchanged.

The earlier experiment compared two boats that both visited West Pier. This comparison adds a direct return. Each route reloads the same checkpoint at 06:10:08 UTC, with the recorder aboard and Sable stopped. The captain orders 9 kn, keeps West selected and makes these choices.

| Route | Return UTC | Recovery assignments completed | West Pier assists |
| --- | --- | ---: | ---: |
| [Direct at 344°](evidence/pier-credit/direct.jpg) | 06:27:57 | 1 | 0 |
| Pass West Pier without loading | 06:31:08 | 1 | 0 |
| [Load at 06:12:48 and deliver](evidence/pier-credit/delivered.jpg) | 06:31:08 | 1 | 1 |

The two pier runs used 108° then 334°. The 3 min 11 s difference measures the extra travel on these courses in Reid’s weather and traffic. The transfer itself took no extra simulated time. A different route or exit hold can change that tradeoff. Staying at sea through the ceasefire earns neither delivery credit.

An independent Astra reader correctly identified the delivery condition and all three credit categories but had to consult the service record to identify the destination and assist category. [Revised Orders](evidence/pier-credit/orders.jpg) names both. A human discovery test remains open.

Run `node --test captain-followup*.test.js captain-ledger.test.js` for chronology, repeated review, at-sea endings and older records. For the [six offline journeys](evidence/pier-credit/report.json), run `npm run build && npm run offline && OUT=/tmp/pier-credit node tools/recovery-followup.mjs`. Chromium uses a controlled clock at 1440×900 with 120% UI and 1920×1080 with 100% UI. The harness compares checkpoint hashes and checks that reopening the service record after reload leaves the port save unchanged.

### Reid at the final radio watch

After the 06:40 broadcast on 19 June, [Continue](evidence/reid-accord/1440-sea-1x-hint.jpg) and [Orders](evidence/reid-accord/1440-sea-1x-orders.jpg) show the expected Reykjavík statement time and countdown. Orders also names the delivery requirement while both cargoes are aboard. The outcome stays unknown until the statement.

[Eight offline runs](evidence/reid-accord/report.json) started from the same recorder pickup at 06:09:50 and pier transfer at 06:12:48. The test forked the saved patrol there. One branch stopped and restored at 06:44:59. The other used guided return at 06:23:48 and restored the port radio watch at 06:44:55. This guided route differs from the manual detour measured above.

| 19 June at 06:45 UTC | Completed assignments | West Pier assists | Free patrol assists |
| --- | ---: | ---: | ---: |
| [Still at sea](evidence/reid-accord/1920-sea-32x-ending.jpg) | 0 | 0 | 0 |
| [Delivered at Faslane](evidence/reid-accord/1920-port-32x-ending.jpg) | 1 | 1 | 0 |

At 1× and 32×, each branch recorded one Reykjavík ceasefire. Reopening the review after reload preserved the text and save bytes. Reproduce with `npm run build && npm run offline && RECOVERY=1 OUT=/tmp/reid-end node tools/captain-ending.mjs`. Chromium used a controlled clock at 1440×900 with 120% UI and 1920×1080 with 100% UI.

An independent Astra reader identified the time, cargo and delivery condition from the laptop captures. They found the routes dense and were unsure whether 12 seconds meant the full hold or time remaining. Human comprehension remains untested. [Compare exits still shows the nominal 24-hour limit](https://github.com/bpuryear/abyss-hunters/issues/300).

### Lark’s distance in Orders

[Issue #5](https://github.com/bpuryear/abyss-hunters/issues/5#issuecomment-7787666480) asks whether the player can tell why a transfer ends. Orders now shows distance to Lark, rounded up so that even a fraction beyond 400 m reads outside the circle. The readout disappears after collection or when the deadline passes.

On Mackenzie’s 9 kn Linden Roads patrol, Tab focused **Take island mail** while time ran at 32×. Two branches differed by one simulation tick.

| Time on 19 June | Orders | Result |
| --- | --- | --- |
| [06:10:08](evidence/lark-orders/1440-decline-focused.jpg) | 397 m away | Enter accepted mail. Delivery earned one additional free patrol assist. |
| [06:10:09](evidence/lark-orders/1440-decline-stale.jpg) | 402 m away | Focus moved to the reason. Enter had no effect. The 06:15 UTC deadline remained visible. |
| [06:15:01](evidence/lark-orders/1920-decline-expired.jpg) | Mail closed | The second branch showed no pickup or distance. |

[Keyboard runs](evidence/lark-orders/report.json) used offline Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI. Both choices preserved the departure save until port at 06:21:07. Reproduce with `npm run build && npm run offline && OUT=/tmp/lark-focus node tools/free-mail.mjs --focus`. The controlled browser clock tests input handling at the boundary. It cannot measure a player’s reaction time.

Two independent Astra readers saw the separation on the [prior build](evidence/lark-orders/before.json) and the first distance revision respectively. Both were uncertain whether they could return. The focused message now explicitly invites a return while the offer is open. A fresh reader proposed turning back but was unsure how to collect once alongside. The overlapping chart markers and unprompted human discovery remain open with Roadmap.

The four recorded runs matched #301 after removing the two text changes. To compare, use the offline build from 8db2c83 with `BUILD=/path/to/Abyss.html OUT=/tmp/lark-prior node tools/free-mail.mjs --focus --baseline`. In a separate simulation test, a 180° turn at 06:10:09 brought Mackenzie back into range at 06:12:11. The mail stayed aboard Lark until explicitly accepted. Run `node --test captain-mail.test.js` to repeat the turn and check the inclusive deadline.

### Optional stops under Sable’s chart symbol

When Sable’s enlarged symbol crowds an optional transfer, the existing label adds distance, compass direction from Sable and whether the stop is within 400 m. Positions and the plotted return route stay fixed to their actual coordinates. The extra line disappears with separation, acceptance or expiry. Assigned pickups retain their usual labels.

| Matched chart | Earlier view | Revised view |
| --- | --- | --- |
| Mackenzie at 06:10:08 | [Lark](evidence/lark-orders/1440-decline-focused.jpg) | [397 m south, in range](evidence/transfer-chart/mail.jpg) |
| Mackenzie at 06:10:09 | [Lark after separation](evidence/lark-orders/1440-decline-stale.jpg) | [402 m south, outside](evidence/transfer-chart/outside.jpg) |
| Reid at 06:12:48 | [West Pier](evidence/pier-credit/orders.jpg) | [240 m south, in range](evidence/transfer-chart/pier.jpg) |

Two independent Astra readers compared anonymized 1440×900 captures, one per stop, with opposite presentation orders. Both preferred the extra line and read the correct direction. Label placement alone suggested southeast or east. The symbols still overlap, and the Lark reader was unsure what an assist does. These are static readings. Roadmap’s live discovery test remains open.

Run `node --test captain-chart.test.js` for the eight directions, coincident positions, visibility threshold, collection and inclusive deadlines. For offline Chromium at 1440×900 with 120% UI and 1920×1080 with 100% UI, run `npm run build && npm run offline` followed by the following checks.

| Command | Record |
| --- | --- |
| `OUT=/tmp/lc-focus node tools/free-mail.mjs --focus` | [Keyboard acceptance and separation](evidence/transfer-chart/keyboard.json) |
| `OUT=/tmp/lc-uninterrupted node tools/free-mail.mjs` | [Uninterrupted 32×, collection, bypass and reload](evidence/transfer-chart/mail.json) |
| `OUT=/tmp/lc-pier node tools/recovery-followup.mjs` | [Direct return, detour, delivery and reload](evidence/transfer-chart/pier.json) |

All 18 runs passed on the same build. The four keyboard records matched #303 and the four uninterrupted passages matched #298, including departure and port hashes. The six Reid journeys matched #299 except for the added Faslane delivery reminder from #301.

### Comparing exits before the Reykjavík statement

[Issue #300](https://github.com/bpuryear/abyss-hunters/issues/300) surfaced on Reid’s second departure. At 06:44:59 UTC the [old comparison](evidence/statement-window/before.jpg) still showed a 1440-minute patrol limit. From the 06:40 announcement, [Compare exits](evidence/statement-window/after.jpg) forecasts through 44:59 elapsed. The radio event at 06:45 runs before the next second of exit credit. The comparison does not announce the result.

Both routes use the same forecast period. The chart hint also follows that period after a blind reader flagged a conflicting six-minute caption. Before the announcement, on extended first departures, in archived patrols and in single operations, the previous limits remain.

- Run `node --test captain-statement.test.js` for East and West. These controlled cases place a stopped boat at each exit and let the simulation count the hold. A finish at 06:44:59 returns to port. A hold needing the 06:45:00 tick ends at sea.
- Run `npm run build && npm run offline && node tools/statement-window.mjs` for the [offline replay](evidence/statement-window/after.json). Use `BUILD=/path/to/304.html node tools/statement-window.mjs --baseline` with the build from a5d646c for the [earlier result](evidence/statement-window/before.json).

The browser replay restores the saved Reid patrol at 06:44:59, opens Q, dismisses it with Escape and resumes at 1×. Both 1440×900 at 120% UI and 1920×1080 at 100% UI preserve the paused time, helm and saved bytes during comparison. Advancing one second records a single ceasefire at sea.

### Comparing the West Pier detour before sailing

[#1](https://github.com/bpuryear/abyss-hunters/issues/1) · [#223](https://github.com/bpuryear/abyss-hunters/issues/223) · [#5](https://github.com/bpuryear/abyss-hunters/issues/5). Reid can now compare the [two return routes](evidence/recovery-estimates/after.jpg) before accepting recorder recovery. The [earlier preview](evidence/recovery-estimates/before.jpg) priced only the direct return. West Pier stays optional at sea. The board estimates time away from departure, with the current at departure depth, straight legs at 9 kn and the possible exit holds. Turning, slowing and acceleration can change those times.

| Route | West estimate | Actual West | East estimate | Actual East |
| --- | --- | --- | --- | --- |
| Recorder only | 27–31 min | 06:27:58 | 29–39 min | 06:38:29 |
| Recorder and West Pier | 30–34 min | 06:31:07 | 35–39 min | 06:38:29 |

Run `node --test captain-estimates.test.js`. These are simulated arrivals from the same 06:00 departure. Take 323°, stop at 06:09:36, recover at 06:09:50 and branch at 06:10:08. For the extra stop take 108° at 9 kn and load at 06:12:48. Use guided return at 9 kn from each branch. The detour cost 189 seconds via West. Both East routes had to wait for the 06:35 reopening and complete the 210-second hold. Other courses may produce different results.

Two independent Astra readers understood the return estimates but could not judge whether the stop was feasible by 06:20. A revised map locates the pier 600 m east of the recorder. Allow three minutes at departure speed plus time to turn and accelerate. A fresh reader recognized the tight pickup window but assumed both holds lasted 12 seconds. The briefing now specifies the current East hold too. Live discovery by human players remains untested.

Run `npm run build && npm run offline && OUT=/tmp/reid-board node tools/recovery-estimates.mjs`. For the [baseline](evidence/recovery-estimates/before.json), set BUILD to an offline copy of cf176db and pass `--baseline`. The [revised replay](evidence/recovery-estimates/after.json) checks both 1440×900 with 120% UI and 1920×1080 with 100% UI. Switch to free patrol and back, cancel Stay in port, then sail. The original save stays intact until departure and the chosen 323° opening order survives the preview changes.

### West Pier on free patrol

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · [#5](https://github.com/bpuryear/abyss-hunters/issues/5) · [#9](https://github.com/bpuryear/abyss-hunters/issues/9). When Lark covers Morrow and cancels the supply run on the seed 7 morning, a free captain can help at West Pier. The [departure chart](evidence/free-pier/1440-take-board.jpg) shows the optional stop. Within 400 m through 06:20 UTC, open [Orders](evidence/free-pier/1440-take-offer.jpg) to take supplies or continue sailing. Taking the Pier supplies assignment still commits the captain before departure and collects automatically on arrival.

The new opportunity is limited to the replacement morning without a competing survey or recorder request. Lark sailing still offers mail. Seed 8 keeps its weather decision. Seed 10 keeps its separate recorder follow-up. A dated departure event enables the voluntary pickup so older journals retain their original choices.

| Seed 7 · 19 June | Collected | Return | Free patrol assists | Assignments |
| --- | --- | --- | --- | --- |
| [Pass](evidence/free-pier/1440-bypass-record.jpg) | — | 06:29:25 | 0 | 0 |
| [Deliver](evidence/free-pier/1920-take-record.jpg) | 06:08:32 | 06:29:25 | 1 | 0 |
| Hold supplies at sea | 06:08:32 | Ceasefire at 06:45 | 0 | 0 |

The [four offline Chromium runs](evidence/free-pier/report.json) use the same first return from case A of the captain credit comparison. Start at West Sound on 338° at 9 kn. Run at 32× to second 512, pause, take or pass, then save and reload. Set 333°, stop at second 1568 and complete the West hold. Opening the service record again after reload preserves the save and credit. Both choices used 1440×900 at 120% UI and 1920×1080 at 100% UI. The at-sea branch is a simulation test.

Run `npm run build && npm run offline && OUT=/tmp/free-pier node tools/free-pier.mjs` and `node --test captain-free-pier*.test.js captain-save.test.js`. On the uninterrupted approach, seconds 470 through 605 were eligible. An independent Astra reader identified the actual ferry responder and delivery credit from the board, Orders and service record. The separate assignment button initially raised a question about whether the pickup was required. The reader resolved it in Orders. Human discovery at speed remains untested.

### Forecasting posted exit closures

[#310](https://github.com/bpuryear/abyss-hunters/issues/310) · Seed 8, second departure, survey sent. Restore inside West with 177 of 210 seconds held. Open Q, escape, run at 32× through the reset, compare again and continue without changing orders.

| 19 June UTC | [59921d0](evidence/posted-closures/before.json) predicted | [Revised](evidence/posted-closures/after.json) predicted | Actual in both |
|---|---|---|---|
| 06:36:59 | 06:37:32 | 06:42:29 | 06:42:29 |
| 06:37:15 | 06:40:45 | 06:42:29 | 06:42:29 |

Offline Chromium at 1440×900 (120%) and 1920×1080 (100%). Both runs preserved pause, orders and slot through Q and Escape. Compare [previous](evidence/posted-closures/previous.jpg) and [revised](evidence/posted-closures/1440-before.jpg) warnings, [crossing](evidence/posted-closures/1920-during.jpg) and [return](evidence/posted-closures/1920-arrival.jpg). One blinded Astra reader understood the reset in the initial revision but questioned automatic restart and mixed clocks. The final text explains restart and pairs elapsed finish with UTC. Human comprehension remains untested.

Rebuild with `npm run build && npm run offline`, then run `node tools/posted-closures.mjs`. For comparison pass the earlier offline file via BUILD and add `--baseline`. Run `node --test captain-closures.test.js captain-passage.test.js` for exact ticks. North Haven tests position a stopped boat on station. The extended first patrol advances the clock by one day to test date conversion. East can finish at 06:29:59, loses 11 seconds on closure, earns its first second at 06:35:00 and finishes at 06:35:11.

### Free patrol via West Pier

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · When Lark has covered Morrow on seed 7, preview Free patrol on the second departure. [West Sound](evidence/free-route/1920-take-board.jpg) compares a direct return with visiting the pier. [Linden Roads](evidence/free-route/1440-take-linden.jpg) compares two alternative stops. The highlighted column follows the selected exit. Visiting the pier still requires a voluntary transfer in Orders.

| Route at 9 kn | East estimate | East elapsed | West estimate | West elapsed |
|---|---|---|---|---|
| Direct | 21–25 min | 21:07 | 25–30 min | 29:25 |
| Linden | 21–25 min | 21:07 | 29–33 min | 32:56 |
| West Pier | 24–29 min | 24:17 | 25–30 min | 29:25 |

Run `node --test captain-estimates.test.js` for the simulation comparison. Turn toward the exit from departure, near the Linden center at second 528 (52 m away), or after taking supplies at second 512. The ranges model straight legs and exit holds, not every helm choice. Continuing on 022° through second 575 (242 m from Linden) before turning for West took 33:22, 22 seconds above the displayed range.

[Offline play](evidence/free-route/report.json) · Run `npm run build && npm run offline && node tools/free-pier.mjs`. At 1440×900/120% and 1920×1080/100%, changing areas preserved the port save. Both West runs returned at 06:29:25 after a save and reload. Passing earned zero assists and delivering earned one. One independent Astra reader recognized the optional pickup and overlapping estimates, but asked whether a delay into the East closure would interrupt a hold. Human discovery remains untested.

### Forecasts before the radio bulletin

[#223 · Roadmap comparison](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7788941714) · Restore the seed 8 survey at 06:39:59 UTC. Q shows the finish under current conditions. A full day is the journal bound, never an announced return deadline. One tick later the radio reports the expected 06:45 statement. The last eligible tick is 06:44:59.

| West guide ordered | [Previous](evidence/bulletin-estimates/before.json) elapsed forecast | [Revised](evidence/bulletin-estimates/after.json) UTC forecast | After notice | Observed |
|---|---|---|---|---|
| 06:30:00 | 44:37 | 06:44:37 | 22 s spare | Returned 06:44:37 |
| 06:30:50 | 45:25 | 06:45:25 | At least 26 s late | At sea at 06:45:00 |

Two independent Astra readers each saw one initial view, [previous](evidence/bulletin-estimates/previous.jpg) or [revised](evidence/bulletin-estimates/1440-1850-before.jpg), then the [same bulletin](evidence/bulletin-estimates/1440-1850-after.jpg). Both distinguished the predicted finish from the expected statement and identified the shortfall. The revised reader explicitly reported no visible deadline before notice. Neither reported a guaranteed day. This small comparison established no comprehension advantage. Human interpretation remains open.

Run `node --test captain-closures.test.js captain-statement.test.js` for restore equality, both results and clock controls. Rebuild with `npm run build && npm run offline`, then run `OUT=/tmp/current node tools/posted-closures.mjs`. Repeat with `BUILD=/path/to/b232eb8.html OUT=/tmp/previous node tools/posted-closures.mjs --previous`. Both sets include the Morrow restart at 06:36:59 and during closure, paused Escape checks and final saved results at 1440×900/120% and 1920×1080/100%.

### Reviewing optional pickups

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · The second free patrol now records the uncollected cargo, source and closing time. Returning early leaves the closure out of the timeline until the clock reaches it. A pier assignment alone does not establish that a voluntary pickup was available on an older departure. Passing an offer leaves the patrol link at departure. Collecting and delivering cargo links to the return.

| Restored departure | Return | Career assists passing / delivering | Optional window ended |
|---|---|---|---|
| [Mackenzie · Linden Roads](evidence/optional-history/mail.json) | 06:21:07 | 1 / 2 | 06:15 UTC |
| [Reid · West Sound](evidence/optional-history/pier.json) | 06:29:25 | 0 / 1 | 06:20 UTC |

Rebuild with `npm run build && npm run offline`. Run `node tools/free-mail.mjs` and `node tools/free-pier.mjs` to play each choice at 1440×900/120% and 1920×1080/100%. Compare the record before and after reload, follow the patrol link and return by keyboard. Both captains sailed without assignments. Mackenzie had already helped the ferry.

For the [at-sea endings](evidence/optional-history/news.json), run `node tools/captain-headlines.mjs --optional`. Simulate from the two Reid port saves, stop at 512 seconds and let the accord arrive without collecting cargo. Restore each ending in Chromium and open all four headlines, then reload and check the earlier port save. See the [service record](evidence/optional-history/1440-mail-review.jpg), [headlines](evidence/optional-history/1920-pier-headlines.jpg) and [dated event](evidence/optional-history/1920-pier-outcome.jpg).

A blind Astra reader interpreted the first pier draft correctly but flagged “left the supplies” as a possible delivery. Both accounts now say “did not collect”. A different reader identified the first patrol assist and zero failed assignments in the revised mail ending. These readings do not establish human comprehension or whether another vessel later delivered the mail.

### Predicting optional pickup range

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) and [#5](https://github.com/bpuryear/abyss-hunters/issues/5#issuecomment-7787666480) · On the second free patrol, changing the area previews the first interval within 400 m on the opening heading at 9 kn. The forecast follows Lark’s movement and Sable’s initial turn. A course can miss completely while the offer remains open. Changing orders at sea changes the encounter. Use the live range in Orders.

| Offer | Opening course | Predicted and observed UTC | Other area | Deadline |
|---|---|---|---|---|
| Lark · seed 7 | Linden Roads | 06:07:27–06:10:08 | West Sound misses | 06:15 |
| Lark · seed 10 | Linden Roads | 06:07:32–06:10:08 | West Sound misses | 06:15 |
| West Pier · seed 7 | West Sound | 06:07:50–06:10:05 | Linden Roads misses | 06:20 |

Run `node --test captain-approach.test.js`. Each pair starts from a simulated first return. Compare every eligible second through the cutoff. For the seed 7 browser checks run `npm run build && npm run offline`, then `node tools/free-mail.mjs` and `node tools/free-pier.mjs`. [Mail](evidence/pickup-approach/mail.json) and [pier](evidence/pickup-approach/pier.json) compare both areas, save preservation, collection and passing at 1440×900/120% and 1920×1080/100%.

One blind Astra reader distinguished the [West Sound miss](evidence/pickup-approach/west.jpg) from the [Linden Roads opportunity](evidence/pickup-approach/linden.jpg) and planned to act at the start of the window. The first draft left the delivery port unclear. The final wording names Faslane. This was a still reading. Human discovery at 32× remains open.

### West Pier after the weather survey

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · On seed 8 the passengers are waiting and Lark is unavailable. Accept the weather survey on 19 June. Sending the report completes the assignment and lets Morrow sail. If the West Pier pickup is still within reach, [Orders](evidence/survey-pier/1440-take-offer.jpg) offers supplies within 400 m through 06:20 UTC. Continue straight home or take the cargo to Faslane for one separate assist. Free patrol volunteers and older departures without the scheduled Morrow crossing keep their existing choices.

| Same report at 06:09:09 | Outcome | Completed | Pier assists |
|---|---|---|---|
| Direct East return in simulation | 06:18:08 | 1 | 0 |
| Edge of transfer circle, collect at 06:16:12, then East in simulation | 06:26:44 | 1 | 1 |
| Pass at 06:16:00, manual East return in Chromium | 06:27:07 | 1 | 0 |
| Collect at 06:16:00, same manual return | 06:27:07 | 1 | 1 |
| Collect and remain at sea | Ceasefire at 06:45 | 1 | 0 |

The first detour cost 8 min 36 s. Its 270° leg at 9 kn starting at second 549 had only ten eligible seconds. On the wider approach, 255° at 9 kn from second 550, eligibility lasted from 908 through 1082. The browser test starts from a paused save at second 960. Taking supplies leaves the helm, clock and selected exit unchanged. Both branches save again, reload and use the same manual return. No claim of unprompted discovery at speed.

Run `node --test captain-survey-pier*.test.js`, then `npm run build && npm run offline`. Run `node tools/survey-pier.mjs` for the [paired returns](evidence/survey-pier/returns.json) and `node tools/captain-headlines.mjs --survey-pier` for [ending reviews](evidence/survey-pier/news.json) at 1440×900/120% and 1920×1080/100%. The latter simulates delivery or waiting at sea before opening each ending in Chromium. All five headlines link to dated events. An independent Astra reader distinguished [delivery](evidence/survey-pier/1440-delivered-review.jpg) from [supplies still aboard](evidence/survey-pier/1440-aboard-review.jpg) and suggested showing an explicit zero for an unearned pier assist.

### Survey departure comparison

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · The [earlier board](evidence/survey-estimates/before.jpg) estimated only the survey return. The [revised board](evidence/survey-estimates/1440-board.jpg) marks West Pier west of Linden Roads and compares both choices. Allow about eight minutes from the survey site to the pier at 9 kn plus time for turning and acceleration. The 06:20 cutoff applies to pickup, not arrival in Faslane.

| 9 kn route | East estimate | East observed | West estimate | West observed |
|---|---|---|---|---|
| Survey only | 23–28 min | 06:24:00 | 30–34 min | 06:33:18 |
| Survey and pier | 35–39 min | 06:35:11 | 34–43 min | 06:42:29 |

Run `node --test captain-estimates.test.js`. All four simulations sent the report at 06:09:09. The detour picked up supplies at 06:16. Holding 9 kn on the return brought Sable into the East diversion or cost 206 seconds of West hold progress when Morrow crossed. These straight-leg estimates include holds and scheduled closures. They exclude slowing. In a separate run, stopping to start the survey at second 575 instead of 480 put the direct West return at 06:34:07, seven seconds outside the estimate.

Run `npm run build && npm run offline` and `node tools/recovery-estimates.mjs --survey`. Compare [before](evidence/survey-estimates/before.json) and [after](evidence/survey-estimates/report.json) at 1440×900/120% and [1920×1080/100%](evidence/survey-estimates/1920-board.jpg). Switching patrols and cancelling a port stay preserved the save and selected opening course. Sailing restored the chosen 022° order at 9 kn and 38 m. Separate blinded Astra readers understood the main task and identified both closures. Only the revised board let its reader quote both detour ranges. This was a reading check, not a human playtest.

### Compare time away via Lark

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #102. From [West Sound](evidence/mail-estimates/1440-pass-9-west.jpg), compare the direct return with a change to 022° for Lark. [Linden Roads](evidence/mail-estimates/1920-pass-9-board.jpg) already starts on that course. The optional route covers the projected position of Sable at each eligible second. [Assigned mail](evidence/mail-estimates/1440-mail-onward.jpg) uses the first eligible second because the crew collects automatically.

Run `node --test captain-estimates.test.js`. The 28 mail comparisons use 9 kn and immediate guidance home after the turn or transfer. Times below are UTC on 19 June. Voluntary pickup at either boundary is tested in addition to 06:08:32.

| Morning | West via Lark, estimated | First transfer and West return | Last transfer and West return | West direct | East with mail |
|---|---|---|---|---|---|
| 7 | 28–34 min | 06:07:27 → 06:32:14 | 06:10:08 → 06:33:42 | 06:29:25 | 06:21:07 |
| 10 | 29–35 min | 06:07:32 → 06:29:38 | 06:10:08 → 06:30:54 | 06:27:06 | 06:26:48–49 |

Using Lark’s starting position put the first assigned West return 14 seconds beyond the seed 7 range. Using only the middle of the window put the earliest seed 10 West return 22 seconds before the range. Both cases are covered. Slowing, delaying the turn or taking a different course can change the result.

An independent Astra reader given the West Sound screen correctly identified the missed pickup, delivery requirement, both return ranges and risk of the East closure. They were unsure what Island mail requires before selecting it. Human understanding remains open.

Build with `npm run build && npm run offline`. Run `node tools/free-mail.mjs` for [eight browser runs](evidence/mail-estimates/report.json) and `node tools/captain-estimates.mjs --course` for [24 previews](evidence/mail-estimates/courses.json) at 1440×900/120% and 1920×1080/100%. Both decisions at 06:08:32 led to the same East return at 06:21:07. Only delivery added an assist. Previewing kept the port save unchanged.

### From volunteering to a second request

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #6 · #9 · #102. Start a new free patrol from the [June 18 port save](evidence/morrow-history/report.json) with Morrow waiting. Volunteer for the weather survey and send the report at Linden Roads. If time remains, West Pier now [offers supplies in Orders](evidence/volunteer-pier/1440-bypass-offer.jpg). Collect within 400 m through 06:20 UTC. Sailing past leaves the survey credit intact. Returning with supplies earns a separate West Pier assist. Cargo still aboard at ceasefire earns none.

Run `npm run build && npm run offline`, then `node tools/survey-pier.mjs --volunteer`. The [paired runs](evidence/volunteer-pier/report.json) restore a simulated approach at 06:16, 161 m from the pier, after volunteering at 06:08 and reporting at 06:09:09. In Chromium the player takes supplies or passes, saves, reloads, manually sails East and checks the service record twice. [Passing](evidence/volunteer-pier/1920-bypass-record.jpg) and [delivering](evidence/volunteer-pier/1440-take-record.jpg) both returned at 06:27:07. Pickup itself consumed no simulated time. Both routes had already made the detour.

Run `node --test captain-survey-pier.test.js captain-survey-pier-history.test.js` for the direct return, delivery, ceasefire at sea, replay, altered saves, timeline and headlines. The departure event `pier-after-volunteer-report` keeps earlier voyages on their original rules. Both [archived volunteer saves](evidence/volunteer-survey/report.json) still sent the report and refused the new pickup at the same position.

One independent Astra reader recognized the completed report, four remaining minutes and delivery requirement. They were unsure about pickup time and the value of an assist. Human discovery remains open.

For the [assigned comparison](evidence/volunteer-pier/assigned.json) run `node tools/survey-pier.mjs` without the flag. The same pickup and return earned one assignment instead of a free patrol assist. Separately, `node tools/captain-volunteer.mjs` [plays the invitation from departure](evidence/volunteer-pier/depart.json). Morrow sailed after the report and stayed when the player ignored the request. Both comparisons ran at 1440×900 with 120% text and 1920×1080 with 100% text on the same offline build.

### Time away after volunteering

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #1 · #5 · #102. On the second departure with Morrow waiting, the [previous board](evidence/volunteer-estimates/before.jpg) estimated only the ordinary free patrol. Compare the routes from [West Sound](evidence/volunteer-estimates/1440-west.jpg) and [Linden Roads](evidence/volunteer-estimates/1920-linden.jpg). The highlighted column follows the selected exit. To volunteer from West Sound, change the initial course to 022° at sea or select Linden before departure. Answer the call in Orders.

| Route at 9 kn | East estimate | East UTC | West estimate | West UTC |
|---|---|---|---|---|
| Direct from West Sound | 22–27 min | 06:22:58 | 25–30 min | 06:29:21 |
| Via Linden without reporting | 22–27 min | 06:22:57 | 29–33 min | 06:32:36 |
| Report only | 23–28 min | 06:24:00 | 30–34 min | 06:33:18 |
| Report and pier | 35–39 min | 06:35:11 | 34–43 min | 06:42:29 |

Run `node --test captain-estimates.test.js`. The 12 free returns cover both areas, all three options and both exits. Four assigned survey controls took the same times as the report routes. The volunteer runs answered at 06:08, sent at 06:09:09 and collected supplies at 06:16 when taking the detour. Only the detour hit closures. East reopened at 06:35. West lost 206 seconds of hold progress and restarted at 06:39. The forecasts assume the stated route and speed. A later change of course can affect arrival.

After `npm run build && npm run offline`, run `node tools/recovery-estimates.mjs --survey` and `node tools/captain-areas.mjs`. For the [earlier board](evidence/volunteer-estimates/before.json), point BUILD at the offline file from 7a31a97 and add `--prior-free` to the first command. The [final comparison](evidence/volunteer-estimates/report.json) checks the highlighted column on every row, switching areas, changing orders and cancelling a stay without changing the port save. The [launch and reload runs](evidence/volunteer-estimates/areas.json) check the helm and unaccepted invitation on both displays, 1440×900 at 120% and 1920×1080 at 100%.

An early version highlighted East on both report rows when West was selected. An independent Astra reader also found the reserved crossing unclear. After correcting the selection and explaining the reset, another reader identified the selected exit, hold loss and optional actions. The destination for delivery and whether reporting requires volunteering were unclear to them on this screen. Human interpretation remains open.

### Safe return to Faslane

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #6 · #9 · #102. Compare the [old report](evidence/captain-credit/A-port.jpg) with the [new report](evidence/port-report/1440-A-first.jpg) after Lark took the passengers. The highlighted outcome credits the responder. The next departure explains the missing supply run. The North Haven bulletin isolates the storm from the captain’s actions. An [early return](evidence/port-report/1440-early.jpg) shows a forecast. A [yard delay](evidence/port-report/1440-delay.jpg) removes the departure and retains the radio watch.

Build with `npm run build && npm run offline`. Run `node tools/captain-return.mjs` for [two played campaigns](evidence/port-report/voyages.json) at 1440×900. With the same storm, Sable’s passenger transfer led to a mail delivery and Lark’s transfer led to a supply delivery. Both runs saved and reloaded at sea and in port.

Run `node tools/port-report.mjs` for the [checkpoint comparisons](evidence/port-report/report.json) and add `--diversion` for [two later survey returns](evidence/port-report/diversion.json). At 1440×900 with 120% text and 1920×1080 with 100%, each visit checks keyboard focus, save bytes, visibility and the restored report. At 06:33:18 East was closed. At [06:35:11](evidence/port-report/1920-reopened.jpg) East had reopened.

Two independent Astra readers saw one report each. The first attributed the transfer to Lark and the closure to the storm, but was unsure whether collecting cargo was mandatory. The second identified [both voluntary assists](evidence/port-report/1440-volunteer.jpg), the ferry sailing and the next report, but was unsure whose crossing reserved West. These readings leave human comprehension open.

### Survey status during a closure

[#6](https://github.com/bpuryear/abyss-hunters/issues/6) · #223 · #102. At 06:30 on 19 June, two saves had the same captain, boat, time and selected exit. One crew had sent the report at 06:09:09. The other missed the survey. In [the earlier build](evidence/survey-resume/before.json), the East closure hid that distinction until 06:35. The new Continue preview keeps [the expired survey](evidence/survey-resume/1440-survey-1800-A-title.jpg) or [the sent report](evidence/survey-resume/1440-survey-1800-B-title.jpg) alongside the return options.

Build with `npm run build && npm run offline`. Run `OUT=results/survey node tools/captain-preview.mjs --survey` for [weather](evidence/survey-resume/report.json) and `OUT=results/mail node tools/captain-preview.mjs --cargo` for [mail](evidence/survey-resume/mail.json). To reproduce the original failure, build ddc57e7 separately and run the current survey check with `BUILD=/path/to/old/Abyss.html` and `--baseline`.

Each check changes the save in a second tab while Continue has focus, in both directions at 06:29:59, 06:30:00, 06:34:59 and 06:35:00. It verifies the visible preview, paused chart, helm orders, selected exit, expanded Orders and unchanged journal bytes at 1440×900 with 120% text and 1920×1080 with 100%. The [last second](evidence/survey-resume/1920-survey-2099-B-title.jpg) still offers West. Run `node --test captain-preview.test.js` for voluntary surveys, interrupted West holds and all three passenger outcomes.

Two independent Astra readers each saw one 06:30 preview with the restored outcome. Both identified the result, closure and alternative. Both questioned the units in “wait 05:00”. The revised preview uses “5m”, “4m 59s” and “1s”. A fresh Astra reader looking at the revised 1920×1080 preview expected East to reopen at 06:35 after five in-game minutes, with time stopped until unpause. Human understanding of paused time remains open.

### Free patrol from Faslane

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #102. Compare the [original return](evidence/port-report/1440-A-first.jpg) with the [revised departure choice](evidence/port-choice/1440-A-first.jpg). Review orders retains focus. Preview free patrol opens [West Sound](evidence/port-choice/1440-take-board.jpg) without accepting a task or advancing the calendar. Return to report restores focus to the button used. A second return or yard delay has no departure choice.

Build with `npm run build && npm run offline`. At 1440×900 with 120% text and 1920×1080 with 100%, run the following checks.

- `node tools/port-report.mjs` checks [24 port visits](evidence/port-choice/report.json) including keyboard navigation, both patrol areas, cancelling Stay in port, returning to the report, opening the assigned preview, reload and unchanged save bytes. Add `--diversion` for [four later returns](evidence/port-choice/diversion.json).
- `node tools/free-pier.mjs` plays [four second patrols](evidence/port-choice/pier.json) from the same seed 7 return. Both routes reach port at 06:29:25. Taking supplies at 06:08:32 and delivering them earns one assist. Bypassing West Pier earns zero.

A fresh Astra reader still thought the cargo might be assigned after seeing the new button alone. With the explicit optional pickup wording, another reader identified Sable’s missed transfer, Lark’s cancellation and the independent storm. They wondered whether collecting cargo would replace the lost sailing. A separate reader identified [Morrow’s reservation](evidence/port-choice/1440-volunteer.jpg) but was unsure which timestamp marked Sable’s return. These are first impressions. Human discovery remains open.

### West Pier transfer timing

[#1](https://github.com/bpuryear/abyss-hunters/issues/1) · #223 · #5 · #102. The old [free patrol board](evidence/port-choice/1440-take-board.jpg) used the centre of West Pier. At the first opportunity on 338°, Sable could take supplies and return East at 06:23:55, five seconds before the lower bound. A [voluntary pickup](evidence/pier-timing/1440-pier-explore.jpg) now uses the whole time in range. An [assigned pickup](evidence/pier-timing/1440-morrow-replacement.jpg) uses first contact on the indicated 334° course.

| Pickup at 9 kn | East estimate | East elapsed | West estimate | West elapsed |
|---|---|---|---|---|
| Free · seed 7 | 23–29 min | 23:55–25:12 | 26–30 min | 29:25–29:26 |
| Assigned · seed 7 | 24–28 min | 24:17 | 26–30 min | 29:24 |
| Assigned · seed 8 | 25–29 min | 25:50 | 26–30 min | 29:21 |
| Assigned · seed 10 | 26–30 min | 29:47 | 27–31 min | 27:07 |

Run `ALL_PIER_TICKS=1 node --test captain-estimates.test.js` to turn for home immediately at 9 kn after each pickup from second 470 through 605. An [independent simulation](evidence/pier-timing/returns.json) recorded all 272 returns. The seed 10 East arrival leaves only 13 seconds before the diversion. Delaying the turn, slowing or taking a different course can push a return outside the displayed range.

Run `npm run build && npm run offline`, then `node tools/captain-estimates.mjs --course` for [assigned and free previews](evidence/pier-timing/board.json) and `node tools/free-pier.mjs` for [four played patrols](evidence/pier-timing/pier.json). A fresh Astra reader correctly identified both estimates, the voluntary pickup window and manual helm. They questioned whether a delayed return would include the wait for East, and how passing the pier differs from stopping for cargo on the same track. Human interpretation remains open.

### Booking before the diversion

[#1](https://github.com/bpuryear/abyss-hunters/issues/1) · #223 · #102. On the 19 June departure, Q compares the selected exit’s current finish with its finish if booked now. Both estimates use the same projected track and posted closures. A booking fixes the two hold lengths. A course change or new delay can still alter arrival. The panel omits the booked finish when there is no offer, entry, known crossing schedule or surviving projected finish.

Start from Reid’s first return on seed 10. Take Pier supplies on 334° at 9 kn. At 06:08:30 guide East at 9 kn and [compare exits](evidence/booking-forecast/1440-compare.jpg).

| Choice | Required hold | Observed result |
|---|---|---|
| Keep East | 210 s | North Haven resets 194 s at 06:30. The full hold restarts at 06:35 and finishes at [06:38:29](evidence/booking-forecast/1440-keep-arrival.jpg). |
| Book East | 90 s | The hold finishes at [06:28:15](evidence/booking-forecast/1440-book-arrival.jpg), 10 min 14 s earlier. |

Run `npm run build && npm run offline && node tools/booking-forecast.mjs`. The [paired runs](evidence/booking-forecast/report.json) at 1440×900 with 120% text and 1920×1080 with 100% start from one checkpoint. Opening Q, escaping and booking leave the stored checkpoint untouched until Save patrol. The booked runs reload before playing through at 32×.

Run `node --test captain-closures.test.js` for the earlier East turn and the West alternative. Booking West increases the hold from 12 to 90 seconds and costs 78 seconds. Run `node tools/posted-closures.mjs` for the [existing restart and radio checks](evidence/booking-forecast/posted.json). A fresh Astra reader picked East, explained the reset and correctly calculated the margin, but needed time to distinguish elapsed from UTC and could not predict Fjord’s arrival. Human comprehension remains open.

### Comparing finishes against a closure

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #1 · #102. On Reid’s saved 06:08:30 departure leg, the [old strip](evidence/booking-forecast/1440-compare.jpg) used the remaining journal capacity. North Haven’s five-minute closure occupied 1.11 CSS pixels at 1440×900 and 1.28 at 1920×1080. Both exits now share a scale based on published intervals and projected finishes before the radio notice. At [1440×900](evidence/exit-time-scale/1440-compare.jpg) and [1920×1080](evidence/exit-time-scale/1920-compare.jpg), the same closure spans 53.33 and 61.33 pixels. The circle marks the booked finish before the closure and the diamond marks the unbooked finish after it.

Run `npm run build && npm run offline && node tools/booking-forecast.mjs` for the [four plays and measurements](evidence/exit-time-scale/report.json). Use `--baseline` and set BUILD to the offline HTML from 623bc99 for the [old readings](evidence/exit-time-scale/before.json). The bookmark, helm and both finish times agree. Run `node tools/posted-closures.mjs` for the [six restart and bulletin runs](evidence/exit-time-scale/posted.json).

An independent Astra reader distinguished both finishes from arrival, predicted the reset and identified the West booking cost. They remained unsure when West becomes available. A human comparison is outstanding.

### Why the booking closed early

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7791562218) · #1 · #102. On Reid’s second patrol, the offer is still [open at 06:09:25](evidence/fjord-cutoff/1440-565-open-first.jpg). At [06:09:26](evidence/fjord-cutoff/1440-566-closed-first.jpg), Compare exits explains that Fjord arrived. The explanation expires at 06:12 and never replaces an existing booking receipt. No extra alert appears outside Q.

Build with `npm run build && npm run offline`. Run `node tools/booking-forecast.mjs --cutoff` for the [eight restored comparisons](evidence/fjord-cutoff/report.json). At 1440×900 with 120% text and 1920×1080 with 100%, compare each checkpoint on opening Q, reopening it and reloading the game. The clock stays paused, the helm stays unchanged and the save bytes match. Run without the flag for [the original four returns](evidence/fjord-cutoff/booking.json) and run `node tools/posted-closures.mjs` for [the six bulletin and restart checks](evidence/fjord-cutoff/posted.json).

Run `node --test captain-closures.test.js` for the booking boundary and three simulated West choices from 06:08:30. Selecting West alone releases Auto and retains the helm orders. That course misses West before the accord. With Auto steering West at 9 kn, the 12-second hold finishes at 06:27:07. Booking East before the same manoeuvre fixes West at 210 seconds and delays the return to 06:30:25.

Two independent Astra readers each saw one 06:09:26 screen. The first identified Fjord’s arrival and the need to steer West but wondered whether switching would resume the game. The second recognized the [active East receipt](evidence/fjord-cutoff/1440-566-booked-first.jpg) and distinguished West’s 210-second hold from the unknown travel time. Compare the [expired notice](evidence/fjord-cutoff/1920-720-expired-reloaded.jpg). No human trial yet.

### Does selecting West resume play?

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7814216508) · #1 · #102. The [old comparison](evidence/fjord-cutoff/1440-566-closed-first.jpg) explained Escape alone. The campaign footer now shows what happens to the clock when you choose an exit. The helm and time rules are unchanged.

Starting with Reid at 06:09:26 UTC, the [browser check](evidence/exit-choice-time/report.json) held the comparison open for two seconds, chose an action and advanced the browser clock by one second. The booking case starts earlier at 06:08:30 while the offer is open.

| Before Q | Action | Clock after one second | Exit and helm |
|---|---|---|---|
| [Paused](evidence/exit-choice-time/1440-paused-dialog.jpg) | Select West | 06:09:26, still paused | West, manual |
| 4× | Select West | 06:09:30 | West, manual |
| [Next event](evidence/exit-choice-time/1440-seek-dialog.jpg) | Select West | 06:09:27 | West, manual |
| Next event | Escape | 06:09:58 | East, Auto |
| [Next event before cutoff](evidence/exit-choice-time/1440-seek-book-dialog.jpg) | Book East | 06:09:02 | East, Auto |

Run `npm run build && npm run offline` followed by `node tools/booking-forecast.mjs --choice`. Check 1440×900 at 120% and 1920×1080 at 100%. Compare heading, speed and depth orders as the window closes, compare journal bytes before saving, then decode the explicit save to check the exit, Auto helm, clock and booking. Repeat `node tools/posted-closures.mjs` for [traffic and hold resets](evidence/exit-choice-time/posted.json) and `node tools/statement-window.mjs` for [the final second](evidence/exit-choice-time/statement.json).

Two Astra readers saw separate stills of the first revision. One identified the retained pause and manual steering. The other predicted the return to 1× but questioned the speed on Escape. Both wanted West's finish time after turning. After adding the run speed, a third reader predicted all three buttons correctly, including 32× on booking. They questioned whether the offer would still be open after keeping East and how the closure amplified the time saving. No human trial. The comparison still forecasts the retained orders. Selecting West does not steer there.

### Guided return after West Pier

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7814586949) · #1 · #102. At 06:08:30 UTC on 19 June, Reid has supplies aboard and Auto set for East at 9 kn. The [previous build](evidence/guided-return/before.json) could replay that order but gave the player no way to restore Auto after selecting West. The [comparison](evidence/guided-return/1440-compare.jpg) now prices the extra turn separately.

| Orders from the same save | Hold | Finish UTC |
|---|---:|---|
| Keep East | 210 s | 06:38:29 |
| Book East | 90 s | 06:28:15 |
| Select West and retain manual orders | 12 s | No entry |
| Select West, reopen Q, Auto to West at 9 kn | 12 s | 06:27:07 |
| Same turn, book West | 90 s | 06:28:25 |
| Book East first, then turn to West at 9 kn | 210 s | 06:30:25 |

The four returns in the [East](evidence/guided-return/east.json) and [West](evidence/guided-return/west.json) browser reports use the same starting journal. The manual miss and booking East before turning are simulation checks. Selecting West leaves 036°, 9 kn and 38 m on [manual helm](evidence/guided-return/1440-manual-review.jpg). Reopening Q and choosing Auto sets 340° at 9 kn. The [West comparison](evidence/guided-return/1440-west.jpg) then offers Book West. A booking fixes both waits. The booked browser branches save and reload before resuming at 32×.

West counts its first second at 06:26:56 and [finishes](evidence/guided-return/1440-keep-arrival.jpg) eleven seconds later. East starts at 06:26:46. North Haven closes at 06:30, erasing 194 consecutive seconds. East starts again at 06:35. Booking East avoids that interruption. The estimate uses the public traffic schedule and projected time inside the circle. It does not predict Fjord's unpublished arrival. [Cutoff checks](evidence/guided-return/cutoff.json) cover the observed closure and prior booking. Run `node tools/posted-closures.mjs` for the [six traffic and restart checks](evidence/guided-return/posted.json).

Build with `npm run build && npm run offline`. Run `node tools/booking-forecast.mjs` once each with no flag, with `--guided` and with `--cutoff`. Use a distinct OUT directory each time. For the previous controls use `--guided --baseline` with BUILD pointing at bb55024. Run `node --test captain-closures.test.js` for hold timing, uncertain traffic, loss and unchanged live state.

An Astra reader picked unbooked West but questioned whether the forecast included the hold and where to book. The next revision named the finish, showed the 90 s wait and explained how to reopen Q. A fresh reader then specified the controls and both West times. They questioned the gold course heading northeast. It still shows the orders retained on selection. The conditional Auto estimate has no separate route line. Human discovery and M2 performance remain unverified.

### Which course will the boat follow?

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7814750045) · #1 · #102. In the [earlier chart](evidence/guided-return/1440-compare.jpg) gold headed northeast while the conditional West estimate assumed a turn northwest. The [revised chart](evidence/guided-chart/1440-compare.jpg) shows the next six minutes of each choice.

- **Dotted** follows the current Auto course to East. Booking East changes the wait and retains the course.
- **Gold** follows the orders left on manual helm after selecting West. Those orders miss West. [Reopening Q](evidence/guided-chart/1440-manual-review.jpg) offers the separate Auto command.
- **Dashed cyan** shows the turn after explicitly engaging Auto toward West at 9 kn. It uses the positions already computed for the conditional finish. It disappears on [Escape](evidence/guided-chart/1440-escape.jpg) or selection. No extra track appears for an uncertain crossing.

Run `node --test captain-closures.test.js` to compare 72 five-second samples on each route against six minutes of simulated movement. The 216 comparisons use a tolerance of one millionth of a metre in the game coordinates. They check that the displayed prediction matches the simulation.

Build with `npm run build && npm run offline`. Run `OUT=results/guided-chart node tools/booking-forecast.mjs --guided` for the [four West returns](evidence/guided-chart/report.json). The check records actual canvas stroke endpoints and dashes, verifies pause, orders and journal bytes through Escape and reopening, and plays through the booked and unbooked returns. Compare [1920×1080 at 100%](evidence/guided-chart/1920-compare.jpg) with 1440×900 at 120%.

One Astra reader on the first revision thought the dashed route might follow immediately on selection. The final button names manual helm and the chart labels the turn “West with Auto”. A second reader saw only the revised screenshot and distinguished all three paths, including reopening Q for Auto. They were less certain whether booking East retains Auto. No human discovery test yet.

### Booking and changing course

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7814949865) · #1 · #102. A captain can book once and change exits later. The [East offer](evidence/booking-helm/1440-offer-East.jpg) explains that booking leaves Auto on. The [West offer on manual helm](evidence/booking-helm/1440-offer-West.jpg) says the helm stays manual. The table shows the wait at both exits after booking.

From Reid’s 06:08:30 save, book East and reload. [The receipt](evidence/booking-helm/1440-receipt.jpg) keeps East at 90 seconds and West at 210. [Selecting West](evidence/booking-helm/1440-manual.jpg) releases Auto and retains the orders. Reopen Q, choose Auto to West at 9 kn, save and reload again. The [West estimate](evidence/booking-helm/1440-west.jpg) includes the 210-second hold and matches the [06:30:25 arrival](evidence/booking-helm/1440-divert-arrival.jpg). There is no second booking action. In the separate manual case, selecting West first and booking it preserves manual helm across reload. That case stops after checking the save.

Run `npm run build && npm run offline`, then `OUT=results/booking-helm node tools/booking-forecast.mjs --divert` for [four checks](evidence/booking-helm/report.json) at 1440×900 with 120% text and 1920×1080 with 100%. For [the earlier build](evidence/booking-helm/before.json), supply BUILD pointing to the offline HTML from 2496a5e and add --baseline. Run `node --test captain-clock.test.js` to check Auto and manual bookings at both exits, including rejection of a second booking.

A first Astra reader understood the retained Auto order but wondered if they could book again. A fresh reader of the revised screen identified the one booking, both holds and the need to steer after switching. They could not predict the diverted finish before committing to East. That estimate is available on reopening the comparison after booking. Neither result is a human trial.

### Estimating a diversion before booking

[#223](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7815160631) · #1 · #102. At 06:08:30 on Reid’s return, [the previous offer](evidence/booking-helm/1440-offer-East.jpg) gave the West wait after booking East. The [laptop](evidence/diversion-forecast/1440-offer-East.jpg) and [desktop](evidence/diversion-forecast/1920-offer-East.jpg) comparisons now show when that wait would end. These estimates assume an immediate change of course and Auto at 9 kn. Selecting West alone keeps the helm orders and misses the circle.

| West return | Hold | Estimated finish UTC |
| --- | ---: | ---: |
| Select West and restore Auto | 12 s | 06:27:07 |
| Book West and use Auto | 90 s | 06:28:25 |
| Book East, select West and restore Auto | 210 s | 06:30:25 |

The diversion uses the same projected visits to the circle with the booking applied to a copy of the orders. In the reverse direction, adding two minutes to the booked East finish would give 06:30:15 during North Haven’s closure. The interrupted hold loses 194 seconds. The simulation and estimate both finish at 06:38:29. Run `node --test captain-closures.test.js` to replay that case and check suppression on early closure, unknown traffic and projected loss.

One blind Astra reader identified all three finishes but missed the clipped Q instruction at 120% text. A second reader after shortening the cue identified the three times and the Q step. They still wondered how to reopen the comparison after booking East and whether booking West would engage Auto. Q reopens it and booking preserves the helm mode. These were screen readings. Human play and M2 performance remain open.

Rebuild with `npm run build && npm run offline`. Run `OUT=results/divert node tools/booking-forecast.mjs --divert` and `OUT=results/guided node tools/booking-forecast.mjs --guided`. [Diversion](evidence/diversion-forecast/report.json) and [guided returns](evidence/diversion-forecast/guided.json) share a checkpoint and offline build. At 1440×900 with 120% text and 1920×1080 with 100%, all six West finishes matched the table in the game clock and saved campaign. The [receipt](evidence/diversion-forecast/1440-receipt.jpg) retained the estimate through reload and the [arrival](evidence/diversion-forecast/1440-divert-arrival.jpg) followed a second reload. Booking and diversion save hashes matched the [prior runs](evidence/booking-helm/report.json). The two additional manual booking checks stop after reload.

### Sable’s condition after patrol two

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · Return and decide · Resolve the war. Reid collects West Pier supplies at 06:07:39 UTC. The [earlier build](evidence/second-yard/before.json) dropped Sable’s remaining work at Faslane. The [return report](evidence/second-yard/1440-hull-port.jpg) now separates the delivery from the work required to make Sable ready again.

| Decision after taking damage | Return UTC on 19 June | Faslane work | Estimated ready UTC | Assignment credit |
| --- | --- | --- | --- | --- |
| Bring the boat back damaged | 06:22:43 | Restore 3 hull points | 07:52:43 | 1 of 1 |
| Use a repair kit at sea | 06:24:09 | Replace 1 kit | 07:24:09 | 1 of 1 |

Using a kit cost 86 seconds at sea and cut half an hour from the yard estimate. Both crews were in Faslane when the accord took effect at 06:45. [Hull repair](evidence/second-yard/1440-hull-ending.jpg) and [kit replacement](evidence/second-yard/1920-kit-ending.jpg) remain estimates beyond the ceasefire. Neither schedules a third patrol. The yard entry belongs to patrol two alone. The first report, delivery credit and diplomatic outcome are independent of the work. Earlier reports without condition data remain readable and show no retrospective estimate.

Run `npm run build && npm run offline`, then `OUT=results/second-yard node tools/second-yard.mjs`. To compare with 8cb3120, point BUILD at its offline HTML, choose a different OUT and add --baseline. The [browser checks](evidence/second-yard/report.json) start from 21:40 elapsed, play the return at accelerated time and reload in port, during the radio watch and after the accord. Run `node --test captain-second-yard.test.js` for intact, damaged and repaired patrols, invalid saves and midnight rollover.

A blind Astra reader of the [service record](evidence/second-yard/1440-hull-service.jpg) distinguished the delivery credit from the 90-minute repair estimate. They could not identify the damage cause or tell whether to advance time. The report preserves the outstanding work only. Human comprehension remains untested.

### Which exit did Sable use?

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #1 · #6 · #102. Open **Service record** to see each patrol’s return time and exit. For a West Pier delivery, **View return** opens the dated event with that exit in gold. If the patrol link leads to an earlier transfer or survey, advance the timeline to **Return to Faslane**. Old reports still focus on Faslane. A captain can change course after booking, so neither a booking nor a mission identifies the actual exit.

Reid collected the supplies at 06:07:39 and booked East at 06:08:30 on 19 June. Compare the two 9 kn runs from the same departure.

| Orders after booking | Arrival UTC | Timeline focus | East at arrival |
| --- | --- | --- | --- |
| Remain on Auto to East | 06:28:15 | [East exit](evidence/return-exits/1440-East-record-timeline.jpg) | Normal |
| Switch to West and restore Auto | 06:30:25 | [West exit](evidence/return-exits/1440-West-record-timeline.jpg) | Closed |

Run `npm run build && npm run offline`, then `OUT=results/return-exits node tools/return-exits.mjs`. The [replays](evidence/return-exits/report.json) simulate to 30 seconds before arrival, restore the journal in offline Chromium and finish at 32×. Compare the [service record](evidence/return-exits/1440-West-record.jpg) and the [timeline after reloading the accord](evidence/return-exits/1920-West-accord-timeline.jpg). The checks compare event times, exit labels, keyboard focus and save contents. Run `node tools/captain-timeline.mjs` for earlier saves and `node --test captain-save.test.js captain-second-yard.test.js captain-timeline.test.js` for malformed routes, older reports and independent patrol histories.

[Five older campaigns at both resolutions](evidence/return-exits/older.json) kept their event order and review controls. A blind Astra reader identified the West return, delivery, time and both closures. They could not reconstruct the original course or the separate time of unloading. The timeline records delivery on return and does not store a continuous track. Human comprehension remains untested.

### Can I still reach the pickup?

[#223](https://github.com/bpuryear/abyss-hunters/issues/223) · #5 · #102. Five seconds before closing, [Reid’s earlier Orders](evidence/pickup-reach/before.jpg) still suggested taking supplies at West Pier. The pier was 1,181 m away. Even with a 400 m transfer radius and a generous 80 m of travel, Sable could not collect them.

[Reid’s new Orders](evidence/pickup-reach/1440-West-Pier-late.jpg) show the distance, cutoff and consequence. Return with the recorder for assignment credit. The extra pier assist is out of reach. [Mackenzie](evidence/pickup-reach/1920-Lark-late.jpg) can likewise sail on when Lark is too far away. [After closing](evidence/pickup-reach/1440-West-Pier-closed.jpg) the warning clears. A moving ship remains on the chart while sailing. The optional transfer marker disappears. Assigned work stays on watch.

The test gives Sable 16 m per remaining second, more than the simulation allows at full speed with a favourable current. It ignores turns, acceleration and obstacles. For Lark, measure to her position at closing. Each earlier transfer circle is within that bound because Lark moves only 1 m per second. This rules out impossible trips without promising success on a marginal course. The displayed distance is to the current position. At the deadline exactly 400 m still qualifies.

**Reference checks.** The [Cold Waters Operations Manual](https://github.com/pclaurent/ColdWaters/blob/e945c357f67787efccea3d0850637dda09fe9b15/Docs/Cold_Waters_Operations_Manual.pdf) on pp. 43 and 46 puts order review alongside preparation and strategic navigation. [SUBSIM’s campaign account](https://subsim.com/subsim-review-cold-waters/) describes timed missions on an accelerated map with moving traffic. Check the opportunity again after time advances while Orders is open.

[Sea Power 0.8.3](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=1286220&count=70&maxlength=0) (Steam announcement 1845383656381598, 1 October 2026) describes an aircraft fuel-range warning in its mission editor. That is an estimate. Removing an optional action during play requires stronger evidence, hence the optimistic bound. [UBOAT 2024.1 Patch 6](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=494840&count=100&maxlength=0) (5963414363405207383, 12 August 2024) reports a mission-style mismatch that made Norwegian assignments hard to finish within the time limit. That distinction matters here. A difficult opportunity stays available. These sources describe designs and reported defects. No comparative play score follows from them.

**Replay.** Run `npm run build && npm run offline`, then `OUT=results/pickup-reach node tools/pickup-reach.mjs`. For the [baseline](evidence/pickup-reach/before.json), point BUILD at 6c42f87’s offline HTML, change OUT and add --baseline. The [new runs](evidence/pickup-reach/report.json) restore the same journals at 1440×900 with 120% text and 1920×1080 with 100%. Both keep helm orders and save bytes unchanged through the first second past closing.

An Astra reader of the initial warning could not tell which credit remained or whether 12 seconds was a deadline. After adding the delivery consequence and naming the exit hold, a new reader understood both. They still questioned when nearby traffic could interrupt the hold. Human play remains unverified.

Run `OUT=results/mail-focus node tools/free-mail.mjs --focus` to [leave keyboard focus on the transfer at 32×](evidence/pickup-reach/focus.json). At 608 s take the mail or let Lark move outside the circle. At 609 s a return is still possible. At 897 s the warning replaces the invitation. At 901 s the window has closed. Both decisions reached East at 1,267 s, and only accepting added a mail assist.

### What did I book and where did I return?

[Roadmap’s five Reid cases](https://github.com/bpuryear/abyss-hunters/issues/223#issuecomment-7816125402) · #1 · #223 · #6 · #102. On a new second return, **Service record → View return** still opens on the completed delivery. The [return entry](evidence/booking-history/1440-East-510-record-timeline.jpg) shows West in gold and names the earlier East booking. Step back through the log to the [booking](evidence/booking-history/1440-East-510-record-booking.jpg) to see the reservation and the two fixed holds. Booking earns no credit. The summary and helm have no new text.

| Reservation on 19 June | West return UTC | Assignment credit |
| --- | --- | --- |
| None | 06:27:07 | 1 |
| West at 06:08:30 | 06:28:25 | 1 |
| West at 06:09:00 | 06:28:25 | 1 |
| East at 06:08:30 | 06:30:25 | 1 |
| East at 06:09:00 | 06:30:30 | 1 |

Both East bookings were followed by an immediate turn to West. Delaying the booking also delayed the turn. The five-second difference cannot be attributed to the booking alone. The log records no motive, original destination or continuous track. East’s closure at 06:30 is a separate event. [OpenTTD 14.1](https://github.com/OpenTTD/OpenTTD/blob/14.1/src/timetable_cmd.cpp#L547-L557) provides a useful comparison in its separate handling of scheduled and elapsed time.

Rebuild with `npm run build && npm run offline`. Run `node --test captain-booking-history.test.js` and `OUT=results/booking-history node tools/return-exits.mjs --history`. For the [earlier build](evidence/booking-history/before.json) set BUILD to 34c6ebc’s offline HTML, choose another OUT and add --baseline. Both builds resume the same journals at 1,500 seconds. The [new runs](evidence/booking-history/report.json) check the selected return, each timeline entry, keyboard focus and reloaded accord at 1440×900 with 120% text and 1920×1080 with 100%.

The two West reservations used to produce identical save bytes both in port and after the accord. They now have distinct checksums and one reservation event each. The unbooked journal retains its earlier port and accord bytes. The [original East and West comparisons](evidence/booking-history/returns.json) use the tool without --history. Run `OUT=results/earlier node tools/captain-timeline.mjs` for [five earlier campaigns at both resolutions](evidence/booking-history/older.json).

The first blind Astra reader could not identify who booked East. A second reader identified the captain but guessed the closure forced the switch. After the log explained the fixed holds and missing switch evidence, a fresh reader recovered the two times and exits and declined to infer a cause. These were screenshot readings. Human comprehension remains open.

## Why is East closed?

[#102’s Orders check](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7816324550) uses an existing Reid journal. This tests the shared exit display and old saves. New wartime commands still start on combat patrols.

At [06:14:55 UTC](evidence/exit-reasons/1440-Lark-late.jpg), crossing traffic has nine seconds left. Sable must spend 12 uninterrupted seconds inside East to return. The optional pickup expires first. The [Q comparison](evidence/exit-reasons/1440-Lark-late-compare.jpg) carries the same crossing reason. Traffic ends at 06:15:04 in this replay. The later [North Haven reservation](evidence/exit-reasons/1440-Lark-1799-reserved.jpg) runs from 06:30 until [06:35](evidence/exit-reasons/1920-Lark-2099-reopened.jpg). The earlier countdown cannot promise a clear circle. Bergen blocks West only on entry. At [West Pier](evidence/exit-reasons/1440-West-Pier-late.jpg), the recorder still needs delivery even when the optional stop is unreachable.

**Reproduction** · Save the 1b20a88 offline file and run the current script with `BUILD=/tmp/before-east.html OUT=/tmp/east-before node tools/pickup-reach.mjs --before-exit`. Then use `npm run build && npm run offline && OUT=/tmp/east-after node tools/pickup-reach.mjs`. Chromium uses a controlled clock. For each size, the script restores four journals, reloads the 895-second case, advances across the boundaries and opens Compare exits five times. The later windows use separate checkpoints at 1799 and 2099 seconds.

[Before](evidence/exit-reasons/before.json) and [after](evidence/exit-reasons/report.json) have identical journal hashes, helm orders and compact objectives in the matched cases. Q stayed visible in all 20 comparisons. Ten paired Q checks passed. Thirteen panels got shorter and seven retained their height. The first attempt added a line at 120%. Removing the repeated return instruction and displaying sub-minute crossings in seconds recovered the space.

**Fresh readings** · Each Astra 6.3 reader saw one new frame without the proposed wording or an explanation of the times.

- [1440×900 at 120%](evidence/exit-reasons/1440-Lark-late.jpg) · Chose East. Identified crossing traffic, the 12-second hold, the 06:30–06:35 closure and Bergen in West. Asked whether holding requires stopping and whether the dashed route steers automatically.
- [1920×1080 at 100%](evidence/exit-reasons/1920-Lark-late.jpg) · Chose East. Identified all three durations and the uninterrupted hold. Wanted an arrival estimate before the reservation.

Both read the compact 12 s as a possible deadline until they read Orders. Both asked about the consequence of missing Lark. Human comprehension remains untested.
