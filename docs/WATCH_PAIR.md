# Watch · two reports at 00:36

Build owns Watch for [#22](https://github.com/bpuryear/abyss-hunters/issues/22) and the [#102 history comparison](https://github.com/bpuryear/abyss-hunters/issues/102). The previous controls announced two pressed buttons for a single review time. Picking a single winner would hide the other report's relationship to the sample. Both now jump to the same reading and the outline identifies keyboard focus.

[Before](evidence/watch-pair/before.jpg) · [After](evidence/watch-pair/after.jpg) · [Baseline data](evidence/watch-pair/before.json) · [Candidate data](evidence/watch-pair/after.json)

Run `npm run build && npm run offline && node tools/watch-pair.mjs`. For the old build use `BUILD=/path/to/previous.html node tools/watch-pair.mjs --baseline` with the offline output from e83cc2d. Continue at 01:07, K, focus Tern and press Enter, focus Petrel and press Space, then Latest and reload.

At 1152×720, 1280×720 and 1440×900 Chromium kept the list at 143.19 px. Two pressed controls became zero toggles. Both named buttons kept visible focus on activation. Latest cleared the count and highlights. Reload restored the same rows. An independent Astra reviewer given unlabeled 1280 captures preferred the new count and found the shared shading subtle. This comparison did not test speech output or human recognition.

The old build also crashed after 00:24 during the interruption in `node tools/seek168.mjs`. Resolving the convoy name from the current battle restored the path through 03:24 and keyboard review. In `node --test watch-change212.test.js`, Puffin and the West order retain 21:59 across reload at 22:01. The sampled gate changes at 22:00 alongside expiry. No journal migration.
