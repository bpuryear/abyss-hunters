# Single battle · What happens after a commitment?

**Make the outcome easy to follow while the player keeps commanding Sable.** A combat event should leave a visible consequence and a choice. The game can show who is involved, the time remaining and the result even when the camera, selected row and current order all refer to different ships.

## Four reference games

| Game | Evidence | Design choice for Abyss |
|---|---|---|
| Cold Waters | Stevens valued the optional camera and control over pace in the [SUBSIM review](COLD_REVIEW.md), lines 47–53 and 80. Basalt On Fire found entry difficult and exits frustrating in the supplied [2020 review](https://medium.com/@BasaltOnFire/how-great-is-cold-waters-5e8062f1367c), pp. 2, 7–9. The cropped station on p. 7 uses lit states over a dark panel. | Put a manual switch within reach. Show why time changed and why an exit is closed. Keep the last result until the next commitment. |
| Sea Power | The supplied [Stormbirds hands-on](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/), pp. 4, 6, 8–9 and 13, pairs a floating chart with a large exterior scene. The author used high time compression and found some voice reports repetitive. | Keep the event and passage times in a narrow row above the helm in both views. A short chord acknowledges objective completion. |
| Silent Hunter IV | The [supplied SUBSIM review](SH4_REVIEW.md), lines 44–60 and 68–82, describes accessible controls across stations, adjustable pace and occasional long waits for log updates. | Show events on the exact simulation tick and expose a keyboard shortcut alongside the clickable control. Test at 32×. |
| Silent Hunter V | One [archived player account](https://github.com/DiegoTondorf/digital-game-fun-research/blob/a4945a3659638287f489dfd46c7cc31e0ead8840/fun-reviews-analysis/FUN-DIC-LLM/data/raw/reviews/48110/page_00008.json#L1294) values crew presence. [Another](https://github.com/DiegoTondorf/digital-game-fun-research/blob/a4945a3659638287f489dfd46c7cc31e0ead8840/fun-reviews-analysis/FUN-DIC-LLM/data/raw/reviews/48110/page_00003.json#L1044) describes friction with movement and controls. | Let the player respond at the helm. Crew reports should name what changed and agree with the recorded event. |

These observations come from reviews, screenshots and documentation. They describe particular builds and individual experiences. No reference game was played for this comparison.

## What changed in 0.21

- **Follow a commitment.** The amber entry stays attached to its original subject. Click it or press W to watch. The camera switch preserves helm controls and current selection. Manual camera leaves time and subject alone. Automatic exterior framing returns to 1× two simulation seconds before the outcome. The player decides when to accelerate again.
- **Read the consequence.** A first public damage event can send Tern toward one of two passages. Its choice uses its own motion and public crossing times. It has no input for Sable’s location, orders, camera or selected route. The dotted approach and a solid crossed circle distinguish inbound from occupied. A damaged Tern abandons its pass.
- **Reconsider a route.** A continuous twelve-second hold is required. Changing passage or losing access resets that hold. Overlapping traffic and escort closures use the later release. A fresh battle can vary the weather, transit schedule and escort start. Restart preserves the scenario.
- **What is still missing.** The underlying torpedo event is an abstract fixed-duration outcome. The event display is a clock, not a physical trajectory. Opposing incidents still use a timer. The next game-design test should ask whether a choice made during the countdown changes the encounter enough to justify the attention it demands.

## Test results

On the original 1987 start, the earlier main route script won at 03:30. The immediate alternate took 03:54. In the revised default scenario Tern chooses the alternate. The main result remains 03:30 and the alternate takes longer. Use **New conditions** from pause or debrief to see other decisions.

| Script | Seeds 1–128 | Fresh seeds 2501–2628 |
|---|---:|---:|
| Previous main route logic | 107 | 106 |
| Main passage, with Tern | 99 | 98 |
| Alternate from departure | 96 | 97 |
| Switch when Tern chooses main | 105 | 103 |

Counts are completed encounters out of 128. On the fresh set, responding recovered eight wins and cost three versus staying on main. These are matched scripted trials, not evidence that players find the change fun. The [first pass](evidence/core21/fast-pass.log) cleared too quickly to change the main route win count. See [paired results](evidence/core21/paired.log) and [fresh results](evidence/core21/holdout.log).

Run `node tools/crossing-balance.js` and `START=2501 node tools/crossing-balance.js`. After building offline, run `node tools/watch-line.js`, `node tools/single.js` and `node tools/standalone.js`. The UI check starts at 1280 × 720 and exercises watch, chart, orders, timing, selection, diversion and a new scenario.
