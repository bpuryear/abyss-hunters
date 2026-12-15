# Contact history and return review · 0.167

In Open ocean, open **Contact log** after receiving a report. Use **Earlier** and **Later** to step between reports, drag the slider to any recorded second, or click a timestamp under a selected contact. **Now** restores the current roster. Closing the log preserves the original clock, camera and orders.

The [history view](evidence/core167/history/historical.jpg) limits the list and map to reports available at the chosen time. The same map scale is used throughout. Sable stays at its present location, marked **Sable now**. The log records snapshots, without filling gaps between reports. Each station shows its latest report for each contact as of the selected time. Switching to an earlier time can bring an expired entry back into view. Requests are disabled in history.

The first review called old reports “Just in” and showed a countdown. An independent reviewer flagged that this could imply a current contact. The final view uses the original report time and an absolute expiry time. [View current and expired reports together](evidence/core167/history/both.jpg).

## Patrol comparison

In a 1280 × 720 Chromium run, switch from East exit to West exit and advance without intervention. Both builds lost Sable to flooding at 14:15. The [previous summary](evidence/core167/before/end.jpg) labelled the patrol East exit while recording West exit, then displayed instructions for a different assignment. The [revised summary](evidence/core167/late/end.jpg) names West exit throughout. The [previous forecast](evidence/core167/before/late.jpg) blamed speed when the projection stopped early. The [new forecast](evidence/core167/late/late.jpg) identifies flooding risk. Exit comparisons omit predicted completion times while the objective remains unfinished. The audit covered a loss. A victory was not demonstrated.

## Reproduce

Run npm test, npm run build, npm run offline and node tools/standalone.js first. The browser runs use a controlled clock and Chromium. The baseline can be repeated with BUILD=../Abyss-0.166.0.html OUT=docs/evidence/core167/before node tools/late167.mjs.

| Command | Evidence |
|---|---|
| node tools/history167.mjs | [Earlier, keyboard navigation, report selection, Now and unchanged patrol time](evidence/core167/history/report.json) |
| node tools/late167.mjs | [Exit switch and final review](evidence/core167/late/report.json) |
| node tools/archive167.mjs | [Synthetic 64-report panel at 1152 × 720](evidence/core167/archive/report.json) |
| node tools/replay167.mjs | [24 simulated patrols, 96 exact save checks and 24 retries](evidence/core167/replay.json) |
| OUT=docs/evidence/core167/log node tools/log166.mjs | [Request and expiry](evidence/core167/log/report.json) |
| OUT=docs/evidence/core167/words node tools/wording166.mjs | [Opening terminology](evidence/core167/words/report.json) |

The 21,560 simulated seconds span multiple independent patrols in one Node process. They do not establish extended graphical stability, player comprehension, competitor parity or target Mac frame rate.
