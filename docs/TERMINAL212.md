# One crew at the north terminal · 0.212

In long patrols with a convoy, open **Convoy (I)** and pick a ship to see who is ahead, when service starts and when Puffin will sail. The times follow the vessels even if Sable is elsewhere. **Watch (K)** records schedule changes. If the cargo delivery outlasts the cause in the 32-entry log, open **Earlier change** beneath the delivery.

## Following a delayed consignment · [Independent groups #4](https://github.com/bpuryear/abyss-hunters/issues/4)

At 24:30 Puffin’s [former report](evidence/civilian-handoff/before.jpg) showed the crew delay but lost the unmet cargo request when the first sailing was scheduled. A history entry alone would disappear from the short activity list. The [revised report](evidence/civilian-handoff/1152-restored.jpg) keeps the request visible on both ships. The change from 28:00 to 29:15 comes from the crew queue. When loading starts at 27:15, [Bergen](evidence/civilian-handoff/1152-bergen-loading.jpg) and [Puffin](evidence/civilian-handoff/1152-loading.jpg) both show the additional delay from 29:15 to 32:15. Puffin now reports braking at 21:08 and anchoring at 21:58. The same rule applies to both liners. No movement or service times changed.

The [browser check](evidence/civilian-handoff/report.json) uses tools/terminal212.mjs at 1152 × 720 and 1440 × 900. It switches ships, reloads, advances time and checks orders and activity visibility. Review caught a stranded timestamp in the first narrow layout. The shorter text names the cargo. The [North Atlantic replay](../civilian-replay.test.js) compares uninterrupted and restored states from a split at 01:59 through delivery at 57:16 and the next northbound departure. The timestamp covers one consignment. The compact live overlay still omits the cargo details.

## What determines departure

The liners and tug have separate moorings but share a crew. A vessel checks in on the tick after it comes to a full stop. The crew takes jobs in arrival order, with fleet order breaking exact ties. Each liner requires four minutes, Puffin two. A delayed consignment can transfer only if Bergen has finished by the start of Puffin’s turn. Loading occupies the crew for three additional minutes and can push back later jobs. A missed transfer waits for the next visit. These are fictional service times.

Scheduled layovers absorb work when possible. A fixed penalty on every stop would miss that distinction. A forecast uses the same public queue, without mutating it. The civilian job changes actual movement, independently of player proximity or the selected exit.

## Evidence

- In the [paired simulation](evidence/core212/traffic.json), seeds 1–12 gave eight eligible starts in each region. Giving the liners zero service time in the control isolated the effect of crew contention. Three departures moved by 128, 255 and 172 seconds. Five sailed on time in both runs. Peak separation was 1,072 m. The regions share this lane, so the repeats are not independent samples. The benchmark uses scheduled transit only.
- In start 7, [Puffin waits](evidence/core212/play/1152-restored.jpg) behind Bergen. Crew availability shifts a 28:00 sailing to 29:15. [Taking cargo at 27:15](evidence/core212/play/1152-loading.jpg) shifts it again to 32:15. [Live departure and reload](evidence/core212/sailing/report.json) check that Puffin changes position and the event appears once. The [selection test](evidence/core212/play/report.json) checks two desktop sizes and unchanged helm orders.
- At 119:59 the [delivery entry](evidence/core212/log/earlier.jpg) still explains its timing after 26 exit changes. The [keyboard and pointer check](evidence/core212/log/report.json) opens the explanation without moving the review clock. This addresses the specific log rollover in [issue 6](https://github.com/bpuryear/abyss-hunters/issues/6).
- The forecast test relocates a gate over the shuttle lane and checks the exact time intervals against continuous movement. This synthetic stress case does not show an exit closure on the standard map.

## Limits

This is one shared terminal, with no service interruptions or second port authority. Crew check-in requires a complete stop. Older long-patrol saves replay under the revised rules and can produce different positions. In a reviewed 31:40 save, Puffin now waits at the berth where the previous build had it underway. Same-build saves are tested while queued and after loading starts. M2 performance and human evaluations remain open.

## Reproduction

Use Node 24 and Chromium in the repository root.

```sh
npm test -- --test-concurrency=4
node tools/terminal-bench212.mjs
npm run build && npm run offline && node tools/standalone.js
node tools/terminal212.mjs
node tools/shuttle207.mjs
node tools/earlier212.mjs
```
