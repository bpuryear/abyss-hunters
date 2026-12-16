# Deck detail on the three 1987 scheduled exteriors

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Damage #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [Hulls on #280](NORWAY_RETURNS.md) · [Original light rig](DECK_GLASS.md)

Choose **New patrol → Custom → Coastal drill**. Leave Transit vessel at Scheduled traffic. Set encounter 4 or 5 under Advanced. Choose **Contacts**, select the name below and press **P → Deck detail**. Switch to Quarter, return and press Home. For static inspection use **Reference → Theatres and ships → 1987 → Inspect 3D model**. Cycle Intact, Damaged, Severe and Intact.

| Encounter | Contact | Exterior | Added solid triangles near | Clear space at 960 / 1440 px |
|---|---|---|---:|---:|
| 4 | Transit P5 | Invincible · box lamp and pale enamel | 2,118 | 120 / 215 px |
| 5 | Transit P6 | Iowa · hooded lamp and covered fitting | 2,542 | 146 / 252 px |
| 4 | Tern C06 | Krivak I · round lamp and contrasting bands | 2,676 | 129 / 227 px |

These are the existing three scheduled contacts. All 130 optional crossings keep their own rigs. This extends the [89 optional surface fittings](DECK_VIEWS.md) to three scheduled exteriors. The styles and positions are artistic choices. This pass has no evidence for exact historical fits. It changes no ship selection, encounter, save, detection or combat behavior.

![Final compact Photo views of the three decks](evidence/quay/final.webp)

## Cost and behavior

The game reuses the packed meshes. Each lit pair adds one opaque draw and one transparent draw with 34 triangles. The base stays stationary. The two moving parts take their pose from the presentation clock. The existing condition signal dims the lamp and reduces both movements, then parks the fittings and hides the beam. The static museum samples each pose at time zero. The transparent strip casts no shadow there. The light has a painted local reflection and depth-tested glow. It cannot illuminate another object or the sea.

At 650 m the fittings and their deck shading switch off. Economy mode suppresses the fittings outside a pinned close view. Iowa gains 16 hull triangles for the feet of four thin stays, taking the main mesh to 19,998 triangles. The old zoom probe used a 960 × 900 viewport on Nimitz and started at 694 m. A 960 × 750 viewport on ships over 300 m [tests both sides of the cutoff](evidence/quay/zoom.jsonl). Its original 3,750 deck triangles disappear at 1,061 m and return at 578 m. The probe selects registered models so an unrelated scheduled contact cannot overwrite a reading.

## Review

Two independent AI reviewers compared three shuffled pairs. Both preferred the weathered treatment in all three rows. Both saw the gold circle around the base as a possible selection marker. The preferred versions below are left, right and right.

![First comparison of bare and weathered finishes](evidence/quay/blind.webp)

The final pass faded that line, reduced speckling on curved paint and added visible ends to Iowa’s rigging. One returning reviewer preferred all three revisions and still saw a cable crossing the upper door on Iowa, a cropped deck marking on Invincible and bright spill near Krivak’s deck trim. Player preference, other sea states and native GPU timings remain open.

The [compact](evidence/quay/compact.json) and [desktop](evidence/quay/wide.json) clearances measure the closest solid vertex to either side, the top or the Photo control strip. The browser probe uses the submitted mesh and camera, including skin transforms. It excludes the beam and does not measure occlusion. The compact sample uses the art branch and the desktop sample uses a scratch build with main at 22bd6bd9. These two samples precede the museum-only adjustment.

## Reproduce

Use Chromium, Blender 4.3 and installed project dependencies. The assembly reads the individual Blender hulls and adds the fitted objects, their local paint and a 12-second animation. It reopens the file to verify the poses and six pennant cycles. The three base GLBs contain the hull and cloth. The glow and procedural wear run in the browser.

```sh
npm test
npm run build
npm run offline
SMALL=1 OUT=results/quay-small node tools/quay-photo.mjs
OUT=results/quay-wide node tools/quay-photo.mjs
OUT=results/quay-zoom node tools/zoom.mjs nimitz
node tools/deck-export.mjs /tmp/quay
node tools/quay-blend.mjs /tmp/quay /tmp/quay/Norway-Lights.blend
```

The [museum readings](evidence/quay/museum.jsonl) record the three distinct poses, the hidden strip under Severe and the exact restoration of both angles. A reviewer caught two museum-specific issues during this pass. The transparent strip inherited shadow casting and changing condition left the pose at the previous setting. The museum now excludes transparent meshes from shadow casting and resamples the pose. [Hull export checks](evidence/quay/hulls.jsonl) cover 49 cloth samples per ship. The assembled Blender check compares all six fitting animations with the web poses over 289 samples including the closing frame.

Final verification passed 1,867 tests on the art branch and 2,027 tests in the scratch integration. Both built offline. The first partial extraction missed main’s port-relief legacy fixture. Restoring that fixture from the combined tree resolved the missing-file failure. In the [final combined run](evidence/quay/combined.json) all three 960 × 600 JPEGs matched the compact samples byte for byte. Chromium 156 used SwiftShader on Linux.
