# Shallow camera clearance · 0.218

A valid Norwegian Sea orbit at 9 m depth put the camera 3 m above the fine floor yet 6.25 cm inside the coast. The 250 m shoreline triangles interpolate the same chart more coarsely than the 7.8125 m floor grid. The two surfaces can disagree in a cell that crosses sea level.

Raising the camera again to clear the coarser mesh would move the player's framing as they orbit. Instead, underwater cameras now draw the detailed floor inside its existing 320 m radius. The regional coast shader rejects fragments inside that radius. The patch covers at least 343.75 m horizontally in every direction even just before it shifts. Surface cameras and scenic backdrops retain their original behaviour. This changes rendering only.

## Reproduction

Run from a checkout with the 0.217 merge in git history. The coast comparison substitutes the old and current shoreline shaders into the same rendering fixture. It puts the boat at a known safe chart position and exercises the real low camera with a 363 pixel rightward drag, 32 pixels up and a wheel delta of 210. The separate patrol run starts from the normal game interface.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
node tools/coast218.mjs
OUT=docs/evidence/core218/play BEFORE=docs/evidence/core217/play/report.json node tools/shelf217.mjs
```

The [isolated test](evidence/core218/shore/report.json) uses 640 × 360, a bright ambient light and a 16 × 16 centre sample. Only the coast draws in those passes. The surface control moves the eye about 1.2 km and looks back. The [full exterior comparison](evidence/core218/shore/after-exterior.jpg) uses 1280 × 720 and includes the ocean, floor and vessel. Compare the [previous exterior](evidence/core218/shore/before-exterior.jpg).

| Isolated view | 0.217 | 0.218 |
| --- | ---: | ---: |
| 95 m far plane, nonblack pixels | 67,568 | 0 |
| 90 km far plane, nonblack pixels | 67,610 | 24 |
| Centre pixels blocked at either clip | 256 | 0 |
| Above-water nonblack pixels | 19,305 | 19,305 |

The dry image hashes match. In the isolated probe, floorVisible records the original underwater clamp state across all three passes. The floor is excluded from those draws. The complete exterior now shows the stern, previously hidden by a solid brown band. A thin strip persists at the right edge beyond the near floor. Check grazing angles around the 320 m transition and continuous waterline crossings. The fixture isolates one chart position and does not establish that every shore is free of artifacts.

The [deeper patrol](evidence/core218/play/report.json) produced three identical image hashes to [0.217](evidence/core217/play/report.json). Chromium ran the standalone build without external requests or script errors.
All 1,106 automated tests passed.
