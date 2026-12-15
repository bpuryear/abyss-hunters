# Broken convoy · Bring Sable home

**Scenario setup → Broken convoy → Brief → Withdraw from Kelda…** The pause menu offers the same decision. Keep assignment is the default confirmation choice. Abandoning the assignment gives up mission credit immediately. The game pauses at 1× and preserves your helm orders. Reach either passage and complete its uninterrupted hold before the deadline. A missed deadline and a lost boat have separate records.

## A decision you can replay

In scenario 8, North with Auto helm, we restored the same version 16 journal at 08:00. The [old brief](../evidence/core146/old/brief.jpg) gives no way to leave the job. In the [new brief](../evidence/core146/new/brief.jpg), we opened [confirmation](../evidence/core146/new/confirm.jpg), cancelled, then confirmed via the pause menu. The [live chart](../evidence/core146/new/active.jpg) showed the passage requirement. Sable [returned at 10:56](../evidence/core146/new/returned.jpg) with the assignment forfeited.

Selecting the 08:00 withdrawal entry and **Retry before orders** restored the choice. Leaving the assignment open without further orders [lost the boat to flooding](../evidence/core146/new/lost.jpg), as in the [previous build](../evidence/core146/old/lost.jpg). The saved journal remained unchanged. Retry drops every order from that second onward.

An independent agent found the [first draft](../evidence/core146/first.jpg) ambiguous. The chart still marked Kelda as the objective, the log implied the helm had changed, and final water readings looked live. The revision clears the assignment diamond, preserves the selected row for inspection, identifies unchanged helm orders and labels sampled readings as recorded.

## What the choice changes

[32 fresh seeds on both routes](../evidence/core146/paired.json) gave 64 starts. Each used Auto helm, Standard supplies and one automatic crew patch. At 08:00 we cloned each state into three branches. We made no additional helm or crew changes. None of these policies attempted to complete the assignment. All 192 runs lost mission credit by design.

| Decision | Sable returned | Deadline missed with hull intact | Boat lost |
|---|---:|---:|---:|
| Withdraw at 08:00 | 29 | 5 | 30 |
| Withdraw at 16:00 if still afloat | 28 | 5 | 31 |
| Leave orders unchanged | 0 | 12 | 52 |

**Only one outcome changed between withdrawal times.** On North, scenario 1729832811 returned at 19:10 in the early branch. Both other branches lost Sable at 19:25. This comparison establishes the cost of waiting in that case. It does not measure optimal play or show a reason to delay withdrawal. The unchanged branch could never return without completing the assignment.

The [roadmap](brief.md) still needs independent group decisions, a verified full mission win and a case where remaining on assignment beats leaving. This release records boat survival in the debrief only. No campaign assets change.

## Reproduce

Run `npm test`, `npm run build`, `npm run offline` and `node tools/standalone.js`. [Regression tests](../../withdrawal146.test.js) cover zero-time and mid-session orders, legacy replay, malformed orders, cancellation by retry, both passages, timeout and boat loss. Run `node tools/return146.mjs` for the simulation study.

Run `node tools/withdraw146.mjs` for [1280 × 720](../evidence/core146/new/report.json), `WIDTH=1920 HEIGHT=1080 OUT=/tmp/wide146 node tools/withdraw146.mjs` for [1920 × 1080](../evidence/core146/large/report.json), and `BASELINE=1 node tools/withdraw146.mjs` with the previous standalone for [0.145](../evidence/core146/old/report.json). The Chromium checks use a controlled clock and prepared checkpoint. Human discovery, long-session stability and M2 frame rates remain unmeasured.
