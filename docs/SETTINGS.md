# Settings and Help

[Roadmap #102](https://github.com/bpuryear/abyss-hunters/issues/102) calls for keyboard access, stable sections and previews. Compare the [prior menu](evidence/settings/before.jpg) and [new page](evidence/settings/title.jpg) at 960 × 600. Controls, Display, Audio, Accessibility and Help have stable IDs. The section buttons accept arrow keys and Enter. Tab steps through the controls. Escape returns to the caller.

## Checks

- [Baseline](evidence/settings/before.json) and [final replay](evidence/settings/report.json) in offline Chromium 156. Volume at 64%, Economy, 120%, high contrast, reduced motion and captions survived reload. [Help](evidence/settings/pause-help.jpg) opened over a paused 03:24 checkpoint. Escape restored focus to Settings on Pause. The manual save stayed byte-identical.
- [Preview](evidence/settings/preview.jpg) and [muted crew acknowledgment](evidence/settings/crew.jpg). The player clicked the chart and confirmed a heading. The caption appeared in the available status line and cleared after three seconds. That initial check covered acknowledgment. See the [Crew drill replay](#crew-drill) for cancellation and work-start cues. Other sounds lack captions.
- An independent 800 × 480 check found the section marker trailing focused controls and an indistinct checkbox outline. After correction, focus and selection matched through all ten fields and the 120% resize. The next control can be partly visible at the scroll boundary. Tab brings it fully into view.
- [30 layouts](evidence/settings/widths.json) covered eight widths at 100% and 120%, 720 px height and a second height where distinct. The check focused each section link and field, hit-tested control and label corners and checked horizontal overflow. [Watch search](evidence/settings/watch.json) verified search and count sizing. [Pause recovery](evidence/settings/pause.json) retained the order and rejected a changed checkpoint.
- Build and offline packaging succeeded. All 1,330 unit tests passed.

Reduced motion suppresses automatic event camera cuts and interface transitions. Ocean movement and manual camera controls remain active. Contrast targets the title, patrol shell, Watch, pause and settings. Remapping, translated dialog routing, screen-reader output, broader caption coverage and hardware performance remain open.

## Reproduction

Save the offline build from d13c6bf as /tmp/settings-before.html.

```sh
npm test
npm run build
npm run offline
BUILD=/tmp/settings-before.html OUT=/tmp/settings-old node tools/settings-sections.mjs --baseline
OUT=/tmp/settings-new node tools/settings-sections.mjs
REPORT=/tmp/widths.json node tools/settings-widths.mjs
OUT=/tmp/watch node tools/watch-search.mjs
OUT=/tmp/pause node tools/pause-recovery.mjs
```

## Crew captions during a warning

In [#102](https://github.com/bpuryear/abyss-hunters/issues/102), a muted player still needs confirmation while the boat is draining. On 5487928 the warning took the only available text line for the entire three seconds. Appending a caption there would resize the open station and could make a routine acknowledgment look urgent. The patrol now reserves a separate caption between the helm and view controls. The chart treats its rectangle as occupied. It leaves the camera framing alone.

At 12:15, restore the same paused journal with captions, mute and reduced motion enabled. Click at 62% across and 41% down the chart. Press Enter to confirm, then V. Check for both “Water 45% · Draining” and “Crew · Order acknowledged” at 1280×720 with 120% text.

| View | Previous | Dedicated caption |
| --- | --- | --- |
| Chart | [Warning alone](evidence/crew-captions/before-chart.jpg) | [Acknowledgment and warning](evidence/crew-captions/after-chart.jpg) |
| Exterior | [Warning alone](evidence/crew-captions/before-exterior.jpg) | [Acknowledgment and warning](evidence/crew-captions/after-exterior.jpg) |

The [baseline](evidence/crew-captions/before.json) and [final replay](evidence/crew-captions/after.json) compare 1280×720, 1440×900 and 1920×1080 at 100% and 120% text in Linux Chromium. Both messages were visible together in 0 of 12 view checks before and 12 of 12 after. No tested control overlapped the caption. The alert, orders, clock, focus and journal survived expiry. A separate 1440×900 replay with captions off caught a startup error during development. The settings initializer now has the caption element before it tries to clear it. This case runs first and checks for page errors.

Independent review identified two conflicts to test. Quick tips must wait for the caption to expire. Photo controls occupy the same position. In an [independent replay](evidence/crew-captions/repeat.json) at 1440×900 with 120% text, a second confirmation one second later at 66% across and 61% down reset the timer. V switched to the exterior. P hid the HUD and Escape restored the caption, warning and Chart focus. The caption survived through 3,999 ms from the first confirmation and cleared at 4,000 ms. The manual save stayed unchanged.

```sh
BUILD=/tmp/5487928.html OUT=results/crew-before node tools/crew-captions.mjs --baseline
npm run build && npm run offline
OUT=results/crew-after node tools/crew-captions.mjs
OUT=results/quick-caption node tools/quick-hints.mjs --caption
OUT=results/crew-settings node tools/settings-sections.mjs
npm test
```

### Crew drill

Independent replay of the first change exposed an old scenario check that blocked captions in Training. Removing that check revealed a second problem. The dialog blurred the patrol caption until the player closed Damage control. The same status element now moves into the dialog while it is open. An early placement obscured forecast text. The final position uses the lower edge of the illustration, and the replay checks the forecast and room labels as well as buttons.

Start New patrol → Training → Crew drill and press Escape. Use Enter on the crew choice. Compare [before](evidence/crew-captions/before-work.jpg) and [after](evidence/crew-captions/after-work.jpg). “Work started” appears with the clock paused at 03:03 and the rising water warning visible.

Restart the drill, press Escape then D, choose Pumps and switch to Manual. Compare [before](evidence/crew-captions/before-manual.jpg), [inside Damage control](evidence/crew-captions/after-manual.jpg) and [after Escape](evidence/crew-captions/returned.jpg). The [baseline](evidence/crew-captions/drill-before.json) and [updated replay](evidence/crew-captions/drill-after.json) cover 1440×900 and 1280×720 at 120%. Independent review confirmed legibility and flagged that “Order cancelled” could sound like it applied to the current decision. The caption now reads “Next breach order cancelled” when switching to Manual. The current decision stays open.

```sh
BUILD=/tmp/5487928.html OUT=results/drill-before node tools/drill-captions.mjs --baseline
OUT=results/drill-after node tools/drill-captions.mjs
```

The production build, offline export, Quick tip replay, Settings round trip and 1,403 unit tests passed. Quick held its first-use tip until the acknowledgment cleared. Settings retained the muted preference and restored focus on returning to Pause. These are controlled Chromium replays on Linux. They do not measure screen-reader output, human comprehension or M2 frame times. Caption coverage here is limited to crew acknowledgment, cancellation and work start.

## Previewing captions beside warnings

For [#102](https://github.com/bpuryear/abyss-hunters/issues/102), the Accessibility page now shows how [#208](https://github.com/bpuryear/abyss-hunters/pull/208) handles simultaneous messages. Previously the explanation said the status line had to be free. The sample time could be mistaken for the current patrol clock. The new preview pairs an example warning with the same acknowledgment as the muted patrol replay above.

[Previous](evidence/caption-preview/before.jpg) · [Captions on](evidence/caption-preview/on.jpg) · [Captions off](evidence/caption-preview/off.jpg) · [High contrast](evidence/caption-preview/contrast.jpg)

From the title or Pause, choose Settings → Accessibility. Tab four times to Crew captions. Press Space twice, then click the label twice. The warning stays put. The acknowledgment follows the checkbox. The description explains the three-second duration and mute behavior. The example is a named group without a live announcement. Independent review flagged that a “Captions off” placeholder could suggest a permanent HUD line. The final version leaves the caption row empty when disabled.

The [baseline](evidence/caption-preview/before.json) and [replay](evidence/caption-preview/report.json) used Chromium with mute, reduced motion and 120% text at 1280×720, 1440×900 and 1920×1080. High contrast was enabled at 1440×900. Across 24 changes the checkbox and full preview stayed visible without manual scrolling. Keyboard focus stayed on the checkbox. The saved option matched every change. Returning to play preserved the 03:24 pause, orders and manual journal. The Settings round trip also checked persistence through reload and a live muted acknowledgment. Actual speech and human comprehension remain unverified for this page.

```sh
BUILD=/tmp/c86a389.html OUT=results/preview-before node tools/caption-preview.mjs --baseline
npm run build && npm run offline
OUT=results/preview-after node tools/caption-preview.mjs
OUT=results/settings-roundtrip node tools/settings-sections.mjs
```
