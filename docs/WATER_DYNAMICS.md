# Water in motion

In Open ocean, use the follow camera at 10 m. The hull should stay in frame under a bright ceiling of waves. Descend to 38 m and then 155 m. Watch for fading shafts, cooler light and a slower response to swell. Return to the surface in rough weather and compare the movement of different hulls.

| Matched offline scene | [Before, f356185](evidence/water-dynamics/before/report.json) | [Revised](evidence/water-dynamics/after/report.json) |
| --- | --- | --- |
| 10 m | [Sky and surface](evidence/water-dynamics/before/shallow.jpg) | [Hull and underside](evidence/water-dynamics/after/shallow.jpg) |
| 38 m | [Profile](evidence/water-dynamics/before/medium.jpg) | [Profile](evidence/water-dynamics/after/medium.jpg) |
| 155 m | [Profile](evidence/water-dynamics/before/deep.jpg) | [Profile](evidence/water-dynamics/after/deep.jpg) |
| Storm | [First](evidence/water-dynamics/before/storm.jpg) · [four seconds later](evidence/water-dynamics/before/storm-2.jpg) | [First](evidence/water-dynamics/after/storm.jpg) · [four seconds later](evidence/water-dynamics/after/storm-2.jpg) |

## Motion and scale

- The surface and hull share nine wave components. Redistributing amplitude to include a 145 m swell gives long vessels a slower rise. A continuous fit over a rectangular waterplane averages height and tilt. The depth factor exp(−|k|d) damps short chop sooner than long waves.
- In a 300 s storm sample at 60 Hz, an 85 × 10 m hull at 10 m had RMS heave of 0.213 m, previously 0.080 m. RMS roll acceleration fell from 0.390 to 0.115 degrees/s². At the surface a 42 × 11 m footprint rose and fell more than a 148 × 22 m one (0.634 vs 0.166 m RMS). Reproduce with floatPose(30, −23, 0.73, length, beam, i/60, 1, depth) for i = 0…17999. For the previous function multiply the returned pose by exp(−0.1d). Use second differences for acceleration.
- The procedural bed and regional terrain share mean sea level. The visual draft blends into the game's keel offset by 16 m depth. Within 18 m of the bottom, taper draft correction and wave motion to respect available space. The Norwegian test at 8 m depth previously placed a still hull vertex over 60 cm inside the terrain despite positive clearance. The corrected mesh clears the bed. The helm uses a conservative footprint, so the displayed gap can differ from the closest mesh vertex.
- This changes rendered motion and camera framing. The rectangular fit omits hull-specific inertia and fluid forces. Grounding rules, vessel controls, assets and save format are unchanged.

## Visual critique and reproduction

An independent reviewer found the first deep view lost the keel against the water. Increasing scattered light and easing haze brought the local 155 m luminance gap from 4.5 to 8.2 levels (original 11.1). At 38 m it measures 24.8 (original 28.3). Compare mean grayscale in columns 625–664 at rows 403–405 and 415–417. This is a local check. The deep view remains darker and needs a dim-display playtest. No native GPU performance claim.

Run npm test, npm run build, npm run offline, node tools/standalone.js and node tools/wave-check.js. Then run:

    MATCH=docs/evidence/water-dynamics/before/report.json OUT=results/water node tools/water-compare.mjs

The 15 offline Chromium views check matching journals, orders, clock and angle. Compare the images separately. The camera work in #58 has its own crest crossing logic. When combining, keep its final wet-state decision before lighting, pass the revised optical values there, retain depth-aware pose and apply regional trail lift with its wet-state gate.
