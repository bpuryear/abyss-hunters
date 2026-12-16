# Title navigation and recovery

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) asks for a short title menu that keeps the existing departures and makes recovery sources distinct.

Compare [the previous title](evidence/title-navigation/before.jpg) with [the new title](evidence/title-navigation/1280-fresh.jpg). The [old](evidence/title-navigation/before.json) and [new](evidence/title-navigation/after.json) counts cover visible navigation buttons. Audio and fullscreen remain in the footer. The fresh count fell from eleven to four. With a manual save it fell from twelve to five. The replay covered 1280 × 720 and 960 × 600 at 100%, and 1152 × 720 at 120%. Each size used empty storage, a manual checkpoint, a damaged primary with [valid backup](evidence/title-navigation/1152-backup.jpg), and damaged data without a fallback.

- [New patrol](evidence/title-navigation/1280-patrol.jpg) offers Quick, Custom and [Training](evidence/title-navigation/960-training.jpg). Quick starts the existing live Open ocean departure. Custom opens scenario setup. Training collects the coastal and convoy exercises and the four practice shortcuts previously in the planner footer.
- Campaign holds North Line, Breakwater, Glass Tide and its orders. Sound Passage appears when available. Reference holds the theatre guide and service record.
- A single checkpoint opens directly. With multiple choices, Continue opens the source list. In the [same-clock replay](evidence/title-navigation/recovery.json), the manual order stayed at 9 kn while the interrupted order returned at 10 kn. In the [deadline replay](evidence/title-navigation/deadline.json), the manual save at 21:59 still had an assignment due at 22:00. [The tab at 22:00](evidence/title-navigation/tab.jpg) correctly showed an expired assignment and 98:00 of patrol time left. Recovery preserved the journal and delivered one pending report at 22:07.
- Arrow keys move between items. Right or Enter opens a submenu. Left, Escape and Back return focus to its opener. One intermediate replay lost that focus after pointer Back because the next button appeared under the stationary pointer. Only pointer movement now changes the hovered choice.

The [combined save replay](evidence/title-navigation/slots.json) checked unavailable data, backup recovery, older campaign review, Sound Passage, Glass Tide and a paused 04:00 return. Each original storage value survived. The [chart and exterior replay](evidence/title-navigation/route.json) matched the quiet and busy journals across reloads, camera changes, Watch and return.

## Reproduction

Save the offline file from a6c2fea as /tmp/title-before.html. Use the current scripts for both builds. The baseline records the prior menu density.

```sh
npm run build && npm run offline
BUILD=/tmp/title-before.html OUT=/tmp/title-old node tools/title-navigation.mjs --baseline
OUT=/tmp/title-new node tools/title-navigation.mjs
OUT=/tmp/title-tab node tools/tab-recovery.mjs
OUT=/tmp/title-watch node tools/tab-watch-deadline.mjs
OUT=/tmp/title-slots node tools/saves139.mjs
OUT=/tmp/title-route node tools/resume-route.mjs
```

## Regression coverage

The source suite passed all 1,329 tests. Both the production and offline builds completed. The eight #102 browser scripts completed with exit code zero. Run each with a separate output directory.

```sh
for check in resume-route booking203 tab-watch-deadline inset-exit crossing-watch watch-search drift-status patrol-text
do
  OUT="/tmp/title-$check" node "tools/$check.mjs" || exit 1
done
```

Patrol text recorded 16 regional, 27 busy and 21 expired items in each view at 1280 × 720. These counts alone do not establish the full density targets. A separate 1152 × 720 check opened Custom, Dispatch, Crew drill, Gale, Repair run, Convoy crossing and Coastal drill without writing the manual save. Exercise completion was outside that check.

## Remaining work

This is a title change. Custom still opens the existing planner. Its assignment list, advanced settings, first-use guidance and the in-patrol pause and save menus need separate review. Older scripts that assume a flat menu can still need route updates. Browser replays cannot establish whether unfamiliar players find Training or choose the right recovery source unaided.
