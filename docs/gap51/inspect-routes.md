# Can I finish before traffic arrives?

[Previous review](../evidence/core128/convoy/old.jpg) · [New review](../evidence/core128/convoy/new.jpg) · [Clock and traffic data](../evidence/core128/convoy/new.json)

**Outer is expected to be clear on arrival for just five seconds.** In scenario 15 at 10:30, Sable is due at 16:45. The convoy is expected from 16:50 to 18:06. A 12-second hold cannot finish in that gap. Traffic resets progress. Counting the first clear second, the earliest projected finish under the posted terms is 18:17. A pilot transfer could change the required duration.

The forecast already accounted for traffic. The review only warned about a convoy at entry. It now also marks a convoy due during the initial hold. A regression checks the last required second and the first second after completion. Separate scheduled closures that previously appeared only as stripes now have readable times. A synthetic case with two disjoint intervals tests the second warning.

## Inspect without committing

Press **Q** where Compare routes is available. The review stops the clock and focuses Keep course. Escape returns to the previous pace. An existing pause stays in effect. Q cannot switch passages directly or book a pilot.

- [Two views](../evidence/core128/compareNew/live.json) at 1280 × 720. Compare the [old chart](../evidence/core128/compareOld/chart-review.jpg) with the [new chart](../evidence/core128/compareNew/chart-review.jpg) and [exterior](../evidence/core128/compareNew/exterior-review.jpg). The active exit is now outlined and the footer describes the clock.
- [Scenario 7](../evidence/core128/resume/7.jpg) has a transit during the hold. [Scenario 10](../evidence/core128/resume/10.jpg) has a transit at entry. At 1024 × 600 the clock stopped during review and both returned to 4× with the same helm orders. See [run log](../evidence/core128/resume/live.json).
- [Keyboard checks](../evidence/core128/guard/current.json) cover text input, plotting, immediate switching, booking, modifier keys, repeat presses, Enter and Escape. The tests ran in Linux Chromium.

## Where the design still loses

Two separate AI readers saw one version each. Both inferred the five-second gap. Only the revised reader could tell what Escape would do. That reader still questioned whether a convoy resets progress. This gives no evidence of faster traffic comprehension. The long sheet can cover the right end of the inactive watch strip. The exterior pause hint can also compete with the dialog.

[Cold Waters](cold-waters.md) reviewers value pace control. The [Sea Power](sea-power.md) preview places contextual information beside a working chart. Keep measuring whether captains retain their place and pace while inspecting the world. For the next human comparison, time how long it takes a reader to distinguish clear entry from a completed hold. Test a short explanation of the lost progress against the present warning. Keep the clock and order checks as separate release gates.

Run `npm run build` and `npm run offline`, then use Node on `tools/compare128.mjs`, `tools/guard128.mjs`, `tools/convoy128.mjs` and `tools/resume128.mjs`.
