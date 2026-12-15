# 0.191 · Manual control in Open ocean Sealed watch

The old exit button changed the destination, steered the boat and accelerated it. Removing the button alone would have left the A shortcut and the automatic course in the preview. The planner, comparison, chart and confirmation now agree on a manual departure. The watch strip no longer proposes an automatic order. The separate Convoy crossing scenarios retain their own rules.

## Paired browser run

In watch 15, opening Compare exits with Q and cancelling left the helm untouched. Selecting West gave these results at 1440 × 900.

| Build | Heading | Speed | Depth | Mode |
| --- | --- | --- | --- | --- |
| [0.190](evidence/core191/before/report.json) | 036° → 358° | 9 → 16 kn | 38 m | Auto |
| [0.191](evidence/core191/play/report.json) | 036° | 9 kn | 38 m | Manual |

Pressing A then left all orders unchanged. Three separate clicks set 037°, 10 kn and 39 m. [Six simulated seconds later](evidence/core191/play/sailed.jpg), all three orders remained in effect. [Regional Open ocean](evidence/core191/regional/report.json) also passed its chart and exterior checks.

A reviewer comparing [the original](evidence/core191/before/exit.jpg) and [first revision](evidence/core191/first.jpg) without version labels preferred the explicit exit names and flagged the two missing ETAs. [The final revision](evidence/core191/play/exit.jpg) shows straight-line distance to the edge of each circle when the current course misses it. Neither distance predicts travel time or accounts for intervening land.

## Compatibility and limits

Older journals still replay their automatic orders. Selecting an exit releases that assistance and clears a legacy waypoint. A manual heading order also releases it. Two pilot exercise tests initially failed because the old diversion turned toward the other exit. The tests retain the old outcomes for historical orders and verify that selecting West without changing heading misses it. Older browser scripts that exercise the retired shortcuts require the corresponding historical build.

This pass covers exit selection and steering in Open ocean Sealed watch. Other legacy modes, booked departures and optional repair restart orders still need review. The timed browser run is short and does not establish extended stability or Mac performance.

## Verification

Run the following after installing dependencies. The baseline command needs the previous offline artifact.

```
npm test -- --test-concurrency=4
npm run build
npm run offline
BUILD=../Abyss-0.190.0.html node tools/sealed191.mjs
node tools/sealed191.mjs
OUT=docs/evidence/core191/regional node tools/manual185.mjs
node tools/standalone.js
```

969 tests passed. The standalone smoke test completed without external requests or script errors.
