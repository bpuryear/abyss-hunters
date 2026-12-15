# Finding your boat and your save

Open ocean starts Sable in the Norwegian Sea with the clock running. Space pauses. V opens the chart. Scenario setup lets you change the departure or repeat a scenario by ID. Escape shows the current ID.

After **Save and leave**, select **Continue battle** at the top of Single battles. Check the boat, sea, time remaining, helm, weather, speed and depth before opening the paused chart. Open ocean remains the default for a new game.

| Desktop check | 0.176 | 0.177 |
|---|---|---|
| Opening at 1152 × 720 | [Scenario ID alongside location](evidence/core177/before/1152-home.jpg) | [Location, task and conditions](evidence/core177/play/1152-home.jpg) |
| Saved game | [Repeats Continue and elapsed time](evidence/core177/before/1152-preview.jpg) | [Shows the state of the boat](evidence/core177/play/1152-preview.jpg) |
| Opening with a saved battle | Three Down presses from Open ocean | One Down press |
| Reload after saving | [Two paths](evidence/core177/before/report.json) | [Two paths](evidence/core177/play/report.json) |

## What we checked

Chromium 156 on Linux. Scripted keyboard and mouse play at 1152 × 720 and 1440 × 900 started live, paused, switched views, ran the clock, saved and reloaded. Both returned at 00:01 of 22:00 with the same region and helm readings. The new leave dialog focused Cancel. A [separate run](evidence/core177/first/live.json) left without saving and verified the empty slot. [Pause menu](evidence/core177/first/paused.jpg).

At 1152 × 720 an independent tester opened setup with Right and Enter, chose Sealed watch, drew a random scenario and verified that Start paused held the chart at 00:00. Escape showed the selected ID. [Navigation](evidence/core177/nav/live.json) and [save recovery](evidence/core177/saves/live.json) checks passed.

A [second browser tab](evidence/core177/slots.json) created a save, replaced 04:00 with 03:03, removed it, exposed a backup and cleared storage. The first build lost keyboard focus when the selected button disappeared. The corrected build returned focus to Open ocean. The save path compares both original stored strings again before writing, including unreadable entries. This protects against stale confirmations. It does not make arbitrary concurrent browser writes atomic.

An independent agent preferred the revised save preview and flagged lower discoverability of Enter. That key activates the highlighted item, which can change with pointer movement. The supplied Cold Waters review, pages 3–4, shows selection details grouped with the choices and clear space for artwork. Those are campaign and vessel screens. No equivalent competitor title video was verified. This was an internal review without a blinded human preference test or Mac hardware.

## Reproduce from the repository root

```sh
npm test
npm run build && npm run offline && node tools/standalone.js
BASELINE=1 BUILD=../Abyss-0.176.0.html OUT=/tmp/previous node tools/start177.mjs
OUT=/tmp/current node tools/start177.mjs
OUT=/tmp/slots node tools/slots177.mjs
OUT=/tmp/first node tools/first126.mjs
OUT=/tmp/nav node tools/nav126.mjs
OUT=/tmp/saves node tools/saves139.mjs
node tools/menu84.mjs
```

The comparison command needs the previous release beside the checkout. Each playthrough uses a fresh browser profile and a controlled clock. These checks do not measure frame rate.
