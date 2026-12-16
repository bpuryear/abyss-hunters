# Coastal and Crew drills · [#102](https://github.com/bpuryear/abyss-hunters/issues/102)

## Coastal drill

From New patrol → Training → Coastal drill, let the live clock advance, pause with Space and press V. At 960×600 and 120% text the [old clock](evidence/coastal-shell/old-live.jpg) clipped its digits. The [new exterior](evidence/coastal-shell/960-live.jpg) separates the moving clock from the 05:30 deadline. Both 1280×720 runs used 100% text. The old screen already showed the time there. Live starts differ by a few seconds because the replay waits for a real clock tick.

Open the task and read Routes and timing in Briefing. Coastal orders take effect as soon as you place W1. The briefing previously described options that belong to Open ocean. From Stations → Chart tools, cancel Add waypoint with Escape, then place W1. Check Auto, 16 kn and unchanged depth. Switch views twice with V. In Tools press Enter on Direct. The old control vanished and left keyboard focus on the page. The first migration also left Tools open. [Direct now closes Tools and focuses Stations](evidence/coastal-shell/960-direct-focus.jpg). Open Orders, switch to Manual and back, then select West with Enter. Speed and depth stay ordered and the paused clock stays fixed. Independent review found “No entry before deadline” sounded irreversible. The new forecast says “Current course misses deadline” and changes to an ETA on Direct. The later 12-second hold is available in Orders. The open Tools panel can cover chart labels on the right. Close it with Escape to read that part of the chart.

[Before replay](evidence/coastal-shell/coastal-old.json) · [Current replay](evidence/coastal-shell/coastal-final.json). The baseline records missing task deadlines and lost focus as losses. The current run requires visible keyboard focus to return specifically to Stations.

## Crew drill

Start Crew drill with Workshop suspended at 03:03. Choose Stores, run at 1× for 16 simulated seconds and pause. Escape returns to the chart. Save from the pause menu, reload and continue the battle. Compare [before](evidence/coastal-shell/old-restored.jpg) and [after](evidence/coastal-shell/960-restored.jpg). The clock stays at 03:19 and the job has 14 seconds remaining. [Stations](evidence/coastal-shell/960-stations.jpg) puts each timer below its label after the first playtest found “Stores14s” and “Damage [D]Main” on single lines. Independent review also caught a missing “Breach fatal” warning. At 03:19 the warning now shares the exception area with rising water, while the drive limit stays at the helm. The test checks the warning on both sides of reload. Stations still has more actions below Support at 960×600 with little indication to scroll. Reopening Support restores the same panel with 41 seconds of crew time.

[Previous journals](evidence/coastal-shell/crew-before.json) · [Current journals](evidence/coastal-shell/crew-final.json). The crew replay advances the browser clock under test control and compares the restored panel, job progress and stored bytes. No simulation or save format change.

The final offline build passed 1,377 automated tests. Both [Convoy crossing](evidence/coastal-shell/crossing.json) and [Broken convoy](evidence/coastal-shell/kelda.json) retained their Direct preview. Broken convoy reached its result at 10:56. All four Crew journals were byte-identical.

## Reproduction

Use the offline build from 5104c35 as /tmp/coastal-before.html. On Linux with Chromium and npm dependencies installed, run the following from the candidate checkout.

```sh
npm run build && npm run offline
BUILD=/tmp/coastal-before.html OUT=results/coastal-old node tools/coastal-drill.mjs --baseline
BUILD=/tmp/coastal-before.html OUT=results/crew-before node tools/crew-drill.mjs --baseline
node tools/coastal-drill.mjs
node tools/crew-drill.mjs
node tools/convoy-waypoint.mjs --crossing
node tools/convoy-waypoint.mjs
npm test
```

These checks cover two training routes and shared waypoint controls. Smaller fallback screens, screen-reader output, human comprehension and high-detail timing on the target Mac remain unverified here.
