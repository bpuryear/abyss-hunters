# Reading damage on the regional chart

[Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2) · [Before at f356185](evidence/chart-hull/before.jpg) · [Revised](evidence/chart-hull/after.jpg)

At 06:55 the chart repeated “Contained” at the helm and above a second hull diagram. A sealed boat could repeat “Draining” three times. Hiding every damage detail would also hide the reason for slow turns. The revised Inspect hull button lists affected modules, severity and handling penalties. The helm shows the water state. High water and drainage can appear together. Damage still opens directly. During a single ordinary repair the chart drops the extra text describing what the repair will restore. Priority decisions and stabilization still need that information.

## Comparison

Build each revision with npm run build and npm run offline, then run tools/patrol-text.mjs with Node and a distinct OUT directory. At 1280 × 720 in Chromium the busy chart dropped from 153 to 144 visible letter-bearing items, including a sidebar change from 50 to 41. The [count method](PATROL_UI_PLAN.md) excludes canvas labels. The [eight other views](evidence/chart-hull/counts.json) had unchanged counts. The chart itself did not grow.

Independent review flagged the loss of severity from the diagram’s accessible name. The revised rows distinguish failed and damaged modules. The button also references the helm readings for assistive technology. A second reviewer wanted the leak state beside the drive restriction. It remains at the helm, so a player must glance down for it. The local drive warning and repeated repair clocks still take space. No human readability result yet.

Run tools/quiet210.mjs to check compact helm, Inspect hull, folded chart, exterior and unchanged paused orders. Run tools/flood-play.mjs for a live 12:15 to 13:24 recovery. Inspect the [water readings and orders](evidence/chart-hull/recovery.json).
