# Contact shadows on the 1987 deck cabinets

The [previous review](MERLIN.md) found that the dark oval around Merlin made the cabinet corners look suspended. In **New patrol → Custom → Coastal drill**, choose Oliver Hazard Perry or Knox as Transit vessel, set encounter 5 under Advanced, follow Transit and open **P → Mount**. Look at the seams beside the foot as the upper mount turns.

![Perry above Knox. The original at left has a wide oval shadow. The revision at right keeps the shadow under the rectangular cabinet.](evidence/cabinet/paired.webp)

The shader now follows the fixed 1.84 × 1.44 m foot and its clipped corners. Paint wear follows those edges. A lighter shadow under the overhang still turns with the moving assembly. A test compares the eight corners of the packed Blender mesh with the dimensions supplied to the shader. The cabinet path covers 16 selectable vessels plus [Invincible and Iowa](evidence/cabinet/scheduled.webp). It adds a single vector uniform to the shared hull program, with no new draws, textures, lights or geometry.

## Evidence

Two independent AI reviewers compared 1440 × 900 frames at two poses per ship alongside the [Cold Waters reference study](COLD_VISUALS.md) and the [1986 Iowa reference](NORWAY_1987.md). Both chose the tighter shadow on both escorts, A for Perry and B for Knox. The comparison here puts the revision on the right in both rows. Both reviewers found the base more grounded. One noted reduced contrast and the other noticed that surrounding deck boxes lack similar shading. These are internal comparisons. Native GPU cost and player preferences remain open.

| Check | Result |
|---|---|
| [Perry and Knox before](evidence/merlin/after.json) and [after](evidence/cabinet/after.json) | Identical motion samples, clearances and triangle counts. Perry retains 135.9 px of frame clearance and Knox retains 113.9 px. |
| [Compact controls before](evidence/cabinet/before.json) and [after](evidence/cabinet/conditions.json) | Knox changes in all four lighting states. The round Kashin base retains identical full-frame PNG hashes throughout. |
| [Nimitz at full, reduced and zero power](evidence/cabinet/condition.webp) | The fixed shadow stays in place while the mount parks. Restoring power reproduces the original frame hash. |
| [Scheduled 960 × 600 patrol](evidence/cabinet/scheduled.json) | Invincible, Iowa and Krivak I each keep 48 poses in frame. The Krivak I control screenshot matches the previous build byte for byte. |

The first shader draft moved contact shading ahead of paint flakes for every foundation. Review caught the change to round plinths. The final version applies contact after the flakes, preserving the earlier order. All 2,358 tests passed on the combined tree with main at f0379f5c. Chromium used SwiftShader.

## Replay

Use Node 24 and Chromium. For the baseline, run the same checks on the previous integrated build at 84865805 with main 34c6ebcb. The rotating test point and power changes affect only the renderer.

```sh
npm test
npm run build
npm run offline
WIDE=1 TRACK_CHECK=1 OUT=/tmp/cabinet-wide node tools/mount-patrol.mjs perry knox
TRACK_CHECK=1 CONDITION=1 OUT=/tmp/cabinet-states node tools/mount-patrol.mjs knox kashin nimitz
SMALL=1 OUT=/tmp/cabinet-scheduled node tools/quay-photo.mjs
```
