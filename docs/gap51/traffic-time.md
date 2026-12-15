# Is North passage closed?

[Previous exterior](../evidence/core127/view/old/opening.jpg) · [Revised exterior](../evidence/core127/view/new/opening.jpg) · [Revised chart](../evidence/core127/view/new/chart.jpg)

**At 00:00 North is clear.** Traffic closes the circle from 12:58 until 14:32 in scenario 1987. The return hold belongs to step two. Those facts used to appear as “Blocked” and “Later.” A first revision said “Clear · transit” and kept “Later.” One independent AI reader had to reconcile “Later” with “Clear now.” A second reviewer thought “transit” could describe the player's own trip. The final labels use “Step 2” and “closes.”

## Read the clock across a closure

Scenario 1 uses a different schedule. These four paused chart frames came from restoring saves after advancing the ordinary simulation without orders. Each link opens a separate capture.

| Elapsed | North passage | What changed |
|---|---|---|
| [13:57](../evidence/core127/reopen/837.jpg) | Clear | One second until traffic enters |
| [13:58](../evidence/core127/reopen/838.jpg) | Closed | 90 seconds left |
| [15:27](../evidence/core127/reopen/927.jpg) | Closed | One second left |
| [15:28](../evidence/core127/reopen/928.jpg) | Open | The hold still belongs to step two |

A projected arrival conflict could also hide an earlier, separate closure and turn an active closure amber. Current closures now take priority. When two warnings compete, hover over the passage status for the later transit conflict. This remains a weak point for keyboard users.

## What we tested

- [Before](../evidence/core127/bound/old.json) and [after](../evidence/core127/bound/current.json) cover three scenarios, 2,756 one-second checks per version and 18 save round trips per version. Scenarios 1 and 6 reach reopening. Scenario 1987 ends in a loss at 14:15 without orders, 17 seconds before reopening. No result was extended artificially.
- [The 1280 × 720 run](../evidence/core127/view/new/live.json) checks the exterior, chart, save, reload and restored exterior. [The separate restore test](../evidence/core127/reopen/live.json) checks the exact four seconds above. The browser captures show paused states.
- A separate [live run at 4×](../evidence/core127/reopen/rate.json) crossed both boundaries in exterior view. Neither event stopped the clock or changed the rate. After manual pause, switching to the chart preserved clock, rate and status.
- Run `node tools/bound127.mjs`, `node tools/view127.mjs` `node tools/reopen127.mjs` and `node tools/rate127.mjs` after building the offline game.

## Next experiment

The [Sea Power preview](sea-power.md) describes changing map context and time compression. The [Cold Waters reviews](cold-waters.md) describe both the value of pace control and the irritation of repeated interruptions. We kept existing clock behavior. The question is whether the display supports a decision at speed.

Counterbalance two comparable 4× departures. Ask ten first-time players to switch views, then identify current access, the next change and whether holding counts. Require eight to get all three right in both views. Record unnecessary stops and changes of plan. Treat any unexplained rate change as a defect. These are proposed thresholds. No human or direct competitor result is available.
