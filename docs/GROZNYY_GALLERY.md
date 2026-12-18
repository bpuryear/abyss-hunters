# Groznyy 179 · The forward gun galleries

![Starboard pair three seconds into Coastal drill](evidence/groznyy-gallery/pair.webp)

In **New patrol → Custom → Coastal drill**, set **Transit → Kynda**, **Advanced → Encounter 4** and High graphics. Follow Transit from Contacts. Pause at 00:03, press P and choose **AK-630 pair**. **Keep angle** and resume to follow both guns. **AK-630** still frames a single mount. Switching subjects clears the pair camera and its close shadow.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [Kiev’s port gallery](https://github.com/bpuryear/abyss-hunters/pull/472). These are the existing 12-second watch movements. Build owns combat and merge.

## Reading the photographs

![Same camera and time on the prior model above and the revised export below](evidence/groznyy-gallery/profile.webp)

The [September 1985 US Navy aerial by LT Dave Parsons, DN-SN-86-04122](https://commons.wikimedia.org/wiki/File:Groznyy1985a.jpg) resolves what appeared to be a wall from sea level. A thin open rail runs outside the flared gun bases. The prominent screen is circular and stands **inboard**, between the guns, against the forward funnel. The model had a box there. The new screen has a dark interior, pale rim, seat for a small instrument and two steps.

- [11 August 1985, starboard quarter](https://navsource.narod.ru/photos/02/151/02151026.jpg) shows the deep support beneath the pair, short projecting ends and an external ladder. The main-deck rail now stops at the ends of the house.
- [1986, colour](https://navsource.narod.ru/photos/02/151/02151030.jpg) shows the rounded director above a squared bridge wing, a rack of cylindrical stores and orange rings. [1984, port](https://navsource.narod.ru/photos/02/151/02151055.jpg) corroborates the opposite pair.
- The wall dimensions, instrument, concealed brackets and mirrored fittings are interpretations. The watch pose differs from the photographed barrel angles. As in [the original portrait](KYNDA.md), 179 is a mid-eighties appearance used in the 1987 scenario. The precise pennant change to 145 is uncertain.

## What the critics could see

[Matched patrol view, prior above and revised below](evidence/groznyy-gallery/fit.webp). The first blinded comparison scored the open screen and lower rail 9/10 for period identity against 5 for the old shelf. The wide view lost a point. After adding the director and stowage, a fresh reviewer scored identity 8 against 5, materials 7 for both and close muzzle clarity 8 for both. Wide clarity still fell from 7 to 6. The reviewer thought the tub too large and too far forward. Its centre is halfway between the existing gun pivots, an estimate from the aerial.

![Close and wide at three camera angles. Oblique, high and centred, then lower and centred.](evidence/groznyy-gallery/cameras.webp)

We tried six other orbits and lowered the most promising one. A third reviewer compared three anonymised pairs of game frames. Scores are within each review. They measure legibility at 00:03.

| Camera | Close | Wide | Interference |
| --- | ---: | ---: | --- |
| Oblique | 5 | 5 | Vent behind the left muzzle and pedestal behind the right |
| Centred, higher | 7 | 6 | Right muzzle touches the rail |
| Centred, lower | 9 | 8 | Right tip still close to the pedestal when zoomed out |

The [underway comparison](evidence/groznyy-gallery/watch.webp) shows the moving pair at 00:09 and the ship in Quarter. The animated inspector also retains an oblique angle to show the equipment inside the tub. One reviewer comparing the oblique patrol trial to a [Cold Waters promotional still](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.1920x1080.jpg?t=1731022734) scored our silhouette 8, sea contact 7 and steel 5. The strongest problems were faceted shells, repetitive speckles, weak shadows under fittings and a near-continuous band of white along the waterline. Different ships, lighting and camera ranges limit this comparison. Stills establish the change of pose only.

## Verification

- [Measurements](evidence/groznyy-gallery/checks.txt). Blender cleared 289 frames. Maximum GLB motion error was under 0.005 mm. Across 14,878,587 comparisons the packed motion stayed within 0.003 mm of the source. Both mesh levels passed the four-gun rail and muzzle tests. The first distance check caught a missing bridge-wing director. Packing now retains the short pieces of both directors and both lifeline runs.
- Near triangles rose from 72,202 to 76,498. Distant triangles rose from 36,986 to 38,666. Encoded length grew by 74,792 characters. The other 63 ship records, deck covers, all nine station pivots and motion keys stayed unchanged. The moving camera keeps one depth draw per sampled update. The normal watch, save and Economy reload use the same patrol journal.
- Production and offline builds passed, as did 479 focused tests. The full run passed 2,257 of 2,258. The same Moss East estimate check fails on 3adcbbfe in moss-hold.test.js. The test expects “Possible finish 22:33”.
- A [temporary integration with main](evidence/groznyy-gallery/main.webp) at 9d94e6c8 passed the production and offline builds and 463 focused tests. Its live replay followed the selected pair through 00:09 and switched subjects. No merge was performed.
- [Paired CPU trials](evidence/groznyy-gallery/animation.json) on Node 24.22.3. During builds and software rendering, three trials through navalModel gave pooled medians of 160.18 ms before and 172.40 ms after per 720 poses. Three quieter trials using the same animation routine directly gave 159.98 and 159.99 ms. These runs use different setup paths. The slowdown under load merits a repeat on a native machine. Chromium ran on SwiftShader and native GPU cost remains unmeasured.

For the quieter trial, run the comparison command below three times on one CPU core. Rows are prior then revised. Discard two warmups from each row and pool the remaining 60 values per version. Each value sums user and system thread CPU time for a full watch cycle at 60 updates per second. The benchmark excludes geometry loading and drawing.

## Reproduce

Keep an animated kynda.glb built from 3adcbbfe in /tmp/prior. Use a full checkout, development dependencies, Blender 4.3.2 and Chromium at CHROME or /usr/bin/chromium.

```sh
mkdir -p /tmp/gallery
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/northern.py -- /tmp/gallery kynda
node tools/pack-naval.mjs /tmp/gallery kynda
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/animate.py -- /tmp/gallery /tmp/gallery/animated kynda
node tools/wave2/check.mjs /tmp/gallery/animated kynda
blender -b --factory-startup --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- /tmp/gallery kynda
node tools/eastern-parity.mjs /tmp/gallery kynda
node --test cg47.test.js fleet-stations.test.js ak630.test.js kynda-gallery.test.js deck-cover.test.js shtorm-watch.test.js
git show 3adcbbfe:models/naval.json > /tmp/prior.json
node tools/wave2/compare-deck.mjs kynda /tmp/prior.json
npm run offline
MODEL=kynda GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/photos
MODEL=kynda LIVE_GALLERY=pair node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/live
MODEL=kynda node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/gallery/patrol
node tools/wave2/frigate-inspect.mjs /tmp/gallery/animated/kynda.glb /tmp/prior/kynda.glb /tmp/Compare.html grozny
```
