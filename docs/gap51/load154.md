# Where the exterior spends time

**0.154 · [Competitive roadmap](brief.md) · [Hardware protocol](../PERFORMANCE.md)**

The deep underwater view now omits a calculation used only for a distant surface view. The mixer keeps the previous volume setting for each continuous sound until the level or fade time changes. Resolution, geometry and simulation speed are unchanged.

## Running game

Both short runs favored the revision on callback cadence. Even the faster run was unusably slow. The second revised run stalled for 1.28 seconds, longer than the worst gap in its baseline. The first baseline advanced just 11 game seconds in 12.30 wall seconds, outside our one-second tolerance. Treat that pair as compromised.

| Launch order | Callbacks/s, old → new | 95th percentile gap, old → new | Worst gap, old → new |
|---|---:|---:|---:|
| Old then new | 1.38 → 2.27 | 1367 → 800 ms | 1367 → 933 ms |
| New then old | 1.52 → 2.76 | 1000 → 633 ms | 1000 → 1283 ms |

[Four ordered samples](../evidence/core154/final/score.json) compare the standalone 0.153 and 0.154 builds. Each started fresh in Chromium 156 on Linux with SwiftShader, Open ocean, exterior view, High, a 1440 × 900 window and a 1440 × 690 drawing buffer. Each had five seconds of warmup and twelve seconds of sampling. The [scoring script](../../tools/score154.mjs) checks build hashes, matching conditions, run order and recorded timing gaps.

These are browser animation callbacks. A callback can deliver an old image. Two short pairs on a shared software renderer cannot establish a reliable speedup, presented frames per second or performance on an M2 MacBook Pro. The physical two-hour High test remains open.

## Isolating the change in the water

The formation view places the camera above the water. Only that distant view needs the extra gust pattern. Compiling it out of the deep shader leaves the surface path intact. Median synchronized draw and readback time at 38 m fell from 146.2 to 135.9 ms in the [first comparison](../evidence/core154/pair.json) and from 146.6 to 142.4 ms [starting in reverse order](../evidence/core154/reversed.json). Individual pairs went both ways.

All [nine matched views](../evidence/core154/metrics.json) had zero mean absolute RGB difference at 960 × 540. This checks the boat and water without HUD or other vessels. It covers selected moments only.

## A rejected audio change

The first version skipped unchanged frequency commands too. Its mock test passed. In Chromium the [stereo comparison](../evidence/core154/rejected/failure.txt) reached 0.01060 RMS difference during second 10. We discarded that [version](../evidence/core154/rejected/mixer.patch) and excluded its [timing samples](../evidence/core154/rejected/score.json) from the result above.

The revised mixer still schedules frequency changes every update. In the [steady test](../../audio154.test.js), 60 active updates issued 251 commands instead of 900. The following 60 paused updates issued five instead of 480. Repeated cues retain their independent envelopes.

The [eight stereo comparisons](../evidence/core154/audio/report.json) used 12 seconds of 48 kHz sound at 30 and 60 updates per second, 1× and 4× time, with two pause and mute sequences. The interrupted sequence includes pumping and a changing leak. The largest one-second waveform RMS difference was below 0.000015. Calls to setTargetAtTime fell by 65–70% in these runs. Neither result measures listening preference or processor time.

## Repeat with a Git checkout

Use the installed Chromium and dependencies described in the project setup. Preserve the previous standalone build beside the checkout. Run each comparison separately.

```bash
npm run build && npm run offline
BASE=dc1e182 HIGH=1 REPORT=/tmp/first154.json node tools/paired28.mjs
BASE=dc1e182 HIGH=1 REVERSE=1 REPORT=/tmp/second154.json node tools/paired28.mjs
BASE=dc1e182 OUT=/tmp/pixels154 node tools/cmp29.mjs
CACHE=1 OUT=/tmp/mixer154 node tools/audio138.mjs
mkdir -p /tmp/exterior154
for trial in old1 new1 new2 old2
do
  build=dist/Abyss.html
  case "$trial" in old*) build=../Abyss-0.153.0.html ;; esac
  node tools/desktop-perf.mjs --smoke --view=external --quality=high --warmup=5 --seconds=12 --build="$build" --out="/tmp/exterior154/$trial.json" || exit 1
done
node tools/score154.mjs /tmp/exterior154
npm test
node tools/standalone.js
```
