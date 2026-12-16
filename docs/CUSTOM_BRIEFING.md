# Custom patrol

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) calls for one assignment list, one selected briefing and Start. Open New patrol → Custom. Use Up and Down to compare assignments or Home and End to jump to the first and last. Tab leaves the list in one step. The selected briefing shows Sable, the year, objective, difficulty, time limit, initial view, exit and route chart. The difficulty labels describe the decisions in each assignment. They are editorial estimates and have no effect on the simulation.

Compare the [old planner](evidence/custom-briefing/before.jpg) with [Custom patrol](evidence/custom-briefing/1280-default.jpg), the [short window](evidence/custom-briefing/960-default.jpg) and [Exchange at 120%](evidence/custom-briefing/1152-selected.jpg). The new [Advanced view](evidence/custom-briefing/1280-advanced.jpg) holds scenario ID, conditions, exit, applicable helm choices, repair detail and Route trial. Review briefing returns to the selected assignment before launch. The area chart and depth practice remain available from the briefing.

## Checks

[Baseline](evidence/custom-briefing/before.json) and [candidate](evidence/custom-briefing/after.json) use 1280 × 720 and 960 × 600 at 100%, plus 1152 × 720 at 120%. The first candidate lost the paper dialog width when the heading changed. The next one required scrolling for the final three choices at 960. The revised layout exposes all 17 main controls, including all 13 assignment buttons, at the three sizes. The old planner showed 22 controls with scenario ID and Random immediately visible.

[Launch journals](evidence/custom-briefing/launches.json) cover every assignment in a fresh browser context at 960 × 600. The test opens the game, checks the initial view and pause state, saves through the pause menu and decodes the actual journal to compare the assignment, limit, exit, helm and speed. Five departures began live in the exterior view and eight opened on the paused chart. Long patrol allowed two hours with the assignment still due at 22:00. Coastal drill allowed 05:30. The remaining eleven allowed 22:00.

[Advanced keyboard replay](evidence/custom-briefing/advanced.json) at 1152 × 720 and 120% used 4294967296 to check the upper bound. Review returned focus to the invalid field. Escape restored the prior valid ID. The area chart returned focus to its opener. Watch relief used ID 7, West and manual helm. Exchange forced East and Auto. Switching back to Watch relief restored West and manual, then launched at 00:00 with 9 kn ordered.

## Reproduction

Save the offline build from 103fe41 as /tmp/custom-old.html. Build the candidate and run the current scripts.

```sh
npm run build && npm run offline
BUILD=/tmp/custom-old.html OUT=/tmp/custom-old node tools/custom-briefing.mjs --baseline
OUT=/tmp/custom-final node tools/custom-briefing.mjs
OUT=/tmp/custom-launches node tools/custom-launches.mjs
npm test
```

These checks cover setup and the opening checkpoint. They do not establish mission completion, difficulty calibration, player discoverability or performance on Apple hardware. Historical scripts that click the old scenario tabs or an always-visible ID input need updated routes. First-use guidance and the in-patrol pause and settings flows remain open.
