# Continue battle · selected exit

[Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) and [continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6) share a question. Can a returning player see where they chose to go and what happens next?

At fbd86b8, a pending report replaced the selected exit. The busy East and West previews had identical text. Moving the exit into the location line would compete with the two clocks. Instead, Continue now puts the accepted selection first on the work line. A wider summary keeps the next deadline and stopped order visible together. Bookings and East's closure stay on their own line. No journal, simulation or helm changes.

| West with report pending | Revised | On Continue |
| --- | --- | --- |
| ![Old title](evidence/continue-exit/before.jpg) | ![Updated title](evidence/continue-exit/after.jpg) | ![Paused chart](evidence/continue-exit/restored.jpg) |

Run `npm run offline` then `node tools/continue-exit.mjs`. To check the former behavior, set BEFORE=1 and BUILD to the earlier offline build. The [four recorded journals](COLD_WATERS_FIELD_NOTES.md#four-saves) use fresh browser contexts. Baseline captures used the equivalent game code at 4f9221f, before the documentation merges. The added size check enlarges menu text directly. The current Interface size preference alone leaves the viewport-sized menu unchanged.

At 1280 × 720, both idle and busy saves restored paused at East 6.39 km or West 7.81 km. Both busy previews retained the 12-second report and the separate East closure. The [browser report](evidence/continue-exit/verified.json) records all eight restores at normal and 20% larger menu text. The three-job case kept the stopped order and next job visible but is dense. A human comprehension comparison remains open.
