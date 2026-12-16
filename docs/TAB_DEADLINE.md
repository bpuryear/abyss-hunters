# Resume preview · #103

Build owns the title preview for [#103](https://github.com/bpuryear/abyss-hunters/issues/103), the first recovery comparison in [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#6](https://github.com/bpuryear/abyss-hunters/issues/6). The interrupted-tab warning used to replace the line with the deadline and traffic. Appending it to that line risks wrapping a booked exit into the buttons. The shared recap now stays intact and the warning has a separate line.

[Before](evidence/tab-deadline/before.jpg) · [After](evidence/tab-deadline/after.jpg) · [Manual comparison](evidence/tab-deadline/manual.json) · [Backup comparison](evidence/tab-deadline/backup.json) · [Watch replay](evidence/tab-deadline/watch.json)

## Matched checks

Use Chromium with `npm ci && npm test && npm run build && npm run offline`. Each browser script takes `OUT`, `CHROME` and `BUILD`. The JSON reports include the offline file SHA-256. The [original comparison](evidence/tab-deadline/before.json) used the e83cc2d build, before the Watch change. The same preview code was present at 28bbd00. The first candidate restored the text but Breakwater overlapped the footer at 1280×720 with the menu enlarged. The second reduced title height and top spacing on short screens with a tab to resume.

- Run `node tools/tab-deadline.mjs`, then `OUT=results/tab-backup node tools/tab-deadline.mjs --backup`. Use `--baseline` with the old file to require the missing deadline. Each path tests two clocks, two widths, normal and 120% menu font size, hover and keyboard. At 21:59 compare the saved 0 kn order with the interrupted 1 kn order. Shift+Tab and Tab switch previews without loading. Enter restores paused. Reload and choose the saved order. At 22:00 the outcome replaces the deadline and the report has 11 seconds left.
- Run `node tools/tab-watch-deadline.mjs`. The booked case starts from a 21:58 checkpoint. Save at 21:59, advance to 22:00, open Watch, press Left and reload without Latest. Compare [saved](evidence/tab-deadline/saved.jpg) with [interrupted](evidence/tab-deadline/interrupted.jpg). The manual report has 8 seconds left and the live report has 7. Check both slots byte for byte and count one expiry and one report in Watch at 22:07.
- Run `node tools/tab-recovery.mjs` and repeat with `--backup --late` for opening and last-second orders. Run `OUT=results/three-jobs node tools/crew202.mjs` for the separate three-job manual fixture. It predates Long patrol tab recovery.

An independent Astra reader compared unlabeled 1152×720 enlarged captures before the spacing adjustment. They distinguished both orders, identified the missing deadline on the original, and correctly put expiry ahead of the report on the revised menu. Players still have to infer the one-second interval. This is not a timed human trial or a test of native macOS.

Chromium on Linux, manual comparison first and backup second. All 64 previews passed on offline build `55a5107e9e5c`. Each clock used 1280×720 followed by 1152×720, enlarged then normal. The opening, late backup, three-job and booked Watch checks passed on the same file. The earlier comparison lost the local deadline or outcome in 16 of 16 tab previews. Hover preceded keyboard in these functional checks. Neither player preference nor M2 performance was measured.
