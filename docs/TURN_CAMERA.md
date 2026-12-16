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
