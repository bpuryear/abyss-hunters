# 0.193 · Which exit did I select?

[Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) asks whether players can distinguish their immediate task from the return plan. The [roadmap and design direction](https://github.com/bpuryear/abyss-hunters/pull/12) also call for checking unchanged helm orders as attention moves between views.

## Observed failure

In 0.192 selecting West changed the objective and chart correctly. The exterior corner still displayed East traffic. A fixed CSS rule hid the alternate lane even after the player selected it. The wrong label persisted through a chart round trip. A change to the objective wording alone would have left this error intact.

The revised display uses the same selected lane as the chart. The full chart keeps both alternatives. The chart and exterior group ordinary regional orders into Now and Return. On return there is one current task. Warnings about insufficient time and locked exits still take precedence. No helm or clock commands were added.

| View | Earlier | Revised |
| --- | --- | --- |
| 1152 × 720 | [West selected](evidence/core193/before/west-1152.jpg) | [West selected](evidence/core193/play/west-1152.jpg) |
| 1440 × 900 | [West selected](evidence/core193/before/west-1440.jpg) | [West selected](evidence/core193/play/west-1440.jpg) |

## Independent criticism

Two AI reviewers saw the 1152 px pair with version labels removed and opposite viewing orders. Both identified the conflicting East label in the original. One preferred the explicit task sequence in the revision. One preferred the original sentence explaining the stay inside the exit. Both identified manual helm at 9 kn. One could not tell what completed the task. The observed mismatch justifies the lane fix. These readings cannot establish a comprehension improvement or replace the proposed novice playtest.

## Reproduction

After the offline build, use the prior release to reproduce the failure. The test pauses play, keeps East, selects West, cancels a change, visits the chart, returns, adjusts heading by one degree and selects East again.

```
BUILD=../Abyss-0.192.0.html node tools/exit193.mjs
node tools/exit193.mjs
OUT=/tmp/first193 node tools/first126.mjs
node --test exit166.test.js
```

[Baseline log](evidence/core193/before/report.json) · [Revised log](evidence/core193/play/report.json). The four-region return check sets the completed state in a unit test. It does not demonstrate a full live patrol. Large text, the proposed five-person comparison and M2 performance remain untested.
