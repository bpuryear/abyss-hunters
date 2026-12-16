# Pilot transfer setup · #102

Training → Dispatch → Pilot transfer. Ask a new player to compare both watches, back out, then open their choice paused. Can they explain what changed between watches and find the route comparison? Record any accidental start before showing the steps below.

[Before](evidence/pilot-setup/before.jpg) · [Opening](evidence/pilot-setup/900-opening.jpg) · [Selection](evidence/pilot-setup/900-ready.jpg) · [Paused](evidence/pilot-setup/900-launch.jpg) · [Result](evidence/pilot-setup/A-stay.jpg) · [Review](evidence/pilot-setup/B-review.jpg)

On 5175b6d picking a seed-labelled button immediately began that watch. The new briefing shows both headings and the remaining time. Start paused takes one extra activation. Initial focus is Back. Tab to A or B, press Enter, then Tab twice from A or once from B to Start paused. An independent keyboard review caught Back between B and Start in the first revision. Back now precedes both choices. Back returns to Dispatch and Escape returns to Training. Reopening clears the choice.

## Standalone Chromium replay

- Keyboard at 900×600 and 960×540 with 120% UI, and 1280×720 at 100%. All three passed selection, switching, cancellation, focus and launch. See [baseline](evidence/pilot-setup/before.json) and [final](evidence/pilot-setup/cancel.json).
- Pointer saves for both watches at 960×600 and 1280×720 matched all four [previous journals](evidence/pilot-setup/save-before.json). [Reload](evidence/pilot-setup/pilot-save.json) restored the 10:43 state. Watch-specific result labels and retry after reload remain unverified. The watch selection lives in memory.
- [Six patrol checks](evidence/pilot-setup/pilot-shell.json) covered the paused handoff and route controls. [Dispatch](evidence/pilot-setup/dispatch-setup.json) passed both layout checks.
- Both [A first](evidence/pilot-setup/transfer136.json) and [B first](evidence/pilot-setup/review.json) exercised retry and switching with a controlled clock. The second run also opened Review and checked the seed under Mission record. Both runs agreed.

| Watch | Stay East | Divert West |
| --- | --- | --- |
| A | Complete 21:44 | Expired 22:00 |
| B | Expired 22:00 | Complete 21:59 |

Linux Chromium with software graphics. No first-time human test, blinded comparison or M2 performance result. Production and offline builds passed and 1,381 automated tests passed.

## Repeat

Build 5175b6d separately with the first two commands and keep its dist/Abyss.html as /tmp/pt-old.html. Run the following from the changed checkout with Chromium installed.

```sh
npm run build
npm run offline
BUILD=/tmp/pt-old.html OUT=results/pilot-before node tools/pilot-setup.mjs --baseline
BUILD=/tmp/pt-old.html OUT=results/save-before node tools/pilot-save.mjs --baseline
node tools/pilot-setup.mjs
node tools/pilot-save.mjs
node tools/pilot-shell.mjs
node tools/dispatch-setup.mjs
WIDTH=1280 OUT=results/transfer-a node tools/transfer136.mjs
WIDTH=1152 OUT=results/transfer-b node tools/transfer136.mjs
npm test
```
