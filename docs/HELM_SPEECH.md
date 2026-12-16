# Spoken helm orders · #102

Orca 48.1 on Linux Chromium 156 read the three instruments in a restored, paused patrol at 00:00. An independent reviewer identified the missing units on two sliders. The first revision fixed the sliders but Escape still produced “Depth helm Depth38 m Order 40 m clickable.” The final version names the focused group from the edit button and hides the duplicate abbreviated text until focus leaves it.

| ArrowRight, then Escape | Previously | Revised Orca speech |
| --- | --- | --- |
| [Heading](evidence/helm-speech/heading.jpg) | 38 | 38 degrees ordered. Heading actual 36 degrees, 38 degrees ordered clickable. |
| [Speed](evidence/helm-speech/speed.jpg) | 11 knots ordered | 11 knots ordered. Speed actual 9 knots, 11 knots ordered clickable. |
| [Depth](evidence/helm-speech/depth.jpg) | 40 | 40 meters ordered. Depth actual 38 meters, 40 meters ordered clickable. |

[Before audio](evidence/helm-speech/before.mp3) · [After audio](evidence/helm-speech/after.mp3) · [Before transcript](evidence/helm-speech/before.txt) · [After transcript](evidence/helm-speech/after.txt)

The recordings contain the six ArrowRight and Escape utterances, in order. Speech Dispatcher 0.12.0 sent the text through its generic module to eSpeak NG 1.52.0 in US English. The clips join the corresponding WAV outputs and omit waits, navigation and mode announcements. They demonstrate synthesized wording. They cannot establish real-time intelligibility, overlapping audio or human comprehension. The transcript retains Orca’s extra slider percentage and the depth context announcement. Orca still says “clickable” on the return group. The next Tab reaches the edit button. VoiceOver and NVDA remain untested.

## Checks

- [Baseline](evidence/helm-speech/before.json) and [candidate](evidence/helm-speech/after.json) use the same journal. The three pairs of 1152×720 captures after ArrowRight matched byte for byte, so each pair shares one image. The browser harness directly focuses each starting button and sends Enter, ArrowRight, Escape, Tab. It checks that the stored journal stays intact and the reading group releases its temporary label on blur.
- [Live keyboard checks](evidence/helm-speech/keyboard.json) cover Space after Escape, focus, rate and clock in chart and exterior on the build before the final singular-unit correction. These ran without Orca.
- [Browser lock checks](evidence/helm-speech/locks.json) verify the disabled queued speed at 04:59 and the 23 knot order limited to 6 knots at 12:15. The older flood-play.mjs replay stops on its “Set 23 kn” text assertion because the compact helm says “Order 23 kn”. The [updated shell replay](FLOOD_RECOVERY.md#patrol-shell-replay-for-102) covers the full sequence. The independent critic also flagged “1 meters” and missing Tab coverage. Both have regression checks.

## Reproduce

Build 79b36d7 separately for the baseline. Use an isolated Linux desktop session with AT-SPI, Speech Dispatcher and Chromium. Set OUT to a fresh absolute directory. Run Orca only in that isolated session because its raw debug log may include other desktop activity. Keep the raw log private.

```sh
npm run build
npm run offline
export OUT="$PWD/results/helm-speech"
mkdir -p "$OUT"
orca -e speech -d braille --debug-file "$OUT/orca.log" &
reader=$!
sleep 3
node tools/helm-speech.mjs
kill "$reader"
wait "$reader"
node tools/helm-orca.mjs
OUT=results/locks node tools/helm-locks.mjs
OUT=results/keyboard node tools/shell-input.mjs --keyboard-only
```

For the previous build set BUILD to its offline HTML and pass --baseline to both helm-speech.mjs and helm-orca.mjs. The verifier checks English Orca utterances in sequence. Speech wording can vary across versions and preferences.

## Crossing north with the heading keys

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) requires the keyboard and pointer to operate the same helm. On 95a0eaf the + and − buttons crossed north, but the native range stopped there. End followed by Right now orders 000° and Home followed by Left orders 359°. Up and Down follow the same directions. Only these endpoint steps change. The speed and depth ranges still stop at their limits.

[Earlier chart](evidence/heading-north/before.jpg) · [Revised chart](evidence/heading-north/after.jpg) · [Revised exterior](evidence/heading-north/sea.jpg)

The [baseline](evidence/heading-north/before.json) missed all 16 single steps across the two views, four repeated-key sequences and both recovery checks. On the [revised build](evidence/heading-north/after.json) both 960 × 540 at 120% and 1280 × 720 at 100% crossed north, preserved 036° actual at paused 00:00 and recovered the 001° order after reload. The manual save remained byte-identical. The [independent 1152 × 720 run](evidence/heading-north/independent.json) also checked repeated steps in both directions, a fresh pointer selection, the next arrow and visible focus on Escape.

```sh
npm run build && npm run offline
BUILD=/tmp/before.html OUT=results/north-old node tools/heading-north.mjs --baseline
OUT=results/north-new node tools/heading-north.mjs
OUT=results/north-keyboard node tools/shell-input.mjs --keyboard-only
OUT=results/north-locks node tools/helm-locks.mjs
```

For [Orca output](evidence/heading-north/speech.txt), repeat the isolated procedure above with `--north` on both helm scripts. The first run lost focus while moving to Speed. A second run announced the north sequence but missed the initial Heading focus line while the page was still being read. After allowing 15 seconds for the extended run to settle, the full transcript check passed, including 359, 0, 1, 0, 359 degrees and the return to the actual reading. Linux Chromium also passed [live keyboard](evidence/heading-north/keyboard.json) and [locked control](evidence/heading-north/locks.json) checks. Fast navigation during automatic reading, human comprehension and Mac VoiceOver remain unverified.
