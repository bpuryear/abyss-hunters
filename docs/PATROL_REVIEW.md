# Patrol review

Follow-up to [Patrol UI](https://github.com/bpuryear/abyss-hunters/issues/2), [Independent groups](CAPTAINS199.md) and [Damage](LOSS_REVIEW.md). Reproduce with `npm test`, `npm run build` and `npm run offline`.

- #11 and #15 · Exit comparisons no longer invent a proposed speed. Very slow drift fits two lines in the ruler. See guided-exit and travel-time tests.
- #19, #20 and #32 · Inspect follows the vessel named by the incident. The berth cutoff survives a traffic hold. The grouped chart already recognizes Port hold. See convoy tests and [Puffin selection](evidence/patrol-review/chart.json).
- #25 · A rejected legacy action used to change journal mode. Stage the transition and keep it only on acceptance. The journal-transition tests include a rejected action, exception and accepted helm change on replay.
- #33 · Scrolling and keyboard focus were already corrected in b9fda1a. Rechecked with tools/scroll210.mjs.
- #41, #43 and #47 · Use the displayed pose time for grounding, retain integrated height clearance and use the convoy pose once per vessel. The overlap was reproduced with synthetic inputs only. See grounding-save213, wildlife and exterior-subjects tests.
- #54 and #72 · Accept points along consecutive projected segments at close zoom. A stationary pointer over a replaced graph keeps hazard tracking. Deliberate movement takes over. Run `node tools/profile-redraw.mjs`.
- #67 and #79 · Show both simultaneous speed limits and continue forecasting hazards while holding inside the circle. See limit-review tests.
- #83 · Both new loss tests failed before the corrections. A shallow bank during a storm now reports both impacts. The last breach retains remaining repair time. Run `node tools/loss-review.mjs` for the separate offline storm replay.
- #52 · Shadow size and blade motion remain with the art owner. See AGENTS.md.
