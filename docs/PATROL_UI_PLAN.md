# A clearer patrol interface

**Recommendation for #2** · Keep the chart and sea visible. Give each live fact one reliable home. Let the captain open a detailed instrument, decision or history when needed. Start by fixing keyboard focus and preserving the corrected shortcut, then prove the layout on the busiest save before rolling it out.

[Try the chart study](examples/patrol-ui.html) · [Inspect the 0.203 baseline](evidence/ui203/busy-chart.jpg) · [Review three episodes](https://github.com/bpuryear/abyss-hunters/blob/8d5e7eab37f802308d009153365f2c3fcf908dc3/docs/COLD_WATERS_PLAYTHROUGH.md)

Open the HTML from a checkout. Toggle the original capture and proposed chart. Open the order, warning, return and Watch log. Try K and Escape. The sketch uses a fictional survey and a fixed clock. It omits live steering, chart tools, station controls and camera switches. Use it to critique hierarchy. Its word count would overstate the savings in a playable build.

![Proposed chart hierarchy with the current assignment and warning above the map, and helm and return below](evidence/ui203/proposed.jpg)

## How much reading does the game ask for?

The problem is most visible when work piles up. The 0.203 exterior grows from **86 to 160** text items between these two saves. In the busy view “Leaking” appears four times. The chart puts “Step 1 of 2” at top right and “Step 2” at the bottom. Both describe real stages. They compete for the same glance. Folding the sidebar still leaves more than 100 items.

| 1280 × 720 sample | Text items | What occupies the view |
|---|---:|---|
| Cold Waters · [1 at 24:19](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1459s) | ~50 | Exterior. Approximately 26 in the left readouts and 24 in tabs and diagram on the right. |
| Cold Waters · [2 at 13:13](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=793s) | ~77 | Exterior. Around 55 in the corners and 22 across five temporary messages. |
| Cold Waters · [3 at 08:20](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=500s) | ~61 | Chart. Around 27 left, 33 right and one scale unit. Six plotted names crowd together. |
| Abyss 0.203 · [Chart 02:40](evidence/ui203/regional-chart.jpg) / [06:55](evidence/ui203/busy-chart.jpg) | **153 / 161** | Top 13 / 21, chart tools and pause message 18 / 18, sidebar 59 / 61, return and event strip 18 / 18, helm 45 / 43. |
| Abyss · [Folded 02:40](evidence/ui203/regional-chartFolded.jpg) / [06:55](evidence/ui203/busy-chartFolded.jpg) | **109 / 116** | The summary replaces the sidebar. Most of the bottom UI remains. |
| Abyss · [Exterior 02:40](evidence/ui203/regional-exterior.jpg) / [06:55](evidence/ui203/busy-exterior.jpg) | **86 / 160** | The first has compact corners. In the second, full bars, hull diagram, inset and additional warnings compete with the scene. |

The six counts and groupings were identical when those same saves were restored in 0.204. In a separate [Long patrol](LONG204.md) save at 22:03, the [chart](evidence/ui204/expired-chart.jpg) has **148** items, [folded chart](evidence/ui204/expired-chartFolded.jpg) **109** and [exterior](evidence/ui204/expired-exterior.jpg) **85**. “Assignment expired” appears twice on the expanded chart and exterior. Keep “Free patrol” current and put the dated expiry in history after the initial notice. [All nine checks on 0.204](evidence/ui204/counts.json).

**Method and limits.** Count a whitespace-separated item containing a letter, including abbreviations, units, names and key hints. Exclude pure numbers, punctuation, icons, terrain and labels drawn into maps. Count repeated text each time. The Cold Waters estimates are hand counts from three uploaded frames. Small, faint labels make them approximate. The [Abyss counts](evidence/ui203/counts.json) use visible HTML text nodes and a center-point visibility check, excluding canvas, generated CSS text, form values and hidden help. Read-only overlays are included. This misses some text baked into artwork and can split text at markup boundaries. The underlying situations differ. Both Abyss saves are paused after Continue, adding nine items to the status message. This is a screen inventory, with no claim about player preference, time spent reading or general averages.

**Space is a separate issue.** At 720p the expanded Abyss chart stage is 976 × 510, about **54%** of the frame before floating controls. The folded stage is 1280 × 478, about **66%**. In episode 3 the two Cold Waters corner panels occupy about 10% of the frame combined (roughly 220 × 75 and 345 × 232). This footprint gives a rough comparison of the space reserved for instrument panels. Some reference type is tiny. Keep the open center and stable corners. Reject tiny lettering and unexplained abbreviations.

## First changes in the game

### 0 · Fix decisions that can surprise the player

- **Unexpected booking.** In [the busy case](evidence/core203/play/busy-comparison.jpg), open the pre-booking start 28 at 06:55 during repair. In Chromium at 1152 × 720 on both 0.203 and 0.204, Q focused Book. Enter immediately committed East, closed the dialog and changed both waits. The ordinary comparison focuses a heading. Give both paths neutral heading focus or focus Keep. Require deliberate navigation to Book. Verify Q then Enter, Space, Escape and repeated Q leave the booking, time, orders and history unchanged until explicit selection. Return focus to the opener or its visible replacement.
- **Shortcut regression check · fixed in [0.204](LONG204.md).** Book, save and Continue during that repair. In 0.203 the chart disabled Compare exits and Q opened nothing, yet Briefing said “Press Q to compare exits.” Continue to derive button, key handler, tooltip and briefing from shared availability. During repair show Port waits while eligible. After booking, say when changes return. Keep the receipt readable.
- **Hidden terms.** At [1152 × 720](evidence/core203/play/comparison.jpg) the 213 px high sticky footer cuts the explanation at “Stripes” before scrolling. The two [dialog texts](evidence/core203/play/report.json) contain 116 and 49 letter-bearing items respectively, including scrollable material. Put the comparison first. Measure actual footer height for scroll padding. Keep focus and the last line above it.

Example for the **unbooked** 02:40 state. This copy assumes the existing start 7 conditions.

```text
Compare exits                         Paused 02:40
                         Current       If booked
East · selected             210 s           90 s
West                         12 s          210 s

Offer ends at 06:00 or when Fjord arrives, whichever comes first.
Both waits become fixed. You can still change exits.
Current orders reach neither exit by 22:00.
[Keep plan]     [Select West]     [Book East]
```

Keep each route's qualified forecast available next to its row. Explain interruptions and the difference between arrival and a required stay in the expanded detail. During repair, omit Select and state the restriction. Do not promise a faster trip. [The paired starts](PORT203.md) show a 78 s loss in required wait on one and a 120 s gain on the other.

### 1 · One layout across chart, exterior and Continue

| Anchor | Visible at a glance | Open on demand |
|---|---|---|
| Top edge | Commanded boat, view switch, paused/running state, current speed of time, elapsed and remaining time with labels | Rates, next event, setup, help and saved sessions. Keep direct keys. |
| Upper left | One current order with progress. Identify the viewed subject separately when away from Sable. | Original dated brief, quantities with units, completed steps and outstanding obligations. |
| Upper right | One active exception with consequence and next change. Acknowledge without hiding unresolved trouble. | Systems, damage diagram, jobs and crew history. Preserve all three jobs on paused return. |
| Lower left | Heading, speed and depth with units. Show a differing order beside the actual value, manual or automatic state, locks and critical limits. | Expand existing direct controls in place. Keep keyboard input and an optional pinned panel. Clearly distinguish an unchanged value from a missing order. |
| Lower right | Selected return, fixed or estimated wait, blocking reason and relevant deadline. Reserve space for one latest meaningful change. | Comparison, dated receipt and alternative. An active station uses the same detail space. Keep the current order visible. |
| Center | Chart or exterior, selected name and scale. An optional inset in exterior respects the chosen subject. | Ruler, waypoint, camera and overlay options in a compact tool row. Preserve zoom, center, selection, camera and focus across round trips. |

**Remove repetition at the source.** Replace the lower phase label with “Return”. Keep destination on the map for location and in one return control for action. A receipt belongs in history. Merge the repeated healthy hull text and diagram into one accessible Systems control. When a leak begins, promote its practical effect once. At the locked control show the reason locally. Preserve the live warning until it clears. Never make a captain open a panel to learn that control is restricted.

**Busy mode** keeps the same anchors as a quiet watch. A new event updates one region. Avoid automatic expansion of every station. Keep critical notices persistent and ordinary reports dated in the log. On a quiet watch, let the scene stay quiet. No compulsory dismissal or timing task.

### 2 · Make the chart, exterior and reports work together

**Chart.** Draw selected name, own boat and immediate destination first. Give ordinary marks stable short identifiers when space is tight. Hide secondary lines before names, offset labels into empty space and mask lines behind text. Preserve selection through zoom. Full names must be available on focus, hover and click, including from a keyboard-accessible list. Test six similarly named ports from the [episode 3 crowding example](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=499s). Use distance units and one scale bar. Show when symbols are enlarged. A straight-line ruler, a forecast and a booked wait must each say what they measure.

**Exterior.** Start with the open center of [the existing compact view](evidence/ui203/regional-exterior.jpg). Use the same compact layout during repair. Keep a clear horizon, a recognizable shape through a camera change and an immediate return to the previous chart framing. When observing another vessel, distinguish “Viewing Fjord” from “Commanding Sable”. Preserve camera opt-out, manual helm, time and the next obligation. Never penalize looking away.

**Watch and stations.** At 1152 × 720 the independent review of the busy save found only two complete report rows beneath crew and depth history. Open on newest reports. Show time, speaker if relevant and what changed. Two events at the same time remain two entries. Put the graph and crew record behind named views. Preserve the difference between review time and the live paused clock. Keep station navigation and hotkeys reachable from the same strip across views. Show availability, the next change and the reason for an unavailable action. Archive repeated routine acknowledgments. Preserve exact receipts, old journals and the ability to inspect an event silently.

**Sound and copy.** Keep a brief attributed caption for a spoken report, accessible when muted. Group routine messages without discarding their history. Reserve interruption for a decision the player must make now. Use plain verbs for action, a noun for the object and a unit beside each quantity. Replace “Step 2” in the return strip with “Return · East”. Replace “Leaking / Leaking / Leaking” with “Leak · Speed limited” and a job time. Keep terms like Watch log and Compare exits identical in help, keys and titles. Never shorten a deadline into an unexplained number.

### 3 · Carry the same language beyond the helm

| Screen | First look | Details and acceptance check |
|---|---|---|
| Title and Continue | Saved sessions first. Boat, location, mode, elapsed time, latest change and whether play opens paused or live. | Distinguish Continue battle, Continue patrol and recovery of an older backup. Keep recovery warnings visible with the pointer parked elsewhere. Fresh starts remain a single action. |
| Scenario setup | Chart, region, assignment, Timed or Long patrol, clock limits and initial control state. | Group detailed settings under Advanced and separate Practice. Preserve choices and the final conditions summary. Compare [0.204 setup](evidence/core204/play/setup.jpg) with a first page that fits at 1152 × 720. No drilling through settings to discover a time limit. |
| Briefing and pause | Current obligation, place, time window, counts with labels, last commitment and next change. | Keep full dated orders one action away. Busy state has space for all three job times. A reservation cannot push the pause state off screen. Test keyboard, an older save and a backgrounded tab. |
| Local assignment ends | Change the task in place. Example at 22:03 in [Long patrol](LONG204.md) — “Free patrol · Assignment expired at 22:00 · 1 h 37 m 57 s left”. | Use **game time** on setup and return. The two-hour cap and 22-minute assignment have different meanings. Check one expiry in history, no assignment credit, and identical state after reload. Keep the short timed rules for existing saves. |
| Port and return | Before commitment show the two wait values, what is fixed, earliest cutoff, and what can still change. | A local reservation and a future docking visit are distinct decisions. For docking, preview elapsed time and the effect on every open assignment. State uncertainty explicitly. |
| Debrief and career | Boat returned, assignment result, personal record and verified wider change as separate answers. | Keep a brief homecoming, then offer review, retry or next patrol. Explain which modes count towards the service record. Later, connect a headline to a dated contribution. Test an independent event where the player receives no credit. |
| Settings and help | Interface size, high contrast, captions, motion, camera behavior and keyboard reference. | Preview changes over an actual busy chart. Persist per-player preferences independently of saves. Make a compact view reversible. Keep learning prompts contextual and dismissible. |

## Delivery order and checks

Use separate focused PRs. Each should pair before and after at the same viewport, state and time. Ask a reviewer to explain the screen before reading the proposed solution. Keep a record of missed information. A common set of current public facts should feed all surfaces. Avoid copying game rules into presentation, exposing hidden state or changing saved outcomes.

| Order | Owner and files to start with | Done when |
|---|---|---|
| P0 · Decision integrity | UI and keyboard owner · [dialog focus](../main.js#L756-L770), [port terms](../passage-review.js), [booking checks](../tools/booking203.mjs) | Neutral focus, working shortcuts, visible terms and explicit commit on ordinary, busy and restored cases. |
| P1 · Shared layout | UI owner · [shell](../index.html#L44-L177), [layout](../style.css), [orders](../theatre-ui.js), [return](../watch-line.js), [helm](../helm.css) | One task, one return summary, one warning and direct controls in all four view and workload combinations. Compare against current compact and folded layouts. |
| P2 · Chart and exterior | Chart and camera owners · [chart](../chart.js), [camera study](FRAME190.md), [scale](TRAVEL194.md) | Selected name stays readable, scale is understood, view changes preserve context, and busy work leaves the subject visible. |
| P2 · Reports and resume | History and save owners · [Watch](../watch-history.js), [recap](../resume-brief.js), [long patrol](../tools/patrol204.mjs) | Latest reports first. Simultaneous entries, pending and expired cases survive review, save and reload without clock drift or duplicated credit. |
| P3 · Entry, decisions and outcomes | Front end and playtest owners · [setup](../planner-ui.js), [review](../review.js), [port](PORT203.md) | New players can start, pause, restore, decline a booking and explain a result without assistance. Defer new campaign systems until the sandbox works. |

### Proposed thresholds for a first prototype

- Aim for **90 or fewer** standing text items on the expanded chart and **70 or fewer** in quiet exterior. Allow up to **110** during the busy restore. Target at least 75% of the frame for the chart stage at 1280 × 720. Measure obstructed content as well. A full-size canvas under opaque panels earns no credit. Count map collisions separately. Do not meet a target by moving words into canvas, reducing text size, hiding units or removing controls.
- Test at 1150, 1151, 1152, 1280, 1440 and 1920 px wide, including 720 px height. Compare 100% and 120% text sizes. Check actual glyph size where CSS uses pixels. Start at 16 px for body copy and 14 px for secondary labels. Use tabular numerals, stable widths, at least 4.5:1 contrast for ordinary text and 3:1 for control boundaries and focus against the immediate background. Supplement color with text or shape. Reflow details ahead of clipping. Require zero obscured controls, lost focus, stray shortcuts or horizontal overflow.
- **Human trial.** Ten new players, counterbalanced order. Give each a single five-second look, then hide the view. Ask “What are you doing now? What will happen next? Is the clock moving?” Repeat with the other layout on a comparable save. Separately ask them to find an older report, distinguish current from ordered speed, decline a booking and return to the previous view. Repeat muted and after a break. Record accuracy, time to first correct action, accidental commitments and missed warnings. Ask returning simulation players which instrument they had to reopen most often.
- Aim for at least eight of ten correctly naming the task, next change and clock state. Require zero accidental bookings. Reject a variant if warning recognition falls, the median routine task takes longer, or a player cannot retrieve a required detail. A ten-person screening test provides direction. A longer multi-save trial and target hardware measurements remain open.

### Reproduce the inventory

Run from the checkout with Chromium installed. Use CHROME to override the browser path. The inventory loads [the archived 0.203 saves](evidence/core203/play/report.json) and [0.204 free patrol](evidence/core204/play/report.json) into isolated browser contexts. It saves screenshots and text groups to results/patrol-text. Compare the screenshots as well as counts. Review any changed grouping, canvas labels and controls by eye.

```sh
npm run build
npm run offline
node tools/patrol-text.mjs
node tools/check-patrol-ui.mjs
```

The sketch checks switch between the capture and proposal, open each detail, verify Escape and focus return, and check marker overlap and width at five sizes. These checks establish basic behavior of the study. They cannot establish whether the proposed live game is easier to play.
