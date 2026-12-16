# Gato bridge study

[Atlantic follow-up](ATLANTIC_BRIDGE.md) · Compare both player bridges at the same distance.

At equal projected width the 1943 T class and 1944 Gato shared a rectangular tower. Repainting would leave their silhouettes identical. The player Gato now has a lower walk with railings around both ends, a narrower central bridge and staggered uprights. This is an original period impression. No particular boat or wartime refit is claimed.

| 1600 × 900 at 38 m | Main 36b2369 | Revised |
| --- | --- | --- |
| Beam | ![Previous beam](evidence/gato/before-beam.jpg) | ![New beam](evidence/gato/verified-beam.jpg) |
| Quarter | ![Previous quarter](evidence/gato/before-quarter.jpg) | ![New quarter](evidence/gato/verified-quarter.jpg) |

Run `node tools/gato-play.mjs` at the repository root for both exterior presets. For the comparison, use the same script in a checkout of 36b2369. The fixture uses the Pacific theatre's first sortie, a deterministic particle seed and the actual ocean renderer at a fixed instant. These are renderer checks without the HUD. The first geometry-only revision gave identical images in patrol because the ocean passed the player flag only in 1987. The renderer now passes player identity in every era and the model selects its own detail.

Two independent reviewers used [the Cold Waters visual study](COLD_VISUALS.md) and the matched views. Both accepted the stepped silhouette. Overhead light separates the rim and rails from the water. The deck loses contrast at a quarter angle and looks long and uniform. The bow still shows facets, the underside is very dark and thin rails show aliasing. Shimmer underway, smaller screen coverage and M2 performance remain open. This comparison was internal and unblinded.

`node --test gato.test.js` checks the step heights by raycast, unchanged hull extrema (95 m by 8.3 m nominal) and unchanged T-class geometry. The fixed player mesh grew from 1,532 to 3,096 triangles in `tools/hull213.mjs`, still batched together. Use OUT to keep new captures separate from historical evidence.
