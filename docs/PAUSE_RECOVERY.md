# Pause and recovery

[#102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for four pause actions, an unsaved progress warning and recovery with a preview.

On [9d34039](evidence/pause-recovery/before.json) the player had six actions, no direct Load and [no warning](evidence/pause-recovery/before.jpg). The new [pause menu](evidence/pause-recovery/pause.jpg) groups restart, new battle and conditional withdrawal under [Leave](evidence/pause-recovery/quit.jpg). Tab recovery stays on the title screen. Save / Load uses the current mode's manual slot and falls back to its backup.

## Browser checks

- [960 × 600 replay](evidence/pause-recovery/report.json) in Chromium 156. At 03:24 the player ordered 1 kn. The [comparison](evidence/pause-recovery/comparison.jpg) showed the saved 0 kn and current 1 kn. Cancel kept 1 kn. Another tab replaced the manual journal with 04:06 during confirmation. [The warning](evidence/pause-recovery/stale.jpg) left both the new journal and live boat intact. Restoring the original journal and confirming a fresh preview loaded the paused 03:24 boat at 0 kn.
- Glass Tide saved and left after confirmation, moved the old save to backup, rejected a changed primary and loaded the backup without rewriting either slot. This test uses the separate patrol format.
- An independent 800 × 480 Quick patrol exposed a live clock after Escape from Settings. After the fix, Settings focused Volume, Escape returned focus to Settings and the clock stayed at 00:01 for three seconds.
- [Booking checks](evidence/pause-recovery/booking.json) and [Watch recovery](evidence/pause-recovery/tab.json) passed on the final build. Recovery from 21:59 produced one expiry and one 22:07 report.
- [All 13 Custom launches](evidence/pause-recovery/custom-first.json) ran on the first candidate before the focus and layout fixes. Their inputs matched the baseline. Five live starts varied in elapsed time and checksum.

The unit suite passed 1,330 tests. These checks cover selected paths in Linux Chromium. Older automation that directly clicks Save battle from Pause needs the new Save / Load step. Campaign divergence, human comprehension and Mac performance still need independent verification.

## Reproduction

Use the offline page from 9d34039 as /tmp/pause-before.html for the baseline.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/pause-before.html OUT=/tmp/before node tools/pause-recovery.mjs --baseline
WIDTH=960 HEIGHT=600 OUT=/tmp/after node tools/pause-recovery.mjs
node tools/pause-patrol.mjs
OUT=/tmp/booking node tools/booking203.mjs
OUT=/tmp/tab node tools/tab-watch-deadline.mjs
OUT=/tmp/launches node tools/custom-launches.mjs
```
