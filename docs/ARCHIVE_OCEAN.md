# Open ocean checkpoint recovery · #102

The original Open ocean journals use Auto, W1 and Direct. Restoring them at 900 px or wider now uses the same compact helm and stations as the crossing drills. The chart retains the original version and the journal retains its original orders.

| 960×540 at 120% | 01c9e81 | Revised |
| --- | --- | --- |
| Paused at 05:59 | [Toolbar](evidence/archive-ocean/before-chart.jpg) | [Patrol](evidence/archive-ocean/after-chart.jpg) |
| Crew and reports | [Clipped report](evidence/archive-ocean/before-watch.jpg) | [Two columns](evidence/archive-ocean/after-watch.jpg) |

## What to replay

- Continue at 05:59. Use the task for Orders and Stations for Chart tools. Tab to Support, Enter, Escape. Check the blocked Workshop and return focus. Press K, then / and Tab to the first report. Inspect the previous crew change at 05:55. Escape and use V twice to switch outside and back. The [independent replay](evidence/archive-ocean/after.json) preserved the clock, helm and storage at 960×540 and 1280×720. [Previous run](evidence/archive-ocean/before.json).
- At 05:59 the chart reports the Workshop water hold. N advances to [06:02](evidence/archive-ocean/resumed.jpg) with 42 seconds of work left. The original clipping assertion failed on the [older build](evidence/watch-short/crew-after.json) and passed at [960×540](evidence/archive-ocean/crew-960.json) and [1280×720](evidence/archive-ocean/crew-1280.json). [Paired reports](evidence/archive-ocean/pair.json) still passed at four short sizes.
- An independent reader caught incorrect help for these journals. Switch exit immediately starts Auto and clears W1 except when a hold requires comparison. [Both versions](evidence/archive-ocean/orders.json) loaded with W1 brake, kept it on cancellation, changed to East on Direct, released Auto and switched to West. Reload restored the original W1. Unit tests separately re-encoded the new commands and verified their chart versions.

The first layout fix cleared the toolbar but left crew history scrolling. A second version clipped search on focus at 120%. [Search](evidence/archive-ocean/search.jpg) now stays beside the crew table. This costs chart space while Watch is open on short displays. Expand retains the scrolling view with a wider depth plot. These checks used Linux Chromium. No Mac performance, human comprehension or screen-reader speech result.

## Commands

Build 01c9e81 separately and copy its offline HTML to /tmp/ocean179.html for the comparison.

```sh
npm run build
npm run offline
BUILD=/tmp/ocean179.html OUT=results/archive-before node tools/archive-ocean.mjs --baseline
node tools/archive-ocean.mjs
node tools/archive-orders.mjs
WIDTH=960 OUT=results/crew960 node tools/crewdesk108.mjs
WIDTH=1280 OUT=results/crew1280 node tools/crewdesk108.mjs
OUT=results/pair-short node tools/watch-pair-scale.mjs --short
npm test
```

Both builds passed and all 1,386 automated tests passed.
