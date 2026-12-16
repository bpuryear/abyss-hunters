# Continuing a patrol

## Earlier saves · [#6](https://github.com/bpuryear/abyss-hunters/issues/6)

When Recover battle opens an earlier save, the chart now uses that checkpoint’s completed ruler line and inspected ship. The clock alone cannot identify the saved chart. Changing a helm order while paused can produce two different journals at the same time. Each optional chart record must match the full journal in its slot.

A second chart record can cost up to one more copy of the journal plus the annotation. With limited storage the current chart takes priority. An older or missing chart record leaves the recovered patrol playable. This is one backup. Named saves, extended graphical stability and multi-session human testing remain open.

Run `node --test chart-save187.test.js` and `node tools/backup-browser.mjs` after the offline build. For the prior behavior set BEFORE=1 and BUILD to the previous HTML file. The browser check damages only its isolated test storage.

## Watch · [#2](https://github.com/bpuryear/abyss-hunters/issues/2)

The objective respected the size preference while all five Watch buttons stayed at 13 px. The first change fixed the chart alone. An exterior style still overrode the setting. The revised controls use the same scale in both views. Compare 100% with 120% using `node tools/objective-scale.mjs`. Check the deadline and all five controls at 1152 × 720 and 1440 × 900. Human comprehension of current and return orders still needs testing.

## Offline results

Saved a 9 kn order with Bergen selected and a 13.22 km line. Changed to 10 kn and cleared the line while paused, saved again, then corrupted the current journal. Both runs recovered the original 9 kn order. [Before](evidence/recovery-watch/before.json), the line was gone and V showed Sable. [After](evidence/recovery-watch/after.json), the line was back and V showed Bergen. The [Watch checks](evidence/recovery-watch/watch.json) found all five buttons visible and usable, with labels at 15.6 px at 120%.
