# Watching a long ship turn across the screen

[World scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · Camera comparison against 9f0b913

In Coastal drill 5, choose Iowa at the opening pause. With both the inset and orders visible, the roster hid the bow. Looking from the other quarter put the stern behind the inset. Hiding the UI would cost the player the chart and contact list. Moving the camera back for every vessel would shrink the escort.

The coastal contact camera now uses the longer of the old distance and the normal length-based orbit. At the starting wheel position, nine of the 36 registered vessels get more room. For a 270 m hull the base radius goes from 168 to 234.9 m. At minimum zoom it goes from 125 to 145 m, keeping the eye outside the hull even before the viewport adjustment. Close zoom can still crop the hull. Contact photos use the same distance rule. The lens stays at 46° vertical. Vessel geometry and motion, the player's own camera, sites, Open ocean and Match scale keep their existing rules.

## Same movement, same clock

Linux Chromium with SwiftShader, 00:00, 1× paused, calm, Sable at 9 kn and 38 m depth. The roster calls the ship Transit. These images use the main branch model. The separate detailed Iowa exterior is in [#117](https://github.com/bpuryear/abyss-hunters/pull/117).

| Camera | Previous | Revised |
| --- | --- | --- |
| 1440 × 900 opening | [Bow occluded](evidence/hull-frame/before-normal.jpg) | [Full waterline](evidence/hull-frame/after-normal.jpg) |
| Drag 102 px right | [Beam](evidence/hull-frame/before-beam.jpg) | [Beam](evidence/hull-frame/after-beam.jpg) |
| Another 102 px right | [Stern occluded](evidence/hull-frame/before-reverse.jpg) | [Stern visible](evidence/hull-frame/after-reverse.jpg) |
| 1152 × 720 opening | [Bow occluded](evidence/hull-frame/before-small.jpg) | [Full waterline](evidence/hull-frame/after-small.jpg) |

An independent reviewer chose the new view in all three blinded desktop pairs (A, B, A). They estimated 40% of screen width at the opening and opposite quarter, 46% at the beam. The closer view gave a stronger sense of weight and clearer deck details. On the reverse angle there is still only about 25 px between the stern and chart. The [reference study](SCALE_RESEARCH.md) gives context for lens choices. This comparison tests two internal builds.

At both viewport sizes, the escort and Match scale screenshots were byte-identical across builds. Returning from the chart retained 326°. The two drags reached about 2° and 36°. The projection check samples 69 positions at each size. It requires 12 px of clearance for the two nominal hull ends across the opening sweep. It does not capture spray, camera shake, arbitrary HUD layouts or a player's zoom. The UI replays remain necessary.

## Repeat

Save the offline build from 9f0b913 as /tmp/hull-before.html. On this branch run

```sh
npm test -- --test-concurrency=2
npm run build
npm run offline
node tools/standalone.js
for size in 1440x900 1152x720; do
  export WIDTH=${size%x*} HEIGHT=${size#*x}
  BUILD=/tmp/hull-before.html OUT=/tmp/$size-before node tools/hull-frame.mjs
  OUT=/tmp/$size-after node tools/hull-frame.mjs
  for shot in escort matched; do cmp /tmp/$size-before/$shot.jpg /tmp/$size-after/$shot.jpg; done
done
```

Issue #3 stays open for the shallow and deep motion trials, perceived weight and hardware frame timing. No simulation or HUD change is required for this comparison.
