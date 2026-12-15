# Sea Power study · What does the player know, and what can wait?

**Keep the player in command of one submarine. Give the surrounding world independent priorities and make the player decide which reports deserve attention.** The single battle roster already tells much of the story. It offers little reason to revise an interpretation of another ship’s activity.

**Follow-up in 0.115.** [A live delay and appointment](consequence.md) now exercise one part of the proposal below. The report follows the current public state. It still lacks a history of revised estimates and player acknowledgments. The comparison table describes the original 0.51 baseline.

## Sources and limits

I read the supplied PDF of [Stormbirds’ 9 November 2024 hands-on](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/) and inspected rendered pp. 4, 8 and 9. Page numbers refer to that 27-page printout. Page 3 explicitly describes a preview. Author impressions reflect one player’s experience. Stills establish layouts. They leave responsiveness and preferences unmeasured. The [Steam listing](https://store.steampowered.com/app/1286220/Sea_Power__Naval_Combat_in_the_Missile_Age/) returned HTTP 403. Current release details and gameplay remain unverified. Treat the mod screenshots in the [earlier image study](../SEA_VISUALS.md) separately.

I inspected the 0.51 working tree and earlier desktop captures. No paired gameplay evaluation took place. The following experiments are original proposals.

## Comparison by decision

| Decision | Reference evidence | Abyss gap | First experiment |
|---|---|---|---|
| Can I rely on this report? | The reviewer treats incomplete knowledge as a source of tension, pp. 5–7. | [Single battle](../../planner.js) builds a [named roster with full confidence](../../breakwater.js#L50). [Patrol](../../sim.js#L243) already has changing confidence. | Stage a civilian delay with an initial report, contradictory update and correction. Let players pin a report or revise their trip. Mark stale reports everywhere. |
| Should I watch the chart or inspect the world? | Page 4 combines an exterior with a chart roughly half its width and height. Page 9 uses a chart roughly a quarter of each dimension beside a reference window. | Abyss has [an inset](../evidence/core48/paired/inset.png), [paired framing](../evidence/core48/paired/tracked-120.png) and a [full chart](../evidence/core49/chart.png). Selection, camera and current event can refer to three different subjects. | Give every view a persistent short subject identifier. Pin a report and restore prior framing after inspection. Try a still portrait before paying for a second live render. |
| What can this crew do right now? | The author praises a linked encyclopedia on p. 9. Page 4 describes map, contextual and menu actions. | [Historical profiles](../../main.js#L736), [crew condition](../../damage-sheet.js) and [live roster](../../theatre-ui.js) are separate destinations. | Offer a contextual inspector at selection. Separate last reported facts, reference material and available jobs. Explain disabled actions. Link the relevant crew room and preserve the return path. |
| Delegate or intervene? | Page 4 describes management at several levels. Pages 8–9 describe a steep rise in knowledge demands. | [Combat watch](../../combat-watch.js) offers delegation. [Convoy members](../../convoy.js) adjust pace and [Tern](../../crossing.js#L67) chooses a passage once. Decisions rarely develop across reversals. | Give civilian groups a destination, delay tolerance and reason to wait, separate or rejoin. Give crews an explicit priority, current job and reason to request intervention. |
| When should time slow? | Page 6 describes long transits, high acceleration and situational limits. | [Abyss](../../main.js) already has 32×, Next event, automatic stops and 1× handoffs. Routine and urgent updates can both interrupt travel. | Distinguish routine, advisory and decision reports. Allow interruption preferences. Show why time changed and preserve manual pause. Measure waiting and missed decisions before raising the speed ceiling. |
| Why did the world change? | Pages 10–12 praise moving details and aftermath despite uneven textures. Page 8 shows a bright broken surface above a darker hull. Page 13 credits voice and changing music but flags repetition. | [Water and hull review](../MODEL_REVIEW.md), [audio](../../sound.js) and [review frames](../../review.js#L18) show groundwork. Debrief samples own-ship and selected public events, missing the chain of changing reports and responses. | Use a common event identity for the log, optional spoken line, observed animation and debrief. Start with a machinery interruption, a slowed ship and a schedule change. Keep unknown causes unknown. |

## Test one encounter before expanding scope

Use the current Open ocean Bergen incident as a control. Compare three seeded variations with the same map, weather, interface scale and time budget.

1. The convoy is on schedule. A revised arrival estimate arrives without a confirmed cause. The player can inspect it, pin the transit or continue watching the crew.
2. In one variation the delay clears, in another the group waits, and in a third one vessel continues alone. The watch identifies what changed. The player chooses to maintain course, wait or switch passages. Keep the prior plan visible until a choice is made.
3. Route choice changes arrival slack and available time for crew work. The debrief shows what the watch knew at each decision and the eventual outcome. Save before revision and reload to test continuity.

Use one player-visible report with stable subject, issue time, revision, source, status and known facts. Feed the chart, list, [camera](../../ocean.js#L880), audio and [replay](../../single-check.js). A withheld fact must stay absent from profiles, tooltips, model detail and the review until disclosed. A hidden schedule must never silently supply a precise public ETA.

## Proposed gates

- Two hidden continuations with identical public histories produce identical visible information until the first differing report. Reopen a checkpoint on either side of an update. Require no lost, duplicate or prematurely disclosed report.
- At 1280 × 720 and 1920 × 1080, test ten new players muted. At least eight should identify the delayed vessel, distinguish the latest estimate and explain why time stopped. Score each question separately.
- Across 30 held-out seeds compare always waiting, fixed route and reacting to revisions. Reject designs where the same fixed policy wins every case. Check for unavoidable failures.
- Compare anonymous recordings matched for viewport, pace, situation and task. Ask which makes changes clearer. Permit ties. Log misidentifications. Measure frame intervals with the inspector open and closed on the target Mac.

Avoid copying the entire fleet hierarchy, defaulting to numerous floating windows, accelerating through empty gameplay or letting music reveal facts withheld by the watch. Leave campaign scope and scenario editors until the encounter works repeatedly. The preview’s dates on pp. 13–14 were historical plans only.

## Inspector copy for the first trial

Selecting a row inspects it and leaves the camera alone. **Show on chart** recentres the map. **Follow Bergen** changes the camera and shows a persistent **Following Bergen** label even if another row is selected. **Return to previous view** restores framing. Closing the inspector leaves the camera where the player put it. This is an original interaction proposal inspired by the simultaneous map and reference view on p. 9.

Keep the header constant across all three revisions. Show **Bergen · G2**, its civilian role, the report time and age, then one sentence on what changed. Place the previous report behind a disclosure. Only show revised times if the watch has received an estimate.

| State | Headline | Explanation |
|---|---|---|
| Delay clears | **Back on schedule** | Bergen has regained pace. The convoy expects to arrive on time. |
| Group waits | **Convoy delayed** | Fjord and Puffin are waiting for Bergen. Revised arrival [time], [minutes] later than planned. |
| Group splits | **Fjord continues alone** | Puffin is staying with Bergen. Fjord expects to arrive at [time]. Bergen’s arrival is uncertain. |

Check the [decision analysis](decisions.md) before balancing route costs. Use the [interface audit](interface.md) to place the inspector.
