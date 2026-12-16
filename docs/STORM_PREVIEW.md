# Gale exposure during repairs

[Damage and survival #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Chart #2](https://github.com/bpuryear/abyss-hunters/issues/2) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

In a Norwegian Sea patrol on cf4082c, a repair ordered at 06:20 promised 35% hull at 07:20. The boat sank at 07:03. A warning only on the repair button would leave the chart and other work estimates inconsistent. Patrols with compartment strain now use the public weather schedule and projected depth every second in the shared movement preview. No future traffic or hidden events are consulted. Overlapping pressure and storm costs both apply. Scraping takes priority in the storm message.

## Reproduction

Run `npm run build && npm run offline` then `node tools/storm-preview.mjs`. For the earlier file set BEFORE=1, BUILD to its offline HTML and OUT to a separate directory. Matched [before](evidence/storm/before/) and [after](evidence/storm/after/) captures at 1152 × 720 and 1440 × 900 show the change. Escape leaves the paused clock and helm orders intact.

- Load the report's journal, continue, open Damage, choose Repair hull and run at 4×. Independent Chromium play and a repeat on the final build both ended at 07:03, 43 seconds after the order. [Ordered repair](evidence/storm/play/ordered.jpg) · [Outcome](evidence/storm/play/outcome.jpg) · [Clock and events](evidence/storm/play/report.json)
- The second-by-second test in `storm-preview.test.js` checks the same loss and a different choice from the same save. With depth set to 15 m before repair, the boat survives with 32.25% hull. The player retains both decisions.
- Review found the chart warning had no depth profile marker. Replaying the original orders at 00:00 and clicking the [first hazard](evidence/storm/play/forecast.jpg) now selects +24 seconds, matching live exposure.

Known limitations include the stale restore banner immediately after the order and the debrief repeating the last crew instruction after loss. A first fatal tick is outside the profile samples. Incidents outside the forecast can still change the outcome. No Mac performance or blind evaluation claim.
