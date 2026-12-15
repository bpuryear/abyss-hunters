# Compartment strain · 0.159

**Where to play** · Start a new ordinary Open ocean game and press D. The three bars beneath the cutaway show the remaining strain on Drive, Helm and Trim. Each bar fills toward a leak. After a leak, the remainder carries forward even if the crew restores the section. The chart and Damage forecasts use the current depth order.

## What the water can now do

In 0.158, scraping or staying beyond the pressure limit reduced a single hull value. That left the player with few decisions beyond restoring the hull. We considered random secondary damage. Instead the same load now has a predictable location, and changing the boat’s orientation on a slope changes which section is exposed.

- A stern scrape loads Drive and a resulting leak limits speed. Bow contact loads Trim and can lock depth. A centre contact loads Helm and can slow turns. Level contact defaults to the centre.
- Excess pressure first builds recoverable stress. Once stress reaches 100%, ongoing pressure damage strains Helm. A boat can suffer both pressure and grounding on the same tick.
- Each ten points of hull loss locally accumulated in a section creates one damage mark, up to two per section. The same damage is charged once against the hull. There is no new random roll or instant overload penalty.
- Local leaks enter the existing room ledger, crew queue, patch window, pumps and repair work. The chart stops before the first fatal tick. Environmental breaches trigger crew alerts without an external impact flash or camera cut.

These are fictional balance choices for Sable. Three sections still stand in for a larger compartment network. Pressure vulnerability and sample spacing should eventually vary by model. New ordinary starts use version 21 journals. Version 20 keeps global pressure damage. Existing special modes and other vessels retain their earlier rules.

## Failure that changed the design

The first implementation let a new leak bypass queued crew orders. A second issue let the chart predict progress after fatal ingress. Both have regression tests. An initial save failed because the launch action still wrote the old departure name into a new journal. The corrected browser run restores the damaged boat, its orders and the per-section readings.

At 04:24 in the desktop control test, a patch appeared to seal Helm while the boat remained at 195 m. The estimate only considered the existing leak. An independent replay found two marks and 93 of 600 units of water after a minute. The repair button and forecast disclaimer were also below the visible area.

The revised sheet puts pumps, patch and repair together above support assignments. The hazard line shows the current limit. A second review found that a boat aiming for the original 160 m limit could still be taking damage when that limit fell to 157 m during ascent. The warning now calls out the falling limit and avoids promising a fixed safe depth. Damage estimates now advance the same helm, bottom and pressure rules as the chart. At that same instant the patch forecast reads 15% water and rising, with Helm still leaking. Ordering 100 m before patching leaves Helm sealed and dry in the comparison. An independent reviewer matched exact hull and room state for all eight combinations of two depth orders and four crew choices over 60 seconds. Future external incidents are excluded.

## Evidence

Run `node tools/verify159.mjs` for an independent comparison against 60 seconds of live simulation with external incidents suppressed. The matrix covers four terrain and motion configurations, seven immediate crew actions, three standing orders, four initial water levels and four support assignments. All 1,344 forecasts agreed with the live simulation. The 408 losses match on time. The 936 survivors match on integrity, hull, kits and support. The script checks that forecasting leaves its input unchanged. A separate probe caught a missing Workshop delivery time when a queued patch had already consumed a kit. A regression test now covers that case.

Run `node --test *159.test.js` for the focused checks. These include mirrored slope contact, accumulated pressure, recovery, mid-turn motion after a leak, wet-room replay, queued responses, an emergency patch on the last flooding tick, crew forecasts and legacy journals. Run `npm run offline` and `node tools/open159.mjs` for the [1280 × 720 input trace](../evidence/core159/ui/report.json). It uses Chromium with an accelerated clock and the standalone artifact.

| Observation | Evidence |
|---|---|
| Helm sealed, 80% strain at 04:16 | [Before the leak](../evidence/core159/ui/strain.jpg) |
| Slow turns and water rising at 04:24 | [Helm](../evidence/core159/ui/leak.jpg) · [Damage](../evidence/core159/ui/damaged.jpg) |
| Same state after reload | [Restored](../evidence/core159/ui/restored.jpg) |
| Pumping holds water at zero while the leak remains | [Pumps](../evidence/core159/ui/pumping.jpg) · [Crew orders](../evidence/core159/ui/work.jpg) |
| A separate external incident during the repair leaves one mark | [Stabilized](../evidence/core159/ui/stabilized.jpg) |
| Second repair ends with Helm sound and dry, residual strain 71% | [Repaired](../evidence/core159/ui/repaired.jpg) |

This is a regression fixture, with no changes to the scenario or its timing. The test verifies state changes and input delivery. It does not establish human comprehension, target Mac performance or long-session stability. The cutaway geometry is unchanged.

## Matched prior build

With access to the earlier artifact, run `BASELINE=1 BUILD=../Abyss-0.158.0.html node tools/open159.mjs`. At 04:24 with identical inputs, [0.158](../evidence/core159/baseline/damaged.jpg) and [0.159](../evidence/core159/ui/damaged.jpg) both report 89% hull. The earlier boat remains dry with full turning response. The revised boat shows a Helm leak, rising water and slow turns. The primary crew controls fit at 1280 × 720. Additional support controls may require scrolling.
