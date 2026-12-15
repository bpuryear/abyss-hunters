# Can I look at a ship without losing my place?

## 0.135 · Keep the report on Chart

The [Sea Power preview](sea-power.md) showed the value of reading about another vessel while retaining map context. The [Cold Waters comparison](cold-waters.md) made the cost of leaving a task the more important question. Here a ship can change your assignment while you are watching someone else.

In Open ocean, open Convoy in the exterior view. Choose Bergen under Report, then switch to Chart. **Report** follows the selected ship’s job. **Camera** identifies the exterior subject. **Chart** marks an independently framed ship. Your orders still apply to Sable. Click the report to inspect another member, or × to end the report. Inspection holds time. The compact strip runs live and yields to clearance and result messages.

Compare [0.134 at 00:02](../evidence/core135/old/chart.jpg), [the first layout](../evidence/core135/draft.jpg) and [the revision](../evidence/core135/1280/chart.jpg). An independent reviewer caught the hidden coordinate ticks. Moving the report below the ruler and reserving the rectangle for label placement leaves more room for the chart than repeating the full exterior panel. Panning can still put a symbol behind it.

At [10:42 on departure 512345115](../evidence/core135/pilot/before.jpg), Outer needs 12 seconds. [One second later](../evidence/core135/pilot/after.jpg), the pilot changes passages. Outer needs 210 seconds. [Switching the report to Puffin](../evidence/core135/pilot/changed.jpg) preserves the new terms. The [matched endings](appointment.md) show why the decision matters. These captures establish visibility. Whether a new captain notices and acts in time is still open.

Run `node tools/pilot135.mjs` and `OUT=/tmp/small node tools/continuity135.mjs` after building offline. Repeat the second with `WIDTH=1920 HEIGHT=1080 OUT=/tmp/large`. The [baseline](../evidence/core135/old/live.json) lost its camera lock. Compare [1280](../evidence/core135/1280/live.json), [1920](../evidence/core135/1920/live.json) and [pilot change](../evidence/core135/pilot/pilot.json). These use a controlled clock and cannot measure frame rate.

## 0.131 · From inspection to a live report

In Open ocean, open Convoy with the sidebar visible. Press I, choose a ship and select Live report. Follow moves the camera to the subject. Live report keeps the current framing and changes only the ship whose updates appear in the sidebar. Use Report → Off to dismiss it. The full inspection still holds the clock while open.

Compare [Puffin in inspection](../evidence/core131/1280/inspect.jpg), [the live report while paused](../evidence/core131/1280/returned.jpg) and [Bergen while running at 4×](../evidence/core131/1920/resumed.jpg). The formation caption spells out Sable’s screen direction because the diagonal glyph was missing in the Linux capture. With the sidebar folded, inspection omits the shortcut.

[1280 × 720](../evidence/core131/1280/live.json) · [1920 × 1080](../evidence/core131/1920/live.json). The automated check compares helm orders, clock, three label positions and report text while paused. It then switches reports during play and checks for continued clock progress at 4×. Run `INSPECT=1 OUT=/tmp/live node tools/report114.mjs` and repeat with `WIDTH=1920 HEIGHT=1080` and a fresh output directory. These use Economy with a controlled browser clock. No evidence yet that this improves player judgment or transfers to the chart.

## 0.114 · Read while watching

In Open ocean, choose **Convoy → View formation**, then G. Set **Report** to Bergen. The report shows the ship’s current job, when it began, type and distance from Sable. Choose Off to close it. The selector takes keyboard input while focused. Tab away to use game shortcuts. The full report under I and the Watch log under K still hold the scene.

Compare [the earlier panel](../evidence/core113/sea/fixed.jpg) with [Bergen selected](../evidence/core114/small/reading.jpg), [six seconds later](../evidence/core114/small/later.jpg) and [Puffin selected](../evidence/core114/small/tug.jpg). The **Event cuts** preference controls automatic scene changes and slowdown to 1×. **Camera fixed** describes current framing. The two can coexist.

The [small](../evidence/core114/small/live.json) and [large](../evidence/core114/large/live.json) browser trials use the same fixed formation. Type B in the selector while paused. Check the report while running at 4×, pause, then switch reports. Compare the three label positions across each paused change. Reproduce with `OUT=/tmp/small node tools/report114.mjs` and `WIDTH=1920 HEIGHT=1080 OUT=/tmp/large node tools/report114.mjs`.

An independent agent saw only the small Bergen image. It identified Sable, Bergen and the fixed view, inferred Fjord was the return subject and could not tell how the convoy related to the mission. The next comparison should run through a traffic delay and ask new players to describe the delay and name the boat they command. The existing short runs leave that question open.

## 0.113 · Return from inspection

**R returns to the view you left.** The clock, helm and ships continue from their current state. There are two places to try it in Open ocean #1987.

## On the chart

Pan and zoom. Press **I**, choose Bergen, then **Fit Sable + Bergen on chart**. Press **R** or use **Back to chart**. You can inspect several ships before returning to the original view. Patrol still resets the chart deliberately.

Compare [the panned chart](../evidence/core113/chart/panned.png), [the close look](../evidence/core113/chart/button-paired.png) and [the restored chart](../evidence/core113/chart/button-back.png). These are crops from the central 70% of the map width and 60% of its height. The same gesture in [0.112](../evidence/core113/old-chart/button-back.png) returned to the default scale and kept Bergen selected.

Restoring the centre and scale alone left a visible change. The terrain renderer had resampled its contours from a different origin. Keeping the previous terrain sheet during inspection restored the original crop byte for byte. Both the button and keyboard checks passed in paused runs at 1280 × 720 and [1920 × 1080](../evidence/core113/chart-large/browser.json). Compare the [earlier readings](../evidence/core113/old-chart/browser.json) and [current readings](../evidence/core113/chart/browser.json). A moving ship or a resized window can legitimately change the image.

## In the exterior

Open the convoy and choose View formation. Press **G** to fix the view. Click Puffin’s label, zoom in and choose Bergen in the roster. **Back to fixed view** or **R** returns to the saved formation with the original camera subject. The camera checks whether the group still fits. A narrow view or a ship nearing the edge can resume tracking. Switching to Chart ends the fixed exterior view. Ordinary tracking still lets the last ship you inspected become the next subject.

- **0.112** · [Fixed on Fjord](../evidence/core113/old/fixed.jpg) → [returned with Bergen selected](../evidence/core113/old/return.jpg). The lock disappeared. The largest label displacement was [44 pixels](../evidence/core113/old/fixed.json).
- **0.113** · [Start](../evidence/core113/sea/fixed.jpg) → [Puffin](../evidence/core113/sea/puffin.jpg) → [zoom](../evidence/core113/sea/zoom.jpg) → [Bergen](../evidence/core113/sea/bergen.jpg) → [return](../evidence/core113/sea/return.jpg). Compare the [1280 × 720](../evidence/core113/sea/fixed.json) and [1920 × 1080](../evidence/core113/large/fixed.json) measurements. The test checks all three ship labels and their leader lengths within two pixels, plus the selected subject, lock, helm settings and clock. At both sizes all three labels returned with zero displacement and the central image crop matched exactly. The test also cancels a [photo preview](../evidence/core113/sea/photo-return.jpg).
- **Moving ships** · The [live run](../evidence/core113/live/live.json) changes the rate to 4×, advances time and pauses before returning. Compare [the paused inspection](../evidence/core113/live/paused-away.jpg), [the returned formation](../evidence/core113/live/return.jpg) and [the larger inset](../evidence/core113/live/edge.jpg). At six seconds the pause and 4× rate were preserved. The three labels moved 5–9 pixels. The wider inset caused tracking to resume as expected.

## What the comparison supports

The supplied [Sea Power preview](sea-power.md) shows concurrent map and context views. The [Cold Waters materials](cold-waters.md) informed our compact controls. The return action is an Abyss design decision. The stills cannot establish either reference game’s exact camera behavior.

One independent agent identified the new return control on first reading. The same reader found the coexistence of “Camera · Auto” and “Camera fixed” confusing. One describes automatic event cuts, the other describes the viewpoint. Ask unfamiliar players to distinguish the two. The watch log also still pauses time. No human preference or Mac performance result is implied.

Run the offline build first, then run `node tools/chart113.mjs`, `node tools/fixed113.mjs`, `WIDTH=1920 HEIGHT=1080 node tools/fixed113.mjs` `WIDTH=1920 HEIGHT=1080 node tools/chart113.mjs` and `node tools/live113.mjs`. Set a different OUT directory for each run to keep the evidence separate.
