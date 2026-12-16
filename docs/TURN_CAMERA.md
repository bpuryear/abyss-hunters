# Seeing the boat turn

[World scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · In the [earlier comparison](CHART_SCALE.md) two readers could tell which boat was nearer the bottom. Neither saw the 20° change of course clearly.

The exterior camera still follows Sable’s position. Its direction now trails a turn using the preceding twelve one-second headings, with a 14° cap on the offset. The offset blends between game ticks and settles to zero on a steady heading. Replaying the saved course supplies the same history. This applies to regional Open ocean boats with turn inertia. The fixed camera, other subjects, Match scale and directed shots keep their own framing. Entering Photo preserves the current angle. A live Following caption ends when the player leaves that view or switches subjects.

## Matched comparison

The camera started at a submerged quarter view with a 46° field of view. Both 16 kn runs went from 036° to 056° in twelve simulated seconds at fixed depth. No model, handling or time changes. In a third trial, pressing G after the opening frame held the camera in place. The bow left the frame by six seconds. This view is still useful for a pass.

| Depth | Prior follow at 12 s | G at 12 s | Revised follow at 12 s |
|---|---|---|---|
| 24 m | [B](evidence/turn-camera/old/depth-24-12.jpg) | [Pinned](evidence/turn-camera/pin/depth-24-12.jpg) | [A](evidence/turn-camera/new/depth-24-12.jpg) |
| 80 m | [C](evidence/turn-camera/old/depth-80-12.jpg) | [Pinned](evidence/turn-camera/pin/depth-80-12.jpg) | [D](evidence/turn-camera/new/depth-80-12.jpg) |

Two independent AI readers saw anonymous sequences at 0, 6 and 12 seconds in opposite orders. Both chose A and D for course change. Both estimated roughly 20% less visible hull length by the last frame. Stern detail is harder to see. One inferred a starboard turn and both noted ambiguity between orbit and heading. Neither comparison establishes perceived weight in continuous motion or human preference. A long steady turn will still look less obvious once the camera catches up.

## Reproduce

Run `node --test follow-turn.test.js caption.test.js` for north crossings, reversal, replay, unbroken sequences of 32 ticks and caption lifetime. Run `node tools/scale87.mjs` for the [renderer comparison](evidence/turn-camera/new/report.json) including free Photo, beam preset and Keep angle. To reproduce the [earlier frames](evidence/turn-camera/old/report.json), run the original tool on 9d766bc. The [fixed trial](evidence/turn-camera/pin/report.json) also called draw.togglePin after rendering the first frame. Its camera distances diverge as the boats drift.

Run `npm run build && npm run offline && node tools/turn-exterior.mjs` for a separate 1× playthrough at 1152 × 720. The [baseline](evidence/turn-camera/old/live.json) and [revised playthrough](evidence/turn-camera/new/live.json) use a real order, switch to the chart and back while underway, then check the paused image. Browser input timing can change the pause tick. The live test does not exercise the transient Following caption. Native M2 performance remains unmeasured.

## Formation exit follow-up

A late review of #89 found a missing caption when the preview moved from a group to a vessel outside it. Resolve the group view first. A Node VM check of the opening of refresh on 73874a4 and the reordered version reproduced the loss and confirmed the caption now remains only for the new exterior subject. Group, Photo, station, wake and chart views still clear it. The separate 1× exterior check passed again.

## Hold the view through a turn

[Scale and movement #3](https://github.com/bpuryear/abyss-hunters/issues/3) · The default camera catches up during longer turns. The fixed camera lets Sable sail out of frame. To watch the entire turn while retaining helm control, select **Hold view** in the exterior corner HUD or press **Shift+G**. The amber **HELD** marker identifies the direction on the compass. Drag to choose another direction or scroll to zoom. Release with the same shortcut. Visiting the chart or Watch keeps the hold. Changing to a different exterior station, Photo or the full HUD releases it. Restoring a patrol starts a fresh camera. A fixed pass with **G** ends when you select **Hold view**. The camera recentres on the boat while retaining the current compass direction.

The camera rotates around the boat but looks six metres forward of the centre of rotation. The hold accounts for that offset as the horizontal orbit radius changes. It has no simulation state or saved orders. The standard follow remains the default because it shows more of the hull in this comparison.

### Matched turn at 16 kn

Run `OUT=results/held node tools/scale87.mjs --hold` and repeat without the flag in another directory. The [held frames](evidence/turn-camera/held/report.json) start from the same quarter view as the [follow comparison](evidence/turn-camera/new/report.json). At 24 m and 80 m depth the boat turns from 036° to 056° while the held compass stays at 264°. Both pairs start with identical JPEG hashes.

| Depth | Follow at 12 s | Held at 12 s |
| --- | --- | --- |
| 24 m | [A](evidence/turn-camera/new/depth-24-12.jpg) | [B](evidence/turn-camera/held/depth-24-12.jpg) |
| 80 m | [D](evidence/turn-camera/new/depth-80-12.jpg) | [C](evidence/turn-camera/held/depth-80-12.jpg) |

One independent AI reader saw anonymous frames at 0, 6 and 12 seconds. They preferred B and C for reading the turn, A and D for seeing the hull. They found little separation through six seconds, a faint wake compatible with camera motion, and poor contrast between the underside and the deep seabed. These are internal fixture comparisons. Human preference and comparative performance against other games remain open.

### Live corner HUD at 1×

Run `npm run build && npm run offline`, then `OUT=results/compass node tools/hold-view.mjs`. Use `--baseline` and BUILD pointing at the offline build of 1f694e6 to compare the old controls. Both tests start paused at 1152 × 720 and use the helm to order 108°. The [baseline](evidence/turn-camera/held/baseline.json) compass ranged from 273° to 285° through 15 simulated seconds. The [held run](evidence/turn-camera/held/live.json) stayed at 274° over the same interval and until pause at 22 seconds. Capture and input latency changed the pause tick. The boat turned from 036° to 066° with the same speed and depth orders.

[Start](evidence/turn-camera/held/initial.jpg) · [Paused during the turn](evidence/turn-camera/held/end.jpg) · [Following again after a fixed pass](evidence/turn-camera/held/rejoined.jpg)

Review identified a potential jump on switching from a fixed pass to a moving view. The hold now starts from the displayed camera direction. The test checks release, a further turn under the fixed camera, rejoining at the same 274° and a chart round trip. Shift+G is reserved for the corner HUD so it cannot trigger a formation lock. Run `node --test compass-hold.test.js` for north crossings, manual rotation, zoom and release. The browser report measures sampled compass labels. It does not establish frame pacing or M2 performance.
