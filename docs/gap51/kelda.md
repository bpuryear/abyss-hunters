# Broken convoy · A second standalone assignment

Choose **Scenario setup → Open ocean → Broken convoy**. The heading names Kelda and the selected return passage. Begin battle starts live. In this assignment a number such as 15 stays a battle. Switch to Sealed watch explicitly to play its watch version. From New conditions, New battle starts the original Petrel assignment and Broken convoy rolls another Kelda encounter.

## Why offer a choice?

The [ordinary opening census](brief.md) found one assignment in 128 layouts. Remapping the old seed range would change what players get when reproducing a battle. An explicit selector keeps the original quick start, presets and existing journal rules. Version 16 uses a fresh theatre with the campaign's second assignment, Open ocean passages and standalone crew support. It does not import or advance a campaign. The assignment changes the weather, transit and layout. The same ships are still present.

## What changed after review?

Compare [0.143](../evidence/core145/old/setup.jpg), [the first draft](../evidence/core145/first.jpg) and [the revision](../evidence/core145/new/kelda.jpg). A reviewer could read detailed navigation information without identifying Kelda's role or the job. The heading now gives the job and destination together. The reviewer identified both on recheck. “No arrival by deadline” still needs a clearer indication that the prediction assumes current orders.

## Checks and remaining gaps

- [Paired opening results](../evidence/core145/assignments.json) use the same 128 IDs as the original audit. All 256 restored exactly. Both weather and traffic closure times differed in all 128 pairs. These runs check assignment identity. They cannot attribute a behavioral change to the objective alone.
- [1280 × 720](../evidence/core145/new/report.json) and [1920 × 1080](../evidence/core145/large/report.json) used the standalone build in Chromium. We switched assignments, rerolled, typed 15, selected Outer with manual helm, launched, saved, reloaded, continued, restarted and changed to a watch. The original save remained unchanged. [Restored chart](../evidence/core145/large/restored.jpg).
- [Journal tests](../../kelda145.test.js) check both passages, three weather presets, a legacy version 15 save, mismatched opening rejection and retries at 00:00 and 02:00 after unattended losses. Reproduce with `npm test`, `npm run build`, `npm run offline`, `node tools/assignment145.mjs`, `node tools/kelda145.mjs` and `WIDTH=1920 HEIGHT=1080 node tools/kelda145.mjs`. Set `BASELINE=1` for the previous menu.
- No successful full Kelda playthrough was established here. Independent opposing commitments, consequential changes of plan, carryover, human preference and M2 performance remain open. Keep the first roadmap gate open until paired decisions change outcomes with the same weather and geography.
