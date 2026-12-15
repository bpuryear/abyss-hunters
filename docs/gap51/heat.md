# Can the captain act before the speed limit?

[Cold Waters](cold-waters.md) puts one boat under direct control. [Sea Power](sea-power.md) gives the player context during a busy watch. Our test of those design goals was simple. When accelerated time stops, can the player see the consequence, change the order and recover?

## One decision changed the ending

We restored the same generated journal at 05:15 on Sealed watch 3235947510. The pilot had boarded and the boat was ordered to make 20 kn on Outer. In Chromium, choosing cruise immediately [missed the 22:00 deadline](../evidence/core143/new/fixed.jpg). Holding the order until [the 06:31 warning](../evidence/core143/new/decision.jpg) and then choosing 16 kn [cleared the passage at 21:55](../evidence/core143/new/burst.jpg). This is an automated replay from a prepared save. A human still needs to discover the choice unaided.

## The old pause came too late

On watch 15 we restored at 05:31 with 55% heat. [0.142](../evidence/core143/old/assist.jpg) stopped at 05:54 after a minute of forced cooling had become unavoidable. [0.143](../evidence/core143/new/assist.jpg) stopped at 05:44 with 81% heat, ten simulated seconds remaining and 20 kn still ordered. Choosing cruise and resuming [reduced heat to 63%](../evidence/core143/new/cooled.jpg) by 05:56. We repeated the warning check at [1920 × 1080](../evidence/core143/large/assist.jpg).

Assisted acceleration and Next event pause once on crossing 80% when a limit is forecast. Resume while hot to continue the order. Cooling below 80% allows another warning. Ordinary 1× play is unchanged. With assistance disabled, manual 32× ran through to 06:03 with 51 seconds of forced cooling left. Next event still stopped early.

An independent AI reader of the first revision recognized the countdown but confused keyboard focus with the active rate. We separated the focus outline from the filled rate and added the rate to the message. A fresh reader identified 1×, cruise and Play correctly. These screenshot checks establish legibility for those readers only.

## Is repeated input still rewarded?

We drew 128 fresh Sealed starts with seed 0x143c0ffe. The 64 recall starts were excluded. On each remaining departure we followed the posted short lane at Auto 16, stopped at 01:00 and either left at 03:00 or boarded and sailed at 05:15. Each branch used its earlier public 16 kn estimate, favoring North on ties. A burst orders 20 kn until heat reaches 80%, then 16 kn. Repeats wait for heat at or below 15%.

Each cell gives wins out of 64 and total speed orders, checking heat every five simulated seconds.

| Policy | Leave | Board |
|---|---:|---:|
| Steady 16 | 53 / 64 orders | 62 / 64 orders |
| One burst | 53 / 128 orders | 63 / 128 orders |
| Two bursts | 53 / 256 orders | 63 / 256 orders |
| Repeat | 59 / 1,177 orders | 64 / 1,122 orders |

Checking every tick preserved the win counts. Repeating took 1,294 orders without the pilot and 1,234 with the pilot. No policy overheated. On watch 308282919 only repeated bursts after boarding won, at 21:01 on North with per-tick checks.

**Remaining problem.** A player can still buy one more win with 994 additional orders across the five-second pilot sample. The second burst alone added no wins. Before changing heat rules, test a sustained cruise option on fresh Standard and Sealed starts. Compare reversals, missed deadlines and order counts. Check whether people actually want to repeat the input. These results do not establish a competitive win or Mac performance.

## Reproduce

Run `node tools/budget143.mjs` [every five seconds](../evidence/core143/budget143.json) and add `--tick` for [each tick](../evidence/core143/tick.json). Build the standalone and run `FINISH=1 node tools/heat143.mjs` for the [paired finish](../evidence/core143/new/report.json). Use `WIDTH=1920 HEIGHT=1080 OUT=/tmp/wide143 node tools/heat143.mjs` for [wide](../evidence/core143/large/report.json) or `BASELINE=1 node tools/heat143.mjs` with the previous standalone for [baseline](../evidence/core143/old/report.json).
