# How close will this course come?

[World scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · In a local Open ocean chart select **Measure**, place A and move the pointer. Click to fix B. Esc keeps the last completed line. A preview never changes course or replaces a saved line.

The top reading estimates how long it takes to travel the length of the ruler at current ground speed. While measuring, the second reading shows how close Sable comes to B on the current forecast. It interpolates the chart’s five-second segments from now to the last published sample, usually six minutes. Changes to orders, weather or traffic can change the outcome. There is no promise of arrival. A label may be omitted on a crowded chart or when its midpoint is offscreen.

At departure 1987 in the Norwegian Sea, change heading from 036° to 196° at 9 kn. Mark the endpoint of the six-minute forecast from the starting position. At steady pace the 1.06 km line takes 3m 32s. Sable was still 613 m away then. The turn carried Sable to that endpoint at 6m 00s. The test compares the simulation with its forecast for a straight leg, a turn, drift and an early loss. A separate regression catches drift sampled after grounding had already changed the reported depth.

[Before](evidence/chart-scale/before/1152-preview.jpg) · [After](evidence/chart-scale/after/1152-preview.jpg) · [Larger chart](evidence/chart-scale/after/1440-preview.jpg) · [Browser report](evidence/chart-scale/after/report.json). An early version flashed Choose end on a held click. The revised test checks the reading while holding the mouse, leaving the chart, returning, completing the line and cancelling a replacement. Labels can still cross a dotted segment.

## Exterior movement

[Matched frames and camera log](evidence/chart-scale/motion/) · At 16 kn, heading changed from 036° to 056° over 12 simulated seconds in both runs. Two independent agents saw samples at 0, 6 and 12 seconds without HUD or depth labels, in opposite orders. Both recognized greater depth at 80 m and greater keel clearance at 24 m. Neither could confidently see a turn. The following camera kept the hull fixed in frame. The nearer seabed helped convey movement at 80 m.

These are synthetic departures on the same seabed, sampled in the actual renderer. The initial 16 m trial placed the camera above water. The 24 m replacement kept the same submerged framing. No conclusion yet about speed, inertia, miniature appearance, background traffic or human judgment. Compare a world-fixed view and following view through acceleration and braking next.

Run `npm run build && npm run offline`, `node tools/ruler-preview.mjs`, `node tools/measure186.mjs` with an explicit OUT directory, and `node tools/scale87.mjs`. Use BEFORE=1 and BUILD pointing at the prior HTML to repeat the chart baseline. The motion tool samples one frame per two simulated seconds, so its timings cannot establish real-time performance.
