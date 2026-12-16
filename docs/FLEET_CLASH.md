# Fleet clash

[Sandbox scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Design brief #7](https://github.com/bpuryear/abyss-hunters/issues/7) · [Iowa art #117](https://github.com/bpuryear/abyss-hunters/pull/117)

The scheduled Iowa was protected traffic. Making traffic hostile would change existing drills and their journals. This optional variant gives Iowa an independent turn in a three-way encounter. Petrel remains the objective and Tern remains a rival. The player still controls Sable.

## Play the comparison

1. Open Scenario setup and select Coastal drill. Leave Fleet clash off and enter scenario 5. Iowa passes as transit. The player starts at the usual depth.
2. Go back to setup. Choose Coastal drill, enable Fleet clash, enter 5 and begin. Sable starts on the surface. Select Iowa in the roster to observe. The capital ship takes the place of the secondary supply contact. A separate traffic ship keeps its scheduled right of way. The schedule uses another ship when the original draw would duplicate Iowa.
3. At 1×, compare the warning, motion, flash and smoke. With no intervening orders, Sable takes damage at 00:15. The first warning gives the absolute event time so it stays accurate when paused.
4. Check the second event against Tern at 00:50. Its damage persists. The player can change the outcome by taking part. The contact list never assigns an opposing turn to protected traffic.

![Fleet clash in the running game](evidence/fleet-clash/sequence.jpg)

## Game rules and ownership

The drill replaces the old periodic incident with discrete rival turns. When both participants are eligible they alternate. A submerged player is excluded. A departure before the event cancels that turn, and a departure before its result produces a miss. Iowa leaving play stops new turns. An action already underway resolves once. The single-battle clock drives every result. The player can pause, change view, save and reload without advancing an event.

There are two authored presentation poses. The deck groups move to one side and return, with a burst and drifting cloud anchored to the animated artwork. A short audio accent distinguishes the rival's turn. The poses do not track a moving point in space. Hit resolution uses game state. The Blender and GLB art in #117 retains the resting geometry and pennant loop. The game supplies the deck motion, particle layer, sound and event state.

The stage comes from the encounter flag and never from a scenario number. The normal drill keeps its original clock and traffic. Journal version 105 replays the opening selection and subsequent orders. Tests cover manual and automatic helm, two exit choices, earlier journal fixtures, an in-flight save and exact restoration of the mesh. The gameplay team can review this patch separately from the exterior.

## Review record

- The first UI replay showed all three bursts followed by smoke. The normal sidebar obscured the bow. It still does at the default camera. Photo mode offers an unobstructed view.
- Independent review reproduced a second loss timestamp when Tern left play while another action was pending. That restarted the sinking animation. The corrected run cancels the outstanding action, reloads at 00:51 and retains the original 00:50 loss through 01:00.
- The first warning kept showing four seconds even when only one remained. The revised warning shows 00:12 in both captures. The roster now shows the rival role beside Iowa's name.
- The first rest-pose test found a signed-zero difference after a full swing. The final pose restores the original buffer slices byte for byte. The hull stays in one draw. The burst layer adds one instanced draw during the effect.
- Hardware timing, sound mix on speakers and extended player balance remain open. The replay uses Linux Chromium with SwiftShader, 1440 × 900 and the offline page. The automated sequence switches to the chart between samples. It does not measure real-time frame pacing.

## Reproduce

```sh
npm test -- --test-concurrency=2
npm run build
npm run offline
node tools/standalone.js
OUT=/tmp/ordinary node tools/capital-patrol.mjs
OUT=/tmp/clash node tools/fleet-clash.mjs
node --test capital-deck.test.js fleet-clash.test.js fleet-journal.test.js
```

The branch at de2706f passed 1,322 tests, the production and offline builds and the standalone smoke test. The pictured combined preview includes main 6db0627 plus #100, #107, #112, #117 and this change. Its 27 focused tests and the eight-frame Fleet clash UI replay passed. At 00:12 the three bursts face the spectator. At 00:47 they appear on the far side and the superstructure partially obscures the aft flash. At 00:50 the camera cuts to Tern with Damaged visible. These checks cover scenario 5 and the separate automated fixtures. No shared branch was merged.

## Review follow-up · Freezing and restoring a view

The displayed ship can hold its pose while the live accumulator advances after an alignment. The first renderer check at 042b79e showed the animated light positions moving between two samples of the same pose. The deck motion and burst now read the same fractional time as the pennant. A fully aligned stop samples the end of the tick. An exact stop on the event can therefore show the smoke after the short initial glow. Normal running keeps the original start time.

Run `POSE=1 OUT=/tmp/clash-pose node tools/capital-study.mjs` to vary the live accumulator from 0.10 to 0.72 with the displayed fraction at 1. The two samples must agree for cloth, deck lights and particle matrices. Moving the displayed fraction must change each. The combined renderer passed this check.

A separate replay issue let an older smoke cloud survive a second load at the same damage timestamp. Resetting the scene now discards its cached age and keeps the existing mesh. The regression in ship-effects.test.js compares an old cloud with a fresh event in both load orders. The branch passed 1,323 tests.
