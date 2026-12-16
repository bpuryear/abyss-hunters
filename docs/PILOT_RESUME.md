# Pilot transfer after reload · #102

In 3b90a08 both exercise saves resume at 10:43 with the correct orders. Finishing either watch then shows a seed and ordinary battle choices. Both Retry 10:43 and Other watch disappear.

| First watch | Previous result | Resumed result | Reports |
| --- | --- | --- | --- |
| A at 1280×720 | [Before](evidence/pilot-resume/before-A.jpg) | [After](evidence/pilot-resume/after-A.jpg) | [Before](evidence/pilot-resume/before-A.json) · [After](evidence/pilot-resume/after-A.json) |
| B at 1152×648 | [Before](evidence/pilot-resume/before-B.jpg) | [After](evidence/pilot-resume/after-B.jpg) | [Before](evidence/pilot-resume/before-B.json) · [After](evidence/pilot-resume/after-B.json) |

Training → Dispatch → Pilot transfer → select a watch → Start paused. Open Q, keep East, save through Stations → Patrol menu → Save / Load and reload. Continue the saved battle. Use N to advance to the result. Check the watch name, Tab to Review and open it with Enter to see the seed, then Escape. Tab to Retry 10:43 and press Enter. Verify the same watch opens paused. Finish again, choose Other watch and check the heading changes. Reload once more to check the original save.

Production and offline builds passed, with 1,383 automated tests passing. Both runs passed in Linux Chromium. The eight result texts and times matched the [uninterrupted runs](PILOT_SETUP.md) exactly. Retry and Other watch left the single saved journal unchanged.

## Identity and limits

The validated journal carries the watch seed and the four scripted orders. Check the transfer time and the entire order history before 10:43 on entry. An independent reviewer reproduced a false match with an extra speed command at 10:42. Tests cover both sides of that boundary for both seeds, later saves after switching exits and log retries at 10:42 and 10:43. An earlier log retry leaves the exercise. A custom run with an identical opening and transfer is indistinguishable and receives the same choices.

All four [archived journals](evidence/pilot-setup/pilot-save.json) from #175 loaded and re-encoded byte for byte as primary and as backup behind a damaged primary using loadBattle in Node. The browser runs used primary saves, pointer actions for result buttons and a controlled clock. The [backup UI replay](BACKUP_REASON.md) follows separately. First-time player and Mac performance checks remain open.

## Reproduction

For the failing comparison, use the same script with BUILD pointing to the standalone 3b90a08 HTML. The assertion on the missing watch name stops each baseline run at its first result. For each candidate run only the first watch is saved and reloaded. The other three outcomes exercise the retry and switch controls.

```sh
npm run build
npm run offline
WIDTH=1280 OUT=results/reload-a node tools/transfer136.mjs --reload
WIDTH=1152 OUT=results/reload-b node tools/transfer136.mjs --reload
node --test pilot-drill.test.js
npm test
```
