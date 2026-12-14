# Damage control · six rooms

Version 0.26 implements the paired-room option in Single battle. Workshop provides a kit, Quarters drains the wettest section and Stores drains across sections. Each closes while its linked section is at least half full. See GAME_DESIGN.md for shipped rules and PLAYTESTS.md for results.

## Original design test

**Keep three sections visible and test six selectable rooms.** A room earns its place if damage there changes a decision. The original build tracked three sections with separate water levels and one crew. The six rooms below are proposed gameplay spaces for Sable. They do not describe an actual vessel.

## Evidence and limits

- The supplied [Silent Hunter IV review](SH4_REVIEW.md) describes automatic watches and several local casualties competing for a single crew. That supports keeping routine work automatic. It also raises a balance risk if flooding compounds too quickly.
- The [Cold Waters visual study](COLD_VISUALS.md) records a highlighted compartment and overall condition in the manual on page 38. In Abyss a selected section highlights its crew orders. Both the local and boat readings remain visible.
- [Silent Hunter V and Sea Power](COMBAT_SURVEY.md) informed the choice to keep a single-click overview available. Crew presence matters, and travel between stations can interrupt time-sensitive play.
- UBOAT was a reference supplied by the player. No independent UBOAT playtest or verified manual was available for this review. No comparison below establishes parity with any commercial game.

## Six-room proposal

| Section | Selectable room | Distinct consequence to test |
|---|---|---|
| Drive | Machinery | Reduced movement until the crew completes a job |
| Drive | Workshop | A second job takes longer while its workbench is inaccessible |
| Helm | Control room | Slower helm response |
| Helm | Crew quarters | A displaced watch cannot relieve the active crew |
| Trim | Trim room | Depth orders remain on hold |
| Trim | Torpedo room | Flooding cuts off this compartment and strands its assigned crew |

Show three bays at a glance. Reveal each pair of rooms when the player clicks the section. A six-way split across the current view would leave about 160 pixels per room before margins. Keep a single local water reading per room and a separate boat total. Use text for consequence and work remaining, plus amber light for attention. Avoid cosmetic rooms that repeat an existing penalty.

## Trial before adding more complexity

Compare one crew with two crews against the same seeded incidents. In one version the second crew can help a delayed crew, in the other it can only take a separate job. Avoid hiding a penalty for cancelling work. Record the first choice, abandoned assignments, flooding at the next incident, losses, and whether the player understood the remaining fault. Reverse the urgent room in a second trial and counterbalance order. A proposed first test is six of eight new players correctly predicting the consequence and changing their choice when the risk reverses. This human trial has not run.

## Current baseline

[Single battle at 02:39](evidence/core24/damage-orders.png) has two leaks. Helm is 42% flooded, Trim has just sprung a leak, and Drive is dry. Together this gives 14% boat water. The new layout separates where water accumulates from which rooms still leak. Forecasts hold future incidents constant. Local water currently follows the same overall loss and inflow rules as before. There is no separate crew injury model or independent room-level failure threshold yet.
