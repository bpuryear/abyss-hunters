# Sound Passage port

[Issue #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks the port to explain readiness, the time spent on service and the consequences of leaving. After a Glass Tide win, open Campaign → Sound Passage. The heading takes focus. Tab to the service choices and use the arrow keys to compare them. Tab again to commit the selected departure. Escape from this campaign entry preserves the save and returns to the menu.

## Before and after

The [old dialog](evidence/sound-port/before.jpg) put keyboard focus on an immediate departure below the visible area at 960 × 600 with 120% text. It only showed the first buoy deadline. The [new comparison](evidence/sound-port/yard-small.jpg) shows the two service options side by side. The selected column is highlighted. The survey route is shared by both sailings.

The [baseline](evidence/sound-port/before.json) and [new replay](evidence/sound-port/report.json) use the same simulated Glass Tide finish, set one tick before rendezvous. These are the resulting patrols for this fixture.

| Departure | Hull | Repair kits | West buoy | East buoy | Escort limit |
|---|---:|---:|---:|---:|---:|
| [Leave now](evidence/sound-port/rush-launch.jpg) | 63.75% | 1 | 14:19 | 29:06 | 35:00 |
| [Refit and sail](evidence/sound-port/yard-launch.jpg) | 100% | 3 | 12:19 | 27:06 | 35:00 |

The browser checks the first buoy countdown against elapsed time, hull, kits and the overall limit after launch. Unit tests compare both buoy times against each set of orders. The replay ends at departure, so arrival at the second buoy remains untested here. Refit changes the ferry's lead. The patrol clock still starts at zero.

The keyboard replay checks neutral Enter, both directions of selection, Escape, reopening and a confirmed departure. Saved bytes stayed identical across those steps. The screen fit seven widths at 100% and 120% text. The tests use Chromium on Linux. They do not establish first-time comprehension or performance on Mac.

## Reproduce

Use the offline file from af6ecbd for the baseline. Set CHROME if Chromium is installed outside /usr/bin/chromium.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/port-before.html OUT=results/sound-old node tools/sound-port.mjs --baseline
node tools/sound-port.mjs
```
