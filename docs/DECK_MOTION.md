# Deck animation transfers

[Art handoff for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) following the [Soviet refit](AK630.md). The extra moving geometry raised pose costs on three ships. This change targets redundant vertex transfers. It keeps animation timing, draw topology, packed geometry, the near threshold and distant poses intact.

## What changed

Previously every changed bearing submitted all positions and normals from the first mount through the end of the mesh. A stationary aircraft lift could trigger both uploads. Now pitch alone skips the house. The lift updates only positions and only when its height changes. Three clears the pending range after an update. A skipped draw extends that range on the next change, retaining earlier movement even if a different mount moves. An initial full buffer creation can leave a wider range pending for one update.

The chosen rule allows one span per attribute. In a separate estimate, splitting spans at gaps over 4,096 vertices saved about 21% but added 31% more calls. The smaller change keeps the two-call ceiling without a device-specific threshold. No changes to normal rounding were needed.

## Run record

[Per-ship totals](evidence/deck-motion/traffic.json) · [WebGL readback and paired patrol hashes](evidence/deck-motion/checks.txt)

One 12-second loop per model at 60 samples per second, including the wrap to rest. These totals add **39 separate trials**. They do not describe one patrol. The old and new CPU arrays matched byte for byte on every tick and on a separate sequence with seeks, missed draws, distance changes and loss.

| Deck data over 28,080 samples | 3e4606d7 | e5321373 |
| --- | ---: | ---: |
| Position and normal bytes | 11,385,571,536 | 10,121,947,380 |
| Subrange calls | 53,906 | 53,724 |

Transfers fell 11.1% overall. 36 models improved. Emory S. Land, Yellowstone and the T class were unchanged. Forrestal saved 22.6%, Kirov 5.7% and Groznyy 12.3% over a full loop. An independent reviewer tested skipped draws and identified the one-time initial upload caveat above.

The WebGL probe draws a single triangle using each full mesh and checks the actual buffer submissions against the CPU totals. It read back 1,482 complete buffers without a mismatch, including after skipped draws. Chromium used SwiftShader in this environment. GPU frame time, driver cost and native performance are open.

In Custom → Coastal drill 4, follow each of those three ships through 00:03. Pause, inspect both angles and the weapon close-up, exit and reload on Economy. All 21 screenshots at 1440 × 900 and three journal hashes matched the parent. In this short sample Kirov and Groznyy still moved both ends of the span. On Forrestal, observed WebGL normal uploads fell from 185,568 to 166,902 bytes each. No ship uploaded geometry on pause.

352 focused tests passed. The full art suite passed 2,163 of 2,164, with the same Moss East hold estimate failure as the parent. A disposable [fleet preview](https://github.com/bpuryear/abyss-hunters/pull/403) against main a9bd77e6 built, passed 369 checks and completed the Forrestal patrol. Build should take the deck animator from this branch when assembling the art stack. Leave independent combat and campaign changes on main intact.

## Reproduce

Use Node 24, project dependencies and Chromium. Keep the control module inside the checkout for Three resolution. The optional NATIVE=1 setting removes the forced software flags. Check the renderer printed to stderr before interpreting results.

```bash
git show 3e4606d7:models/deck-batteries.js > control.mjs
node tools/wave2/deck-traffic.mjs control.mjs > traffic.json
node tools/wave2/deck-webgl.mjs traffic.json
node --test deck-motion.test.js
npm run build
npm run offline
for ship in forrestal kirov kynda
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "results/$ship"
done
```
