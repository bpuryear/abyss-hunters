# Keeping the chart while moving the camera

**0.152 · [Competitive roadmap](brief.md)**

Press **V** to alternate between the exterior and chart. Drag across the water in the exterior to orbit. The arrow beside the camera subject points in the direction the camera looks, with north up. The compass at the helm continues to show Sable’s heading. **M** changes the inset size. In the large inset the current passage now takes priority over optional labels and the scale key reserves its own space.

## What the references establish

The [Sea Power review](sea-power.md) shows a simultaneous exterior and chart on pages 4 and 9 at different sizes. The [Cold Waters review](cold-waters.md) shows the horizon, selection and station controls together. Those images establish how much context can remain visible. They do not establish how the other games restore a panned chart. Our check uses the player's own framing as the reference.

## What was broken

In Quick start, follow Bergen from the convoy list, press V and frame Sable with Bergen. Press V again and select Sable in the exterior. Press V a third time. In 0.151 the chart abandoned the pair. At hull scale, a 148 m ship silently became an 85 m submarine. The ordinary frame button kept the zoom mode but borrowed its subject from the exterior each time. The full chart now retains the subject, including a deliberate choice of Sable, independently of the camera and inset. Manual chart movement can still release tracking. Patrol clears the framed view.

| Paused Chromium, 1280 × 720 | 0.151 | 0.152 |
|---|---|---|
| Pair after switching the camera | [Only Sable](../evidence/core152/old/pair-return.jpg) | [Five labels retained](../evidence/core152/new/pair-return.jpg) |
| Hull scale after switching | [Sable](../evidence/core152/old/hulls-return.jpg) | [Bergen](../evidence/core152/new/hulls-return.jpg) |
| Large inset | [Before](../evidence/core152/prior/wide.jpg) | [After](../evidence/core152/orbit/wide.jpg) |

[Before](../evidence/core152/old/report.json) and [after](../evidence/core152/new/report.json) log the actual drawn text, each label’s rounded coordinates and the paired state. A second test [orbits the camera](../evidence/core152/orbit/report.json) while holding the clock, heading, depth and speed constant. It checks keyboard focus when the active control disappears. The first implementation incorrectly reported the local scene angle, 238°. The scene rotates with Sable, so a 036° heading gives a north-referenced 274° view. A regression checks both the opening angle and drag direction. Formation, fixed overhead and cinematic inserts suppress this cue.

A separate pointer regression covers a button held over the chart while its geometry changes. Releases after resizing, losing capture or fast panning must issue no order. The first exterior load from a chart now shares the initial rendering clock guard. Cold-start timing on target hardware remains unmeasured.

## Release limits

These are scripted checks using Chromium software rendering. They establish continuity in the tested views. They cannot establish human orientation, competitive superiority, frame rate on an M2 or label clarity at every zoom. The large inset may omit optional labels behind its ruler. A useful next independent test is to ask fresh players to identify the framed ship and the camera subject within five seconds of a switch, counting wrong-view clicks and unnecessary recentering separately.

```sh
npm test
npm run build && npm run offline
node tools/standalone.js
node tools/switch152.mjs
node tools/orbit152.mjs
```

For a baseline, prefix each browser invocation with `BASELINE=1 BUILD=../Abyss-0.151.0.html OUT=/tmp/previous-view`. Use distinct output directories to retain both reports.
