# When filing costs the last crew shift

Open **Scenario setup → Broken convoy**, type **1278452648**, choose **Auto** and **Extra stores**, then start on North. When Kelda diverts at 06:50, choose Brief. Press W when the cargo report is showing to open the same decision. Keep the original helm orders for the comparison.

The [old brief](../evidence/core148/old/choice1278452648.jpg) gave the support budget without the water level. In [the revision](../evidence/core148/new/choice1278452648.jpg) water is at 25% and rising. In one minute, assuming no new damage, the projected readings are 35% on current orders and 14% with Stores. Filing immediately spends all 30 seconds. The other choice gives up credit but leaves the crew available.

## What happens in play

From a prepared version 17 journal at the decision, filing and leaving the boat unattended [lost Sable](../evidence/core148/new/lost.jpg). Choosing the filing entry and retrying restores the moment before orders. Assign Stores, pause the job and check that filing is available again. Assign Stores again, choose Withdraw, confirm and resume. Sable [returned at 12:42](../evidence/core148/new/safe.jpg) without mission credit. The [earlier three-way control](cargo.md) lost the boat when the player withdrew and left the crew idle.

In [scenario 6 with Standard supplies](../evidence/core148/new/choice6.jpg), filing leaves 30 seconds. Stores is still affordable. The [full run from setup](../evidence/core148/full/report.json) earned mission credit at 12:19. The replay withdrew instead and returned at the same time.

A reviewer read the [first assigned view](../evidence/core148/draft.jpg) as promising another 30 seconds after Stores. The [revised view](../evidence/core148/new/assigned.jpg) distinguishes committed and free time. Pausing preserves work already done. The first second of work in the limited-budget case makes filing unaffordable. The reviewer identified that constraint after revision. One note about separate options is redundant when no alternative jobs appear.

## Forecast checks

[Replaying 146 previous diversion cases](../evidence/core148/forecast.json) with Extra stores offered Stores immediately in 87 cases. The room was closed in seven. Another 52 preceded the first breach. Of 87 optional forecasts, 79 projected less water and eight projected no improvement. Work can stall if a compartment floods.

We tested 146 current-order projections and 87 with Stores. Every one of the 200 branches without a new incident matched the simulated water amount at 60 seconds. The other 33 experienced new damage outside the forecast assumptions. This reused sample measures forecast consistency. It does not show improved human decisions or more frequent survival reversals. The prior [balance finding](cargo.md) stands.

## Reproduce

Run `npm test`, `npm run build`, `npm run offline`, `node tools/standalone.js`, `node tools/check-crew148.mjs` and `node tools/cargo147.mjs`. Run `node tools/crew148.mjs` for [1280 × 720](../evidence/core148/new/report.json), `WIDTH=1920 HEIGHT=1080 OUT=/tmp/crew148wide node tools/crew148.mjs` for [1920 × 1080](../evidence/core148/large/report.json) and `BASELINE=1 node tools/crew148.mjs` for [the prior build](../evidence/core148/old/report.json). Browser tests use a controlled clock. M2 performance and human playtesting remain open.
