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

Run `node tools/clash-pose.mjs` to vary the live accumulator from 0.10 to 0.72 with the displayed fraction at 1. The two samples must agree for cloth, deck lights and particle matrices. Moving the displayed fraction must change each. The combined renderer passed this check.

A separate replay issue let an older smoke cloud survive a second load at the same damage timestamp. Resetting the scene now discards its cached age and keeps the existing mesh. The regression in ship-effects.test.js compares an old cloud with a fresh event in both load orders. The branch passed 1,323 tests.

## Light and smoke

[Original visual study](COLD_VISUALS.md) · [Sandbox scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Game brief #7](https://github.com/bpuryear/abyss-hunters/issues/7)

In the first replay the three orange rims looked detached from the sunset. One second later the ship carried three nearly identical gray circles. An independent art review also flagged the short gap between the bow and the roster. This pass changes the particles only. The camera, ship geometry, event times, sound and game rules stay the same.

The first pass gave each plume a distinct lift, drift and spin. A second sample of the same texture breaks up its outline. The smoke starts amber and cools as the cloud thins. A reviewer preferred this version in all six shuffled pairs. At close range the flat glow still cut dark spots out of the bright center.

The final pass adds a shallow four-triangle cap to the light and leaves the smoke flat. A second blinded reviewer preferred the revision in all four flash views and tied both smoke views. These are internal comparisons of this game. Each strip shows the old image, first revision and final revision from top to bottom. The strips use identical crops of 1440 × 900 game frames.

| View | First comparison | Second comparison | Remaining issue |
| --- | --- | --- | --- |
| [Broadside](evidence/fleet-clash/lighting/first.jpg) | First | Final | Three bright centers still merge at a distance |
| [Close view](evidence/fleet-clash/lighting/close.jpg) | First | Final | Pale flat patches remain in the glow |
| [Plume](evidence/fleet-clash/lighting/cloud.jpg) | First | Tie | Warmth comes from the particles alone |
| [Far side](evidence/fleet-clash/lighting/second.jpg) | First | Final | The ship still hides most of the aft light |
| [Reverse](evidence/fleet-clash/lighting/reverse.jpg) | First | Final | The opposite camera exposes a different amount of deck |
| [Drift](evidence/fleet-clash/lighting/drift.jpg) | First | Tie | Smoke does not sample local wind |

The [original](evidence/fleet-clash/lighting/old.json), [first](evidence/fleet-clash/lighting/first.json) and [final](evidence/fleet-clash/lighting/cap.json) reports record the full frames before cropping. All eight samples matched in camera, time and draw count. The original and final images matched byte for byte at 11.9 and 50.1 seconds, outside the effect. Depth testing remains enabled. A far-side burst can disappear behind the ship. There is no light cast on the hull or water.

The effect still uses one instanced draw and a 5,120-byte instance buffer for this ship. At peak, 45 instances now cost 180 triangles instead of 90. Smoke alone costs 144 instead of 72. Each fragment reads the texture twice instead of once. Static geometry storage fell from 140 to 84 bytes because the new shape needs neither UV nor normal attributes. These figures measure geometry and submissions. Native frame time, overdraw and mobile GPU cost remain open.

### Reproduce the comparison

Run from the checkout with Chromium on PATH or set CHROME. The study advances Coastal drill 5 using the normal simulation, with an isolated exterior camera. The baseline substitutes only the old effect. The paired run checks the lens, camera transform, viewport, time, draw count and both unaffected image hashes. The optional movie shows two 1.2-second excerpts at half speed, with the second taken from the opposite side.

```sh
node --test deck-flash.test.js
BASE=cbebd36 OUT=/tmp/flash-a node tools/flash-study.mjs
PAIR=/tmp/flash-a OUT=/tmp/flash-b node tools/flash-study.mjs
FILM=1 OUT=/tmp/flash-film node tools/flash-study.mjs
ffmpeg -framerate 20 -i /tmp/flash-film/%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 15 -movflags +faststart Iowa.mp4
```

### Integration check

The [second event in the running game](evidence/fleet-clash/lighting/drill.jpg) shows how much of the light the superstructure covers. The [eight-frame replay](evidence/fleet-clash/lighting/replay.json) combines #123, #100, #107, #112, #117 and #122 on 41c4fe3. The earlier combined build used f245b19. Only the samples at 00:12, 00:13 and 00:47 changed. The two reports still show Sable with a drive leak at 00:15 and Tern damaged at 00:50. The focused branch passed 1,325 tests, production and offline builds and the standalone smoke check. A second run of the isolated study reproduced all eight final image hashes.

## Inspect both turns in 3D

The offline replay shows the two sides of Iowa at the same point in the deck animation. The regular game camera can hide the far-side flashes behind the ship. The separate replay opens on the near side of each event, and **Other side** shows the occluded view without advancing the clock. The tool adds nothing to the game bundle or patrol controls.

```sh
node tools/iowa-replay.mjs /tmp/Iowa.html
node tools/check-iowa-replay.mjs /tmp/Iowa.html /tmp/iowa-check
```

Open the generated file in a WebGL 2 browser. Select **Start** and **Play** for the whole movement. **Flash** and **Result** pause at fixed times. To compare turns, pick **Sable** or **Tern**. Switching keeps the same time within the clip and resets the camera to the corresponding side. Use the slider to rewind during the smoke. Drag the scene or focus it and press the arrow keys. The wheel and the two zoom buttons change distance.

Each opening runs the unmodified Coastal drill 5 in memory. The tool saves a snapshot every second from 00:08 to 00:18 and 00:43 to 00:53. It reads the public event report and samples the game's ocean renderer between those states, including its deck pose, cloth and particles. It never opens a player save. Playback is silent. At less than ten frames per second the player advances more slowly to keep the brief animation visible. During a pause only a camera, time or viewport change requests a new view.

The first design used the patrol orbit, which cropped an end of the ship at both widths. Increasing distance by a fixed amount would depend on which patrol framing changes were installed. The revised view starts from the game's match-scale beam preset and adjusts for wide canvases. The check compares the image inside the canvas after switching sides and after rewinding. It also checks the event text, desktop and phone layout and external requests. The snapshots are specific to this drill and the renderer still needs a native GPU timing check.

| Turn | Whole hull and composition | Flash visibility |
| --- | --- | --- |
| [Sable at 00:12.128](evidence/fleet-clash/replay/sable.jpg) | Revised frame. Both ends fit. The bow still has less room than the stern. | Earlier frame. The larger highlights and sky contrast were clearer. |
| [Tern at 00:47.128](evidence/fleet-clash/replay/tern.jpg) | Revised frame. The stern fits. The mast still blends into the mountains. | Revised frame. The forward flashes separate. |

One independent internal reviewer compared the two shuffled pairs at 1440 × 900. These judgments apply to the stills. Use **+** to inspect a closer crop. The review did not score animation timing or compare against a commercial build.

The final offline check passed at 1440 × 900, 390 × 844 and 667 × 375 without a network request outside the intercepted document. The desktop return image matched the opening exactly after visiting the second turn. On the portrait viewport, rotating and zooming each changed the canvas at 00:47.128 and Reset view restored the original pixels. The branch passed 1,325 tests plus production, offline and standalone checks. These are Chromium software renders and emulated screen sizes.
