# A separate finish for the 1944 deck batteries

For [the four Pacific ships](BOFORS.md), the same dark chips covered the gun, its controls and the surrounding steel. Worse, the shader located them in hull space. As the mounts turned, their surfaces passed through the stains.

[Matched patrol frames](evidence/pacific-finish/pairs.webp) show #448 on the left and the new finish on the right. From top to bottom are Hornet, Casablanca, Mississinewa and LST-340. Use **Custom → Coastal drill**, choose the corresponding Transit, set Advanced encounter 4 and follow Transit in Contacts. Pause at 00:03 and select **Photo → 40 mm Bofors**. Keep the angle and resume on High to see the material under motion.

## What changed

- The existing packed meshes end with the rotating equipment and the fixed bases between stations. A single integer gives the first vertex of that section. The indexed draw uses this boundary to keep the original painted recesses and shade the exposed steel, brass and gray fittings separately. The brass and iron masks estimate materials from the artist's colors. No new vertex data, texture or draw is needed.
- The fixed surfaces keep their weathering. Darker chips concentrate along plate edges and runoff. A quieter grain on deck fades with distance. The [moving shadows](BATTERY_LIGHT.md) still use the selected hull. Damage overlays remain downstream of both finishes.
- The Blender meshes have thinner shield rims and darker spring recesses. The clip banks meet the new inside face. The oiler also gained end faces on open shields. At game scale, folded edges now occupy 44–56 mm across the top, previously 110–146 mm. These are readable art dimensions, not measured armor thicknesses.
- [USS New Jersey, December 1944](https://commons.wikimedia.org/wiki/File:40mm-guns-USS-New-Jersey-194412.gif) shows a narrow highlight along a dark boundary and clear recesses on the ribbed jackets. [Hornet 80-G-413915](https://www.navweaps.com/Weapons/WNUS_4cm-56_mk12_Hornet_pic.jpg) and [Alaska K-3740](https://www.navweaps.com/Weapons/WNUS_4cm-56_mk12_Alaska_pic.jpg) supplied close references. The exact paint and roughness are estimates.
- We rechecked the apparent double number from the last review. [80-G-307883](https://commons.wikimedia.org/wiki/File:80-G-307883_USS_LST-340_at_pontoon_pier_on_White_Beach_2.jpg) shows the smaller 340 just ahead of the larger one at Tinian. Both remain. The port side is inferred. See [the reference notes](PACIFIC_SUPPORT.md).

## Critique

Two independent internal reviewers saw [shuffled views](evidence/pacific-finish/blind.webp) at 1440 × 900 with the period reference and the [Cold Waters study](COLD_VISUALS.md). Both gave the same ranking on each ship. These are comparisons within Abyss. Scores are one reviewer's judgments out of ten. The three variants use the earlier geometry to isolate finish. The narrower rims and reduced grain followed this review.

| Ship | Preferred order on sheet | Previous | Smoother | Weathered | Finding |
| --- | --- | ---: | ---: | ---: | --- |
| Hornet | 3, 1, 2 | 6.0 | 7.2 | 7.6 | The lower gallery now has readable runoff. The bright rim and wake had competed with the four barrels. |
| Casablanca | 1, 2, 3 | 5.9 | 7.1 | 7.5 | The smooth trial lost deck detail in the flight deck shadow. |
| Mississinewa | 2, 3, 1 | 5.8 | 7.1 | 7.9 | The worn floor and spring ridges read well. The smoother trial had clearer plate seams. |
| LST-340 | 2, 1, 3 | 6.0 | 7.1 | 7.3 | Both reviewers found the near deck too grainy. Reduced the grain and protected light paint. |

## Cost and release checks

| Ship | Near triangles before → after | Distant triangles before → after | Stations |
| --- | ---: | ---: | ---: |
| Hornet | 126,459 → 127,611 | 53,835 → 54,987 | 16 |
| Casablanca | 59,359 → 59,647 | 23,749 → 24,037 | 5 |
| Mississinewa | 84,157 → 84,549 | 49,556 → 49,948 | 13 |
| LST-340 | 82,282 → 82,426 | 30,118 → 30,262 | 10 |

A 14-sided trial on the previously ten-sided openings failed the existing animated normal tolerance on Hornet. Its maximum vector error was 0.000589 against a limit of 0.0005. Twelve sides brought this down to 0.000469 without relaxing the check. Both detail levels keep the openings, so the additional triangles also cost something at distance. Only these four of 63 packed records changed. All 44 tracks retain their keys, joints and bases.

The [WebGL check](../tools/wave2/mount-paint.mjs) moves a 64 × 64 test panel 3.25 m in hull coordinates while holding it stationary on screen. It reads the linear base color and roughness of the live LST shader before lighting. The largest absolute channel changes at 8-bit precision were 10/7/8/26 for steel and 36/20/7/26 for brass on the parent. Both are now 0/0/0/0. The hull control still changes by 6/6/7/22. This checks paint stability on undamaged fittings. Highlights and cast shadows should move in the game.

The standalone inspector uses the same finish under neutral daylight. [All 18 stations](evidence/pacific-finish/stations.webp) were checked with play, pause, seek, recenter and a 390 px mobile layout. An independent reviewer rechecked the station sheet and the release patrol views for Hornet and LST-340. Thinner rim highlights and a quieter deck improved the silhouettes. Faceting remains in the close barrels. Spring recesses and receiver fittings could still use more depth. The neutral inspector and the in-game patrol include the runtime finish. The exported Blender and GLB files contain the underlying colored geometry and animation, without the game shader.

[Checks and raw measurements](evidence/pacific-finish/results.txt) · [Quarter views](evidence/pacific-finish/quarter.webp)

Two Blender builds produced the same packed register. All four rigs passed clearance at 289 poses each. The Blender and game comparisons covered 81,756,944 moving vertex samples, with a maximum position error below 0.005 mm and a maximum normal vector error of 0.000489. At 2.4 pixels per metre the reduced silhouettes retained at least 98.40% side and 99.18% top intersection over union. There was no change to collision or combat behavior.

The branch passed both builds and 369 focused tests. Of 2,179 suite checks, only the existing Moss East estimate at moss-hold.test.js:72 failed. It also failed on #448. The packaged LST replay repeated the three-to-four-second movement check. Depth and color passes agreed on the animated vertices at each sample.

All four journal hashes matched the parent. A temporary [fleet assembly](https://github.com/bpuryear/abyss-hunters/pull/403) using main 56e7ae50 passed 384 focused tests and reproduced Hornet’s close-up and journal. Keep the main team's scenicSea change. In [the same quarter view](evidence/pacific-finish/horizon.webp), the top image shows the distant escort on a sky-colored patch in the isolated art branch. The lower image shows it against darker water in the combined build. This resolves the apparent gap in this view without lowering the ship. The standalone art build still has the earlier horizon.

Once the browser and Blender jobs finished, we ran the timing section of tools/eastern-parity.mjs with the previous and new packed models, then in reverse order. Each run discards 720 frames and measures 2,160. Averages of the two medians in milliseconds were 0.777 → 0.786 on Hornet, 0.205 → 0.201 on Casablanca, 0.462 → 0.448 on Mississinewa and 0.340 → 0.332 on LST-340. These small differences are within the variation expected from repeated runs. The test excludes uploads, shading and rendering.

## Reproduction

Use the [Blender rebuild and packing instructions](BOFORS.md#reproduce). The inspector accepts the same four ships. The WebGL swatch check uses Chromium with SwiftShader by default. Set NATIVE=1 on a machine with a native adapter. No device timing claims are based on these software draws.

~~~sh
node --test deck-cover.test.js bofors.test.js
node tools/wave2/mount-paint.mjs
npm run build
npm run offline
for model in essex casablanca cimarron lst
do
  MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "results/finish/$model"
done
MODEL=lst LIVE_BOFORS=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html results/finish/live
npm test
~~~
