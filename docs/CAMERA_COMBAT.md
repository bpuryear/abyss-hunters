# Steering while Combat watch is open

In Custom → Coastal drill → Scheduled traffic → Advanced 4, press C in the exterior view. Sable’s helm remains usable. The right drawer contains the existing crew watch and cinematic controls. Press C or Escape to close it. The Chart keeps its own layout. Career and duty retain their existing restrictions on C.

[Uninterrupted 1440×900 recording](evidence/camera-combat/roundtrip.webm) · [Before](evidence/camera-combat/before.json) · [After](evidence/camera-combat/after.json) · [Matched saves](evidence/camera-combat/journal.json)

### Camera layout

The [first regression test](https://github.com/bpuryear/abyss-hunters/commit/0b55354e) failed at the helm. Opening Combat removed the patrol controls, widened the helm to the viewport and lost focus from Stations. On the revised build, all eleven anchors retained their DOM nodes and exactly the same measured positions and dimensions throughout C → C, C → Escape and Stations → Combat → outside dismissal.

| Desktop | Before fix, opened helm | Paused | Combat watch | Largest change after fix |
| --- | --- | --- | --- | --- |
| 1440×900 · 120% | 1440×72 | [400×110](evidence/camera-combat/1440-paused.webp) | [400×110](evidence/camera-combat/1440-combat.webp) | 0 px |
| 1920×1080 · 100% | 1920×72 | [400×96](evidence/camera-combat/1920-paused.webp) | [400×96](evidence/camera-combat/1920-combat.webp) | 0 px |
| 1280×720 · 100% | 1280×72 | [400×96](evidence/camera-combat/1280-paused.webp) | [400×96](evidence/camera-combat/1280-combat.webp) | 0 px |

### Action checks

| Action | Observed |
| --- | --- |
| Open and dismiss | Close receives keyboard focus. C, Escape and a click on empty water return focus to Stations. No unpause or order change. |
| Next breach | Manual at entry. Pumps stays queued across C → C. Patch replaces it. Manual cancels it. |
| Cinematic | Off toggle worked at 1440 and 1920. Disabled with reduced motion at 1280. |
| Photo | Escape returned focus to Patch with its order preserved. |
| Depth | Opened the editor beside Combat, raised the order from 38 to 39 m and closed the editor. Combat remained available. |
| Running at 1× | With and without Combat, both saves at 00:01 contained only the initial offshore command, checksum 2823191454. Both reloaded on Sable with orders 036°, 9 kn, 38 m and no queued response. |

Run `npm run offline`, then `node tools/combat-layout.mjs`. Set FILM=1 to record with Playwright's video dependency installed. Use `OUT=results/combat-journal node tools/combat-layout.mjs --journal` for separate live save controls. The browser clock is controlled for reproducibility. The recording documents interactions. It cannot establish frame rate.

### Independent use and limits

Two fresh Astra 6.3 testers used the running game, one per larger viewport. With the drawer open and the clock paused at 00:00, each found the clock, clicked Depth and + once, distinguished 39 m ordered from 38 m actual, selected Pumps and cancelled with Manual. Both reported zero wrong clicks and no camera change. Both relied on “View · Sable” to identify whose depth would change. That cue describes the camera and becomes ambiguous while observing another boat. Keep [#381](https://github.com/bpuryear/abyss-hunters/issues/381) open. These were automated players on a paused drill. Human recognition during live combat is unmeasured.

This is the C round trip in [#385](https://github.com/bpuryear/abyss-hunters/issues/385). Natural wartime transitions, alert overlap, interruptions, the event camera layout, user zoom, and narrower fallback behavior still need separate checks. Only normal laptop and desktop viewports were exercised.

[Rechecked Tern](evidence/camera-combat/tern.json) with `node tools/observing-helm.mjs` at 1440 and 1920. A heading order on Sable left Tern's record equal to the no-turn control. Home preserved the order and reload restored it. The temporary label remains confined to the comparison script.
