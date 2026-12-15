# Echo · What did the player just do?

**First fix the meaning of “Wait”.** In the fictional three-sweep Echo challenge the button can say “Wait” while still accepting an input and spending that sweep. A player cannot tell whether the game ignored a press, registered an early press, or has already closed the opportunity. Keep the visible countdown and three marks. Make the state of the current sweep explicit before adding more instruments.

## Evidence and scope

This is a source and still-image review. The [live](evidence/core38/live.png), [second success](evidence/core38/middle.png), [restored chart](evidence/core38/chart.png), [miss](evidence/core38/miss.png) and [success](evidence/core38/end.png) captures show the 0.38 encounter at 1280 × 720. The [0.48 inset](evidence/core48/paired/inset.png) and [paired chart](evidence/core48/paired/tracked-120.png) show the later Open ocean UI with Bergen. Those two images contain no active Echo challenge. The historical captures establish composition in their respective builds. The ranked findings describe the 0.48 source at `c32692b` unless a capture is linked.

| Reference evidence | Lesson for Abyss |
| --- | --- |
| [Cold Waters SUBSIM review](COLD_REVIEW.md), lines 47–53 and 80 of the supplied source. The reviewer valued control over pace and camera intervention. [Basalt On Fire, p. 7](SEA_VISUALS.md) shows a dark tabbed station under the horizon. | Keep the optional cinematic view and accessible pause. Give chart players the same opportunity to respond. |
| [Stormbirds Sea Power hands-on, pp. 4 and 9](SEA_VISUALS.md). The chart changes size as a contextual panel opens, while clock controls stay visible. The separate SeaPowerUX mod still shows a label collision. | Keep the resizable inset. Reserve space for the active event’s identity before adding more labels. |
| [Silent Hunter IV SUBSIM review](SH4_REVIEW.md), especially the account of crew acknowledgements and inconsistent units. | Acknowledge each accepted action in the same place. Use the same units on the choice, reward and helm. |

These are observations from the project's existing reference studies and review summaries. No reference build or new Abyss session was played for this review. No listening test, video timing, novice trial or blind preference result is claimed. [Silent Hunter visual research](HUNTER_VISUALS.md) lacks a verified IV or V gameplay screenshot. The evidence does not establish comparative visual quality or player preference.

## Ranked findings

1. **Make every sweep understandable.** In [wake-ui.js](../wake-ui.js), the button is disabled only when paused or already played. [resonance.js](../resonance.js) accepts the first press during a sweep, including outside its bright band. “Wait” can appear both before and after that band. If preserving the one-press rule, label the phases “Upcoming”, “Pulse · F” and “Closed”. Explain early input on the first run. Retain “Early”, “Late” or “No input” beside the previous mark through the next sweep. Make the status readable even after the button dims. The [0.38 test notes](PLAYTESTS.md) record that a browser check once mistook a success caption for a new prompt. This is a useful regression case, not evidence of a human error rate.

2. **Give chart and exterior players equivalent time to respond.** [main.js](../main.js) returns to 1× on entry when the exterior event camera is following. The chart or manual camera can retain a faster rate. A two-game-second band at 32× lasts only 62.5 ms of wall time. Test stepping down to 1× for an interactive run in either view, with a short explanation and a deliberate option to skip. Check the folded chart too. Its challenge panel is mounted inside the orders panel, while F remains a global shortcut.

3. **Separate the event, the camera and the selected row.** In [0.38 live](evidence/core38/live.png) the countdown appears in four places. The inset has anonymous points. In [0.48](evidence/core48/paired/inset.png) the player watches Bergen while PETREL is labelled in the inset and the convoy has a shared symbol. [chart.js](../chart.js) labels the selected contact in the small Open ocean inset. [wake-ui.js](../wake-ui.js) uses the committed subject for the event camera. Changing selection can therefore move the only named contact away from the event. Give the event a small consistent symbol and name in the panel, chart and inset. Keep the selected row visually distinct. Use a margin caption if labels collide. Preserve the existing map scale and avoid drawing a fictional location for a timer.

4. **Make the sonar challenge tell one story.** The [second success](evidence/core38/middle.png) shows two filled circles, a bracket around a ship, a dim “Pulse OK” and “Held · 1 for full lock”. The result threshold is more legible as “2 of 3 · secured” with a separate optional bonus. The bracket alone cannot distinguish the second and third successes because both set the same position. In [main.js](../main.js), a successful note uses the shared crew acknowledgement and a failed one uses the ordinary click. Test a short distinct musical response for each outcome, paired with text and shape. Do not rely on audio or color alone. Keep the final outcome available in the existing watch strip after the exterior banner expires. Replace ambiguous “Lost contact” with the challenge outcome and count, since Petrel remains visible in the [miss frame](evidence/core38/miss.png).

5. **Use one water unit.** Tide advertises a percentage but [finishWake](../resonance.js) reports raw ledger units removed. With a capacity of 600 in [integrity.js](../integrity.js), removing 60 units corresponds to ten percentage points on the helm gauge. Show the before and after gauge percentages, including a dry case where the reward changes nothing.

## Changes to verify in 0.49

The candidate source inspected during review adds numbered sweep marks, an explicit expired state, a score, and an illustrative trace labelled “RUN · ESTIMATE”. Check whether players distinguish the trace from a measured position and the score from a damage value. Early input while “Wait” is visible still consumes the sweep in the reviewed candidate. These changes have no fresh gameplay evidence in this review.

## 0.49 audio verification

A later Open ocean chart run supersedes the early-input finding above for the first two sweeps of the default challenge. Chromium recorded the opening bell and accepted hit at 00:01, the next bell at 00:14 and one miss cue at 00:16, on the first tick after the unanswered window expired. The game ignored early, late, paused and duplicate presses. None changed the marks or scheduled another beat cue.

After packaging, run `BUILD=dist/Abyss.html OUT=results/beat-audio49 node tools/beat-audio49.mjs`. The [test](../tools/beat-audio49.mjs) writes `results/beat-audio49/audio.json`. All 23 checks completed without logged errors. Playwright controlled the game clock and observed Web Audio oscillator scheduling and the visible marks. This run leaves audible timing, mix quality, player comprehension and other challenge variants unverified.

## Next test

Use identical seed, starting view, display scale and event duration for each comparison. Capture both 1280 × 720 at 100% and 120% UI size and 1920 × 1080 at 100%. Record clock rate, input acceptance, visible text and chart labels. Exercise early, late, skipped, duplicate and successful inputs, pause and restore, folded orders, and a change of watched subject. Confirm that all three marks agree with the final result and that a skipped input never appears as a successful one.

Then randomize two unbranded builds across first-time players. Ask which vessel the event concerns, whether the last input counted, what the two filled marks mean, and what changed after the result. Record answer accuracy, response time, view switches and accidental inputs separately. Repeat with sound muted. Reject a variant that hides a prompt or attributes a result to the wrong vessel even if average preference improves.

## 0.49 status

The findings above describe earlier snapshots. This table records the current build. The audio check covers the default challenge only.

| Area | Shipped in 0.49 | Remaining |
| --- | --- | --- |
| Input and pace | Chart and Exterior start the challenge at 1×. Folding orders keeps the panel visible. The UI ignores early, late and repeated presses. | Players can still accelerate during a run. Check whether they understand which opportunities this skips. |
| Feedback | Numbered marks and a count accompany distinct opening, success and expiry cues. The watch strip retains the result. | Check recognition with sound muted. The last two scores still share a bracket position. |
| Chart | The illustrative trace carries the label “RUN · ESTIMATE”. | Test whether players can identify the event after changing the selected row or camera. |
| Water | Tide previews the maximum percentage reduction earned so far. | The result still reports raw water units. Show actual gauge change, including zero. |

## Reproduce the 0.49 checks

Start in the extracted source directory containing `package.json`. Use Node 22.12+ or 24 and npm as described in the [README](../README.md). Install development dependencies, including `playwright-core`. The browser tests require a separate Chromium executable with WebGL2 and Web Audio. They default to `/usr/bin/chromium`. Set `CHROME` to its full path on other systems. These shell commands use the packaged `dist/Abyss.html` without a running development server.

```sh
npm ci --include=dev
npm test
npm run build
npm run offline
node tools/standalone.js
node tools/subgame49.mjs
PARTIAL=1 node tools/subgame49.mjs
MISS=1 node tools/subgame49.mjs
node tools/fold49.mjs
node tools/beat-audio49.mjs
node tools/rigging49.mjs
node tools/water49.mjs
SUBJECT=Bergen node tools/water49.mjs
```

Only the water image analysis needs Python 3, Pillow, NumPy and SciPy. Use the original PNG files and timing manifests from both water runs in `results/water49`.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install Pillow numpy scipy
.venv/bin/python tools/water-metrics49.py results/water49
```

For an optional comparison, supply a separate 0.48 standalone file. Use the same host and Chromium version for both builds. Keep the old captures in separate directories. The rigging comparison checks native PNG bytes. Water metrics include rain and camera motion and do not measure frame rate.

```sh
BUILD=../Abyss-0.48.0.html OUT=results/rigging48 node tools/rigging49.mjs
REF=results/rigging48 node tools/rigging49.mjs
BUILD=../Abyss-0.48.0.html OUT=results/water48 node tools/water49.mjs
BUILD=../Abyss-0.48.0.html OUT=results/water48 SUBJECT=Bergen node tools/water49.mjs
.venv/bin/python tools/water-metrics49.py results/water48
```
