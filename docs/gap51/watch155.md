# Arrival watch · The cost of changing orders

**0.155 · [Competitive roadmap](brief.md) · [Previous crew experiment](schedule154.md)**

Start **Scenario setup → Broken convoy → 8 → North → Auto → Extra stores**. Open **Brief** between 03:00 and 05:59. With assistance and accelerated time the game pauses at 05:30 if the offer is available.

Fleet wants evidence that East Quay is still taking deliveries. Keep the original assignment and a diversion can be filed for 30 seconds of support. Accept **Arrival watch** and the same time is spent immediately. The crew automatically records a delivery. A diversion then earns no credit. Both assignments still require a safe return. The change is final within that run.

![The two assignments in the desktop brief](../evidence/core155/ui/offer.jpg)

## Is the information worth acting on?

Each departure had identical conditions up to 05:30. One branch kept the original objective. The other accepted the watch. A third policy chose between these branches using only Kelda’s visible state. It kept the original assignment when Kelda was waiting and accepted the watch otherwise. Each branch filed if eligible or withdrew if the objective failed, then used the same active crew routine.

| Mission credit | [First 64](../evidence/core155/choice.json) | [Unseen 64](../evidence/core155/holdout.json) | Total |
|---|---:|---:|---:|
| Keep original | 22 | 26 | 48 |
| Accept watch | 37 | 33 | 70 |
| Decide from queue | 43 | 45 | 88 |

**The queue helps predict delivery.** Seed 2825799124 rewarded keeping the original assignment. Seed 2998870789 rewarded accepting the watch. On 473082889 the queue was misleading. Kelda delivered at 10:56.

**The boat’s fate is still unchanged.** All three policies brought the same 118 boats home, with identical return times. Ten timed out. Neither order changed cargo movement. This is a prediction about an independent group. It leaves the broader goal of influencing that group unresolved.

## When to interrupt

On the same 64 unseen starts the queue rule earned [33 credits at 03:00](../evidence/core155/time180.json), 45 at 05:30 and [52 at 05:59](../evidence/core155/time359.json). At 03:00 it accepted every time. We moved the assisted interruption to 05:30 to allow time for inspection and kept manual access from 03:00. These follow-up times reuse the sample. There is no measured advantage to acting early here.

Next, test whether committing crew early preserves a later repair opportunity at the cost of acting with incomplete information. Reject the change if waiting still wins everywhere. Keep the current version as a control. No human preference result is implied.

## Reproduce

Run the commands below from a checkout with dependencies installed. The browser test uses Chromium and a controlled clock. It checks keeping orders, reopening Brief, accepting, saving, restoring, completing the mission and retrying before the decision. [Restored orders](../evidence/core155/ui/restored.jpg) · [Debrief](../evidence/core155/ui/end.jpg) · [Browser record](../evidence/core155/ui/report.json)

```bash
npm run build && npm run offline
node tools/watch155.mjs
node tools/choice155.mjs
node tools/choice155.mjs --holdout
DECIDE=180 node tools/choice155.mjs --holdout
DECIDE=359 node tools/choice155.mjs --holdout
npm test
```
