# Can you tell which ship stopped?

**Follow-up.** The [0.117 comparison](scale.md) repeats #371 with labeled speeds and a perspective ruler. The motion study below remains a useful control with the instruments hidden.

Open [03:06](../evidence/core102/revision/sea-0.png) and [03:16](../evidence/core102/revision/sea-10.png) before reading the answer. Which ship stopped, which is creeping forward and which is making steady progress? Compare with the same [first](../evidence/core102/baseline/sea-0.png) and [last](../evidence/core102/baseline/sea-10.png) frames in 0.101. The camera is fixed. The ten seconds are simulation time.

## What the witnesses missed

Fjord at lower right moved 46.30 m at nine knots. Puffin left of centre stayed still. Bergen at upper centre moved 5.14 m at one knot, about one pixel on each axis. All six internal reviewers across two rounds read Bergen as stationary. All saw Fjord moving and Puffin stopped. The [before](../evidence/core102/baseline/motion.json) and [after](../evidence/core102/revision/motion.json) logs record positions on the desktop and world distances. The [full frame](../evidence/core102/revision/frame-10.png) gives the surrounding interface.

At this distance, adding more foam to a nearly stationary ship would exaggerate its motion. Test a closer inspection view that preserves the captain's place in the overview. Compare how reliably people can explain movement with and without labels. See the [next decision](next.md).

## What changed in the water

The [Sea Power study](sea-power.md) motivates watching several units at once. Its reference images did not establish how the game shades individual waves. This comparison is entirely between Abyss versions.

The first attempt dimmed local spray and the waterline at slow speeds. It removed [two bright pixels per frame](../evidence/core102/first.json) in the sample around Puffin. Three blinded agent reviewers called it a tie. The next revision varied wave direction across gusts, broke the weather front into patches and softened spray over a wider area around civilian hulls. Group view retains the existing ship sizes, wake history and weather simulation.

Three fresh agents slightly preferred the second revision for less repetitive water. Both rounds used randomly assigned letters with the candidate drawn as A and 0.101 as B. One reviewer saw A first, one B first and one saw matching times side by side in sequence. They saw only the four unlabelled images. These are model opinions on stills. They do not establish motion quality, human preference or a competitive win.

| Matched sample | 03:06 before → after | 03:16 before → after |
|---|---:|---:|
| Bright pixels near Puffin | 49 → 0 | 17 → 4 |
| Bright pixels in a distant storm patch | 58 → 34 | 97 → 52 |
| Fjord wake contrast above its flanks | 67.66 → 49.65 | 96.03 → 94.11 |

**Cost.** The change dimmed open water too. Wake contrast fell, particularly at 03:06. The straight band still competes with Puffin. Keep these [measurements](../evidence/core102/results.json) as a regression check. Confirm the weather remains legible in continuous motion before reducing spray again.

Regions were chosen on the baseline. The first two rows count pixels at display luma 100 or higher in an 8–26 pixel ring and a 50 × 50 patch. The last compares 95th percentile luma in a strip 25–51 pixels behind Fjord with adjacent water. Results apply to crossing 371 at 1280 × 720 in Chromium on Linux. Other seas, M2 rendering cost and human recognition remain unverified.
