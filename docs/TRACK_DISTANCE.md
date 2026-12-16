# How far will the boat travel?

[Scale and movement #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Earlier turn](evidence/track-distance/before.jpg) · [Revised turn](evidence/track-distance/after.jpg)

Open **Y** and move the cursor over the profile or chart track. **Along track** adds the horizontal distance between successive one-second forecast points from now to the cursor. It includes drift while stopped and the path through a turn. The [ruler](MEASURE186.md) measures a straight span and uses current ground speed for a time reference. The forecast follows current orders, which can change the boat’s speed and direction.

In the Norwegian Sea at 9 kn and 38 m, the six-minute projection on 036° covered 1,804 m. Ordering 196° from the same start gave 1,506 m along the track and 1,171 m between endpoints. Live simulation steps matched each projected cumulative distance in both runs. No change to map width, simulation speed, handling or vessel dimensions.

The regional manual inset previously showed 6.7 km to the East exit centre while the chart showed 6.39 km to its edge. The inset now uses the same boundary as the chart and arrival condition. The [canvas test](../inset-distance.test.js) checks East, West and the unchanged legacy display.

## Checks and limits

- Run tools/profile-distance.mjs with Node after building the offline file. [Recorded controls](evidence/track-distance/report.json) cover two headings at 1152 × 720 and 1440 × 900. Check keyboard selection, accessibility text, pause state and manual orders. [Movement tests](../depth-distance.test.js) compare a diving turn, slowdown and drift with live ticks.
- A reviewer found the extra row legible but denser. The timestamp obscured the end of Sable’s name at patrol zoom. Near the boat, a line now connects the ring to its offset timestamp. When there is too little room the ring remains without a label.
- This checks displayed distances. The perceived weight of the boat, human travel estimates and performance on an M2 remain unverified.
