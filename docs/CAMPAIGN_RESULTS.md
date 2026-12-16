# North Line and Breakwater results

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for the outcome, cause, cost, confirmed changes and next choice before the chronology. The heading names the patrol outcome. The separate campaign verdict matters when a win in one sector still leaves the line behind at the ceasefire.

Tab to the campaign board, a new campaign or operation if the last one ended, Title screen or Review. New campaign and New operation open the existing replacement prompts. Escape returns to the original result with its button focused. Manual patrol saves remain separate.

## North Line

[North Line results](evidence/campaign-results/line.json) cover Rime wins and losses on turn one and on a constructed level front at turn twelve. The simulation plays to the tick before the result. Chromium resumes that checkpoint, finishes the patrol and compares the stored board against the turn resolver. [Control and balance](evidence/campaign-results/opening-win-result.jpg) are visible before opening [station times](evidence/campaign-results/opening-win-review.jpg). The replay verifies the previous board backup, one history entry, the unchanged manual slot and keyboard return to the map.

The [old dialog](evidence/campaign-results/line-before.json) used series 2004 because Chromium rejected the series 1987 Node checkpoint. On the first Rime stop, the generated x coordinates differed by about 2.84 × 10⁻¹⁴ m. The loader accepts up to 10⁻¹⁰ m when comparing regenerated coordinates, retains the saved geometry and still requires the active goal to match its saved stop exactly. Tests reject an inconsistent goal, changed hold and 1 mm displacement. The new replay includes the original series 1987. A [matched series 2004 replay](evidence/campaign-results/line-matched.json) also passed with the same times, campaign verdicts and reports as the baseline.

## Breakwater

[Before](evidence/campaign-results/theatre-before.json) and [after](evidence/campaign-results/theatre.json) use identical fixtures at 960 × 600 with 120% text. Three result screens previously scrolled by 352, 192 and 317 px. All three fit with Review closed.

- [Tender return](evidence/campaign-results/tender-result.jpg) separates patrol costs from the stores after service. The patrol ends with flooding, four torpedoes and one kit. The next board has six torpedoes, two kits and cleared compartments.
- [Operation loss](evidence/campaign-results/loss-result.jpg) verifies cancellation and a return to the correct board.
- The [last day](evidence/campaign-results/victory-board.jpg) keeps the five-day log folded and removes the expired forecast. The replay opens the log by keyboard and counts all five entries.

Tender fixtures set the assignment complete, adjust stores and stage the final return. The fifth day uses two earlier completions and two refits. These are targeted checks of the result and subsequent board. They do not establish full campaign balance.

## Competing saves

Each two-tab run launches from the board, pauses, refits in the second tab and finishes the original patrol without orders at 04:03. The [baseline](evidence/campaign-results/conflict-before.json) displayed rejected changes alongside a warning. The [new result](evidence/campaign-results/breakwater-result.jpg) reports the patrol outcome and no campaign charge. [Keyboard reload](evidence/campaign-results/conflict.json) preserves the newer refit, backup and other slots. Local-only progress has a separate label.

## Reproduce

Use the d49493b offline build for the baseline. Browser tests use Linux Chromium. Set CHROME to override its executable.

```sh
npm test
npm run build
npm run offline
for test in line-debrief theatre-debrief campaign-conflict
do
  BUILD=/tmp/campaign-before.html OUT=results/$test-before node tools/$test.mjs --baseline
  node tools/$test.mjs
done
SEED=2004 OUT=results/line-2004 node tools/line-debrief.mjs
```
