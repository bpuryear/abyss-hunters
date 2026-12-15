# Underwater light · 0.181

Our 0.180 departure made the upper water bright cyan and Sable’s shoulder read as a wide stripe. A player-supplied broadside reference shows a darker water column, broken highlights at the surface and a dark hull with a narrow highlight. The [Cold Waters study](COLD_VISUALS.md) provides composition context. These comparisons use our own artwork. The reference is a visual direction, with no matched competitive rating.

## Experiment

Use the same paused Open ocean start at 1440×900, a 38 m depth reading and camera directions 274° and 316°. Inspect the outline, light wrapping around the flank, surface texture, scale cues and separation of the lower hull from the background. Keep the keel readable. Changing the entire exposure risks losing its outline.

| Build | Opening | Horizontal orbit |
|---|---|---|
| 0.180 | [Opening](evidence/core181/before/initial.jpg) | [Orbit](evidence/core181/before/orbit.jpg) |
| First trial | [Opening](evidence/core181/trial/initial.jpg) | [Orbit](evidence/core181/trial/orbit.jpg) |
| Revision | [Opening](evidence/core181/play/initial.jpg) | [Orbit](evidence/core181/play/orbit.jpg) |

The first drag moved 120 px horizontally and 55 px vertically. Both cameras emerged above the waves, hiding the hull. [Failed comparison](evidence/core181/surface/). Repeating with zero vertical motion kept Sable visible. The harness verifies a changed camera angle and a paused clock. Inspecting the images remains essential.

Two internal agents saw the first trial under L and 0.180 under R. The trial dimmed the upper water, reduced broad reflected light on Sable and faded fine seams. One reviewer called a tie across both views, the other preferred 0.180. The wider lighting contrast felt deeper to one reviewer. Both missed the small scale cues on the hull. The sample near the upper left dropped from 106 to 84 luma, and the local gap below the keel fell from 10.8 to 10.0. [Trial measurements](evidence/core181/trial/samples.json).

The revision restores the seams, retains the narrower reflected highlight, limits the shift toward blue to a band above the horizon and strengthens broken glints beneath the surface. Geometry, physical size, simulation, light count and texture fetch count are unchanged. The corner order also keeps the time unit attached to its number and balances lines.

## Reproduction

Run from a clean build with Chromium and Pillow. The prior release sits next to the checkout.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.180.0.html node tools/light181.mjs
node tools/light181.mjs
python3 tools/light181.py
```

The [revised opening samples](evidence/core181/samples.json) give 97.33 versus 106.34 for the upper water and 10.75 versus 10.77 for the absolute difference between the keel and water below. These are fixed JPEG crops on a 0–255 luma scale with compression noise. They characterize this one shot only. The [three-size UI run](evidence/core181/controls/report.json) used the first trial executable with the same interface. Final checks covered the build, test suite, offline startup and two 1440×900 views.

Two fresh internal reviewers saw A (revision) and B (0.180) without version labels. Both narrowly preferred A for depth. Both judged scale and form equivalent. One saw slightly weaker sail separation in orbit. The underside lacks detail, the seabed looks mottled, and the shafts remain evenly spaced. Keep the revision for atmosphere. No external competitive win, human evaluation, long-session result or M2 performance claim follows from this comparison.
