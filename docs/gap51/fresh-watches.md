# When should Sable turn?

Open **Scenario setup → Open ocean → Sealed watch → Roll watch**. A fresh watch now gets a second draw unless the first has both an early appointment and scheduled engine trouble. The second draw stands. This favors situations where a liner may leave its convoy and the port may move a pilot. The selector never checks whether either passage wins. The same departure number reproduces the same watch. Presets, typed numbers, standard battles and existing journals retain their previous rules.

## Before the transfer

In [#1234219929 at 04:01](../evidence/core137/early/routes.jpg), Outer might still clear with a short hold. Traffic timing is uncertain. If the pilot moves, Outer needs 210 seconds and the current course would finish at least 55 seconds late even with clear water. North could finish at 21:07 under that same condition. [Turning early](../evidence/core137/early/end.jpg) works. Waiting until the transfer at 10:43 leaves too little time on either course at 16 kn.

The [0.136 comparison](../evidence/core137/old/routes.jpg) reported uncertainty even where the minimum delay was already known. The new estimate counts entry as the first second of the hold. It uses only the posted hold and projected arrival. It makes no promise about an unconfirmed transfer.

In [#4215518811 at 05:57](../evidence/core137/missed/routes.jpg) the same argument favors a turn if Fjord arrives alone on time. [The turn loses](../evidence/core137/missed/end.jpg). No transfer occurred. Keeping Outer worked in the simulation. This is why the panel leaves the order to the player.

## How often do the choices matter?

Each sample used 128 pairs of candidate departures. The uniform policy took the first. The early policy kept the first if its pilot appointment was early. The busy policy kept the first if it also had scheduled engine trouble. Otherwise the second draw stood. The production selector matched all 256 busy choices. The experiment uses fresh draws without a current number to exclude.

Each trial started Auto at 16 kn toward the short hold. The crew stopped for relief at 01:00 or continued on recall and resumed at 03:00. At a transfer, compare continuing to immediately diverting, without further changes. The four outcome columns count transfers only. The early-turn policy, scored across all 128 departures, also compared courses when Fjord left the convoy. It diverted early if the current course could not fit a revised hold and the other had a forecast finish after transfer. At a transfer it switched only if the current passage lacked a window and the alternate had a forecast finish.

| Sample and draw | Transfers | Stay only | Divert only | Both | Neither | Early-turn wins |
|---|---:|---:|---:|---:|---:|---:|
| First · uniform | 25 | 5 | 1 | 18 | 1 | 128 |
| First · early | 37 | 5 | 4 | 25 | 3 | 128 |
| First · busy | 44 | 7 | 5 | 29 | 3 | 128 |
| Held out · uniform | 37 | 4 | 12 | 17 | 4 | 125 |
| Held out · early | 44 | 5 | 14 | 20 | 5 | 125 |
| Held out · busy | 47 | 5 | 15 | 22 | 5 | 125 |

[First sample](../evidence/core137/sample.json) · [Held-out sample](../evidence/core137/holdout.json)

In all 20 busy watches where only diverting won at transfer, [waiting five more seconds](../evidence/core137/response.json) before turning still won. Run `node tools/response137.mjs` to repeat that check.

The new draw increased decisive transfers in each sample. It also increased the number where waiting for confirmation lost both immediate options. Every departure had a winning course among the tested choices at 03:00. A cautious script that waited until the transfer and used the route forecast won 123 held-out busy watches. Early turning saved three and lost one more. These samples differ substantially. Treat the magnitude as uncertain.

The [Sea Power review](sea-power.md) puts independent schedules in view. The [Cold Waters comparison](cold-waters.md) asks whether reconsidering an order matters. A captain now sees more of these conflicts on fresh watches, but even the new draw is largely solved by a simple rule. Test an independent obligation that changes the cost of diverting before adding more departure types.

## Route comparison

In [the first revision](../evidence/core137/draft.jpg), an independent agent read the focus ring as a possible recommendation. The [earlier transfer](../evidence/core137/draft-early.jpg) also colored both conditional outcomes as warnings. Now Compare routes opens on the title. Tab to an action, then press Enter. Escape keeps the current orders. On reinspection the same reader saw two neutral buttons and distinguished both forecasts, but thought the outline made the heading look editable. Compare [A](../evidence/core137/1280/A-routes.jpg) with [B](../evidence/core137/1280/B-routes.jpg).

Run `node tools/schedule137.mjs` with and without `--holdout`. Build offline, then run `node tools/watch137.mjs` and `MISSED=1 OUT=/tmp/missed node tools/watch137.mjs`. Run `OUT=/tmp/small node tools/transfer136.mjs` and repeat with `WIDTH=1920 OUT=/tmp/large`. See [early turn](../evidence/core137/early/report.json), [missed transfer](../evidence/core137/missed/report.json), [1280](../evidence/core137/1280/report.json) and [1920](../evidence/core137/1920/report.json). Scripted tests do not establish human comprehension.
