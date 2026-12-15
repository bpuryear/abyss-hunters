# How far apart are the ships?

**Open Convoy crossing #371 with Outer reach selected.** At 03:06, pause, switch to External, choose Convoy → View formation and press G to fix the camera. L hides the ship labels and the ruler together. Use I for a ship report or R after a closer look.

## Hold a close view

Select a civilian ship in the formation, then press **G**. The camera stays over that patch of water. Press G again to orbit, or R to restore the fixed group. If the hull approaches the edge or the space between panels gets too narrow, the camera returns to orbit.

Compare each pair before looking at the roster. Which ship moved? The crops omit the interface. The selector in the offline study also includes the earlier group views with labels.

| Ship | 03:06 | 03:16 | Full screen and record |
|---|---|---|---|
| Bergen | [First](../evidence/core118/G2/sea-0.jpg) | [Second](../evidence/core118/G2/sea-10.jpg) | [Desktop](../evidence/core118/G2/frame.jpg) · [Run](../evidence/core118/G2/motion.json) |
| Puffin | [First](../evidence/core118/G3/sea-0.jpg) | [Second](../evidence/core118/G3/sea-10.jpg) | [Desktop](../evidence/core118/G3/frame.jpg) · [Run](../evidence/core118/G3/motion.json) |

Bergen travels about 5.14 m in ten seconds. Puffin stays put. A separate 30-second projection test places Bergen 17–19 pixels from its start in a 640 × 510 opening. Moving the observer and turning its heading leaves the projected ship anchor unchanged. This calculation excludes waves. The hulls differ, so this pair cannot isolate camera effects. A controlled follow-up should use the same hull, wave phase and initial composition across stopped and slow runs, with camera rotation held constant.

Two independent agents each saw a different unlabeled pair and correctly classified it. A third saw both and classified both correctly. All were told the camera was stationary. The Bergen readers noticed a small shift down and right. Neither pair establishes that a person will notice motion during play. The earlier group-view test had a different presentation and different readers. No comparative win is claimed.

Run `node --test close-frame.test.js`. After building the offline game, run `ID=G2 OUT=/tmp/bergen node tools/close118.mjs` and repeat with G3 and a different output directory.

## Same moment, different scales

The [full chart](../evidence/core117/desktop/chart.jpg) and the [formation view](../evidence/core117/desktop/frame-0.jpg) are taken at the same simulation second. The chart uses enlarged symbols. The exterior preserves the physical hull sizes. The scene has its own horizontal ruler because the chart and the camera show different areas. North is right in this exterior view. Each ship label gives speed in knots and distance from Sable in kilometres. The header gives the widest separation within the group.

The exterior ruler measures mean sea level at its own row. Objects lower in the view are closer and appear larger. Do not use the bar as a vertical ruler or as a fixed number of metres per pixel everywhere. The scale automatically adjusts as the group separates or the available screen area changes.

## Slow and stopped

Compare the [old view](../evidence/core117/old/view-0.jpg) and [old view ten seconds later](../evidence/core117/old/view-10.jpg) with [the updated one](../evidence/core117/desktop/view-0.jpg). Which vessel has stopped? Check the positions [ten seconds later](../evidence/core117/desktop/view-10.jpg). The crops exclude the speed column on the right.

| Ship | Speed | Travel over ten seconds |
|---|---:|---:|
| Fjord | 9 kn | 46.30 m |
| Bergen | 1 kn | 5.14 m |
| Puffin | Stopped | 0 m |

Two independent agents each read one crop without the roster. The reader seeing 0.116 identified Fjord from its wake but could not separate the other two. The reader seeing the [first labeled version](../evidence/core117/release/view-0.jpg) identified all three states and the scale but could not tell what the kilometre figures referred to. Hover a label to confirm the distance is from Sable. These are two observations, with no human trial or preference ranking.

In the [earlier water study](water.md), all six readers mistook Bergen for stationary. This revision adds instrument readings. It does not increase the size of a slow wake, shorten the route or change the simulation. Test label-free motion separately. A readable speed does not establish that motion looks convincing.

## Verification and limits

The [projection sweep](../evidence/core117/extent.json) samples 96 Open ocean departures at one-minute intervals through ten minutes or game end. Each of 952 moments has two fresh camera fits at three viewport sizes. None of the 5,712 projected layouts showed overlapping ship labels or an intersection between the ruler and a ship label. The calculation uses mean sea level, omits other controls and creates a fresh fixed camera at each sample. It cannot establish uninterrupted framing during an entire voyage.

A separate review found that Puffin in Open ocean #2 at 03:03 showed a small positive speed on the label but zero in the report. Both now show less than 0.1 knots. Only a true stop shows Stopped. The [0.116 control](../evidence/core117/old/motion.json), [earlier 1024 × 600 trial](../evidence/core117/compact/motion.json), [1280 × 720 release](../evidence/core117/desktop/motion.json) and [1920 × 1080 release](../evidence/core117/large/motion.json) include version hashes and positions. The smaller trial predates the rounding correction.

The ruler tests measure its endpoints against independent 3D projection for 144 combinations of heading, radius, row and viewport. The [Cold Waters and Sea Power references](world.md) motivate showing both overview and local scene. They do not define this ruler or establish that our presentation matches theirs.

Run `node --test sea-ruler.test.js` and `node tools/extent117.mjs`. After building the offline package, run `OUT=/tmp/formation node tools/scale117.mjs`. Set WIDTH and HEIGHT to change viewport, or set BASELINE=1 and BUILD to the previous offline package to collect a control.
