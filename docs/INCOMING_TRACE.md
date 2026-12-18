# Incoming at the stern

Art follow-up to [the incoming watch](ESCORT.md#incoming-torpedo) for [#397](https://github.com/bpuryear/abyss-hunters/issues/397), [#22](https://github.com/bpuryear/abyss-hunters/issues/22) and [#37](https://github.com/bpuryear/abyss-hunters/issues/37).

[Evade · five seconds](evidence/incoming-trace/pass.mp4) · [Hold course · five seconds](evidence/incoming-trace/hit.mp4) · [Four restored runs](evidence/incoming-trace/report.json)

Reid, Hunt Petrel, 18 June 1984, seed 7. At 06:02:27 UTC use View Sable and Home. Evade leaves the prepared Single loaded through a clean pass. Continue without the order and the drive takes a hit at 02:34 elapsed. Both films use the game renderer at normal simulation speed with muted sound and reduced motion. These choices and their consequences were already on main.

## Why the contact moved

The old model stayed level while travelling sideways. Its nose reached approximately (6, 0.3, −3.65) in Sable's frame. In calm water the drive flash was near (0, 8.5, 24), about 29.5 m away. A reviewer saw a miss followed by damage.

The revised shot uses a point on the actual starboard aft shoulder. A single ray on hull creation finds the surface near the aft damage mark. On the Trafalgar mesh the point is (3.976, 2.9, 24) before lift and roll. Both the nose and the initial pressure cloud use that point. The cloud then stays in the water as the boat advances. A test checks the closing limit against the packed round across four player meshes and five headings within 0.01 mm. This tolerance describes the numerical join. Visible contact still depends on frame sampling and boat motion.

The scene uses an authored approach from the stern quarter. It conveys no enemy bearing. The game chooses a damaged system at impact. A different bay can leak away from the flash. The artwork reads neither the future damage draw nor a private attacker position. The existing chart, warning and countdown stay unchanged. Late warning usability and recognition of actual direction remain open.

## Matched exterior frames

| Moment | Main 8401ca85 | Revision | Reading |
| --- | --- | --- | --- |
| 02:32 · Evade | [Approach](evidence/incoming-trace/before-high-pass-32000.jpg) | [Approach](evidence/incoming-trace/high-pass-32000.jpg) | The round is visible to the left of the stern. The [first attempt](evidence/incoming-trace/lost.jpg) put it outside the frame. |
| 02:33.9 · Evade | [Miss](evidence/incoming-trace/before-high-pass-33900.jpg) | [Miss](evidence/incoming-trace/high-pass-33900.jpg) | The screw leaves a curved trail through clear water below the boat. |
| 02:33.9 · Continue | [Closing](evidence/incoming-trace/before-high-hit-33900.jpg) | [Closing](evidence/incoming-trace/high-hit-33900.jpg) | The nose meets the shoulder above the after planes. |
| 02:34.2 · High | [Flash](evidence/incoming-trace/before-high-hit-34200.jpg) | [Flash](evidence/incoming-trace/high-hit-34200.jpg) | A short residual wake connects the last visible round to the burst. |
| 02:34.2 · Economy | [Flash](evidence/incoming-trace/before-economy-hit-34200.jpg) | [Flash](evidence/incoming-trace/economy-hit-34200.jpg) | A smoother footprint reduces the bright grid seen in the [intermediate frame](evidence/incoming-trace/sparks.jpg). |

The original Blender shell and rotating screw retain their 7.07 m length, 4,108 triangles and two meshes. Only the incoming finish changes. A worn yellow collar and lighter upper casing separate the dark dome from the blue hull lighting. The outgoing round and vertical launch keep their previous colors. Foam follows the screw's orientation at each release, stops forming at impact and disperses over 0.7 s. The existing effect batch still uses up to 96 or 160 instances according to render height. The brief residual wake extends the batch beyond impact.

Reviewers used the [Cold Waters study](COLD_VISUALS.md) and store underwater frames from [Cold Waters](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_46c95327b1b01be82fc93994546a817faf43e4c4.1920x1080.jpg?t=1731022734) and [Sea Power](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_15db33844f1c963f3d44f6034cc4ed9c6c2d22d7.1920x1080.jpg?t=1797431434) for context. Independent agent reviews preferred the second turn over the first sharp hook and the softened Economy flash over isolated pinpoints. The trade-off is less definition in small bubbles. A last-second Evade compresses the bend. The approach can still cross the stern outline and the black scar lacks torn plating. No uncoached human verdict, competitive win or historical ammunition identification is claimed.

## Reproduction

Use a full checkout, Node 24, Chromium and FFmpeg with libx264. The still and film runner reads the committed close journal. The longer replay generates its own journal. Keep outputs separate.

```sh
node --test *incoming*.test.js *weapon*.test.js chase-rounds.test.js breach*.test.js integrity.test.js audio154.test.js war-sim.test.js
npm test
npm run build
npm run offline
OUT=results/trace node tools/incoming-frames.mjs
OUT=results/trace node tools/incoming-frames.mjs --film
OUT=results/trace-restore node tools/incoming-watch.mjs
```

For the previous images supply the same runner with BUILD pointing to an offline 8401ca85 build. The 1440 × 900, 120% comparisons use the same four timestamps on each branch in High and Economy. Movies use 120 clock-stepped frames at 24 fps scaled to 960 × 600. Capture speed under SwiftShader says nothing about native GPU performance. The four chart and exterior replay records match the [main run data](evidence/incoming-watch/report.json) exactly, including the two keyboard replays at 1920 × 1080. The 66 focused tests and both builds passed. The suite passed 1,953 of 1,955 checks. Both outstanding failures are the pre-existing Moss hold text assertions.

## Live camera integration

Build and Art · #402 under #397, #22, #37, #385 and #395. The [reference review](CAMERA_COMBAT.md) separates the boat under command, the camera subject and the target. Use the lower left helm to check whose orders will change. Use the upper left camera caption to check where you are looking. The crew call on the right belongs to Sable even when the camera follows her shot.

| Elapsed | What the captain sees |
| --- | --- |
| 02:29 | [Outbound to Petrel](evidence/trace-contact/evade-outward.jpg). Five seconds to evade. [The earlier layout](evidence/trace-contact/before-outward.jpg) offered two ways to return to Sable. |
| 02:32 | [Home after Evade](evidence/trace-contact/evade-home.jpg). Your boat · Sable identifies the hull. The outgoing report clock continues. |
| 02:34 | [Pass](evidence/trace-contact/evade-outcome.jpg) or [drive hit](evidence/trace-contact/continue-outcome.jpg). Save, leave and reload at this point. |
| 03:03 | [Petrel sunk](evidence/trace-contact/evade-impact.jpg). The [earlier message](evidence/trace-contact/before-impact.jpg) said “Torpedo missed” during the impact. “Torpedo missed Sable” explains why the captain is still waiting 11 seconds for launch clearance. |

From the [02:27 save](evidence/incoming-watch/close.json), fire the prepared single, press W, then Home at 02:29. Evade or allow the clock to run. After restoring, press W again at 03:02. The [two runs](evidence/trace-contact/overlap.json) check incoming-88 and order-147 separately against replay, manual helm orders, camera labels, button positions and Petrel's report. The outgoing round remains committed in both branches.

View Sable opens the exterior from the chart and puts keyboard focus on Camera. The exterior keeps Home. While Evade is available its position stays fixed so a repeated click at the previous View Sable position cannot order a maneuver. An independent Astra 6.3 reader correctly distinguished the closing round, the pass, the outbound camera and the threatened boat. They preferred having the extra shortcut beside Evade. They also found the unlabeled own view harder to read. We restored the visible boat caption and kept the single return action requested in #395. Whether the caption offsets that discoverability cost needs another player comparison.

A second independent Astra 6.3 reader saw two unlabeled pairs. They preferred the captioned home view and the named miss. The duplicate View Sable made them suspect they were watching someone else. The first miss wording sounded like a failed outgoing shot. They still could not identify the visible torpedo with certainty or tell when the East hold begins. These are still-frame readings, with no measured reaction times or competitive score.

Run `npm run offline`, then `node tools/incoming-overlap.mjs`, `node tools/incoming-watch.mjs` and `node tools/incoming-frames.mjs`. Use `OUT` to direct each run to a separate directory. Overlap uses 1440×900 at 120%, High. The [watch comparison](evidence/trace-contact/incoming.json) adds 1920×1080 at 100%. The frame check samples High and Economy at 1440×900 and tests keyboard focus and pointer placement. These are Chromium software-rendered, muted replays. The [helicopter regression](evidence/trace-contact/flight.json) used the intermediate integrated build before the caption and outcome text changes. Its chart, High and Economy run records matched the earlier [flight archive](evidence/kite-live/report.json). Reproduce with `node tools/kite-live.mjs`. Last-second cue readability, correspondence to other damaged compartments, live player testing and native Mac timing remain open.

On build be2f6183, Evade held its rectangle in all four chart-to-exterior runs at x 1104.375 and y 184.546875 CSS pixels, 197.609375 × 31. Compare the [High pass](evidence/trace-contact/high-pass-33900.jpg) with the [High hit](evidence/trace-contact/high-hit-34200.jpg) and [Economy hit](evidence/trace-contact/economy-hit-34200.jpg). These frames use the loaded tube. The overlapping shots above use the same departure with the tube fired.
