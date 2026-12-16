# Stations and the visible chart

Build handoff for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). The reference is 79cf692. The chart uses the same visible panel edges for captions and pointer exclusion. The exterior passes measured margins to the existing camera and formation renderer. All measurements are CSS pixels. Layout changes invalidate the cached rectangles, including font load, view switch, resize, panel changes and display density changes.

## Chart replay

[Before](evidence/patrol-bounds/chart-before.jpg) · [Stations open](evidence/patrol-bounds/chart-open.jpg) · [After resize and close](evidence/patrol-bounds/chart-closed.jpg)

At 03:24, drag from (520, 390) to (785, 390), open Stations, inspect Puffin via its moved caption, resize from 1280 × 720 to 1152 × 720 and press Escape. Replay at 100% and 120% text, each at device scale 1 and 2.

| Name ink intersecting panels | [Before](evidence/patrol-bounds/chart-before.json) | [After](evidence/patrol-bounds/chart-after.json) |
| --- | ---: | ---: |
| Open, four runs | 20 | 0 |
| Resized, four runs | 16 | 0 |

Nine names including Sable at 1280 and eight at 1152 match the reference. Skeld is out of the resized view. The test includes the canvas stroke when checking ink bounds. In all four runs the moved Puffin caption opens Puffin’s report. The paused clock, rate, three orders and journal stay unchanged through closing.

An independent reviewer caught lingering detours after closing Stations. Petrel stayed 144 px below its initial row and Tern 96 px above. Both now return within 2 px. Resetting every slot on open briefly lost Skeld. The regression check now requires the full set of names at each step.

The [first live check](evidence/patrol-bounds/clock-before.json) showed three panel measurements and six chart draws over three ticks. Fractional changes in the timer width caused a second draw on each tick. Reserving width for the digits reduced measured Stations reads to zero from 03:25 through 03:28 over 171 browser frames at 1× speed. Each paused sample also recorded zero reads over ten frames. This counts reads on one element, not total layout cost.

## Exterior replay

[Before](evidence/patrol-bounds/sea-before.jpg) · [After](evidence/patrol-bounds/sea-after.jpg)

Hold the 274° opening view and toggle Stations, then repeat with the inset enabled. The probe projects the submitted hull triangles at CSS pixel centers and counts the union behind the two rectangles or outside the viewport.

| Hull area obscured | [Before](evidence/patrol-bounds/sea-before.json) | [After](evidence/patrol-bounds/sea-after.json) |
| --- | ---: | ---: |
| 1280 × 720, Stations | 15.14% | 0% |
| 1280 × 720, Stations and inset | 33.45% | 0% |
| 960 × 720, Stations | 32.21% | 0% |
| 960 × 720, Stations and inset | 60.03% | 0% |

Closing both restores the original projected bounds. The camera stays held with the same angle, orders, journal and pause state. At 960 with both panels the hull is just 205 px wide and loses contrast in the haze. This measure excludes other controls, water effects and wake. It covers one camera angle.

## Reproduction

Run with Chromium 156 or set CHROME to the local binary. To reproduce the reference, point BUILD at the 79cf692 standalone and append --baseline to each probe.

```sh
npm ci
npm run build
npm run offline
OUT=/tmp/chart node tools/overlay-chart.mjs
OUT=/tmp/sea node tools/overlay-sea.mjs
npm test
```

Keep #102 open. Symbols can still sit behind Stations, leaders can cross or terminate behind it, and the last row of Stations can require scrolling. The probes do not certify legibility, keyboard access to grouped names, all layouts, human performance or Mac frame rate.
