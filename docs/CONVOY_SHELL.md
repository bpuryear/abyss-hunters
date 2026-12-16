# Broken convoy · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## What does the captain have time to do?

At 960×600 and 120% text, [the previous layout](evidence/convoy-shell/before.jpg) clipped the clock. W worked. The [baseline check](evidence/convoy-shell/before.json) flags six missing task entries across two saves before acceptance, after acceptance and on reload.

In the [same save at 03:30](evidence/convoy-shell/start.jpg), the captain has 30 seconds to reserve a pilot. The task shows the quay closing at 11:00 and the patrol ending at 22:00. Selecting the task opens Orders. The [decision](evidence/convoy-shell/choice.jpg) starts on its heading. Enter leaves both choices and the save intact. At 05:30 the remaining 30 seconds apply to Arrival watch alone.

[Both replays](evidence/convoy-shell/orders.json) spent the remaining 30 seconds of crew time. Only the earlier save recorded the East booking. The primary journals matched the expected commands byte for byte. The backups matched the original saves. After reload both showed the revised assignment and ETA of 10:45 on chart and [exterior](evidence/convoy-shell/exterior.jpg). The earlier replay also switched to 1280×720, crossed below 960 and returned to 960×600.

## Can a player change course and finish?

[Waypoint replay](evidence/convoy-shell/way.json) · Cancel plot, cancel preview, commit W1, go Direct, release and restore Auto, accept the early booking. The [result](evidence/convoy-shell/result.jpg) recorded arrival at 09:35 and completion at 10:56. No write to the original save.

[Withdrawal at 960](evidence/convoy-shell/with.json) · [1280](evidence/convoy-shell/with-d.json) · Retry at 08:01 retained the 08:00 withdrawal and returned at 10:56. Retry before orders at 08:00 restored the choice. Continuing without withdrawal led to loss. The original journal survived both retries.

[Crew at 960](evidence/convoy-shell/crew.json) · [1280](evidence/convoy-shell/crew-d.json) · Filing used the last crew time and ended in flooding loss. Retry at 06:50 allowed assignment, pause and reassignment of Stores. Withdrawing then returned Sable at 12:42. The original journal stayed intact.

## What still needs review?

Independent play found Kelda behind the scale and the course panel covering the time and legend. A later build also failed to restore the clock after a script error. The final [course preview](evidence/convoy-shell/preview.jpg) shows paused time inside the decision and keeps the track legend clear of the helm, stations and review panel. The browser checks their rectangles. Label placement is a visual check at this position. Some symbols can still be behind the panel.

At 960, [the old briefing](evidence/convoy-shell/withdraw-before.json) needed 19 pixels of scrolling. The shared controls add help below the fold. The initial withdrawal briefing now needs 105 pixels, with Withdraw and Back both visible. Check whether a first-time player can find the extra help and distinguish the pilot deadline from the watch deadline. The fallback below 960 remains. No first-time human, blinded comparison or M2 performance claim.

## Reproduce

Use Node 24, Chromium and the standalone build. The reports include the browser version and file digest. For the baseline, point BUILD at the standalone from 6f71460 and pass --baseline to convoy-orders and withdraw146.

```sh
npm test
npm run build && npm run offline
export BUILD="$PWD/dist/Abyss.html"
OUT=results/convoy/orders node tools/convoy-orders.mjs
OUT=results/convoy/way node tools/convoy-waypoint.mjs
for script in withdraw146 crew148
do
  WIDTH=960 HEIGHT=600 SCALE=120 OUT=results/convoy/$script-compact node tools/$script.mjs
  OUT=results/convoy/$script-desktop node tools/$script.mjs
done
```
