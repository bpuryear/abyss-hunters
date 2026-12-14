# Broadside framing at two desktop widths · 0.41

The largest change in visible hull paint as a share of frame width was **0.16 percentage points**, on Puffin. Both cargo liners filled about 55% of the frame, Sable 31% and Puffin 15%. These measurements describe the Broadside photo preset. The regular external camera also accommodates the chart and side panel, so its framing varies more with window width.

| Subject | 1280 × 720 x range | Pixels | Width | 1920 × 1080 x range | Pixels | Width | Change (pp) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| G1 Fjord | 254–951 | 698 | 54.53% | 380–1427 | 1048 | 54.58% | +0.05 |
| G2 Bergen | 253–953 | 701 | 54.77% | 378–1431 | 1054 | 54.90% | +0.13 |
| G3 Puffin | 519–708 | 190 | 14.84% | 776–1063 | 288 | 15.00% | +0.16 |
| Sable | 413–808 | 396 | 30.94% | 618–1212 | 595 | 30.99% | +0.05 |

## Capture and reproduction

The independent run used Linux Chromium with SwiftShader enabled and the intermediate standalone build `test41b.html` (SHA-256 `9c13eabaa044497f956e4747962bf9f6e4a55e14b34641c8b43fdcfe522ac7df`). The later horizon fix was checked separately in the Bergen external view. This table predates that fix.

From the repository root, use an installed Chromium, the project dependencies, Python 3, Pillow and NumPy. Set `CHROME` if Chromium is outside `/usr/bin/chromium`. To repeat on a fresh build, run

```sh
npm run build
BUILD=dist/Abyss.html OUT=results/framing41 node tools/framing41.mjs
python3 tools/spans41.py results/framing41
```

At each width the harness opens Single battle · Open ocean, pauses immediately, selects Convoy and checks each member. It resumes on Puffin and returns to Sable while the clock advances. After a reload it pauses again at 00:00, selects each subject in turn and captures Broadside and Quarter in photo mode after six animation frames per preset. The capture directory includes the watch labels and canvas dimensions in `studies.json` and live checks in `states.json`.

The script reads the original `<width>/<subject>-beam.png` files. The archived JPEGs are visual references only. It prints viewport width, subject, first and last qualifying x coordinates, inclusive span and percentage of viewport width. Each qualifying column contains at least three matching pixels in a vessel-specific horizontal band. The band extends from 25% to 31% of frame width down from the top for the surface vessels and 27% to 30.4% for Sable. The script rounds each boundary down and excludes the bottom row. Percentage equals 100 × (last − first + 1) / width.

## Interpretation

The [model review](models41.md) records physical dimensions. This screen measurement can miss rails, shaded ends and wave-covered paint. Unrelated pixels can extend a span. Inspect both angles before reusing the color thresholds after changes to lighting, weather, materials or camera pose. Puffin's broadside overlaps a distant vessel near the mast, while the [quarter view](G3-quarter.jpg) separates them. No frame-rate or target Mac performance conclusion follows from this run.
