# Two Royal Navy escorts in 1943

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397). Source `13e7c1e6` follows [#422](https://github.com/bpuryear/abyss-hunters/pull/422) at `7f42074a`. This changes two of the 63 existing Transit choices. The patrol is fictional.

In Custom → Coastal drill, pick Tribal or River as Transit vessel and set Advanced → encounter 4. Follow Transit on High. Pause at three seconds and press P. Compare Broadside, Quarter and Deck detail. Escape and Home take you back to Sable. Quit, select Economy and resume.

[Tribal comparison](evidence/wartime-escorts/tribal.webp) · [River comparison](evidence/wartime-escorts/river.webp) · [Twelve close views](evidence/wartime-escorts/stations.webp) · [Patrol logs](evidence/wartime-escorts/patrol.txt)

Each comparison places the parent on the left and the revision on the right at the same patrol time and camera pose. The close views show the Blender exports at 3.5 seconds. The first three rows show Tribal and the last three show River.

## Reading the photographs

* **Tribal.** In [HMS Eskimo off Sicily, July 1943, IWM A 18092](https://commons.wikimedia.org/wiki/File:HMS_ESKIMO_patrolling_the_landing_area_during_the_Allied_invasion_of_Sicily,_July_1943._A18092.jpg), follow the stepped bow guns up to the director, the two raked funnels and the low after deckhouse. Compare [HMAS Arunta in July 1943](https://commons.wikimedia.org/wiki/File:HMAS_Arunta_I30_July_1943.jpg) for proportions. The game uses three twin 4.7-inch mounts at A, B and Y and a higher-angle twin 4-inch mounting at X. The [Napier close view](https://www.navweaps.com/Weapons/WNBR_47-45_mk9_Napier_fwd_pic.jpg) and [twin 4-inch gallery](https://www.navweaps.com/Weapons/WNBR_4-45_mk16.php) inform the different shield profiles. Napier belongs to a different class. The destroyer has no invented pennant number.
* **River.** [HMS Tay in 1942, IWM FL 10173](https://commons.wikimedia.org/wiki/File:HMS_Tay_1942_IWM_FL_10173.jpg) anchors the K232 marking, steep stem and rising paint boundary below the number. Compare [HMCS New Glasgow around 1944, PA-139912](https://www.navweaps.com/Weapons/WNBR_4-40_mk19_New_Glasgow_pic.jpg) for the single 4-inch shield. Look aft from the open bridge for the glazed radar lantern, boats, ventilation cowls, searchlight and twin rows of charges.
* **Light fittings.** Compare the [British 20 mm single](https://www.navweaps.com/Weapons/WNUS_2cm-70_mk234_British_mk2A_pic.jpg) and [quadruple two-pounder](https://www.navweaps.com/Weapons/WNBR_2pounder_m8_Quad_pic.jpg). The singles have separate shield leaves, ring sights, drums and shoulder rests. The lamp has a slatted front, pivoting yoke and stepped base. The fixed quad sits on Tribal's after deckhouse.

These original models interpret a class and period. The photos do not establish a particular day’s light armament, exact brackets, mast details, underwater lines, reverse-side camouflage or paint colours. Both ships use single Oerlikons at the beam. The photographs remain at their sources.

## Critique and revision

Two independent reviewers preferred the first refits in all four shuffled game comparisons (Tribal broadside A, River broadside B, Tribal quarter B, River quarter A). They called out the destroyer’s dark upper works, square shields, bright roofs, repeated rust streaks and distracting distant ships. A separate photo review led to lower, narrower funnels, steeper bows and a continuous paint boundary built into the hull. The final revision also softens the roof highlights, increases the forward shield slope, varies the streaks and keeps them clear of K232. A fit review caught unsupported stern charges and two loose mast stays. Both now have supports. The blind choices compare the parent with the first pass only. Distant haze and wave repetition remain scene issues.

## Motion and cost

The twelve-second loop trains and elevates ten gun mounts and two unlit searchlights with staggered holds. Both White Ensigns repeat every two seconds. The quad, throwers, tubes and screws stay fixed. The transit animation has no effect on targeting, firing, detection or journals.

| Check | Tribal | River |
|---|---:|---:|
| Previous triangles, full / reduced | 13,389 / 6,180 | 11,399 / 5,472 |
| Revised triangles, full / reduced | 54,810 / 29,952 | 45,401 / 19,273 |
| Full vs reduced side / plan overlap at 2.4 px/m | .98474 / .99936 | .98259 / .99922 |
| Moving stations | 7 | 5 |
| Deck position samples | 9,879,754 | 5,645,037 |
| Maximum position difference vs animated GLB, metres | .00000241 | .00000120 |
| Node 24 deck update median / p95, ms over 2,160 updates | .672 / .764 | .391 / .521 |

Both Blender overlap sweeps cleared 289 poses per ship. Both hulls need 32-bit indices. The reduced meshes keep the K232 strokes and the train and elevation ranges. Small lettering is still hard to read in Economy. The offline build grew by 1,493,912 bytes to 33,711,565. The CPU measurements exclude drawing. Chromium used SwiftShader. Native GPU timings remain open.

The viewer passed 24 camera checks, playback, scrubbing and portrait layout. Both patrols passed High, pause, Photo, return and Economy resume. The two journal hashes matched the parent. The production build and 225 focused tests passed. The branch suite passed 2,038 of 2,039. The Moss clear East estimate failed on the parent as well.

## Reproduce

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/eras/oceanescorts.py -- "$work" tribal river
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" tribal river
node tools/pack-naval.mjs "$work" tribal river
node tools/wave2/check.mjs "$work/animated" tribal river
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" tribal river
node tools/eastern-parity.mjs "$work" tribal river
node tools/check-naval.mjs > "$work/lod.json"
node tools/wave2/frigate-inspect.mjs "$work/animated/tribal.glb" "$work/animated/river.glb" "$work/Inspect.html" wartime
node --test soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in tribal river
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```
