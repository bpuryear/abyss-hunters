# Reading seabed contact · 0.175

In Open ocean, a grounding now lifts sediment at the shallowest part of the boat's footprint. Look under the stern in the Norway example. A tighter shadow helps show the gap on approach. The sediment spreads over the bottom and settles after Sable moves away.

## Matched dive

These 1280 × 720 captures use the same Norway departure, 220 m depth order and turn toward the surface at 01:17. The Photo mode toolbar was hidden for the comparison. The [previous run](evidence/core175/before/report.json) and [current run](evidence/core175/play/report.json) record the simulation clock and the SHA-256 of each standalone.

| Phase | Previous | Current | Current broadside |
| --- | --- | --- | --- |
| 01:12 · under 1 m clear | [Approach](evidence/core175/before/approach-free.jpg) | [Approach](evidence/core175/play/approach-free.jpg) | [Beam](evidence/core175/play/approach-beam.jpg) |
| 01:13 · first grounding | [Contact](evidence/core175/before/contact-free.jpg) | [Contact](evidence/core175/play/contact-free.jpg) | [Beam](evidence/core175/play/contact-beam.jpg) |
| 01:17 · scraping | [Scrape](evidence/core175/before/scrape-free.jpg) | [Scrape](evidence/core175/play/scrape-free.jpg) | [Beam](evidence/core175/play/scrape-beam.jpg) |
| 01:23 · 6 m clear | [Dispersal](evidence/core175/before/dispersal-free.jpg) | [Dispersal](evidence/core175/play/dispersal-free.jpg) | [Beam](evidence/core175/play/dispersal-beam.jpg) |
| 01:26 · 10 m clear | [Recovery](evidence/core175/before/recovery-free.jpg) | [Recovery](evidence/core175/play/recovery-free.jpg) | [Beam](evidence/core175/play/recovery-beam.jpg) |

## Placement and limitations

At first contact, the controlling sample lies 42.5 m aft and 6.75 m to port. The centre of the bed under the boat is about 1.34 m deeper. The renderer pulls the source inward from that rectangular corner to approximate the tapered hull. It samples terrain under each particle. The existing hull model, collision rule and damage calculation are unchanged. Silt is a visual approximation even on rocky beds. There is no persistent furrow.

The visual history retains at most eight one-second samples and rebuilds them on journal replay. The renderer uses the existing noise texture and one lazily allocated batch with up to 144 camera-facing quads, or 72 in economy mode. A scene test alternates contact and clear water 1,000 times and checks the identity of the mesh, buffers and material. This checks reuse in JavaScript. GPU memory and target Mac frame rates remain unmeasured.

## Independent review

One agent received two anonymous still pairs, current A against previous B for contact and previous C against current D for scraping. The reviewer picked A with moderate confidence and D with high confidence. The first puff was easy to miss, and prop wash was another plausible interpretation of the longer trail. A second reviewer compared both angles against the project's Cold Waters visual study. The muted colour kept the stern fins and silhouette legible. The first puff was subtle from the beam. These are internal comparisons. No matched competitor grounding clip was available.

## Reproduction

After npm test, npm run build and npm run offline, run the following from the project root with Chromium and FFmpeg installed.

```sh
BUILD=../Abyss-0.174.0.html OUT=docs/evidence/core175/before node tools/silt175.mjs
node tools/silt175.mjs
MOTION=1 OUT=docs/evidence/core175/motion node tools/silt175.mjs
node tools/standalone.js
```

## Live view

The [14-second clip](evidence/core175/motion/dive.mp4) keeps the regular HUD visible. The [clock record](evidence/core175/motion/report.json) shows grounding on seconds 73 through 77 and clearance from 78 onward. In one-second samples the plume drifts aft relative to Sable and fades after the helm reports clearance. The clip uses 168 frames sampled at 12 frames per simulated second with a controlled browser clock. It has no audio and does not measure real-time performance.
