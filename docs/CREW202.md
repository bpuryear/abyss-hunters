# A busy watch at 06:15

The [PR 23 review](https://github.com/bpuryear/abyss-hunters/pull/23) asked whether a third crew task could disappear from the recap. In a manual Norwegian Sea departure the first incident allowed three concurrent tasks. The [old recap](evidence/core202/before/title-1152.jpg) showed the 60-second repair and the 45-second Workshop job. A report was due sooner than either.

The [new recap](evidence/core202/play/title-1152.jpg) sorts timed jobs by seconds left. Blocked and ongoing work follows. A pending result can appear beside helm orders without taking a crew slot. Both clocks are labelled. Continue opens the [paused chart](evidence/core202/play/chart-1152.jpg). The existing pause banner keeps the report visible with the [sidebar folded](evidence/core202/play/folded-1152.jpg). No new buttons, orders or journal changes.

## What changed for readers

Separate AI readers saw one title capture each. The first inferred that 06:15 was elapsed time and expected Workshop first. The second correctly identified elapsed and remaining time and all three jobs in order. Both understood Continue followed by Space. The second reader was unsure whether Space worked directly from the title. No human trial.

## Replay checks

The [fixture](../busy202.js) is reproduced by the [simulation test](../busy202.test.js). Continuous and restored state agree across the report at 06:27, Workshop credit at 07:00 and repair completion at 07:15. The speed order remains zero. A separate synthetic test checks sorting with blocked work and a pending result.

The [previous](evidence/core202/before/report.json) and [current](evidence/core202/play/report.json) Chromium runs compare 1152 × 720 and 1440 × 900. They check the clock remains fixed and no dialog opens on Continue. The new run also checks title line bounds and a [backup recovery](evidence/core202/play/recovery-1152.jpg) after corrupting the primary in the test browser. The warning, countdown and Space hint remain visible. These checks do not establish session stability or Mac performance.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.201.0.html node tools/crew202.mjs
node tools/crew202.mjs
```
