# Desktop patrol controls · 0.174

The [previous exterior panel](evidence/core174/before/profile.jpg) had three columns for four fields. When a report had a countdown, the distance moved below the name. At 1152 × 720 with the depth profile open, the panel needed 203 pixels of scrolling. Only the first of five rows fit fully.

The revised roster gives the countdown its own column and widens the panel when a timed row appears. Each row keeps its vessel name, type, time remaining and range. The log remains accessible from the header. The idle instruction, redundant healthy-hull line and disabled prompt to select a contact no longer take up space in the exterior view. The helm still shows hull condition. A real damage message remains visible.

## Input and focus

Use the primary mouse button on an empty part of the local chart. While paused, Enter confirms the preview and Esc cancels it. While running, clicking changes course immediately. Click an empty part of the regional overview to return. The overview already shows a return instruction, so it hides the local heading hint. Alerts remain visible.

The pointer handler previously started a chart gesture for any mouse button. It now filters both ends of the gesture. Tests cover the chart, inset and regional overview. The browser check compares live heading, depth, speed and mode before and after right and middle clicks. It also tries a primary click at the same point.

When the keyboard focus is on the depth graph, closing it with Y returns focus to the profile toggle. Switching views with V keeps focus on Contact log when it is visible in both views.

## Reproduction

Run npm test, npm run build and npm run offline. Then run these commands from the project root.

```sh
LAYOUT=baseline BUILD=../Abyss-0.173.0.html OUT=docs/evidence/core174/before node tools/watch164.mjs
LAYOUT=check OUT=docs/evidence/core174/play node tools/watch164.mjs
node tools/pointer174.mjs
node tools/focus174.mjs
node tools/standalone.js
```

For the two input checks, setting BUILD to the prior release and OUT to a separate directory preserves the older failing cases. The checks use a controlled clock in Chromium on Linux. They establish neither sustained frame rate nor performance on the target Mac.

## Measured results

At 1152 × 720, the [first departure](evidence/core174/play/single.jpg) needed no scrolling. At 04:12, all five [roster rows](evidence/core174/play/profile.jpg) fit in 22 px each with the profile open. Previously the timed rows took 36 px each. The panel still has 44 px of scroll for the separate convoy update below the roster. Closing the profile reveals the [whole panel](evidence/core174/play/full.jpg). The [browser report](evidence/core174/play/report.json) checks each visible control at its lower edge and measures horizontal overflow. The paused local hint went from two lines to one. Independent review found the text legible but the small class names tight. The wider panel reduces the room available for the boat in the 3D view.

The [old pointer run](evidence/core174/oldPointer/report.json) changed course from 036° to 102° on right click. In the [new run](evidence/core174/pointer/report.json), only the primary click changed course. The [old keyboard run](evidence/core174/oldFocus/report.json) lost focus to the page body in all three transitions. The [new run](evidence/core174/focus/report.json) preserved the expected control and paused clock throughout.

The [1280 × 720 check](evidence/core174/wide/report.json) also exercises camera switching, report timers and the Home key. Reproduce with the same standalone file.

```sh
WIDTH=1280 CHECK_HELM=1 CHECK_TIMERS=1 CHECK_LABELS=1 LAYOUT=check OUT=docs/evidence/core174/wide node tools/watch164.mjs
```
