# Returning to a regional patrol

Part of [issue 6](https://github.com/bpuryear/abyss-hunters/issues/6). The title used to show the boat’s actual speed. A captain who changed speed while paused could load a different order than the number on the menu. Replaying the most recent button press could be misleading too. Some commands fail, and an inspection can follow a speed change.

The recap uses the reconstructed helm orders. Hover or focus Continue battle or Recover battle. The menu shows time left, standing orders, up to two current jobs and the East traffic schedule. With no jobs it shows the selected exit and weather. Continue still opens the paused chart. The same four lines serve other menu choices. The save format and timed rules are unchanged.

## Matched comparison

Chromium, regional quick start, paused at departure. Change the order from 9 to 10 kn, save and reload. Compare the [previous menu](evidence/core200/before/title-1152.jpg) with the [revised menu](evidence/core200/play/title-1152.jpg). The [previous run](evidence/core200/before/report.json) showed 9 kn while the helm restored 10 kn. The [new run](evidence/core200/play/report.json) checks the order against the saved helm, moves off and back, then opens the chart and compares clock, pause, mode and all three orders. Both runs include 1152 × 720 and 1440 × 900.

Two independent AI readers saw unlabelled captures in opposite orders. Both identified the 10 kn order and East closure in the [first revision](evidence/core200/first.jpg). Both missed the old Space hint. One asked whether the time was absolute. The final text counts down and restores the shortcut. The elapsed value beside Continue still lacks an explicit label. No human reading test or competitive result.

## Split run

For departure 7 in each region the test restores twice, one second before a pending report and civilian event at 01:59 and 09:19. It checks the complete simulation state and inputs against uninterrupted play, checks both report timestamps and compares journals at 10:30. Movement exceeds 100 m after the final speed change. These are simulated minutes. The older queued restart and cancellation tests remain in the suite.

## Reproduce

Run npm test -- --test-concurrency=4, npm run build and npm run offline. With the previous standalone beside the repository, run

```sh
BUILD=../Abyss-0.199.0.html node tools/resume200.mjs
node tools/resume200.mjs
node tools/standalone.js
```

The 22-minute deadline still ends a timed battle. Exploratory stationary runs by two agents also found flooding before that deadline. A longer patrol needs independent local schedules, continued traffic, bounded forecasts and bounded replay cost. No multi-hour stability run, M2 measurement, named save, career history or human multi-session trial here.
