# Keeping the exterior steady during repairs · 0.211

A single repair used to replace the entire corner HUD and reframe the camera. The same 06:55 save now keeps the submarine in view and keeps manual speed orders beside actual speed. Support opens its own deck directly. Shift+O toggles layout without changing the helm. The repair status is visible in Orders and Conditions.

One contained leak at zero water keeps the corner view. Any accumulated water, positive inflow under repair, active environmental damage, critical hull or pending crew decision retains the full instruments. These are display rules only. The alternative of always suppressing the full view could hide escalation. The current fault stays under the boat name. An isolated historical damage message drops out during the repair, while a crossing update on the same tick stays visible.

## Comparison

| Size | 0.210 | Corner | Full by choice |
|---|---:|---:|---:|
| 1152 × 720 | [208](evidence/core211/before/1152-initial.jpg) | [122](evidence/core211/play/1152-initial.jpg) | [210](evidence/core211/play/1152-toggle.jpg) |
| 1440 × 900 | [213](evidence/core211/before/1440-initial.jpg) | [122](evidence/core211/play/1440-initial.jpg) | [215](evidence/core211/play/1440-toggle.jpg) |

[Baseline](evidence/core211/before/report.json) and [candidate](evidence/core211/play/report.json) count visible DOM tokens with letters or digits. This excludes canvas labels. It measures reading load only approximately. The full layout gained a toggle and remains crowded. An independent reviewer found the hull roughly doubled in apparent width at 1152, but flagged the duplicate return and old hit message. Removing both took the corner count from 134 to 122.

[Wide screens](evidence/core211/wide/report.json) use a low horizontal helm. At 1700 × 720 and 1920 × 1080, Damage and Support opened their respective decks and returned to the same paused state. [Recovery](evidence/core211/recovery/report.json) exercises a save at 07:25 and completion at 07:55. The helm stays at zero until the explicit 1 kn order. A second save restores actual movement at 08:03. The harness drives the game clock in Chromium. This does not establish hardware frame rates, long-session stability or human comprehension.

## Reproduce

Run on Node 24 with Chromium. The earlier executable supplies a visual benchmark. Future features can change the save format. Check that a current build can resume its own saves.

```sh
npm test -- --test-concurrency=4
npm run build && npm run offline && node tools/standalone.js
BUILD=../Abyss-0.210.0.html node tools/repair211.mjs
node tools/repair211.mjs
node tools/wide211.mjs
node tools/recovery211.mjs
```
