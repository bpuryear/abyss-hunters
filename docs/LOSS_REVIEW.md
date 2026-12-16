# What ended the patrol

[Damage #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Patrol UI #2](https://github.com/bpuryear/abyss-hunters/issues/2)

A live warning could be unrelated to the final loss. In one replay the hull still had over 82% integrity when flooding overwhelmed the boat, yet the log blamed the weather. Trimming the instructions from the text would leave that error intact. The simulation now records damage actually taken and checks both failure conditions before zeroing the hull. The watch log marks exposure, the critical threshold and the time a repair was ordered. A dry boat with hull damage no longer reads Hull clear.

Run `node --test loss-replay.test.js` for flood, gale, simultaneous loss and grounding journals. Run `npm run build && npm run offline && node tools/loss-review.mjs`. For comparison use BEFORE=1, BUILD pointing to 1f2ced4 offline and separate OUT. See the [old report](evidence/loss-review/before/) and [new report](evidence/loss-review/after/).

In a separate 1440 × 900 run, load the storm journal from tools/storm-preview.mjs, select Repair hull at 06:20 and advance to 07:03. The loss left 17 seconds of repairs. Choose [Repair ordered](evidence/loss-review/retry/selected.jpg) and Retry before orders. [The player returns](evidence/loss-review/retry/retried.jpg) paused with the same orders, crew available, speed unlocked, two kits and the original save intact. The mission record still gives final supplies while the scrubber shows the selected time. Checks used Chromium on Linux.
