# Why Continue offers a backup · #102

In 6914866, Continue showed the backup source but gave no reason for skipping the newer save. A focused Continue now explains the rejected manual checkpoint below the existing preview. The message uses the same validation result as Save / Load. Moving to another choice hides it. A valid manual save clears it.

| Preview | Before | After |
| --- | --- | --- |
| Long patrol at 03:24 | [Title](evidence/backup-reason/title-before.jpg) | [Title](evidence/backup-reason/title-after.jpg) |
| Pilot transfer at 10:43 | [Title](evidence/backup-reason/pilot-before.jpg) | [Title](evidence/backup-reason/pilot-after.jpg) |

## Replay

Use a disposable browser context. The scripts supply test saves. They do not require damaging a player's save. Build the earlier standalone file separately at 6914866 and copy it to /tmp/backup176.html for the comparison.

```sh
npm run build
npm run offline
BUILD=/tmp/backup176.html OUT=results/old-title node tools/title-navigation.mjs --baseline
BUILD=/tmp/backup176.html OUT=results/old-pilot node tools/pilot-backup.mjs --baseline
node tools/title-navigation.mjs
node tools/pilot-backup.mjs
npm test
```

[Title baseline](evidence/backup-reason/title-before.json) and [updated title](evidence/backup-reason/title-after.json). Check Continue, ArrowDown, ArrowUp and Enter. With the same backup, a second browser tab changed the manual checkpoint through unsupported version, invalid checksum, missing, repaired and malformed states at 1280×720. Focus remained on Continue and the 22:00 assignment deadline stayed visible. The title baseline measures layout only.

[Independent Pilot baseline](evidence/backup-reason/pilot-before.json) and [updated replay](evidence/backup-reason/pilot-after.json). Both old exercises lacked the damaged-save explanation. Use Tab and Enter to restore, N to advance along the original route and Tab from the result heading. Watch A at 960×600 and 120% reaches [Other watch](evidence/backup-reason/A-result.jpg) in three Tabs. Watch B at 1280×720 and 100% reaches [Retry 10:43](evidence/backup-reason/B-result.jpg) in two. Enter should reopen Watch B paused in either case.

Both builds and 1,383 tests passed. Both Pilot results matched the baseline and both save slots stayed unchanged through retry and switching. The keyboard replay uses archived #175 journals, a truncated manual save and controlled time in Linux Chromium. Screen-reader speech, unfamiliar players and M2 frame times remain untested.
