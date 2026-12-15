# Corner instruments · 0.180

The earlier exterior view spent a full strip on the helm and repeated information in side panels. Folding the entire HUD would also remove immediate steering. The alternative tested here keeps three controls within reach while leaving the scene visible behind them.

In **Open ocean**, use **Shift+O** or **Full HUD** to switch layouts. The game saves this preference. **V** changes views. **O** still folds the sidebar. The camera scale marked **View** follows orbit independently of the boat. **Briefing** opens the longer instructions. **Orders** and **Conditions** share one space. **Damage** opens the existing inspection dialog.

## What the images support

The player supplied eleven Cold Waters frames. Across underwater, nighttime surface and optical frames the instrument groups vary in size, with the chart anchored left and detail right. The enlarged chart frame drops the miniature plot. Still images do not tell us whether a player toggled a panel, changed settings or switched modes. Our own automatic layout rules are an experiment. The SUBSIM Cold Waters review values quick switching and flags unclear labels. The supplied Stormbirds Sea Power PDF, page 4, shows a substantial inset map. Private reference images stay outside the game.

The overhead surface shot shows broken sun glitter and persistent foam. The submerged side view separates a dark hull from the water with a narrow highlight and a dimmer keel. Our opening view has a brighter cyan cast and wider, smoother highlights. Independent review found too few deck features to convey scale. Compare motion, foam persistence and light falloff in subsequent rendering passes. No vessel model or water rendering change in this build.

## Checks

Compare at the same paused departure using the standalone files. Native desktop captures are under [before](evidence/core180/before/) and [play](evidence/core180/play/). Measure the height and control count of the right task panel separately from the route strip. The expanded layout spends an extra row on the return control.

Two reviewers independently read the original camera figure as ambiguous beside the heading. The revision labels it View, pulls the focus outline inside its button and renames the second Orders button Briefing. The first toolbar run flagged overflow on all six plus/minus buttons at both scales. The controls now have an explicit 20 px line height. Shift+O is ignored if the layout cannot switch, protecting the saved sidebar preference.

At 1152×720 the panel dropped from 213 to 120 px. At 1440×900 it dropped from 236 to 129 px. Both went from ten visible controls to five. The 1152 px order can wrap the seconds suffix to the next line. At 1700 px and up, the helm uses a horizontal row and leaves healthy hull details in Damage. The default requires a 1152×680 or larger regional exterior in the usual own-boat view. Other layouts, special views and damage can bring the full instruments back. This transition can be abrupt.

Reproduce in Linux Chromium with the prior standalone alongside the checkout.

```sh
npm test
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.179.0.html OUT=docs/evidence/core180/before node tools/quiet180.mjs
node tools/quiet180.mjs
OUT=docs/evidence/core180/rail node tools/rail178.mjs
```

See the [interaction data](evidence/core180/play/report.json) and [toolbar checks](evidence/core180/rail/rail.json). These are automated checks with independent internal criticism. Human preference, extended play and M2 frame rates remain unverified. The Steam gallery and Silent Hunter YouTube playlist could not be viewed in cloud Chrome.
