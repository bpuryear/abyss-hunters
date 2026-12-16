# 0.204 · Long patrol

In Scenario setup choose Open ocean, a region and **Long patrol · 2 h**. Timed remains the default. Both start on manual helm. The long option keeps the same boat, clock, traffic and log when the assignment expires at 22 minutes. A missed assignment earns no credit. Keep exploring or return via either exit. The debrief records whether the boat returned separately from the assignment result.

This implements part of [the continuing patrol proposal](https://github.com/bpuryear/abyss-hunters/issues/6). The two-hour limit is in game time. Long patrol omits the timed mode’s scripted damage. Terrain and depth risks still apply. Civilian traffic can finish its itinerary well before you return. There is no recurring supply of new assignments.

## Verification

- Compare [0.203 setup](evidence/core204/before/setup.jpg) with [0.204 setup](evidence/core204/play/setup.jpg). The [Chromium run](evidence/core204/play/report.json) began through the UI, then loaded a journal generated at 21:59. The browser clock crossed 22:00 at 1×. [Watch log](evidence/core204/play/log.jpg) shows a single expiry. [Continue battle](evidence/core204/play/restored.jpg) restored free patrol at 22:03.
- Seed 7 in patrol204.test.js returned through East at 36:49 without credit. A separate simulation reached the 120:00 cap. journal204.test.js checks regional formats, retry and two restarts. Long saves require a reader supporting versions 97–100.
- [Review of #27](https://github.com/bpuryear/abyss-hunters/pull/27) identified a stale Q hint. [Booking replay](evidence/core204/booking/report.json) checks Port waits before booking during repair, then a disabled comparison and both wait values in the briefing after restore.
- [Forecast samples](evidence/core204/forecast.json) on shared Linux Node showed 1.43 ms median for ten minutes ahead versus 17.69 ms for the entire patrol at 9 kn. Q still checks the full interval when comparing exits and peaked at 136 ms. These are function timings. A separate 119:59 journal took about 1.2 s to decode in one Node run. Synchronous replay can stall the UI.

## Reproduce

Run from the repository root with Chromium installed. Set CHROME if needed. The baseline requires the previous standalone file alongside the checkout.

```sh
npm ci
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.203.0.html node tools/patrol204.mjs
node tools/patrol204.mjs
OUT=docs/evidence/core204/booking node tools/booking203.mjs
node tools/forecast204.mjs
```

Human comprehension, sustained M2 frame rate, two hours of uninterrupted graphical play and blinded comparisons remain unverified.
