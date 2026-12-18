# Admiral Yumashev and Kiev · Early 1987

![Kiev’s starboard gallery below the flight deck](evidence/shtorm/release-kiev-shtormb.webp)

[Art for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) following [#461](https://github.com/bpuryear/abyss-hunters/pull/461). The six Photo angles follow the existing moving deck assemblies. The animation depicts a deck inspection. The empty guides convey no ammunition state. Build owns combat, live stores and merge.

## Compare in patrol

In **Custom → Coastal drill**, select Advanced encounter 4 and a Transit ship below. Follow Transit from Contacts on High. Pause at 00:03, press P and select a mount. Choose **Keep angle** and resume. Watch Yumashev dip the forward guides and raise the aft pair. Kiev holds the bow pair high while the second pair dips outboard beside the flight deck. The timing is illustrative.

The first two columns of images use the same camera and clock. The earlier build uses cc6de7b1 with the camera controls enabled. The last column shows the moving patrol at 00:09. Select the ship for a wider view.

| Transit and Photo position | Earlier | Refit | Underway |
| --- | --- | --- | --- |
| [Kresta II / Admiral Yumashev](evidence/shtorm/release-kresta2-quarter.webp) · M-11 Shtorm forward | [Earlier](evidence/shtorm/matched-kresta2-shtorm.webp) | [Refit](evidence/shtorm/release-kresta2-shtorm.webp) | [00:09](evidence/shtorm/sea-kresta2-shtorm-underway.webp) |
| Kresta II · M-11 Shtorm aft | [Earlier](evidence/shtorm/matched-kresta2-shtormb.webp) | [Refit](evidence/shtorm/release-kresta2-shtormb.webp) | [00:09](evidence/shtorm/sea-kresta2-shtormb-underway.webp) |
| [Kiev](evidence/shtorm/release-kiev-quarter.webp) · M-11 Shtorm forward | [Earlier](evidence/shtorm/matched-kiev-shtorm.webp) | [Refit](evidence/shtorm/release-kiev-shtorm.webp) | [00:09](evidence/shtorm/sea-kiev-shtorm-underway.webp) |
| Kiev · M-11 Shtorm starboard | [Earlier](evidence/shtorm/matched-kiev-shtormb.webp) | [Refit](evidence/shtorm/release-kiev-shtormb.webp) | [00:09](evidence/shtorm/sea-kiev-shtormb-underway.webp) |
| Kiev · AK-726 forward | [Earlier](evidence/shtorm/matched-kiev-ak726.webp) | [Refit](evidence/shtorm/release-kiev-ak726.webp) | [00:09](evidence/shtorm/sea-kiev-ak726-underway.webp) |
| Kiev · AK-726 aft | [Earlier](evidence/shtorm/matched-kiev-ak726b.webp) | [Refit](evidence/shtorm/release-kiev-ak726b.webp) | [00:09](evidence/shtorm/sea-kiev-ak726b-underway.webp) |

## How the photos changed the models

- **Admiral Yumashev, Project 1134A** · The [1985 view](https://upload.wikimedia.org/wikipedia/commons/1/18/AdmiralYumashev1985.jpg) shows empty horizontal guides and low housings on the foredeck. The [register](https://russianships.info/eng/warships/project_1134a.htm) places the change from 688 to 682 in May 1987. The 158.5 m ship represents the earlier fit. Compare the [starboard](https://upload.wikimedia.org/wikipedia/commons/8/8b/AdmiralYumashev1982a.jpg) and [port](https://upload.wikimedia.org/wikipedia/commons/2/23/Cruiser_Admiral_Yumashev.jpg) views of 657 for the red plinths, toe plates and breaks in the lifelines. Ladder positions, mirrored lockers and aft detail are estimates. Placement of the small saluting guns on 688 remains uncertain. They are omitted.
- **Kiev, Project 1143** · Compare [051 in January 1987](https://commons.wikimedia.org/wiki/File:Kiev_1987_DN-SN-87-07363r.jpg) and the [1988 color view](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg). The 273 m ship carries one launcher on the foredeck and the other on a projecting starboard gallery. The ribbed apron, toe plate, railing courses and paint circle are interpretations. The fore and aft guns now share the [AK-726 model](VOLNA.md) with Groznyy, Smetlivy and SKR-87. The [frontal view](https://www.navweaps.com/Weapons/WNRussian_3-60_ak726_pic.jpg) shows capped guns and a red shelf in the opening. The exposed dark bores are exaggerated for readability.
- **M-11 Shtorm** · The [close view aboard Minsk](https://missilery.info/files/m/shtorm/minsk.jpg) informed the curved nose, angled rib, unequal access panels and pivot. The open underside and stepped shoes give the empty guides a different silhouette from Volna. Shared details are estimates across ships.

## Independent review

Two reviewers scored unlabeled patrols of cc6de7b1 and 02f7a7b0. They used [Cold Waters stills](COLD_VISUALS.md) to assess separation and contrast. Lighting, ships and viewpoints differ between games. Scores out of ten are subjective comparisons within Abyss.

| Ship | Quarter | Shtorm forward | Shtorm aft or starboard | AK-726 forward | AK-726 aft |
| --- | ---: | ---: | ---: | ---: | ---: |
| Yumashev | 7.5 → 7.5 | 7 → 8 | 6.8 → 7.5 | — | — |
| Kiev | 7.5 → 7.5 | 7 → 8 | 6.5 → 7.5 | 7.5 → 8 | 7.5 → 7.5 |

The first pass improved the open tracks and scale of the guns. Reviewers flagged hard facets on the pivot, a distracting white circle and crowded lockers. A separate player saw the guide tip briefly disappear against Yumashev’s gray wall. Kiev’s aircraft compete for attention behind the launcher. The patrol check now excludes distant mounts when identifying a station by its angle to the camera. An aft AA mount could otherwise register behind the selected mount on Kiev.

The second pass added 84 close triangles per ship. Smooth normals, darker hinges and slight oxide streaks break up the drums. Kiev’s fixed gallery and stern plinth again receive the deck weathering. The moving parts carry their shading as they rotate. The circle is thinner and dimmer.

A third reviewer saw the two iterations as F and G with the labels reversed by ship. The polished version won all six close comparisons, narrowly on Kiev’s forward gun. Both quarter views tied. The angular lower cradles, bright raised strips, uniformly clean arms, repeating lockers and weak hull separation against the sea remain visible. See the [next comparison](ASSET_ROADMAP.md#soviet-escorts-and-cruisers).

## Verification

[Measurements](evidence/shtorm/checks.txt) compare aced2426 to cc6de7b1. Both ships cleared 289 frames with the existing pivot allowances. GLB and game poses agreed to within 0.000006 m over 17,808,469 position comparisons. The table gives full ship triangle counts and silhouette overlap between near and distant versions at 2.4 pixels per metre.

| Ship | Close triangles | Distant triangles | Side / top overlap |
| --- | ---: | ---: | ---: |
| Yumashev | 60,582 → 62,394 | 34,774 → 36,014 | 0.9831 / 0.9993 |
| Kiev | 89,418 → 91,174 | 52,166 → 53,758 | 0.9922 / 0.9984 |

The regenerated register and cover matched byte for byte. All 63 reduced silhouettes passed. Repacking the other three ships with the shared gun left both files unchanged. Each patrol retained its parent save journal. All six stations held from 00:03 to 00:09 in Chromium at 1440 × 900, with a matching shadow update at each one-second sample. The views share the low sun and strong sea glare of the drill.

Production and offline builds passed. Focused tests passed 420/420. The full suite passed 2,229/2,230. The same Moss assertion failed on cc6de7b1 at moss-hold.test.js line 72. It expects “Possible finish 22:33” where the screen reads “Estimated finish 06:22:33 UTC”. The temporary fleet preview with main at 66f58536 passed 435/435 checks and reproduced Kiev’s save journal. The preview used an adapted integration script in scratch. A clean merge remains untested.

### CPU time

The [paired measurement](SINGLE_ARM.md#cpu-cost) ran 20 batches per version after two warmups on one pinned CPU. Entries give median thread milliseconds per 720 poses. The first run shared the host with rendering. The repeat followed capture. Chromium used SwiftShader. These measurements exclude rendering. [Native GPU timing](FLEET_LAB.md) and complete patrol frame costs remain open.

| Ship | First parent → refit | Repeat parent → refit |
| --- | ---: | ---: |
| Yumashev | 48.15 → 52.78 | 52.00 → 56.00 |
| Kiev | 119.35 → 125.83 | 103.99 → 108.00 |

The repeat added about 0.006 ms per pose on each ship. Timer granularity and variation between runs limit precision.

## Reproduction

Use Blender 4.3.2 and the project dependencies. Set CHROME if Chromium is outside /usr/bin/chromium.

```sh
work=$(mktemp -d)
ships="kresta2 kiev"
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" kresta2
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/decks.py -- "$work" kiev
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/pack-naval.mjs "$work" $ships
node tools/eastern-parity.mjs "$work" $ships
node tools/check-naval.mjs
node --test shtorm-watch.test.js volna-watch.test.js deck-cover.test.js fleet-stations.test.js cg47.test.js
npm run offline
for model in $ships; do
  MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$model"
  views="shtorm shtormb"
  if [ "$model" = kiev ]; then views="$views ak726 ak726b"; fi
  for view in $views; do
    STATION=$view LIVE_RAILS=1 MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$model-$view"
  done
done
```
