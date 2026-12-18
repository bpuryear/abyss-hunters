# A fleet carrier and an escort carrier in 1944

In **New patrol → Custom → Coastal drill**, set encounter 4 under Advanced. Choose **Essex** for USS Hornet (CV-12) or **Casablanca** for CVE-55. In Contacts, follow Transit. Pause at three seconds and open Photo. Compare Broadside, Quarter and Deck detail. Sable remains under player control.

[Hornet before and after](evidence/pacific-carriers/essex.webp) · [Casablanca before and after](evidence/pacific-carriers/casablanca.webp) · [Patrol log](evidence/pacific-carriers/patrol.txt)

Each comparison puts the parent on the left. The two images below each broadside use the same quarter camera. The ship names in the menus remain class names. Both are new versions of existing Transit entries.

## What to look for

**Hornet, March 1944 study.** Follow the long edge of the deck to the port lift. Across the deck, four enclosed twin 5-inch houses step up around the island. The near pair can overlap in silhouette. Orbit to port for four open singles. Look for the gaps between paired arms of each quad 40 mm, open seats, clips, sight rings and dark muzzle recesses. Four quads sit high around the island. Four more stand out over the hull. The model carries 12 for Hornet. USS Essex herself carried 9.

**Casablanca, August 1944 study.** The compact island stands forward of the short side exhausts. Compare port and starboard for different camouflage shapes. Under the after overhang a perforated girder runs above the single open 5-inch mount. Approach a corner of the flight deck to see the twin 40 mm installations, stairways and life floats. The stern barrel extends the mesh to 159.01 m overall. The register uses 156.1 m.

![Bow, main battery, deck, AA and stern from the two animated exports](evidence/pacific-carriers/stations.webp)

The 21 articulated assemblies turn and elevate on a twelve-second patrol clock with staggered sweeps and holds. Each ship also carries 18 fixed representative 20 mm positions and a two-second 48-star ensign loop. The flight decks are clear. Lifts, aircraft handling gear, radar and screws stay fixed. These are ambient animations. Tracking, firing and damage logic remain with Build.

## Photo checks and limits

* [Hornet off Norfolk, 19 December 1943](https://commons.wikimedia.org/wiki/File:USS_Hornet_%28CV-12%29_off_Norfolk_VA_1943.jpg) shows the paired dashed lines, port lift and stern gallery. Compare the [March photograph](https://commons.wikimedia.org/wiki/File:USS_Hornet_%28CV-12%29_leaving_Pearl_Harbor_in_March_1944.jpg) with [5 September, 80-G-284087](https://commons.wikimedia.org/wiki/File:USS_Hornet_%28CV-12%29_underway_in_September_1944.jpg) for the camouflage and island. The [HAER class history, pp. 5–6](https://tile.loc.gov/storage-services/master/pnp/habshaer/wa/wa0300/wa0343/data/wa0343data.pdf) describes the mast, funnel and battery.
* Casablanca at Astoria, 15 August 1944. [Starboard](https://www.navsource.net/archives/03/0305516.jpg) and [port](https://www.navsource.net/archives/03/0305516a.jpg) show the asymmetry of Measure 32/12A. The [bow](https://www.navsource.net/archives/03/0305516b.jpg) and [stern](https://www.navsource.net/archives/03/0305516c.jpg) set the height of the shields and the shape of the deck overhang. The [March 1945 aerial](https://commons.wikimedia.org/wiki/File:USS_Casablanca_%28CVE-55%29_underway_at_sea_on_2_March_1945_%2880-G-320296%29.jpg) helps place the numeral.
* Compare the [enclosed twin](https://www.navweaps.com/Weapons/WNUS_5-38_mk12_twin-diag.jpg), [open single aboard sister Hollandia](https://commons.wikimedia.org/wiki/File:127_mm_gun_aboard_USS_Hollandia_%28CVE-97%29,_circa_in_1945.jpg) and [Bofors on Hornet, 80-G-413915](https://www.navweaps.com/Weapons/WNUS_4cm-56_mk12_Hornet_pic.jpg). The last view shows racks inside the shield and much finer sleeve ribs. Our tubs are still bare inside. The open gun's rear assembly needs more depth and the twin slideways need raised borders. These are detail references from different dates. Light AA numbers, deck lettering, concealed structure, underwater lines and colours are estimates.
* Two independent agent reviewers each preferred the first revision in four blind pairs of game frames against the parent. They identified the stepped island and exposed stern gun, but found dark bracing, a blank bridge side and faint deck numbers in rain. The final pass adds more gallery fittings, light AA and stern detail. The blind result covers the earlier frames only. A shallow bevel on the projecting sight hood also produced a GLB normal difference over .0005. Widening that bevel brought the maximum for Casablanca below .00041 with the tolerance unchanged.

## Source branch checks

| Measurement | Hornet | Casablanca |
|---|---:|---:|
| Parent triangles, full / reduced | 15,404 / 9,916 | 11,710 / 7,878 |
| Revised triangles, full / reduced | 97,563 / 52,043 | 48,367 / 22,917 |
| Side / plan silhouette overlap | .99845 / .99912 | .99520 / .99181 |
| Deck position samples | 25,253,398 | 5,760,059 |
| Largest difference from animated GLB, m | .00000445 | .00000400 |
| Node 24 deck update median / p95, ms over 2,160 samples | 1.665 / 5.409 | .373 / .483 |

Triangle counts exclude cloth and precede the combined fleet bearing pass. Each Blender sweep cleared 289 sampled poses with allowances at mechanical joints. Each flag matched its GLB at 385 times. Chromium checked 24 inspection views, playback, scrubbing and portrait layout. Both patrol journals matched the parent. Hornet is the costlier model by a wide margin. CPU timings reflect concurrent work and exclude drawing. Chromium used SwiftShader. Native GPU performance remains unmeasured.

The offline game grew by 2,083,863 bytes to 39,110,715. Production and offline builds and all 265 focused tests passed. The source branch passed 2,078 of 2,079 tests. The Moss clear East time estimate also failed on the parent.
## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/carriers44.py -- "$work" essex casablanca
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" essex casablanca
node tools/pack-naval.mjs "$work" essex casablanca
node tools/wave2/check.mjs "$work/animated" essex casablanca
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" essex casablanca
node tools/eastern-parity.mjs "$work" essex casablanca
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/essex.glb" "$work/animated/casablanca.glb" "$work/Inspect.html" flattops
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in essex casablanca
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
