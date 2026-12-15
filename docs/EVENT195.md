# 0.195 · Selection events and helm orders

The [review of PR #14](https://github.com/bpuryear/abyss-hunters/pull/14#issuecomment-7749394674) identified an old confirmation that appeared to describe current orders. A timestamp alone cannot separate inputs made during the same pause. The live feed now says “West exit selected.” The helm shows the actual and ordered heading. Diversion and withdrawal events lose the same stale claim. The full log, journal and replay data retain their original wording.

The first revision fixed the exterior message but missed the live chart feed. Both now use the same formatter. A separate AI reader identified West, actual 036°, ordered 037° and view 274° in the smaller standard-text image. Human comprehension remains untested.

| Desktop and text | 0.194 | 0.195 |
|---|---|---|
| 1152 × 720 · 100% | [Before](evidence/core195/exit/before/adjusted-1152-100.jpg) | [After](evidence/core195/exit/play/adjusted-1152-100.jpg) |
| 1152 × 720 · 120% | [Before](evidence/core195/exit/before/adjusted-1152-120.jpg) | [After](evidence/core195/exit/play/adjusted-1152-120.jpg) |
| 1440 × 900 · 100% | [Before](evidence/core195/exit/before/adjusted-1440-100.jpg) | [After](evidence/core195/exit/play/adjusted-1440-100.jpg) |
| 1440 × 900 · 120% | [Before](evidence/core195/exit/before/adjusted-1440-120.jpg) | [After](evidence/core195/exit/play/adjusted-1440-120.jpg) |

Reproduce with the previous offline file beside the checkout and a fresh offline build.

```
BUILD=../Abyss-0.194.0.html node tools/exit195.mjs
node tools/exit195.mjs
node --test recent-watch.test.js repair-boundary195.test.js
```

[Baseline](evidence/core195/exit/before/report.json) and [revision](evidence/core195/exit/play/report.json) cover independent changes to heading, speed and depth while paused, switching to the chart and back, and restoring East each time.

The [PR #13 review](https://github.com/bpuryear/abyss-hunters/pull/13#issuecomment-7749396263) also identified a missing boundary case. The archived 04:59 journal offers cancellation in Damage. Both kept and cancelled paths reload, finish at 05:00 with 71% hull and one kit, and show zero actual speed. Only the kept path orders 16 kn and moves at 0.5 kn one tick later. This checks the simulation and panel markup. Clicking Cancel in a browser remains unverified in this trial.
