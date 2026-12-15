# Changing course without losing the pilot

**0.157 · [Competitive roadmap](brief.md) · [Booking study](booking156.md)**

On **Broken convoy → 8 → North → Auto → Extra stores**, open Brief at 03:30 and accept the watch with a pilot. Press **Q** to compare passages and confirm Outer. The diamond follows the helm to Outer reach. **Pilot** stays on North passage, protecting its 12-second hold. A clear circle means traffic is absent. Neither passage accrues hold time until the assignment is secured or the captain withdraws.

Use **V** to switch views. In the exterior, open Convoy and follow Bergen. Save and continue. The game still resumes paused on the chart. Press V to see Bergen again.

## What went wrong

The [original chart](../evidence/core157/before/switched.jpg) showed North’s shorter time without explaining it. One independent reader guessed that Outer had the pilot. The [first revision](../evidence/core157/draft/switched.jpg) added the marker and a different reader correctly identified North. Both guessed that North might already allow a hold. The original warning appeared only on the selected route.

The [final revision](../evidence/core157/north/switched.jpg) labels both holds while locked. A third reader identified the selected route, booked passage, submarine and both locks correctly. The reader could not infer the unlock condition from the screenshot. The hover text explains it. Each reader was an independent agent given a single still and the same questions. These three observations identify confusion to test with people. They cannot establish a human success rate or a win over another game.

A separate reader identified the pilot, route, camera subject and locks in the [exterior draft](../evidence/core157/draft/camera.jpg), but had to infer the recipient of orders. The hint still suggested pressing V to see the vessel already on camera. The restored chart now gives that prompt and the exterior identifies Sable as the recipient.

## What survived the interruption

| Run | After changing course | Following Bergen at 4× | Exterior after reload |
|---|---|---|---|
| [0.156](../evidence/core157/before/report.json) | [Outer](../evidence/core157/before/switched.jpg) | [Bergen](../evidence/core157/before/inspection.jpg) | [Sable](../evidence/core157/before/camera.jpg) |
| [0.157 · North pilot](../evidence/core157/north/report.json) | [Outer](../evidence/core157/north/switched.jpg) | [Bergen](../evidence/core157/north/inspection.jpg) | [Bergen](../evidence/core157/north/camera.jpg) |
| [0.157 · Outer pilot](../evidence/core157/outer/report.json) | [North](../evidence/core157/outer/switched.jpg) | [Bergen](../evidence/core157/outer/inspection.jpg) | [Bergen](../evidence/core157/outer/camera.jpg) |

The [browser test](../../tools/inspection157.mjs) uses Chromium at 1280 × 720 and a controlled clock. The [simulation test](../../interruption157.test.js) also crosses Aster’s 05:18 update on seed 16. The [occupancy test](../../convoy-block157.test.js) checks that a blockage report still identifies the booked passage. The full chart includes the pilot in its existing label. The exterior inset keeps the shorter caption while the helm displays the booking.

Only a convoy subject is remembered. The [optional browser record](../../inspection-save.js) pairs the ID with a copy of the exact battle journal. A different journal, backup recovery, missing ship or unavailable storage falls back to the standard view. No camera angles, zoom or open panels are restored. The browser record does not issue an order.

## Repeat

```bash
npm run build && npm run offline
BASELINE=1 BUILD=../Abyss-0.156.0.html OUT=/tmp/previous157 node tools/inspection157.mjs
OUT=/tmp/north157 node tools/inspection157.mjs
OUTER=1 OUT=/tmp/outer157 node tools/inspection157.mjs
npm test
node tools/standalone.js
```

## Source package

From the clean release checkout, run `python3 tools/source-archive.py` to recreate the verified source ZIP in the parent directory. The script compares every included file against the checkout. The package includes this release’s captures and excludes older evidence media to keep the download small. Older screenshots linked in historical notes remain in Git.
