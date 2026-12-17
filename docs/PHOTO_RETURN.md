# Leaving Photo mode

Build handoff for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). The reference is f245b19. In a paused regional patrol, trying out another camera angle could discard a held or fixed view. Keyboard focus moved to the page body because the Photo button had returned to a hidden toolbar.

Photo now keeps the station mounted but hidden for the preview. On exit it restores the original control after layout, with a visible fallback if that control is gone. It saves the fixed camera position and suspends compass updates. Reapplying G would have started a new fixed view at the boat’s later location. Keep angle deliberately releases either lock.

## Keyboard replay

[Before](evidence/photo-return/before.json) · [After](evidence/photo-return/after.json) · [Previous Return](evidence/photo-return/old-return.jpg) · [Updated Return](evidence/photo-return/return.jpg)

Use the manual opening save in the replay, 1280 × 720, Chromium 156. Press V then Shift+G. Try Bow in Photo each time. The keyboard test holds P through a repeated keydown, verifies that Return receives focus, then checks the focused control’s center hit and focus ring on exit.

| Route | Reference | Candidate |
| --- | --- | --- |
| Watch focused → P → Escape | 274°, hold lost, page body | 274° held, Watch |
| Stations → Camera → Photo → Return | 275°, hold lost, page body | 274° held, Photo in Camera |
| Watch focused → P → Keep angle | 245°, released, page body | 245°, released, Watch |

All three stay paused at 00:00 at 1× with unchanged orders and journal. A reviewer found that reducing the viewport from 1280 × 900 to 960 × 600 left the focused button below the scrollable area. The [short desk replay](evidence/photo-return/short.jpg) checks the full outline has room. The 959 px replay crosses into the older layout with Photo open, then exits with P.

## Fixed camera replay

[Reference](evidence/photo-return/fixed-before.json) · [Candidate](evidence/photo-return/fixed-after.json)

With a controlled browser clock, start moving, press G at 00:01, pause at 00:06, press P, select Bow and press Escape. Observe the view matrix sent to WebGL before and after preview. The original dropped Fixed. The largest absolute matrix entry difference was 23.141. The updated replay requires the same fixed view within 0.00001 per entry. All 16 entries matched exactly. The before and after screenshots were byte-identical. Keep angle released Fixed. A running patrol froze at 00:07 during preview and reached 00:08 on return. The fixed preview keeps the prior lock in memory while the player composes a free shot. This check measures the restored view, not the initial composition inside Photo.

## Reproduce

```sh
npm run build
npm run offline
OUT=/tmp/return node tools/photo-return.mjs
OUT=/tmp/fixed node tools/photo-fixed.mjs
node tools/photo.js
npm test
```

For a reference replay, set BUILD to the standalone HTML from f245b19 and append --baseline to each of the two new probes. The reference records the old losses. The candidate rejects them.

All 1,320 automated tests passed. The production and offline builds passed with the existing Vite chunk size warning. The legacy photo test verified PNG dimensions, repeat exports, pause and campaign subject switching. Against the development server, `SEA=1 node tools/north.js` returned two byte-identical campaign exports at 00:45. Both PNGs had SHA-256 `48e6d232e8f3dc86cc8207f6d1ad06c5cfc250dba06e8a294ab9128ce27ad228`.

These are browser checks for specific routes. They leave controller navigation, human review, other station transitions and M2 performance open. They do not cover every photo subject, zoom level or camera preset.

## Keeping Close visible on return

[Roadmap replay for #102](https://github.com/bpuryear/abyss-hunters/issues/102#issuecomment-7760172297) against 203c7fc, Chromium 156. The earlier short-window case followed Keep angle, so the hold had already been released. The new cases keep the lock throughout. Only Camera changes. Its existing heading and Close button stay in place while the rows beneath scroll. Below 420 px viewport height the whole station can still scroll to leave room for a row.

### Pointer comparison

[Previous return](evidence/camera-close/pointer-old.jpg) · [Updated return](evidence/camera-close/pointer-new.jpg)

At 120% text with the inset open, select Bow, resize from 1280 × 900 to 960 × 600 and click Return. The probe tests Close at the current scroll position before moving the pointer. It never scrolls Close into view automatically.

| After Return | [Previous](evidence/camera-close/pointer-old.json) | [Updated](evidence/camera-close/pointer-new.json) |
| --- | ---: | ---: |
| Camera panel | 340 × 356 | 340 × 356 |
| Close center on screen, CSS y | 56, clipped | 145, clickable |
| Wheel actions to reach Close | 1 | 0 |
| Scripted pointer path, CSS px | 450.54 | 426.16 |

Both pointer runs set Hold from the Camera panel and retained 273° W. The keyboard route below sets Hold before opening the panel and retained 274° W. Each comparison checks continuity within its own route. These path lengths do not measure human search time.

### Keyboard comparison

[Previous measurements](evidence/camera-close/held-old.json) · [Updated measurements](evidence/camera-close/held-new.json)

Use V → Shift+G → Stations → Camera → Photo → Bow. Resize as above, then Escape. Repeat at 100%, 120% and 120% with Show chart. The test checks the center and four inset corners of Photo, Camera and Close. Tab from Photo reaches Heading. Shift+Tab returns to Photo. The test walks the enabled controls back to Close and forward again, then checks Enter → Escape → Escape → Space. The station must stay closed as the clock advances.

The heading or Close failed the hit checks in all nine short-window samples on 203c7fc. All nine passed with the fixed heading. Panel positions and sizes matched at every stage. The clock resumed at 00:01 on all three routes. The original Photo suite, production and standalone builds and all 1,322 unit tests passed. Vite retained its chunk size warning.

An independent Astra reviewer compared two unlabeled 100% returns in [previous](evidence/camera-close/held-old.jpg) then [updated](evidence/camera-close/held-new.jpg) order. The fixed heading made dismissal clearer. The previous layout exposed the subject buttons, which now require scrolling up. This is a cost for players who want to switch subjects immediately. The hull remains small with both panels open. Camera position, artwork and the save format are unchanged.

```sh
OUT=/tmp/held-new node tools/photo-return.mjs --camera
OUT=/tmp/pointer-new node tools/photo-pointer.mjs
```

To reproduce the old behavior, set BUILD to the 203c7fc standalone, change OUT and append --baseline.

## One pointer per orbit

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [Before on ef0ec1e](evidence/orbit-touch/before.json) · [After](evidence/orbit-touch/after.json)

Restore the paused Open ocean journal in [the replay](../tools/orbit-touch.mjs). Press V and Shift+G. Drag one finger 70 px right and leave it still. Put another finger down farther right and move only that finger by 90 px.

| At 1152×720 | Previous | Revised |
| --- | --- | --- |
| First drag | [298°](evidence/orbit-touch/before-first.jpg) | [298°](evidence/orbit-touch/after-first.jpg) |
| Second finger moves | [329°](evidence/orbit-touch/before-second.jpg) | [298°](evidence/orbit-touch/after-second.jpg) |
| Cancel both, start mouse drag, tap with a finger and continue dragging | [353° stayed at 353°](evidence/orbit-touch/before-continued.jpg) | [323° advanced to 347°](evidence/orbit-touch/after-continued.jpg) |

Only the pointer that started the orbit can turn the view or finish that drag. After cancellation or release, start a fresh drag to change direction. The test uses Chromium touch emulation on Linux. Physical touch devices and trackpads remain untested.

```sh
BUILD=/tmp/ef0ec1e.html OUT=results/orbit-before node tools/orbit-touch.mjs --baseline
npm run build && npm run offline
OUT=results/orbit-after node tools/orbit-touch.mjs
```

Press P and choose Bow. A second finger moving alone used to switch Bow to Free. Now Bow survives and the original finger still switches to Free on movement. The initial replay read Bow too early on that last step. The saved test waits for each move to reach the canvas. Escape restores the held view. Shift+G releases it. The clock stayed paused at 00:00, orders stayed 037°, 10 kn and 39 m, and the manual save stayed byte-identical.

An [independent desktop replay](evidence/orbit-touch/desktop.json) checked drag, release, wheel, P → Bow → Escape, a one-degree heading edit and V twice. Zoom kept the angle but [cropped the stern slightly](evidence/orbit-touch/zoom.jpg). Entering Photo during a drag kept the orbit indicator active until release.

## Switching views during a drag

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires camera and order continuity. In 745cd20 an exterior drag could keep pointer capture across a keyboard transition. Moving toward a control could orbit the boat behind Watch or discard a newly selected Photo preset. The sea canvas now ends the drag and releases capture when giving up control. The next press can start a new orbit.

Load the 00:00 manual checkpoint, then press V and Shift+G. Start a drag and keep the button down. Enter Photo with P, choose Bow, move and press Escape. Move again before releasing. Repeat with K and Escape for Watch and V twice for chart. Finally start a drag *inside* Photo and press Escape before releasing. Start a new drag after each return. The test also exercises two touches, a simultaneous mouse and touch and a single touch cancellation.

[Original replay](evidence/orbit-boundary/before-report.json) · [Revised replay](evidence/orbit-boundary/after-report.json)

| 1440×900 | Original held view → return | Revised held view → return | Next drag |
| --- | --- | --- | --- |
| [Photo before](evidence/orbit-boundary/before-bow.jpg) / [after](evidence/orbit-boundary/after-bow.jpg) | 011° → 038°, Free orbit | 011° → 011°, Bow | 035° |
| [Watch before](evidence/orbit-boundary/before-returned.jpg) / [after](evidence/orbit-boundary/after-returned.jpg) | 086° → 165° | 059° → 059° | 083° |
| Chart | 213° → 293° | 107° → 107° | 131° |
| Drag started inside Photo | 317° → 036° | 131° → 131° | 155° |

An [independent 1920×1080 replay](evidence/orbit-boundary/desktop.json) reproduced all four revised returns and the fresh drags. The reviewer found no clipping. The review covered emulated input and framing only.

The same gestures run sequentially, so the original drift changes later starting angles. Compare each return with its own starting angle. On the revised build, cancelling a drag from inside Photo also restored 131° and the next drag reached 155°. All samples retained pause, the saved journal and orders of 037°, 10 kn and 39 m. This is a Chromium input check on Linux. Physical touch hardware, trackpads and M2 frame times remain unverified.

```sh
BUILD=/path/to/745cd20.html OUT=results/original-orbit node tools/orbit-touch.mjs --baseline
OUT=results/revised-orbit node tools/orbit-touch.mjs
OUT=results/desktop-orbit node tools/orbit-touch.mjs --desktop
```
