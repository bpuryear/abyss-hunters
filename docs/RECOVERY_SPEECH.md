# Comparing interrupted patrols by keyboard

[Patrol UI #102](https://github.com/bpuryear/abyss-hunters/issues/102) · [Recovery #103](https://github.com/bpuryear/abyss-hunters/issues/103)

The player has two versions of the same patrol. At 21:59 the manual save has one second left on the assignment. At 22:00 the tab has just missed it. Both boats have East booked and the same speed order. The pending report is still due at 22:07 either way.

Orca used to announce individual changes in the shared preview. Switching saves could leave out the deadline, especially on a second visit when much of the text matched. Each button now has its own description before focus arrives. A lone Continue includes the source and elapsed time. The visible recap still serves pointer and keyboard users. The recovery description spells out seconds, knots and meters and identifies when the pause key applies.

## Matched patrol

[Previous speech](evidence/recovery-speech/before.txt) · [Revised speech](evidence/recovery-speech/after.txt) · [Previous replay](evidence/recovery-speech/before.json) · [Revised replay](evidence/recovery-speech/after.json)

From the 21:58 checkpoint, save at 21:59. At 22:00 press K and Left to review 21:59. Reload without returning to Latest. Focus Continue and press Enter, Tab, Shift+Tab and Tab. Only the final Enter loads the interrupted patrol. Verify the live clock is paused at 22:00, the manual and backup journals are unchanged and Watch records exactly one expiry at 22:00 and one report at 22:07.

| Focus | Elapsed | Patrol left | Local assignment | Pending report |
| --- | --- | --- | --- | --- |
| [Manual](evidence/recovery-speech/after-manual.jpg) | 21:59 | 98:01 | Due 22:00 | 8 seconds |
| [Tab](evidence/recovery-speech/after-tab.jpg) | 22:00 | 98:00 | Expired | 7 seconds |

[Earlier manual](evidence/recovery-speech/before-manual.jpg) · [Earlier tab](evidence/recovery-speech/before-tab.jpg)

## What the replay established

The 5593704 baseline announced the manual deadline only on the first visit and omitted the expired outcome on both tab visits. An earlier run gave a different subset. Orca's automatic page reading reached the footer during the first baseline focus. On the revised file the last automatic utterance preceded the first save by 3.27 seconds. Both visits to each save included the correct outcome, pending report, order, selected exit and booking. The tab reminder occurred once on each tab visit. The restored 22:00 patrol delivered one report at 22:07, with both stored slots unchanged.

[Earlier audio](evidence/recovery-speech/before.mp3) · [Revised audio](evidence/recovery-speech/after.mp3). These are concatenated eSpeak NG synthesis requests for the second manual and tab visits, with no navigation gaps. Full speech for the pair grew from 18.4 to 39.6 seconds at the test rate. Rapid navigation may interrupt it. The transcript checks requested speech, not audible completion. An independent Astra reader distinguished the deadlines, report times and orders on the first revision, flagged overlapping automatic narration and questioned whether Space would load a save. The final description says “After loading” and the replay gives the page nine seconds to settle before focusing Continue. Human comprehension, VoiceOver and NVDA remain untested.

The [title checks](evidence/recovery-speech/title.json) cover a single Continue, damaged checkpoints and replacement from a second tab. [Manual](evidence/recovery-speech/manual.json) and [backup](evidence/recovery-speech/backup.json) comparisons use the separate tied-clock fixture at 1152 and 1280 × 720 with normal and 120% menu text. Chromium's accessibility tree exposes both choices independently before hover. The original test stopped on a hidden distance label. On the new shell it opens Orders to check the visible selected exit, closes with Escape and verifies the clock.

## Reproduction

Use a fresh Linux desktop session with English Orca 48.1, Speech Dispatcher and Chromium 156. Build the offline file with `npm run build && npm run offline`. Use a separate output directory and set BUILD to the earlier offline file for the baseline. Pass `--baseline` to recovery-orca.mjs only for that file. The final step retains only the comparison from the Orca log. Keep raw desktop logs private.

```sh
export OUT=results/recovery-speech
mkdir -p "$OUT"
orca -e speech -d braille --debug-file "$OUT/orca.log" &
reader=$!
sleep 3
node tools/tab-watch-deadline.mjs --speech
kill "$reader"
wait "$reader"
node tools/recovery-orca.mjs
OUT=results/title-check node tools/title-navigation.mjs
OUT=results/manual-check node tools/tab-deadline.mjs
OUT=results/backup-check node tools/tab-deadline.mjs --backup
```

## Comparing assignment outcomes

For [the #103 follow-up](https://github.com/bpuryear/abyss-hunters/issues/103#issuecomment-7770396882), two valid patrols with different assignment outcomes now announce the outcome immediately after the button name and role. Equal outcomes keep pending work in its original position. A single save keeps its source first. The archived Orca recording above predates this change.

[Original order at 60d1cc0](evidence/recovery-speech/original-order.json) · [Assignment first](evidence/recovery-speech/assignment-first.json)

At 1440×900, Chromium 156 exposed the correct description on each of five focus visits starting on the tab and moving in both directions. A second window then replaced the manual save with a 22:00 journal with the same orders and no pending report. Both expired. The tab still described the seven-second report. Restoring the 21:59 manual journal brought the assignment back to the front. Only Enter loaded the tab. The 21:59 manual and 21:58 backup matched the original bytes after recovery. Both builds produced identical PNGs for the [manual](evidence/recovery-speech/continueBattle.jpg) and [tab](evidence/recovery-speech/resumeTab.jpg) previews. The linked JPEGs show the shared frames.

| en-us rate | Manual through deadline | Tab through expiry | Both in full |
| --- | --- | --- | --- |
| 175 wpm | 12.50 → 4.92 s | 11.74 → 3.88 s | 39.01 → 39.93 s |
| 250 wpm | 8.61 → 3.43 s | 8.08 → 2.70 s | 26.81 → 27.28 s |

These are PCM durations from the accessibility tree with “button.” appended to each name and a period at the end of each prefix. Synthesis can vary by hundredths of a second. The complete pair grew slightly. Screen reader delays and interruptions could erase part of the gain. No new Orca, VoiceOver, NVDA or human results were collected. Counterbalance the two builds and ask which save still has time after six seconds and again with unrestricted listening. Include the tied controls and check for slower recognition there.

To repeat with a 60d1cc0 offline file and the current build, run from the repository root with espeakng-loader 0.2.4 installed.

```sh
BUILD=/path/to/60d1cc0.html OUT=results/original node tools/tab-watch-deadline.mjs --original-order
OUT=results/revised node tools/tab-watch-deadline.mjs
python3 tools/recovery-timing.py results/original/report.json results/revised/report.json
cmp results/original/continueBattle.png results/revised/continueBattle.png
cmp results/original/resumeTab.png results/revised/resumeTab.png
```
