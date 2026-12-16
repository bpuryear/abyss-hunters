# Checking the fleet against campaign main

[Integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Previous handoff](evidence/refit/handoff.md)

A dry run against main at 3576173 found two conflicts with #275. The new captain imports and the fleet register both claimed the first line of main.js. The coastal zoom correction in 77164fa3 overlapped Photo and Deck detail in ocean.js. The art branch now puts the register beside the regional imports and includes the same coastal calculation as main. The ordinary orbit supplies the fallback. A focused fleet model keeps its own framing. Deck detail keeps the close pivot after Keep angle. Match scale retains the common orbit.

## Photo comparison

The left column uses #275. The right uses an isolated build with main at 3576173. Top to bottom are scheduled Iowa quarter and broadside, scheduled Invincible quarter and optional Nimitz quarter. These two scheduled models still use earlier placeholder art. The check tests framing only.

![Four paired Photo captures](evidence/compat130/review.jpg)

The probe projects the rendered hull geometry through the active camera at 1440 × 900. A negative margin is outside the frame. It excludes animated fittings, does not test occlusion and samples the horizontal edges only. [Earlier measurements](evidence/compat130/old.json) · [Combined measurements](evidence/compat130/new.json)

| Minimum horizontal margin in pixels | #275 | Combined |
|---|---:|---:|
| Iowa quarter | −473 | 146 |
| Iowa broadside | −85 | 233 |
| Invincible quarter | −65 | 151 |
| Invincible broadside | 98 | 229 |
| Nimitz quarter | 245 | 245 |
| Nimitz broadside | 311 | 311 |

Both Nimitz images matched byte for byte. Rubis matched in all eight paired Photo images at two sizes, including the moving deck detail. The six HUD captures differed between builds. A separate reviewer checked both ordinary crossings and Los Angeles through restore at both seeds. All eight before and restored contacts cleared the HUD. Los Angeles remained dark against the waves. Scheduled observer headings still use Transit.

## Reproduction

From the review branch with dependencies installed, use the following to build a scratch copy. The dry run writes no branch, commit or working tree changes. A full archive includes the historical evidence, which can be large. The trial here extracted code, public files and test fixtures only.

```sh
set -eu
tree=$(git merge-tree --write-tree 3576173 HEAD)
trial=$(mktemp -d)
git archive "$tree" | tar -x -C "$trial"
ln -s "$PWD/node_modules" "$trial/node_modules"
cd "$trial"
npm test
npm run build
npm run offline
node tools/fleet-edges.mjs
SEED=4 OUT=results/helm4 node tools/crossing-resume.mjs
SEED=5 OUT=results/helm5 node tools/crossing-resume.mjs
SEED=4 HOME_CHECK=1 OUT=results/large node tools/sea-trials.mjs rubis nimitz
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/small node tools/sea-trials.mjs rubis nimitz
node tools/transit-restore.mjs rubis nimitz
node tools/photo-pointer.mjs
node tools/captain-preview.mjs --cargo
```

Use BUILD and OUT with the edge probe and pass --baseline to record the original crop without failing the margin check. The art suite passed 1,846 tests and the combined suite passed 1,996. Both builds completed. Chart and journal selection passed for all 130 options plus scheduled traffic in scenarios 4 and 5. The Photo pointer test and 16 cargo preview comparisons passed. During an exit closure the resumed task button still needs Orders for cargo status. Chromium used SwiftShader. Native hardware timing remains open. A second dry run against 4fe59330 also resolved cleanly. Build retains final integration and merge ownership.
