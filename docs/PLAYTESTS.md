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
