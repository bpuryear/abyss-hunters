# Following Puffin after release

[Independent groups #4](https://github.com/bpuryear/abyss-hunters/issues/4) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

When Fjord waited for Bergen, the patrol chart kept all three ships together after Puffin left. At 56:20 in the Norwegian Sea replay the group marker was 4.24 km from Puffin. Clicking it opened Fjord. Tying separation to motion would lose the tug at both berths. The chart now uses public check-in time, so the tug stays independent during layovers. The simulation and journal are unchanged.

| 1152 × 720 | Chart | Selection |
| --- | --- | --- |
| 7534ef5 | [Group](evidence/shuttle-chart/before/1152-chart.jpg) | [Fjord](evidence/shuttle-chart/before/1152-inspection.jpg) |
| Revised | [Separate ships](evidence/shuttle-chart/after/1152-chart.jpg) | [Puffin](evidence/shuttle-chart/after/1152-inspection.jpg) |

An independent reviewer found all three labels readable in the [first revision](evidence/shuttle-chart/route-overlap.jpg), with the exit line crossing Puffin’s name. The final layout prefers the side away from the direct exit leg. It can still encounter other lines and forced placements. The inset marks individual positions with limited space for names. Close symbols can overlap there. The Coast overview retains one summary marker.

Run `npm run build && npm run offline`, then `node tools/shuttle-chart.mjs`. Repeat with BEFORE=1, BUILD pointing to the prior offline file and a separate OUT directory. Both Chromium sizes (1152 × 720 and 1440 × 900) preserved pause, helm and time through opening and closing the vessel report. See the [browser report](evidence/shuttle-chart/after/report.json). The canvas tests in `shuttle-chart.test.js` exercise the inset and two regional patrol charts through delivery, reload, return and a second sailing. These checks cover selection and state preservation. Human readability at other scales remains unmeasured.
