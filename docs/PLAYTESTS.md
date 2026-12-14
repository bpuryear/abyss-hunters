# Test log · 14 December 2026

## Initial patrol

Ran the ten Node cases, production build and scripted Chromium inputs. The [initial chart](evidence/before.png) at 1440×900 required players to infer how long it would take to reach the 35 s survey. A separate agent played to approach at 32× and flagged misleading early deceleration, hidden pause controls, labels crossing East Bank and a clipped narrow layout. No human blind trial occurred.

The first 12 s external-view wait timed out. Increasing the wait allowed observation of both scenes. This changed test tolerance only. The software-rendering problem remains. A browser flow switched to orbit, returned to chart, saved, reloaded, continued and surfaced. A separate run using only the rendered controls at 1280×800 won at 32:28. The sound contributor reported offline stereo waveform checks at 44.1 kHz including zero output when muted. No listening verdict.

## Revised patrol

Compared briefing-only instructions with stage-specific orders. Chose the latter to keep the decision visible during time compression. Required a visible transit estimate, an explicit deceleration point and a resume cue at the 09:05 pause. The [revised chart](evidence/patrol.png) and [handoff](evidence/survey.png) show the changed text. Shifted hazard labels near traffic and made narrow secondary panels swipe horizontally. Narrow-device retest still needed.

Served dist/Abyss.html via HTTP to Chromium. Direct file URLs were blocked by browser administration. Repeated tools/capture.js and tools/patrol.js. The patrol started at 18 kn, ran at 32×, and paused for the survey at 09:05, [approach](evidence/approach.png) at 16:32 and [pickup](evidence/recovery.png) at 19:45. Ordered course at each pause, 6 kn at approach, then 20 m and 22 kn for the return. [Success](evidence/end.png) at 32:28 matches the first run. [Underwater](evidence/deep.png) and [surface](evidence/surface.png) images show real-time rendering. The [title](evidence/title.png) is an illustration.

The Node batch produced 167 successful deliveries, 167 rival claims and 166 grounding losses by construction. There is no demonstrated need to replan around traffic during a good run. Compare a future diversion option with this baseline and measure decisions before adding campaign content.

## 0.2 • A reason to change course

The first build had one dominant direct path. Compared a scripted obstacle with an optional rescue. Chose the second because it gives players two defensible outcomes. Acceptance required both branches to be winnable at the default seed, a delay-sensitive case, a readable handoff and an independent browser attempt.

The independent reviewer piloted the standalone build over HTTP at 1280×720 and 32× using visible controls. [First-attempt result](evidence/v2/independent.jpg) at 31:55, six returned, full hull. They flagged ambiguous tug clearance, crowded labels and an irrelevant ridge warning after diverting. Added a 150 m ring, station distance and a proximity warning, moved labels and changed the watch report. [Revised rescue approach](evidence/v2/raft.png). A second reviewer of the revised UI and human novices remain outstanding.

Run node tools/return-risk.js for the [matched simulation trials](evidence/v2/return-risk.txt). Duplicate 12 seeds at pickup and compare direct and rescue at five transit speeds with 0, 8, 16 or 32 simulated seconds of delay per leg. Direct return won 240/240. Diversions won 193/240. Every rescue miss was a deadline loss after transfer. At 15 kn for seed 1987 the 8 s delay brought everyone home at 44:42, but the 16 s delay missed by 7 m. At 18 and 20 kn every diversion succeeded. The deadline is meaningful at lower speeds. Finding a reason to avoid top speed remains open. Trials measure scripted policies only.

Run node tools/continuity.js for 256 seed comparisons using an in-memory Storage substitute. Every 47 ticks save and load the second copy. [All 9,902 reloads](evidence/v2/continuity.json) produced final states identical to uninterrupted controls over 471,456 simulated seconds. This is an accelerated logic test. The distinct [browser fallback test](evidence/v2/backup.png) saved two different states through the menu, deliberately damaged the latest JSON in the disposable browser context and recovered the first through Continue. No real-time soak has been completed.

The packaged 0.2 standalone file played through both paths via HTTP after the clearance changes. [Direct](evidence/v2/direct-run.txt) finished at 32:28. [Rescue](evidence/v2/rescue-run.txt) finished at 37:38. These scripted inputs use 32× with event assistance. The developer has no target hardware access.

## 0.3 • Interface review

The user's criticism of the first visual language is recorded in ART_DIRECTION.md. Reviewers looked independently at the title art, font hierarchy, helm and public references. A second review of integrated stills called out the briefing hierarchy and a displaced label in the exterior inset. Reduced the small plot to symbols, relief and routes. The main plot retains depths. The revised orders separate the rescue instructions and emphasize Begin patrol. These were unblinded design critiques.

The [browser rescue](evidence/v3/rescue.txt) completed in 37:42 with six returned. Piloted through the controls at 1280×800 on Chromium, 32× with event pauses. See the [choice](evidence/v3/recovery.png), [transfer approach](evidence/v3/raft.png) and [return report](evidence/v3/end.png). Allow a few seconds of simulation variance in this script because it uses a real-time wait during the turn. The desktop run exercised chart and helm controls. The capture flow switched to the exterior, saved, resumed and surfaced.

The first responsive run attempted to click the hidden gyro at 960 px. The alternate tape stays visible at that width, so the repeat test exercises the tape there and the gyro at wider sizes. A separate isolated standalone test caught a missing mobile title image caused by a CSS asset reference. Moving the image to a single background and separating the tint layer eliminated the failure. The packaging correction affected the title only. The file runs with all secondary network requests denied using a test HTTP origin. Direct file URLs remain unverified in managed Chrome.

No user acceptance, full competitive play comparison or Mac performance result is implied. The small screen requires swiping from orders to see contacts and log. Test with real touch input.

## North Line · 0.4

The first prototype resolved simultaneous orders at one-minute boundaries. Independent play found an unclear tie and too little opportunity to change the outcome. The player rejected forced turns and damage arithmetic. That prototype is retired. Its archived evidence lives in evidence/v4. The civil ferry patrol remained optional. A browser test of the refit branch finished it at 22:09 with a reload. An independent immediate departure finished at 21:20, and a deliberate late arrival failed at 11:25.

The replacement runs continuously. Browser verification used Chromium against the self-contained file served over HTTP. A scripted run started seed 1987, saved during a pending event, reloaded, continued, refitted between patrols and secured three sectors on deployment seven. See the [log](evidence/realtime/campaign.txt), [chart during flooding](evidence/realtime/rt-damage.png), [external camera](evidence/realtime/rt-breach.png) and [campaign result](evidence/realtime/rt-end.png). The exterior test switched subjects, saw both boats take damage, started repairs and returned to the chart. The early automation clicked a speed control under an already-open result dialog. The test now waits for the debrief after the sinking starts.

An independent player observed continuous movement under time compression, partial recovery and eventual loss at 08:06. The tester flagged a green emergency reading, contradictory all-clear message and repeated loss explanation. Changed the hull text color, clarified the message and removed the repetition. The roster still requires scrolling on shorter displays. A synthetic sound test reported a combined 0.728 peak and silent output when muted. No listening evaluation.

The [continuity run](evidence/realtime/continuity.txt) covers 128 campaigns, 555 patrols, 118,690 ticks, 8,103 reloads and identical final states. The [balance run](evidence/realtime/balance.txt) found an immediate repeated order winning 99.6% of individual encounters and only 33.6% of campaigns. Adding repairs yielded 99.9% and 34.4%. A [different sector selection](evidence/realtime/flex.txt) changed the campaign result. These are simple deterministic scripts. The tactical challenge remains weak and the repeated front-line contest needs more variety. There is no commercial comparison or verified Apple performance.

## North Line · 0.5

The 0.4 repeated-action control won 99.6% of individual encounters. A navigation constraint was preferable to raising damage because it tests route choice, engineering and time. The first assisted routes still gave the crew script 731 wins from 731 encounters. Added visible relief deadlines and tested two ranges. The tighter trial cut that crew script to 530 wins from 662 encounters and 10 campaigns won out of 128. Adjusted the window by 15–20 seconds to leave room for player input and a difficult turn.

[Final results across 128 seeds](evidence/v5/balance.txt) show the old immediate-action control winning zero of 288 encounters. Helm alone won 49 of 187. Navigation plus the previous action won 340 of 557. Adding repairs won 630 of 700 and 23 of 128 campaigns. [Alternative sector selection](evidence/v5/flex.txt) won 39 of 128 campaigns using the same crew policy. Patrol counts vary because a lost boat ends a career. These are scripts, not player success probabilities. Some missions still admit a simple repeated policy.

An independent browser reviewer won Hest at 04:00 and lost Varg at 06:42 on an earlier build. Reports could obscure the handoff while a damaged helm made straight-line estimates optimistic. The UI now keeps West completion in orders until the player engages the next leg, and ETA uses projected motion. A separate anonymous A/B review of the 1280×800 campaign sheet preferred the new sheet for decision clarity and layout. The old one was easier to read. The reviewer received the old sheet as A and new sheet as B without version labels. Enlarged the mission labels in response. This internal comparison contributes no competitive wins.

Two Chromium campaigns used seed 1987 and the standalone file served locally. A [loss](evidence/v5/first-run.txt) included two missed deadlines, a successful crossing and a refit that surrendered the third sector. A [second run](evidence/v5/second-run.txt) using higher speed orders won on turn seven. The real-time click timings varied. The runs do not isolate cause. Both reloaded a pending patrol and recovered a [previous campaign checkpoint](evidence/v5/route-recovered.png) after the primary was deliberately corrupted. A [simulation soak](evidence/v5/continuity.txt) recorded 14,900 restores across 753 patrols and 128 campaigns with matching final states. Node coverage includes legacy 0.4 saves, manual helm override, interrupted holds, old circle rules and steering faults. A separate regression test ran the standalone file without external requests.

See the [campaign board](evidence/v5/route-orders.png), [crossing](evidence/v5/route-second3.png), [relay](evidence/v5/route-second7.png) and [synthetic surface marker](evidence/v5/spar-fixture.png). The first exterior trial showed [orders covering the bow](evidence/v5/occluded.png). The revised camera accounts for the width of the orders slip. The 1280×800 exterior test checks both subjects, chart visibility, crew messages and repairs. No M2 hardware or external gameplay footage became available.

[Reframed exterior at 1280×800](evidence/v5/route-breach.png). The hull clears the orders panel in the default orbit. Extreme zoom and narrow phones remain unverified.
