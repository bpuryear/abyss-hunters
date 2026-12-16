# Settings and Help

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) calls for keyboard access, stable sections and previews. Compare the [prior menu](evidence/settings/before.jpg) and [new page](evidence/settings/title.jpg) at 960 × 600. Controls, Display, Audio, Accessibility and Help have stable IDs. The section buttons accept arrow keys and Enter. Tab steps through the controls. Escape returns to the caller.

## Checks

- [Baseline](evidence/settings/before.json) and [final replay](evidence/settings/report.json) in offline Chromium 156. Volume at 64%, Economy, 120%, high contrast, reduced motion and captions survived reload. [Help](evidence/settings/pause-help.jpg) opened over a paused 03:24 checkpoint. Escape restored focus to Settings on Pause. The manual save stayed byte-identical.
- [Preview](evidence/settings/preview.jpg) and [muted crew acknowledgment](evidence/settings/crew.jpg). The player clicked the chart and confirmed a heading. The caption appeared in the available status line and cleared after three seconds. The check covers acknowledgment. Cancellation and work-start cues still need independent playback. Other sounds lack captions.
- An independent 800 × 480 check found the section marker trailing focused controls and an indistinct checkbox outline. After correction, focus and selection matched through all ten fields and the 120% resize. The next control can be partly visible at the scroll boundary. Tab brings it fully into view.
- [30 layouts](evidence/settings/widths.json) covered eight widths at 100% and 120%, 720 px height and a second height where distinct. The check focused each section link and field, hit-tested control and label corners and checked horizontal overflow. [Watch search](evidence/settings/watch.json) verified search and count sizing. [Pause recovery](evidence/settings/pause.json) retained the order and rejected a changed checkpoint.
- Build and offline packaging succeeded. All 1,330 unit tests passed.

Reduced motion suppresses automatic event camera cuts and interface transitions. Ocean movement and manual camera controls remain active. Contrast targets the title, patrol shell, Watch, pause and settings. Remapping, translated dialog routing, screen-reader output, broader caption coverage and hardware performance remain open.

## Reproduction

Save the offline build from d13c6bf as /tmp/settings-before.html.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/settings-before.html OUT=/tmp/settings-old node tools/settings-sections.mjs --baseline
OUT=/tmp/settings-new node tools/settings-sections.mjs
REPORT=/tmp/widths.json node tools/settings-widths.mjs
OUT=/tmp/watch node tools/watch-search.mjs
OUT=/tmp/pause node tools/pause-recovery.mjs
```
