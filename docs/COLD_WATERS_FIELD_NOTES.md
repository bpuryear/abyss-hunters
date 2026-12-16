# Cold Waters field notes · What can I do next?

**Design handoff for [roadmap #1](https://github.com/bpuryear/abyss-hunters/issues/1) and [research #8](https://github.com/bpuryear/abyss-hunters/issues/8)** · Abyss Hunters 0.220 at [36b2369](https://github.com/bpuryear/abyss-hunters/tree/36b2369c908e9ee305b84dc6be4d44a4f79f9519).

Start with a returning player. They remember choosing West. The title screen mentions only East. Should they continue? A question the commentator raised between episodes led to a reproducible ambiguity in our own game. [Try four saves](#four-saves). Then follow the same decision through the [screen inventory](#screen-inventory), [chart and exterior](#chart-and-exterior), [aftermath](#aftermath), and [next patrol](#next-patrol). The [delivery plan](#delivery-plan) identifies what to build first.

## Evidence and limits

Six independent passes covered interface, controls, motion, art, patrol loops and critique. A separate survey sampled the three supplied 1280 × 720 recordings over 93m 17s. We revisited transitions at higher frequency, read selected labels at source size and checked short audio passages. Time links point to the corresponding video IDs. All observations come from the uploads. No reference footage, audio or artwork is distributed here.

One commentator, one campaign, unknown build and edits. A visible option establishes an affordance. A later image establishes what appeared next. Neither proves a key binding, an invisible rule, a particular input or how long a screen must stay open. Quoted labels below are short excerpts. Interface proposals, illustrative copy and acceptance thresholds are ours.

## Four saves

**Reference.** Compare [E2 24:48](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1488s) with [E3 00:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=0s). Same vessel, Norwegian Sea, 27 December 1984 at 0200, same four rows. The weather changes from “Scattered, light breeze” to “Clear, strong breeze” and the vessel readouts differ. At [E3 00:06–00:30](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=6s) the commentator describes reloading an autosave, briefly returning to the strategic map and being unsure whether this is the same encounter. The reload is offscreen. A different encounter is plausible. The useful question is whether the player knows *where the continuation begins*.

**Verified in Abyss.** Run each case independently. With no work pending, Continue names the selected exit. With a report pending, the entire visible title text matches across two different exits. Both show “Report in 12s” and “East closes in 13:30 · Chart paused · Space to resume”. On Continue the correct exit appears in both paused charts. East's closing time is accurate. Its prominence makes it the only named exit on the busy West preview.

| Seed 7 · manual · 00:00 | Title status | After Continue |
|---|---|---|
| East | Assignment due 22:00 · East exit | East exit · 6.39 km |
| West | Assignment due 22:00 · West exit | West exit · 7.81 km |
| East + pending report | Report in 12s | East exit · 6.39 km |
| West + pending report | Report in 12s | West exit · 7.81 km |

[Resume summary](../resume-brief.js#L25-L36) gives jobs precedence over the assignment line. [Title screen](../main.js#L186-L199) uses that summary. [Concurrent work tests](../busy202.test.js) protect the next job and the standing order. [Inspection recovery](../inspection-save157.test.js#L35-L48) already distinguishes different journals. **This is a preview problem. All four restores preserved the selected exit.**

<details>
<summary>Reproduce with the exact four 0.220 journals</summary>

Build the pinned revision with `npm run build` and `npm run offline`. As in [the quiet chart harness](../tools/quiet210.mjs), serve dist/Abyss.html in an isolated Chromium context at 1280 × 720. Use a fresh empty profile per row. Before navigation set `abyss.single.1` in localStorage to one literal line below. Never overwrite a player's profile. Hover Continue battle, compare `#home` innerText, activate once and inspect the visible exit and pause state. The rows use the same base journal, with accepted selectExit and/or survey orders recorded via [the game serializer](../single-check.js).

```text
[99,7,0,[[0,"ocean204-2",0,"manual"]],847703655]
[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"selectExit",null]],2513453530]
[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"survey","Visual"]],3546512655]
[99,7,0,[[0,"ocean204-2",0,"manual"],[0,"selectExit",null],[0,"survey","Visual"]],2940901174]
```

</details>

**Proposed copy for the fourth row**

```text
Sable · Norwegian Sea · 00:00 elapsed · Paused
West selected · Report in 12s
East closes in 13:30
[Continue to chart]
```

Keep existing standing orders visible. Pair the public goal with the next job. Keep traffic notices separate, preserve any explicit booking, and distinguish “selected” from “booked”. Check the longest three-job case at enlarged text. If adding the goal crowds out a due time or the stopped order, put the goal by the location instead. Require a named exit in all four previews and a matching paused chart. No change to save format or simulation. If future campaigns restore an earlier checkpoint, label its place and date before loading.

## Screen inventory

Read each row across. The third column records the observed path. Unchosen branches remain open research questions.

| Screen and cue | Visible choices or fields | What follows in the recording |
|---|---|---|
| [E1 00:54](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=54s) · New Campaign | North Atlantic 1984 highlighted, 1968 also listed. Back / Load / Start. A short scenario description changes the meaning of the year. | [E1 01:06](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=66s) separates Save File Name from Commander Name. Back / Start remain. No load demonstrated here. |
| [E1 01:09–01:15](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=69s) · Select Vessel | Arrows, Back / Random / Accept. Scrollable notes beside a large model. | Text moves while the model stays legible. News pages follow. The recording cannot establish selection odds or career eligibility. |
| [E1 04:29–05:00](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=269s) · Mission Orders | Dated, numbered message. At 05:00 seven wrapped situation lines and a one-line primary objective, excluding metadata and headings. Continue at lower left. | [E1 05:01](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=301s) replaces prose with two readiness values and three actions over the same harbor. |
| [E1 05:01–05:04](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=301s) · Docked | “Fully stocked” and “All systems operational”. “Cast Off, Anchors Aweigh!”, “Rearm and Repair”, “Review Orders”. | At 05:02.0/.2/.4/.6 the second row goes gray, red, green, gray. The lower-right detail appears and stays when the pointer moves away. Inspection can coexist with the decision list. |
| [E2 21:16–21:20](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1276s) · At sea | Orders give way to “Proceeding on course”, two columns of facts, then “Continue On Course”, “XO: Status Report”, “Review Orders”. | A lower-right detail pane appears while all three rows remain visible. The background and date persist. |
| [E2 22:16–22:21](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1336s) · Strategic map | “Brief”, “Labels”, “Menu” beside a dated clock. | The clock changes from 1200 to 1600 on 24 December. No specific acceleration factor or effect of opening Menu established. |
| [E3 00:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=0s) · New encounter | A value-bearing “Close To” row, “All hands man Battlestations”, then the same status and orders rows. Two groups of three facts under the crew report and local conditions. | Exterior at [E3 01:20](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=80s), full chart at [E3 01:21](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=81s). We cannot attribute the result to a particular row from the endpoints alone. |
| [E3 01:38](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=98s) and [E3 08:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=480s) · Local chart | “Conditions”, “Signature”, “Stores”, “Damage Control” share one tab strip. The lower-left readout names the selected item. | Different active tabs occupy the same rectangle. At 08:00 the selected S7 appears both in the readout and detail view. |
| [E1 27:59](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1679s) and [E3 36:46](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2206s) · Exit | Crew readiness sentence, four green checks including “No flooding”, red “Abandon Ship”, “Options”, separated “Leave Combat”, Back. | [E3 36:47](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2207s) shows a report. The pointer passed Options. Hover is weak evidence of intent. Neither the destructive action nor Back is demonstrated here. |
| [E3 36:50–38:34](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2210s) · Review | Report, mission update, citation, newspaper and orders each have their own reading surface. Orders distinguish primary and secondary objectives, explicitly marking the latter “None”. | Continue shifts between bottom right and bottom left. The briefing scrolls. The strategic map is back at [E3 38:56](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2336s). |

**Design inference.** The most reusable control is the one that stays available while the primary decision changes. In Abyss, keep “Review orders” and “Boat status” in predictable positions. Give the first row to “Return to chart”, “Continue patrol” or “Review departure” as appropriate. Reviewing a forecast, report or service estimate must leave the underlying decision open. Keep an explicit time state visible. Show keyboard focus, hover and expanded state with separate shapes. Restore focus to the invoking row on Escape. Test a held Enter across a page transition and require one advance. Keep destructive actions outside that path.

## Chart and exterior

### Which surface carries the play?

Sample at 00:15, then every 30 seconds to the end of each upload. Classify the dominant surface. P covers menus, briefing, dock, news and reports even over a live-looking backdrop. S is the strategic atlas, C the local plot, E an exterior and v a circular sea view. An inset stays in its parent's category. The last column counts consecutive samples where one is C and the other E or v, within episodes only.

| Episode | Samples | P | S | C | E | v | Chart ↔ scene pairs |
|---|---:|---:|---:|---:|---:|---:|---:|
| [E1 00:15](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=15s) · USS Los Angeles | 58 | 13 | 4 | 10 | 31 | 0 | 9 |
| [E2 00:15](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=15s) · Fleet Tender Raid | 50 | 12 | 7 | 17 | 14 | 0 | 10 |
| [E3 00:15](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=15s) · Eight Contacts | 79 | 7 | 1 | 45 | 19 | 7 | 17 |
| All | 187 | 32 | 12 | 72 | 64 | 7 | 36 |

```text
E1  PPPPPPPPPP PSSPPCCCCC EEEEECEEEE EEEECEEEEE EEECCEEECE EEEEEESS
E2  SSSSPCEECC CCCCCECCCE ECCCEEEEEE CEEECCPPPP PPPPSSPSPP
E3  PPPCCCCCCC CCCCCCCCEC EECCEECCCC CCCCCCECEE EEEEECCCCE CCCCCCvvvC EEEvvvvECC CCCEPPPPS
```

Ten letters span five minutes. The 72 chart and 71 scene samples are almost evenly split in aggregate. Optimizing for that average would miss how differently episodes 1 and 3 play. Short interruptions can disappear entirely. For instance [E1 27:59–28:12](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1679s) falls between two samples. These are sampled surfaces, with no estimate of exact switches, intentional inputs or player preference.

### What occupies the screen?

- **Quiet to busy.** [E1 07:30](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=450s) shows one central name, three columns of six short rows at lower left, four tabs over one lower-right pane and two messages. At [E1 12:30](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=750s) an inset joins the left block. Approximate corner bounds of 220 × 75 and 345 × 232 cover about 10.5% of the chart frame, increasing to about 14% with the inset. This excludes labels, messages and compass. [E2 16:40](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1000s) adds a nine-row meter at upper left. A rigid two-corner rule would lose useful states.
- **Moving labels.** [E3 06:40](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=400s) shows S2 and S8 overlapping. At [E3 07:38](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=458s) the baselines separate at the same indicated scale but a stroke crosses S2. At [E3 08:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=480s) six of eight pink names occupy roughly 205 × 115 pixels. Much of the ocean is blank. A global text budget misses this local failure.
- **Zoom.** [E3 01:32–01:37](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=92s) shows successive scale indicators of 2, 8, 32, 1, 4 and 2. The boat marker leaves the visible area and returns. [E3 01:38](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=98s) opens a pane. Retain free inspection and the existing Center on Sable action. Avoid snapping back when a panel opens.
- **Changing views.** [E1 07:26–07:27](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=446s) and [E3 01:20–01:21](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=80s) replace the inset with a large plot. In reverse at [E3 17:58–18:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1078s) the plot gives way to a burning silhouette, then an underwater view. The right pane persists through the first cut. The left readout moves **up** about 156 pixels. A label clips at the inset edge. At [E3 20:00](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1200s) there are five feed lines, including multiple crew acknowledgments, while inset names run into the readout.
- **Reading time.** [E1 22:30](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1350s) and [E1 25:00](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1500s) retain a pale damage pane with 13 callouts and one hull summary. Five messages including fading ones become zero. [E2 20:00](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1200s) devotes about 36% of the width to a newspaper with a two-word headline, picture and roughly 11 + 5 lines of text. Preserve room for considered reading when the player asks for it.

### Our build at the same resolution

Fresh offline runs in Chromium 156 at 1280 × 720, paused after restoration. [Reproduce the counts](../tools/quiet210.mjs) with `OUT=results/quiet node tools/quiet210.mjs`. The script counts rendered DOM tokens containing letters or digits and excludes canvas, including map labels. The video observations count rendered rows and bounding rectangles. **No word-count ratio between games is justified.**

| Abyss 0.220 | Chart | Sidebar folded | Exterior | Helm portion of full chart |
|---|---:|---:|---:|---:|
| Quiet | 177 | 148 | 115 | 80 |
| Repair | 201 | 156 | 126 | 79 |
| Assignment expired | 189 | 159 | 129 | 80 |

Folding the quiet sidebar saves 29 tokens. The helm alone accounts for 80 of 177, including scale ticks and compass letters. A raw cut could remove useful landmarks. During repair, “Repair 60s”, “Crew 60s”, “Set 0 kn Repair 60s” and “Repairing 60 s” appear in different regions. The sidebar also reports an engine lock. A timer by a disabled control explains why the order is unavailable. Repetition in a general summary deserves a comparison.

**Candidate layout for the same busy state** · Illustrative text, with no new gameplay rules.

```text
CHART   Exterior    06:55 / 22:00 · PAUSED    Report in 12s    Orders
┌─────────────────────────────────────────┬───────────────────────────┐
│                                         │ Boat status               │
│       selected name ─ ○                 │ Leak contained            │
│                  ○  ○                   │ Drive limited             │
│                                         │ Workshop · 45s            │
│  Center on Sable                        │ [Details]    [Watch log]  │
└─────────────────────────────────────────┴───────────────────────────┘
Actual 9 kn    Ordered 0 kn · Repair 60s    Stay stopped on completion
```

Compare the existing compact helm with a version that collapses repeated summaries and keeps actual vs ordered values, units, disabled reasons, pending work and direct controls. Show only the latest distinct routine change above the detail pane. Give simultaneous urgent events separate entries and preserve chronological history. Keep the current keyboard shortcuts discoverable. Confirm the report and the workshop still read as different deadlines.

**Interaction test.** Replay eight labeled fictional vessels, with two crossing at fixed zoom and five new messages. Compare all names against stable marks with an edge-safe selected name and expandable cluster list. Offset the text only. Reserve its bounds against linework and keep marker positions exact. Test at 100%, 125% and 150% text size. Use pointer and keyboard. Inspect a forecast, switch to exterior, open status and return. Check identity, tab, scale, keyboard focus, pending order and clock. Count overlaps, label flips, wrong selections and seconds to find the same item. Reject any obscured selection, order change or lost urgent event. Keep all names available if a compact cluster slows reacquisition.

**Existing controls to preserve.** In [the 0.220 flow](../tools/linked220.mjs) the graph and inset share a forecast cursor. A fresh run reproduced +0:35 under the pointer and +0:36 after keyboard movement. [The handoff](PROFILE220.md) documents ambiguity at crossings. Use the graph as a second route to the same selection. The quiet harness exercised O for sidebar and V for view, with the paused clock and orders unchanged on return. These are Abyss bindings.

## Aftermath

### Motion and art observations

| Source samples | What stays legible | Original production test |
|---|---|---|
| [E1 04:52–05:08](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=292s) | A converging quay, figures, truck, cranes, distant snow and a moored hull survive the switch from orders to port. | Build one exterior with foreground scale props, a working middle distance and distant terrain. Change daylight and occupied berths on return. Ask which vessel is largest before showing dimensions. |
| [E2 00:00](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=0s) and [E3 06:35](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=395s) | Pale atlas with curved grid and named seas versus a dark square plot. | Use different typography, shore treatment and time labels for regional and local views. Keep selected voyage identity across the transition. |
| [E2 11:00–11:06](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=660s) and [E2 12:15–12:39](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=735s) | Horizon, underwater light, then horizon again. Later a streak of reflected light crosses the dark hull. In the close view part of the silhouette falls behind the bottom panels. | Compose with the **actual** corner panels enabled. Check a slow camera orbit with changing surface light and foam remaining in world space. |
| [E1 24:40–25:10](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1480s) | A steep dark shape nearly disappears except for bubbles. A second, horizontal shape and a blue gap make the lean readable at 25:00. | Compare a wide aftermath with a tight crop in grayscale. Keep a horizon or other stable reference, backlight and negative space before adding mesh detail. |
| [E3 16:39](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=999s) and [E3 19:59](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1199s) | In one view a plume dominates. In another a broadside spans about one sixth of the frame. | Compare near, ordinary and distant framing of the **same** asset. Check [convoy exteriors](CONVOY216.md) and proposed spray and plume work in #53 and #55. The footage shows different shots, so apparent width is no scale calibration. |
| [E3 31:27–31:38](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1887s) and [E3 33:08–33:32](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1988s) | A crest fills a dark circular view. Later white foam, pale numerals and a clear skyline distinguish a hull before the plot returns. | Stabilize the camera independently of the water in reduced-motion mode. Check horizon, outline and UI at night with sound muted. |

### Two effects, two different readings

**Close, [E2 12:10–12:11.40](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=730s).** In 5 Hz samples the hull sits unevenly. Orange glow at 12:10.60 gives way to a white ring, separate splashes and sparks at 12:10.80. At 12:11.20 glare obscures much of the hull. At 12:11.40 the frame shows open water and a marker. A spectacular peak can erase the very change the player wanted to see.

**Wide, [E3 19:37–19:43](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=1177s).** A small light at 19:37.50 brightens at .75. A ring and splash columns are distinct by 19:38.50. The orange cloud separates from a smaller fire by 19:39.50. Foam and smoke outlast peak light, then open sea and an underwater silhouette follow. [E3 34:09–34:13](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2049s) gives a quieter example where a warm point fades before a white column. Shot distance, lighting and subject all vary. The footage cannot isolate which factor helped.

**Experiment for #22 and #38.** Use one authored fictional public event per comparison. Run it on chart only, with an optional wide shot, with a close shot, and with a cut back during peak light. Repeat muted and with bloom and shake off. Compare stills at peak, three seconds later and on returning to the plot. Preserve the player's camera choice. Use a simple caption and an explicit return action. Do not reveal unseen actors or imply success from a spectacular image.

| Fictional event | First public moment | While the crew works | Later reason to stay or return |
|---|---|---|---|
| Torpedo event · #22 | Underwater motion passes through a shaft of light. The original hull stays in frame. | “Watch 14 · Outcome pending”. Let a second unrelated civilian update arrive. No rhythm prompt or forced cut. | The Watch records a confirmed change or leaves the outcome unresolved. A depleted reserve affects how long the captain wants to stay out. |
| Vertical-launch event · #38 | Wide exterior with a reflection on the sea, a vertical streak and a receding plume. A separate compact VLS capacity readout changes once. | “North Quay · Report pending”. Keep the story objective separate from the item currently being inspected. | A dated dispatch can revise the local situation. At port show the time cost of restoring capacity alongside the option to depart now. |

These are original staging ideas. The sampled footage does **not** verify a VLS sequence. Keep that experiment distinct. Require the same public history, resource change, independent traffic progress and pending state across all views and same-build restores. Reject any variant that gives earlier knowledge, repeats an event on reload, or makes a player mistake a flash for confirmation.

### What did the crew fix?

[E1 22:04–22:09](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1324s) moves from Conditions to Damage Control. A tool symbol and “Hull 92%” appear. The commentator asks whether anything is critical and identifies flooding. The pane survives chart and exterior views at [E1 22:14](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1334s) and [E1 22:40](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1360s). At [E1 27:58](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1678s) the hull still reads 92%. A second later the exit sheet says “No flooding”. [E2 18:00](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1080s) again shows 92%, while [E2 18:10](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1090s) reports no systems damage. These statements answer different questions.

At [E2 23:20](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1400s) port shows five hours, “Reloads available” and “All systems operational”. At [E2 23:30](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1410s) the counter shows six hours, then eleven at [E2 23:40](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1420s) with the hull at 100%. In the audio at [E2 23:27–23:41](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1407s) the commentator worries about passing time and asks whether repairs happened. The speaker concludes they happened automatically. No sample isolates the precise cause or the cost of a particular job.

**Revision after critique.** A green readiness label cannot explain what changed. Pair an event with a remaining restriction. Try “Leak sealed · Drive still limited” alongside an independent exit decision. At port use “Hull restored at 18:40 · Service complete” only when the game has that record. Existing [wear](GROUNDING213.md), [containment](CONTAINMENT214.md) and [repair continuity](REPAIR211.md) already model different aspects. A steady water level can still mean active pumping. Preserve that distinction in the report.

Test fresh damage, a leak held steady by pumps, a sealed leak with a visible dent and completed service. Compare authored shape changes with a bounded soft-body prototype using the same public state. Hide particles for one pass. Ask whether the condition is worsening, whether departure is available and what service would still buy. Measure accuracy at normal distance, frame time and memory across several hulls. Keep the simpler approach if extra motion hurts readability or fails to improve recognition. The recorded silhouette alone provides no evidence of a particular physics technique.

## Next patrol

**Short loop.** Inspect an item, read a crew update, change view, recover the same item and decide whether the new information changes the plan. A report has to survive an exciting cut. Acknowledging it should never advance the simulation by accident.

**Encounter loop.** At [E1 28:04](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1684s) a report precedes an [E1 28:12](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1692s) message crediting a good result outside the assignment. The map returns at [E1 28:16](https://www.youtube.com/watch?v=Fz9-fw4uyWc&t=1696s). At [E2 18:10](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1090s) the report has four result rows over mostly empty water. [E3 36:45–36:55](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2205s) keeps fire, flag and smoke behind the menu and an eight-row report. Three rows repeat the same type name. Use a distinct public identity for each entry. Offer a timestamped moment the player actually saw, with an original neutral illustration when there is no meaningful frame. Label it as a memory. Never use an unseen viewpoint as proof.

**Career loop.** [E2 18:25](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1105s) mission update → [E2 18:43](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1123s) named citation → [E2 19:37](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1177s) newspaper → [E2 20:49](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1249s) orders → [E2 22:02](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1322s) regional losses. At [E2 23:05](https://www.youtube.com/watch?v=7XfpyI5qEcg&t=1385s) “Achievements to Date” ties the commander and boat to three days, one completed mission, six total sunk and 53,055 tonnage. Land strikes and insertions have separate counts. “Patrol Outcome” has its own paragraph. Success at sea can coexist with losses elsewhere. [E3 37:00–38:17](https://www.youtube.com/watch?v=e3VSjVYKJyI&t=2220s) repeats the broad pattern with a different award and “Iceland Defended”. Sequence alone cannot establish causality.

**Abyss proposal.** Offer one concise return to the chart and a complete, reopenable record. Keep encounter facts, assignment judgment, captain totals and independently sourced world news distinct. For example, “Two vessels reached harbor · Assignment still open · Career credit pending · Elsewhere, the ferry is delayed”. Link any claim of player impact to the public event that supports it. From a saved chart, reopen the report twice. Verify no duplicate tonnage, coastal credit, award or news. Later, show the projected departure time beside service options and compare it with independent schedules such as [the terminal queue](TERMINAL212.md). Preserve automatic crew work, the named captain and a long voyage across sessions.

## Delivery plan

Use the same public scenario state across comparisons. Build reusable behavior in the sandbox. The issue numbers below refer to [Abyss Hunters](https://github.com/bpuryear/abyss-hunters/issues).

| Order | Owner threads | Smallest reviewable change | Reject or revise when |
|---|---|---|---|
| 1 · Resume | #6, #2 | Name the selected exit alongside a pending report on Continue. Compare the four journals above and the existing three-job case. | Any preview confuses selection with booking, conceals the next job or differs from the paused chart. |
| 2 · Read and inspect | #2, #3, #4 | One moving eight-item chart with a focusable list and collision handling. Test repeated view changes, enlarged text and two independently arriving updates. | Selection is obscured, the plot moves unexpectedly, a vital notice vanishes or inspection changes an order. |
| 3 · Combat and survival alongside UI | #22, #37, #38 | Reuse that chart for the two separately staged fictional events. Carry one damaged hull through containment, a save, a return decision and review. | The optional view changes a fact, effects hide a lasting condition, or an observer cannot distinguish a sealed leak from a boat restored to full service. |
| 4 · Living sandbox | #3, #4, #6 | Repeat at night with a moving civilian group, an independent delay, time compression, interruption and a port forecast. Keep a public explanation available. | Every change is attributed to the captain, the world depends on the active camera, or the next departure cost is unclear. |
| Later · Career payoff | #5, #9 | After the sandbox test, connect two patrols with an off-assignment gain and a setback elsewhere. Test the short summary and full retrospective. | Review is mandatory on every load, totals duplicate, or the player cannot distinguish personal credit from world news. |

**How to review.** Alternate which variant people see first. Capture first answers before explaining the UI. Record time to reacquire, incorrect selections, missed warnings, mistaken confirmations and the player's own account of what carried over. Repeat with sound off and reduced motion. Require zero state divergence in the matched replay. A slower or less accurate redesign goes back for another pass even if it contains fewer words.

**Open evidence.** No human comparison has been run in Abyss. No conclusion about hardware performance, interior spaces, hidden AI rules, control bindings in the reference, promotion rules or simulation fidelity follows from these samples. The next study should test whether a player can explain the pending job and selected exit from the new preview, then recognize a held leak versus a sealed one after a camera interruption.
