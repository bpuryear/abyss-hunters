# Charles F. Adams and Knox · Deck watch

[Art for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#459](https://github.com/bpuryear/abyss-hunters/pull/459). Carry the two packed hulls, material flags and Photo options together. The [original 1987 studies](STEAM_ESCORTS.md) describe the full ships and pivot conventions. Build owns live stores, combat events and merge.

![Adams forward gun and forecastle](evidence/steam-watch/release-adams-mk42.webp)

In **Custom → Coastal drill**, set Advanced encounter 4, choose Charles F. Adams or Knox for Transit and launch. Follow Transit in Contacts. Pause at 00:03, press P and select one of the views below. **Keep angle** and resume to follow the mount. The two launcher motions are independent inspection loops. No load, targeting or combat state is inferred from the animation.

## Visual record

The first two columns of images use the same camera and simulation time. The earlier models are from 11728901 with the new camera controls enabled. Underway shows the same subject six seconds later, with the regular patrol instruments visible.

| Ship and Photo option | Earlier model | Refit | Underway |
| --- | --- | --- | --- |
| [Adams DDG-2](evidence/steam-watch/release-adams-quarter.webp) · Mk 42 forward | [Earlier](evidence/steam-watch/matched-adams-mk42.webp) | [Refit](evidence/steam-watch/release-adams-mk42.webp) | [00:09](evidence/steam-watch/live-adams-mk42-underway.webp) |
| Adams · Mk 42 aft | [Earlier](evidence/steam-watch/matched-adams-mk42b.webp) | [Refit](evidence/steam-watch/release-adams-mk42b.webp) | [00:09](evidence/steam-watch/live-adams-mk42b-underway.webp) |
| Adams · Mk 11 launcher | [Earlier](evidence/steam-watch/matched-adams-steam.webp) | [Refit](evidence/steam-watch/release-adams-steam.webp) | [00:09](evidence/steam-watch/live-adams-steam-underway.webp) |
| [Knox FF-1052](evidence/steam-watch/release-knox-quarter.webp) · Mk 42 forward | [Earlier](evidence/steam-watch/matched-knox-mk42.webp) | [Refit](evidence/steam-watch/release-knox-mk42.webp) | [00:09](evidence/steam-watch/live-knox-mk42-underway.webp) |
| Knox · Mk 25 Sea Sparrow | [Earlier](evidence/steam-watch/matched-knox-steam.webp) | [Refit](evidence/steam-watch/release-knox-steam.webp) | [00:09](evidence/steam-watch/live-knox-steam-underway.webp) |

## Historical interpretation

The [1987 Adams cruise book, WG Division](https://www.navysite.de/cruisebooks/ddg2-87/040.jpg) shows the roof hatch and grab, a single tall sight hood and two white rounds on the aft launcher. [Flight Quarters](https://www.navysite.de/cruisebooks/ddg2-87/031.jpg) is less clear. The game keeps the guides empty. The [outboard pivot](https://www.seaforces.org/wpnsys/SURFACE/Mk-11-GMLS_DAT/Mk-11-missile-launcher-002.jpg) and [profile](https://www.seaforces.org/wpnsys/SURFACE/Mk-11-GMLS_DAT/Mk-11-missile-launcher-006.jpg) informed the swept cheeks, dark twin tracks and raked braces. Their exact shapes and colors are estimates. The guides now dip ahead of the return swing.

The [Knox bow, 1981](https://upload.wikimedia.org/wikipedia/commons/9/90/USS_Knox_%28FF-1052%29_underway_off_Luzon_on_9_December_1981_%286349376%29.jpg) and [Badger, 1986](https://www.navweaps.com/Weapons/WNUS_5-54_mk42_Badger_pic.jpg) support the split glazing, framed sight, smooth opposite shoulder and dark skirt. Adams's aft gun shares that interpretation. Belknap retains its existing geometry. The capstan rims, cable details and mooring bitts in the foreground convey scale. Their individual finishes are illustrative.

The [1981 overhead](https://upload.wikimedia.org/wikipedia/commons/3/34/USS_Knox_%28FF-1052%29_underway_off_the_coast_of_Luzon%2C_Philippines%2C_on_9_December_1981_%286349373%29.jpg), [stern](https://www.navysite.de/ff/ff1052_8.jpg) and [1985 view](https://upload.wikimedia.org/wikipedia/commons/5/58/USS_Knox_%28FF-1052%29_underway_in_Makassar_Strait_on_28_September_1985_%286408115%29.jpg) support the broad bank below the flight deck. The [ship listing](https://www.navysite.de/ff/ff1052.htm) identifies Mk 25. [Blue Ridge and Nassau close-ups](https://www.seaforces.org/wpnsys/SURFACE/Mk-25-missile-launcher.htm) informed the roof ties, flat front covers, recessed dark backs and paired drive housings. Exact fit on Knox in 1987 remains uncertain. The bank holds its tilt through the return swing, then settles.

## Critique and revisions

An independent reviewer compared two unlabeled in-game variants at 1440 × 900. The candidate scored 8 vs 7 on each gun, 8 vs 6 on Mk 11 and 7 vs 6 on Mk 25. Both quarter views tied at 7. The initial guns also differed in centering, so the scores include composition. The matched views above isolate the subsequent art changes. This was an internal comparison. The [Cold Waters study](COLD_VISUALS.md) and game stills informed silhouette and reflection criticism.

- Adams gained clearer twin guides and pivot housings. Its earlier tall rails read better at range. The second pass enlarged the braces and softened the pivot caps. Facets remain visible. At low elevation bright wave reflections compete with the muzzle.
- Knox gained a distinct stern silhouette and clear separation from the forward ASROC bank. The camera now leaves more room ahead of the muzzle. The sight hood blends into the rolled shoulder more gradually. A thin pole still crosses the ASROC bank from some angles.
- The first slide touched the moving canvas outside the root allowance. Recessing the slide fixed the clash with the original Blender thresholds. A new reduced-mesh check caught missing upper glazing on both ships. Sharing its base ring with the hood saved the glass at distance.
- An independent player checked both forward guns in motion. A final reviewer found no blocking defects in the five close and two quarter views. Moving mounts now keep the baked recess shading as they turn, eliminating large hull-space freckles. The broad side of the Knox launcher looks especially clean. Subtle paint wear fixed to the moving part remains a useful follow-up.

## Measurements

[Raw checks](evidence/steam-watch/checks.txt) cover art revision ab3597be against 11728901. Silhouette scores compare each reduced hull with its own full mesh.

| Ship | Close triangles | Distant triangles | Side / top overlap |
| --- | ---: | ---: | ---: |
| Adams | 31,614 → 34,550 | 17,604 → 18,132 | 0.9936 / 0.9996 |
| Knox | 27,764 → 29,608 | 13,610 → 14,142 | 0.9924 / 0.9996 |

Both rigs cleared 289 Blender frames each. Across 8,162,516 animated position comparisons the largest difference between GLB and packed vertices was below 0.000004 m. The register and deck cover regenerated byte for byte. Chromium used SwiftShader. Native GPU frame times remain unverified.

All 408 focused checks passed. The full art run passed 2,217 of 2,218. The existing Moss East estimate failure remains at moss-hold.test.js line 72. A temporary joint assembly with main at fd88ec47 passed 423 of 423 focused checks. Its Adams save journal matched the art branch. Both art patrols reproduced their parent journal hashes. All five stations stayed in frame from 00:03 through 00:09 with one matching shadow update per one-second sample. A live LST Bofors patrol also passed after the material change.

### CPU cost

The [single-arm benchmark](SINGLE_ARM.md#cpu-cost) ran twice, with each version pinned to the same CPU for 20 measured batches of 720 poses after warmup. Median thread time on Adams rose from 39.43 to 48.37 ms in the first run and 38.64 to 48.00 ms in the second. Knox rose from 27.79 to 33.54 ms and 28.00 to 33.42 ms. Approximate increases per pose were 0.013 ms on Adams and 0.008 ms on Knox. Other work was running, and these measurements exclude rendering. The repeated increase calls for reducing moving geometry without losing the joined hood or exposed guide silhouette.

## Reproduction

Use Blender 4.3.2, the project dependencies and Chromium. Set CHROME if the executable is outside /usr/bin/chromium.

```sh
work=$(mktemp -d)
for model in adams knox; do
  blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" "$model"
done
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" adams knox
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" adams knox
node tools/wave2/check.mjs "$work/animated" adams knox
node tools/pack-naval.mjs "$work" adams knox
node tools/eastern-parity.mjs "$work" adams knox
node tools/check-naval.mjs
node --test steam-watch.test.js deck-cover.test.js fleet-stations.test.js cg47.test.js
npm run offline
for model in adams knox; do
  MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$model"
  for view in mk42 steam; do
    STATION=$view LIVE_RAILS=1 MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$model-$view"
  done
done
STATION=mk42b LIVE_RAILS=1 MODEL=adams node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/adams-aft"
```
