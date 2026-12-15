# Can you see Sable moving?

The left view is stopped. The right view is making nine knots. Both runs started with the same boat and camera settings. Sable slowed from nine knots on the left, so the two cameras look through different patches of water. The three-second clip uses 60 captured game frames per side on a controlled clock. [Capture record](../evidence/core138/clip.json). It does not measure real-time playback.

## Look through the water

Compare the [previous opening](../evidence/core138/old/opening.jpg) and [revision](../evidence/core138/final/opening.jpg). The change keeps the hull, camera and total of 3,500 particles fixed. It places 824 particles in a smaller volume around the observer. As the boat moves, nearby specks cross the view faster than the distant haze. Each particle fades before its position wraps. The [first attempt](../evidence/core138/draft.jpg) barely changed the scene. The revision also broadens the shafts and moves the projected light pattern with the observer in chart coordinates. This approximates scattering. It does not trace sunlight through a moving surface.

The [Cold Waters study](cold-waters.md) gives us a composition reference. The [Sea Power study](sea-power.md) motivates keeping the chart alongside the scene. Neither establishes how those games render water. The comparison here covers two Abyss builds.

| At 38 m | Stopped, 00:25 → 00:27 | Nine knots, 00:25 → 00:27 |
|---|---|---|
| Earlier | [First](../evidence/core138/before/0-00.png) · [Last](../evidence/core138/before/0-08.png) | [First](../evidence/core138/before/9-00.png) · [Last](../evidence/core138/before/9-08.png) |
| Revised | [First](../evidence/core138/after/0-00.png) · [Last](../evidence/core138/after/0-08.png) | [First](../evidence/core138/after/9-00.png) · [Last](../evidence/core138/after/9-08.png) |

Three independent agents saw coded, instrument-free frames one second apart in different orders. All identified motion correctly in both versions and preferred the revision. The [key](../evidence/core138/key.json) placed the moving sequence first within each letter pair, so position could bias the readings. They could not establish smoothness or speed accuracy. A blinded human comparison against other games remains open.

In two water strips excluding the hull, the mean absolute change over one second was 0.99 grey levels stopped and 0.98 underway before the change. It was 0.72 stopped and 1.07 underway after. Local high-contrast changes also increased while stopped, so a single speck can mislead. [Measurements](../evidence/core138/changes.json). Check a slow turn and several different tracks next.

## Hear depth changes

Listen for the change from the lower tone on descent at 2–5 seconds to a higher tone on ascent at 6–9 seconds. The clip is a separate 12-second stereo mixer test at nine knots. The simulated boat levels at five seconds, pauses at nine, resumes at ten and mutes at eleven.

The previous mixer checked depth against the last display frame. It could miss movement between simulation ticks. The revised mixer retains the last observed direction until the next tick. Pausing fades the trim sound. After resuming it waits for actual depth change before sounding again.

[Eight offline renders](../evidence/core138/audio/report.json) compare 30 and 60 updates per second at 1× and 4× with fixed noise. Half include a mid-dive pause and mute. The last quarter-second of each mute was silent. Pausing keeps the underlying water ambience. No human listening verdict.

## Reproduce

Run `node tools/motion138.mjs` and `node tools/drift138.mjs` with separate OUT folders and BASELINE=1 for the earlier build. Compare [old](../evidence/core138/old/live.json) and [new](../evidence/core138/final/live.json) camera runs and [old](../evidence/core138/before/drift.json) and [new](../evidence/core138/after/drift.json) paired runs. The pause checks require identical captures. Use `python3 tools/light138.py` on the stored frames. To rebuild the clip run `CLIP=1 OUT=/tmp/clip138 node tools/drift138.mjs` then `sh tools/clip138.sh /tmp/clip138 /tmp/play.mp4`. Run `node tools/audio138.mjs` with Git history or set BASE to the 0.137 sound.js path.

## Performance remains unresolved

At 1440 × 900 on High, 12 seconds of Linux SwiftShader yielded [3.21 callbacks per second before](../evidence/core138/oldperf.json) and [1.16 after](../evidence/core138/perf.json). The new run stalled for 4.43 seconds. In reverse order after a five-second warmup, [0.138 averaged 3.45](../evidence/core138/warm.json) and [0.137 averaged 3.24](../evidence/core138/oldwarm.json). A single comparison in each order cannot attribute the stall or prove a performance improvement. Both builds are far below 30 here. Test cold starts repeatedly on the M2 before accepting the change for release. Run `node tools/desktop-perf.mjs --smoke --seconds=12 --view=external` for the software check, adding `--warmup=5` for the second run. Use the separate target protocol on physical hardware.
