# Clearance across the hull · 0.172

Start an Open ocean patrol and press Y. The profile reads the shallowest point under Sable’s simulated hull. While paused, change the depth or course and check where the mint line meets the bottom. A positive gap under one metre reads “Clear <1m”. Contact reads “Grounded”.

## Why the change matters

The former check sampled three points on a 70 m centreline. Sable spans 85 m and its widest fittings span 13.5 m. A sloping bottom could intersect the hull outside that line. All four regional sandboxes currently use the same 1987 boat, including on charts that are also used by other historical fleets.

The simulation now checks five stations along the boat at three points across each station. A shallow corner can stop a turn at the shoreline. If a boat stopped at the shore cannot turn around its centre, it tries to pivot around the bow, stern or a corner. The whole footprint must fit after the turn. A forced shoreline stop and a submerged grounding still have different effects.

The terrain renderer keeps 96 segments per side. Its regional patch now spans 750 m so vertices align with the boundaries of the elevation grid. The mesh test checks the rendered surface against the source height at a known seam, including after shifting and rotating the camera. Procedural terrain keeps its previous spacing.

## Evidence and limits

The [static comparison](evidence/core172/poses.json) samples 250 underwater poses per area and compares both clearance estimates with 12,006 mesh vertex entries. At the predicted instant of contact, 508 of 1,000 old poses overlapped the depth field by more than 0.01 mm. The deepest overlap was 0.69 m. None of the new poses overlapped. The rectangular envelope leaves a mean gap of 0.50 m and a maximum of 2.42 m. The benchmark excludes wave motion, pitch, roll and interpolation in the rendered triangles. It cannot rule out clipping elsewhere.

The [replay run](evidence/core172/replay.json) covers 24 scripted patrols, 21,560 simulated seconds and 96 save checks. Each checkpoint compares the decoded state and review history. Each run also retries near its end. These independent simulations do not establish long-session graphics stability.

## Live dive and review

The [previous chart](evidence/core172/before/approach.jpg) read `Clear 0m` one second before impact. The [current chart](evidence/core172/play/approach.jpg) reads `Clear <1m`. A 220 m order in Norway produced first contact at 01:13, one second earlier than before. Both builds predicted their respective contact times. The [chart test](evidence/core172/play/report.json) checked each simulated second. The [exterior test](evidence/core172/exterior/report.json) used 8× then 1×.

Two independent reviewers flagged the [first exterior build](evidence/core172/before/status.jpg) for saying “All clear” after dry hull damage. That text came from the flooding summary. The [revised view](evidence/core172/exterior/grounded.jpg) uses the hull condition when the boat is dry and damaged. The full silhouette of the unchanged 85 m boat fits between the panels. Sand texture and shadow help show proximity under blue light, but the keel still looks suspended at the instant of contact. The pause message competes with the scrape warning. Review covers two moments from one exterior angle. No matched competitor footage or blinded comparison was available.

The [forecast benchmark](evidence/core172/forecast.json) compares the former ocean166 rules with ocean172 on Linux. Over 50 warmed batches of five forecasts per version the median per call rose from 3.28 to 4.58 ms and the 95th percentile from 7.66 to 14.52 ms. This measures simulation cost only. M2 frame rates remain unverified.

## Reproduction

After npm test, npm run build and npm run offline, run the following from the project root.

```sh
node tools/footprint172.mjs
node tools/forecast172.mjs
FOOTPRINT=1 OUT=docs/evidence/core172 node tools/replay167.mjs
BUILD=../Abyss-0.171.0.html OUT=docs/evidence/core172/before node tools/ground172.mjs
node tools/ground172.mjs
EXTERIOR=1 node tools/ground172.mjs
PROFILE=1 OUT=docs/evidence/core172/regions node tools/regions164.mjs
node tools/standalone.js
```
