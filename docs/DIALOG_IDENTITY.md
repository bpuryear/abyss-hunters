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
