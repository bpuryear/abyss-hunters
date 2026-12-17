# Scheduled traffic in Coastal drill

Build integrated the Art team’s [Iowa](IOWA_BATTERY.md) and [Invincible](INVINCIBLE.md) on 8789422a under [#215](https://github.com/bpuryear/abyss-hunters/issues/215). Both use the existing 1987 Norwegian Sea schedule. This changes the appearance of two ships already present. No additions to the class count. Invincible’s deployment is fictional because the real ship was in refit.

Choose **New patrol → Custom → Coastal drill**, keep **Scheduled traffic**, and enter 4 or 5 in Advanced. Press V, then select the Transit row in Contacts. Sable retains the helm. Open Photo with P, exit with Escape and press Home to return to Sable. Both transits remain observation only. The moving fittings are cosmetic.

## Player readings

Each Astra 6.3 reviewer saw one masked pair of full-size Chromium captures at 1440×900 with 120% UI. Both correctly identified Sable as the controlled boat. These were individual judgments of still frames, separate from the interactive replay checks.

| Encounter | Earlier | Integrated | Reading |
| --- | --- | --- | --- |
| 4 · Invincible, 210 m | [Y](evidence/scheduled-fleet/invincible-old.webp) | [X](evidence/scheduled-fleet/invincible-1440.webp) | Preferred X for the aircraft, radar and bridge. The reader called the empty forward rails a gun and wanted more bow and stern separation. |
| 5 · Iowa, 270 m | [X](evidence/scheduled-fleet/iowa-old.webp) | [Y](evidence/scheduled-fleet/iowa-1440.webp) | Preferred Y and recognized a battleship. The earlier silhouette suggested a passenger liner. Motion was hard to read. |

[Wake follow-up #378](https://github.com/bpuryear/abyss-hunters/issues/378) asks Roadmap to assess the focused spray path for these scheduled hulls. An independent geometry check found changes only to these two entries across 40 historical vessels. Model files retain Art’s submitted versions.

## Replay records

| Encounter | Previous 1440×900 | Integrated 1440×900 | Integrated 1920×1080 |
| --- | --- | --- | --- |
| Invincible | [Baseline](evidence/scheduled-fleet/invincible-old.json) | [120%](evidence/scheduled-fleet/invincible-1440.json) | [100%](evidence/scheduled-fleet/invincible-1920.json) |
| Iowa | [Baseline](evidence/scheduled-fleet/iowa-old.json) | [120%](evidence/scheduled-fleet/iowa-1440.json) | [100%](evidence/scheduled-fleet/iowa-1920.json) |

All 1,809 automated tests passed. At 1440×900 the common views matched camera and vessel positions against 8789422a. Both screen sizes produced the original save hashes, correct observation-only names and lengths, one hull draw per ship and a working Home return. The replays checked moving and paused poses of 21 Iowa barrels and three Invincible fittings and restored their saved whole-second poses.

Run `npm run build && npm run offline` and then the commands below. For the 1920×1080 pass replace SCALE=120 with DESKTOP=1 and use another OUT. For the earlier build set BUILD to the 8789422a offline HTML, keep SCALE=120 and omit the rig and close-up flags.

```sh
SCALE=120 BATTERY=1 TWINS=1 CLOSE=1 OUT=results/iowa node tools/iowa-patrol.mjs
SCALE=120 RIG=1 OUT=results/invincible node tools/invincible-patrol.mjs
```

## Resource costs

The offline HTML grew by 54,623 bytes to 11,164,491 bytes. The ocean calls the shared deck animation hook once per visible ship, with the existing simulation time and interpolation. These measurements separate first construction from ongoing animation. Node timings cannot establish browser stall duration, GPU frame rate or native M2 performance.

| Ship | Near triangles before → after | First construction, median elapsed ms | Retained array buffers, bytes | Moving pose median / p95 ms |
| --- | --- | --- | --- | --- |
| [Invincible](evidence/scheduled-fleet/invincible-pose.json) | 10,624 → 17,072 | 56.2 → 81.4 | 1,147,408 → 1,904,560 | 0.020 / 0.045 |
| [Iowa](evidence/scheduled-fleet/iowa-pose.json) | 5,864 → 19,936 | 37.1 → 98.6 | 633,328 → 2,574,016 | 0.186 / 0.279 |

[Before](evidence/scheduled-fleet/first-before.json) and [after](evidence/scheduled-fleet/first-after.json) use five fresh Node 24 processes per vessel, with the browser and test suite stopped. Run `node tools/fleet-first-use.mjs` and repeat with the earlier checkout path as its argument. Use the same dependencies and vessel specs. This measures historical() after imports and the change in array buffer bytes after collection. It excludes textures, other JS heap use and GPU allocations. First construction is synchronous and cached in ocean.js. The higher initial cost is a potential first-view hitch. Check cold selection on the target computer before expanding the pack.

For ongoing updates run `node tools/iowa-bench.mjs` and `node tools/invincible-bench.mjs`. Times shown are per-frame costs within 60 batches of 24. At close range the two ships mark 424,368 and 64,224 bytes respectively for upload per moving frame. Both settle to zero updates when paused or distant. Actual upload time is unknown.

## Reducing the cost of constructing both ships

Art follow-up for #215 on cbd2e2fe. The first build of each detailed hull expanded positions and paint in JS arrays, rotated each end of each spar separately and normalized three copies of every flat face. Changing only the triangle writes gave inconsistent browser results. A first typed buffer prototype retained 1,440,000 extra bytes per ship. The revised writer sizes buffers to the usual triangle count, grows if a refit needs more and trims unused capacity. It shares each spar rotation between the two end rings and normalizes each unindexed face once. Iowa still smooths the gun barrels afterward.

[Raw timing samples, hashes and journal checks](evidence/scheduled-fleet/construction.json) compare the same machine, dependencies and ship definitions. The earlier integration numbers above came from a different run. Use the paired runs below to judge this change.

| First construction, median elapsed ms | Invincible before → after | Iowa before → after |
| --- | ---: | ---: |
| Node 24, five fresh processes per case | 43.4 → 18.3 | 62.5 → 19.6 |
| Chromium 156, baseline first, nine per case | 48.9 → 33.7 | 60.4 → 37.6 |
| Chromium 156, optimized first, nine per case | 40.0 → 34.6 | 45.3 → 31.9 |
| Chromium across both orders, 18 per case | 43.25 → 34.1 | 53.5 → 34.4 |

Browser medians declined by 21% and 36%. Individual samples overlapped and the slowest optimized runs still took 50.2 and 59.6 ms. This measures the CPU work inside historical() after imports in fresh processes on shared Linux hardware. Selection, loading, GPU upload, shaders and rendering are outside the measurement. The change cannot establish native Mac performance or guarantee a hitch-free first frame. Retained attribute and rig buffers stayed at 1,904,560 and 2,574,016 bytes. The offline file grew 266 bytes.

### Verify the appearance

At 1440 × 900 with 120% UI, both scheduled patrols passed movement, pause, Photo, Home, exit and restore. All nine Iowa PNGs and eight Invincible PNGs matched their corresponding baseline bytes, including the deck views and the return to Sable. Both saved journals matched. Position, colour and normal bytes, material settings, rig metadata and draw ranges matched across 22 sampled states and 36 register entries at rest. The baseline and candidate also passed the parity comparison in scratch copies with #379 applied to both. Twelve focused tests passed with #379. On the standalone branch 1,810 tests and the production build passed.

To reproduce, set BASE to a checkout of cbd2e2fe with the same installed dependencies. Use Chromium at /usr/bin/chromium or set CHROME. Stop unrelated benchmarks and replay tools while timing. Run the two patrol commands above with the rig flags on both offline files, changing BUILD and OUT between runs. Use separate browser invocations in each order.

```sh
node tools/fleet-parity.mjs "$BASE"
node tools/fleet-first-use.mjs "$BASE"
node tools/fleet-first-use.mjs
SAMPLES=9 node tools/fleet-browser-cost.mjs "$BASE"
SAMPLES=9 node tools/fleet-browser-cost.mjs
SAMPLES=9 node tools/fleet-browser-cost.mjs
SAMPLES=9 node tools/fleet-browser-cost.mjs "$BASE"
```

## First selection with Tern on main

Build compared 7e09d5f3 with the integration of [#380](https://github.com/bpuryear/abyss-hunters/pull/380). [Measurements and frame hashes](evidence/scheduled-fleet/selection.json). The production and offline builds passed along with 1,813 tests. Offline size increased 270 bytes. All 36 register entries and 22 sampled states matched. An independent Astra reviewer also checked the routing and found no blocking difference.

At 1440×900 and 120% UI, both Coastal drill replays preserved the draw data, journals and return to Sable. Eleven of fifteen PNG pairs matched byte for byte. Iowa after reload and Invincible on first view, in motion and after reload differed at a single pixel (1313, 841) on the upper left corner of the Stations focus outline. Both Photo sequences matched. Use the patrol commands above without CLOSE on both builds.

| Ship | Selection to draw submission, ms | Selection to next callback after draw, ms |
| --- | ---: | ---: |
| Invincible | 427 → 408 | 2,577 → 2,672 |
| Iowa | 455 → 526 | 2,560 → 2,705 |

One fresh Chromium process per case, original first for Invincible and integrated first for Iowa. Each sample starts at the Transit button click generated by Enter. It ends at the return from the first matching perspective draw and then at the following animation callback. No earlier matching draws were observed. SwiftShader on shared Linux hardware showed long delays, including a slower Iowa submission. One pair per ship cannot establish a change in player wait time. Neither timestamp measures actual display presentation. Repeat on a native M2 with hardware rendering confirmed before drawing performance conclusions.

Run each command below against both offline HTML files. Set CHROME to the installed browser path as needed. Keep other test workloads stopped.

```sh
BUILD=dist/Abyss.html node tools/transit-selection.mjs 4
BUILD=dist/Abyss.html node tools/transit-selection.mjs 5
```

For construction alone, repeat the fleet-browser-cost commands with SAMPLES=5 in each order. Over ten fresh processes per build and ship, median elapsed construction fell from 128.2 to 62.7 ms for Invincible and 120.95 to 62.8 ms for Iowa. Both orders favored the revision. Absolute times varied widely from Art’s earlier run.

Two more independent Astra readers assessed the 1440×900 Transit stills linked above, one per ship. Both attributed helm orders to Sable and found Home. Both noted the controls did not name Sable. This does not resolve the [Tern first impression](https://github.com/bpuryear/abyss-hunters/issues/381).

## Reading motion from the beam

[#383 stage 1](https://github.com/bpuryear/abyss-hunters/issues/383) on 19e3aeb6. Three fresh Astra 6.3 readers each chose the moving ship in both Economy pairs. Five of six answers rated a cruising ship slow. At this angle a thin line of white water is enough to find motion on inspection. The study gives little confidence that a player will read speed at a glance.

| Coastal drill | Cruise | Held at rest | Draws per frame | Triangles |
| --- | --- | --- | ---: | ---: |
| 4 · Invincible · 13.50 kn | [Film](evidence/transit-motion/Invincible-beam-economy-cruise.mp4) · [log](evidence/transit-motion/Invincible-beam-economy-cruise.json) | [Film](evidence/transit-motion/Invincible-beam-economy-rest.mp4) · [log](evidence/transit-motion/Invincible-beam-economy-rest.json) | 4 | 44,615 |
| 5 · Iowa · 12.10 kn | [Film](evidence/transit-motion/Iowa-beam-economy-cruise.mp4) · [log](evidence/transit-motion/Iowa-beam-economy-cruise.json) | [Film](evidence/transit-motion/Iowa-beam-economy-rest.mp4) · [log](evidence/transit-motion/Iowa-beam-economy-rest.json) | 3 | 37,220 |

Readers saw masked files J and K, shuffled within each pair. They sampled one frame per second across the full clips and examined enlarged waterline sequences. No human trials or continuous playback judgments. Each chosen letter was the moving ship. All six other clips read as stopped. No ties or incorrect picks.

| Reader | J · Invincible | K · Iowa | What carried the decision |
| --- | --- | --- | --- |
| 1 | A slow, moderate confidence | A slow, low | Thin stern trail, intermittent foam. Iowa nearly tied at full framing. |
| 2 | A slow, moderate | B slow, moderate | White bow line and pale stern trail. Both pairs nearly tied at full framing. |
| 3 | B cruise, high | B slow, moderate | Distant ship sliding left behind Invincible. Faint streak behind Iowa. |

All three found foreground waves competed with the ship. The moving background gives an additional clue in J. These results cannot isolate the wake. Economy bypasses focused spray, so changing its eligibility cannot address these readings. Keep the High decision separate.

### Reproduce the motion pairs

Run from the repository root with Chromium, ffmpeg and the build dependencies installed.

```sh
ANGLES=beam QUALITY=economy node tools/transit-selection.mjs 4 --motion
ANGLES=beam QUALITY=economy node tools/transit-selection.mjs 5 --motion
```

The offline replay uses the public exterior view, a settled follow orbit and the patrol's normal tick interpolation. Each 12 s clip starts at 00:00 and samples through 11.875 s at 8 samples/s, with 1× visual time. The first second has no earlier pose to interpolate. The last visible positions moved 75.55 m and 67.71 m from the start. The rest control pins only the displayed ship to its initial position and heading with zero speed. It does not simulate a stop order, deceleration or drift. Paired camera rotations matched and eye displacement matched hull travel across the 96 samples.

Chromium 156 on Linux SwiftShader, 1440×900 DPR 1. Economy renders the sea at 480×300 internally. Each log records time, camera, subject, draw count and renderer memory counters. The single scene pass used four geometries for Invincible and three for Iowa, one texture each. No focused spray slot was active. Timing includes synchronous JPEG capture and competition for CPU. These numbers cannot establish first-use latency, GPU time, peak memory or M2 frame rate.

Omit ANGLES and QUALITY for the full beam, elevated bow and quarter matrix on High and Economy. CONTROL=1 selects Oliver Hazard Perry. The --expanded flag enables a test-only change to the existing focused emitter for 1987 Invincible and Iowa. No runtime effect or model change ships with this test.

### Patrol and emitter checks

The separate [Invincible](evidence/transit-motion/patrol4.json) and [Iowa](evidence/transit-motion/patrol5.json) runs used the offline game at 1440×900 with 120% UI. Both followed Transit, ran to 00:01, paused, inspected Photo angles, returned to Sable with Home and reloaded the saved patrol. Both resumed at 00:01 and reacquired Transit. Reports include journal hashes and capture digests. Regenerate the local screenshots with `SCALE=120 RIG=1 node tools/invincible-patrol.mjs` and `SCALE=120 BATTERY=1 TWINS=1 node tools/iowa-patrol.mjs`.

[Emitter checks](evidence/transit-motion/controls.json) used beam, FPS=1 for twelve samples, except the 96-sample High Invincible baseline. High Perry (scenario 4, CONTROL=1) and experimental High Invincible both occupied slot zero at five draws. Baseline High Invincible used four draws with no spray. The two Iowa Economy videos each matched their experimental counterpart byte for byte. These sparse checks exercise the switch only. High motion judgments, other perspectives and hardware measurements remain open.

## High motion comparison

The High tests use the same 1× scenario clocks as the Economy pairs above. Each comparison stacks three synchronized 1440×272 waterline crops from 1440×900 captures. **Top** holds the displayed ship at rest. **Middle** shows scheduled traffic. **Bottom** gives the moving ship the existing focused spray slot. The camera and subject matched on every moving frame. The logs include the original full-frame film hashes.

Three fresh Astra 6.3 readers per ship saw the uncropped A/B pair first, with file order shuffled. Each named the bow and rated speed before receiving X/Y, the two moving variants. They sampled frames at one-second intervals over all twelve seconds. These are sampled judgments. Real-time play by human readers remains open.

### Invincible at 13.50 kn

[Comparison](evidence/transit-motion/Invincible-beam-high.mp4) · [96 samples per run](evidence/transit-motion/Invincible-beam-high.json) · [Stern at 6.5 s](evidence/transit-motion/Invincible-stern.png)

| Reader | Faster clip | Preferred cruise | Observation |
| --- | --- | --- | --- |
| 1 | A | Y | Thin bow wave and pale wake sufficed. The added crest varied with the sea. |
| 2 | B | X | Background traffic also helped. The stern trail sometimes appeared disconnected. |
| 3 | B | X | Less sure of absolute speed. Faint stern gap on both runs. |

All three identified the right-hand bow and rated baseline cruise and rest correctly. All three preferred the added bow effect, with no ties or reported double rim. The separate stern crop shows a patch of lighter water behind a dark gap on both runs, baseline above experimental. No new emitter at the stern. The extra bow spray costs one draw, from four to five. Keep the current broadside path under #1's instruction to skip extra spray where motion already reads clearly.

### Iowa at 12.10 kn

[Comparison](evidence/transit-motion/Iowa-beam-high.mp4) · [96 samples per run](evidence/transit-motion/Iowa-beam-high.json)

| Reader | Faster clip | Preferred cruise | Observation |
| --- | --- | --- | --- |
| 1 | B | X | Baseline slow, possibly cruising. Added crest broke against the hull and tapered aft. |
| 2 | A | X | Low confidence in baseline speed difference. Added spray read even at reduced size. |
| 3 | B | Y | Larger baseline frames helped. Added bow spray stood out against a faint stern wake. |

All three identified the right-hand bow and the stationary control correctly. All described the moving baseline as slow. Each preferred the expanded path for cruise. No ties, detached patches or duplicated rims reported. All three found the spray a little bright or concentrated relative to the weak stern wake. That imbalance remains open.

**Decision** · Enable the existing focused effect for 1987 Iowa only among these two ships. It uses one shared batch and the existing painted rim reduction. No extra emitter, shader pass, hull edits or simulation changes. At this angle Iowa went from three draws and 201,408 triangles to four and 204,888. Invincible's experiment went from four and 209,838 to five and 213,318. Perry already used five draws. Each spray run added one geometry and no texture relative to its own baseline. These are scene counters. Hardware timing and peak memory remain unverified.

Use `ANGLES=beam QUALITY=high node tools/transit-selection.mjs 5 --motion` for the shipped Iowa path. Add `--baseline` for the previous gate or `--expanded` for both ships. Substitute 4 for the carrier. For this comparison the archived standalone harness at c133cfa8 used the old gate by default. The current harness also counts spray calls independently of the rim slot and checks that returning the camera to Sable on the next tick clears both.

### Release verification

[Before](evidence/transit-motion/iowa-before.webp) · [After](evidence/transit-motion/iowa-after.webp) · [Game replay](evidence/transit-motion/iowa-after.json) · [Spray checks](evidence/transit-motion/iowa-release.json) · [Perry control](evidence/transit-motion/perry.mp4) and [log](evidence/transit-motion/perry.json)

The offline Iowa patrol at 1440×900, 120% UI matched all six prior ship and camera readings and the saved journal hash through pause, Photo, Home, reload and reacquisition. The separate renderer check at FPS=1 for twelve seconds used one spray call at speed on High. Both the slot and call count cleared when the camera returned to Sable. Rest and Economy had no spray. Both Economy check films matched the earlier FPS=1 films byte for byte. The existing Perry control used five draws and slot zero in all 96 samples. The browser build, offline bundle and 1,889 Node tests passed. Additional bow and quarter comparisons, player trials and M2 performance are still open.

### Elevated bow comparison

Three fresh Astra 6.3 readers independently saw four masked pairs. The sheets preserve full framing at 480×300 per sample. Read across each row, one sample per simulated second for 12 seconds. All three rated each choice high confidence. Each pair used the same capture bundle, with the same camera rotation and matching eye and hull displacements across all 96 frames. The pinned rest control is described above.

| Pair | Ship and detail | Reader 1 | Reader 2 | Reader 3 | Moving |
| --- | --- | --- | --- | --- | --- |
| [1A](evidence/transit-motion/bow/1A.jpg) / [1B](evidence/transit-motion/bow/1B.jpg) | Invincible High | A | A | A | A |
| [2A](evidence/transit-motion/bow/2A.jpg) / [2B](evidence/transit-motion/bow/2B.jpg) | Invincible Economy | A | A | A | A |
| [3A](evidence/transit-motion/bow/3A.jpg) / [3B](evidence/transit-motion/bow/3B.jpg) | Iowa High | B | B | B | B |
| [4A](evidence/transit-motion/bow/4A.jpg) / [4B](evidence/transit-motion/bow/4B.jpg) | Iowa Economy | B | B | B | B |

All readers cited broken white water at the High Iowa bow. Two found the Economy Iowa wake stripe-like. One also found the Invincible Economy crest too smooth. This distinguishes motion from rest without establishing realistic absolute speed, convincing motion in real time or a competitive win. The shuffled key happened to repeat the moving side for each ship. The four pairs therefore supply limited independent evidence. Keep Invincible’s existing path under #1. No new emitter or model changes.

[Capture logs, clip and sample hashes](evidence/transit-motion/bow/runs.json). Invincible Economy used an earlier capture bundle than the other pairs. Compare only within each pair. Reproduce the original framing with `ANGLES=bow node tools/transit-selection.mjs 4 --motion` and repeat for seed 5. For each clip select frames 0, 8, …, 88, resize to 480×300 and tile three columns by four rows.

### Elevated quarter comparison

Three independent Astra 6.3 readers judged four masked pairs of 12-second sequences at one sample per second. The moving ships displaced 67.71 m for Iowa and 75.55 m for Invincible between the first and last recorded frames. Pinned controls displaced zero. Across 384 matched frame pairs the clocks matched, camera quaternion differences were below 1e-12 and camera separation matched ship separation within 1e-9 m. The [768 frame records and hashes](evidence/transit-motion/quarter/runs.json) identify the build for each pair. Pair 3 uses an earlier bundle and has no Home sample.

| Pair | Ship and detail | Reader 1 | Reader 2 | Reader 3 | Moving |
| --- | --- | --- | --- | --- | --- |
| [1A](evidence/transit-motion/quarter/1A.jpg) / [1B](evidence/transit-motion/quarter/1B.jpg) | Iowa Economy | A | A | A | A |
| [2A](evidence/transit-motion/quarter/2A.jpg) / [2B](evidence/transit-motion/quarter/2B.jpg) | Invincible High | A | A | A | A |
| [3A](evidence/transit-motion/quarter/3A.jpg) / [3B](evidence/transit-motion/quarter/3B.jpg) | Invincible Economy | B | B | B | B |
| [4A](evidence/transit-motion/quarter/4A.jpg) / [4B](evidence/transit-motion/quarter/4B.jpg) | Iowa High | A | A | A | A |

Reader 1 gave moderate confidence to pair 1. All other judgments were high or very high. Each reader singled out Iowa High bow spray. Thin hull stripes, repetitive wave bands, rigid tracking and a weak stern wake still limit the sense of speed. Keep the emitter selection unchanged. The same two ships recur, so these are repeated readings of four examples. Smoothness at play speed and perceived mass still need human evaluation. Follow the bow procedure above with `ANGLES=quarter`.
