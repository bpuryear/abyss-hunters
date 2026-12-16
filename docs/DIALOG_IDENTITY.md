# Keyboard return paths and dialog names

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires keyboard navigation independent of translated headings. These checks use Chromium at 1280 × 720 with an existing manual save.

## Replays

- [Before](evidence/dialog-identity/reference-before.json), Chromium exposed an empty accessible name for Theatres and ships, Service record, Operation Glass Tide, Settings and Custom patrol. [After](evidence/dialog-identity/reference.json), all five names matched their headings. Escape returned focus to each opener. Selecting Western Pacific and then a ship retained keyboard focus on the selected button.
- [Four identical headings](evidence/dialog-identity/translated.json) in a modified copy of the offline build checked for accidental dependence on English text. The [theatre register](evidence/dialog-identity/theatres.jpg), records, briefing and settings kept their respective styles and focus paths. Custom patrol retained its original heading as a control. This exercise does not test a complete translation.
- [Before](evidence/dialog-identity/boards-before.json), Escape from New campaign [returned to the title](evidence/dialog-identity/escape-before.jpg). [After](evidence/dialog-identity/boards.json), it [returned to the same board](evidence/dialog-identity/escape.jpg). Both boards default to [Keep](evidence/dialog-identity/keep.jpg). Enter or Escape restores the original button without reopening or saving the campaign.
- In the second tab, Refit changed the corresponding campaign save during confirmation. Both cancellation paths preserved the updated storage and the existing manual save. The restored board shows the original snapshot. On 66e2653, reopening from that tab can overwrite newer progress. Reload the browser page before re-entering. These checks cover cancellation only.

The first candidate moved Glass Tide focus below the fold and dropped focus after a register selection. The final replays check the focused control and its visibility. Chromium accessibility tree results still need a human screen-reader pass.

## Reproduce

Run the baseline commands against the offline build from 4bf6538. Then run the remaining commands in the candidate checkout.

```sh
BUILD=/tmp/dialog-before.html OUT=/tmp/boards-before node tools/dialog-identity.mjs --baseline
BUILD=/tmp/dialog-before.html OUT=/tmp/ref-before node tools/dialog-reference.mjs --baseline
npm run build && npm run offline
npm test
OUT=/tmp/boards node tools/dialog-identity.mjs
OUT=/tmp/ref node tools/dialog-reference.mjs
OUT=/tmp/trans node tools/dialog-reference.mjs --translated
for test in booking203 pause-recovery custom-briefing title-navigation
do
  OUT=/tmp/$test node tools/$test.mjs || exit 1
done
```

## Campaign save integrity after #148

[Roadmap reproduction](https://github.com/bpuryear/abyss-hunters/pull/148#issuecomment-7762690588) extended cancellation through a return to title. The earlier advice to reopen the board was unsafe on the old build. When running an old copy, refresh the browser page before opening the board again.

On the patched build, Escape and Keep still restore the original view. Reopening from the title reads the saved turn. A conflicting edit opens [Reload board](evidence/board-save/northLine-stale-conflict.jpg). Press Enter to review the saved turn before choosing a new action. A manual patrol preview cannot authorize an edit on the currently displayed board.

- In [the baseline at 423a94a](evidence/board-save/before.json), both cancellation routes lost the other tab's Refit on re-entry. Stale Refit also wrote storage on both boards.
- [The patched build](evidence/board-save/after.json) preserved the other tab's exact primary bytes, backup and manual battle slot. The rendered text matched Turn 2 and [Day 2](evidence/board-save/breakwater-keep-result.jpg). The stale tab made zero storage writes across the six paths.
- [Regional passage replay](evidence/board-save/region.json) tested Western Pacific in two tabs. A [stale Escape](evidence/board-save/region.jpg) offered the saved passage. Enter restored 02:45. Cancel and a later page exit preserved the original board.
- A separate replay used the in-game Save patrol action on both boards. It triggered a title refresh behind the board and changed the campaign during confirmation of an older manual patrol. The stale actions left the new campaign and manual patrol untouched. An earlier fixture created with Node did not appear in Chromium's Continue menu. Cross-runtime save portability remains unverified.

Checks compare stored strings before writing. These tests exercise ordered actions across tabs. Browser storage has no atomic compare-and-set operation, so simultaneous writes between the final check and write remain a risk.

Run after building the offline game. The first command expects the older offline file from 423a94a.

```sh
BUILD=/tmp/board-before.html OUT=/tmp/board-old node tools/dialog-identity.mjs --baseline
OUT=/tmp/board-final node tools/dialog-identity.mjs
node tools/board-manual.mjs
OUT=/tmp/region node tools/board-voyage.mjs
node tools/pause-patrol.mjs
node --test checkpoint.test.js
```
