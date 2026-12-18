# Water behind a moving ship

![Kiev in Coastal drill, three seconds into the crossing](evidence/carrier-wash/contrast-kiev-quarter.webp)

At quarter distance the same short trail made a 333 m carrier look nearly stationary. The new surface material leaves a broken line of foam off each shoulder. Two streams meet astern, broaden and lose contrast. Smaller hulls shed much less white water along their sides.

For [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) after [#463](https://github.com/bpuryear/abyss-hunters/pull/463). Build owns contact state, motion and merge.

## Try it

In **Custom → Coastal drill**, choose Advanced encounter 4, select a Transit ship and follow Transit from Contacts. Use High. Pause at 00:03, press P, start at Quarter and orbit toward the stern. Zoom out until the ship occupies about two fifths of the frame. Choose **Keep angle**, resume and pause at 00:09. Look for the ship advancing through patches of foam and for clear water between the hull and the outer crest.

## What the photos show

- **Kiev, 273 m** · [051 from starboard, 29 April 1986, DN-SN-86-06146](https://commons.wikimedia.org/wiki/File:Aircraft_carrier_%22Kiev%22_in_1986.jpeg) shows a small disturbance at the stem, a breaking shoulder near the number and darker water along the hull. The [1988 port view](https://commons.wikimedia.org/wiki/File:Kiev_1988_DN-SC-88-02554r.jpg) shows the thin line by the waterline and cuts off the stern. Use the waterline beam of 31 m despite the deck overhang.
- **USS Nimitz, 333 m** · The [1977–78 cruise book, p. 406](https://commons.wikimedia.org/wiki/File:USS_Nimitz_(CVN-68)_underway_at_sea,_circa_in_1978.jpg) shows a dense white band behind the transom and wider scallops falling away from the starboard side. It gives little evidence for the far end of the wake.
- **Admiral Yumashev, 158.5 m** · The [1982 view of 657](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1982.jpg) shows a narrower, interrupted crest. This earlier hull photograph supports the shape of the wash on [688](YUMASHEV.md).

The photographs do not establish speeds. The two turbulent bands group propeller wash for readability across the register. Their spacing, decay and merging are estimates. The [Cold Waters study](COLD_VISUALS.md) uses white water alongside overlapping ships to read scale. These patrols compare successive Abyss builds only.

## Blind reviews

The first reviewer chose the first revision on both carriers and the old cruiser. Bright, almost parallel lines made the cruiser look small. The second revision reduces side foam according to waterline beam, widens the center plume and uses moving patches to break up the outer crest earlier. A fresh reviewer saw the parent and second revision with labels mixed by hull. Both reviewers inspected the stern, high angle and two quarter views. Each row below gives the second reviewer's realism, apparent scale and clarity scores out of ten.

| Quarter view | Parent | First pass | Revised | Remaining weakness |
| --- | --- | --- | --- | --- |
| Kiev | [5 / 5 / 8](evidence/carrier-wash/parent-kiev-quarter.webp) | [View](evidence/carrier-wash/trial-kiev-quarter.webp) | [7 / 8 / 8](evidence/carrier-wash/contrast-kiev-quarter.webp) | Some outer patches look isolated from astern. |
| Nimitz | [4 / 4 / 7](evidence/carrier-wash/parent-nimitz-quarter.webp) | [View](evidence/carrier-wash/trial-nimitz-quarter.webp) | [7 / 8 / 8](evidence/carrier-wash/contrast-nimitz-quarter.webp) | Broaden the white band at the transom and vary the outer spacing. |
| Yumashev | [6 / 6 / 8](evidence/carrier-wash/parent-kresta2-quarter.webp) | [View](evidence/carrier-wash/trial-kresta2-quarter.webp) | [7 / 7 / 8](evidence/carrier-wash/contrast-kresta2-quarter.webp) | The overhead streak is still too straight. |

| Ship | Stern | High angle | Quarter at 00:09 |
| --- | --- | --- | --- |
| Kiev | [Prior](evidence/carrier-wash/parent-kiev-stern.webp) · [Revised](evidence/carrier-wash/contrast-kiev-stern.webp) | [Prior](evidence/carrier-wash/parent-kiev-overhead.webp) · [Revised](evidence/carrier-wash/contrast-kiev-overhead.webp) | [Prior](evidence/carrier-wash/parent-kiev-quarter9.webp) · [Revised](evidence/carrier-wash/contrast-kiev-quarter9.webp) |
| Nimitz | [Prior](evidence/carrier-wash/parent-nimitz-stern.webp) · [Revised](evidence/carrier-wash/contrast-nimitz-stern.webp) | [Prior](evidence/carrier-wash/parent-nimitz-overhead.webp) · [Revised](evidence/carrier-wash/contrast-nimitz-overhead.webp) | [Prior](evidence/carrier-wash/parent-nimitz-quarter9.webp) · [Revised](evidence/carrier-wash/contrast-nimitz-quarter9.webp) |
| Yumashev | [Prior](evidence/carrier-wash/parent-kresta2-stern.webp) · [Revised](evidence/carrier-wash/contrast-kresta2-stern.webp) | [Prior](evidence/carrier-wash/parent-kresta2-overhead.webp) · [Revised](evidence/carrier-wash/contrast-kresta2-overhead.webp) | [Prior](evidence/carrier-wash/parent-kresta2-quarter9.webp) · [Revised](evidence/carrier-wash/contrast-kresta2-quarter9.webp) |

## Measure the change

In each 1440 × 900 overhead JPEG count pixels of grayscale value 145 or higher in the same rectangle astern, excluding the hull and interface. This measures footprint in these exact views. A high count can mean excessive white water. The far subset covers x from 32 to 199. The last column gives color draws / triangles for **both** builds in the quarter view.

| Ship | Parent | First | Revised | Far subset, parent → revised | Taper limit | Quarter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kiev | 572 | 11,344 | 6,004 | 0 → 1,460 | 450.2 m | 6 / 293,096 |
| Nimitz | 175 | 9,616 | 4,754 | 0 → 821 | 515.9 m | 6 / 272,382 |
| Yumashev | 1,475 | 9,678 | 1,861 | 162 → 249 | 261.5 m | 5 / 250,542 |

The renderer submitted identical color draw and triangle counts in all twelve matched views. The added work is in the water fragment shader, including two samples of the existing noise field inside the bounded strip. Chromium used SwiftShader. Native GPU time and thermal behavior remain open. Fine grain against the smooth sea is still visible.

The renderer reuses the three existing waterline slots. Only intact, moving surface traffic on a straight published course uses the long path. The length in metres occupies the existing profile field above 1. The original codes for turning convoys, surfaced boats and short trails stay intact. Economy and small render targets keep the short path. The bounded footprint tests cover 47 surface entries across 1917, 1943, 1944 and 1987. No mesh, hull motion, private track, save data or additional clock is required. If a future transit turns, switch it to a recorded path before allowing this effect on it.

## Reproduce

Build the prior offline game at 4c35f09f and save its HTML separately. Use the current checkout's harness for both. Point the first command at the saved HTML copied into this checkout's dist directory as parent.html. Run the offline build first, then copy the parent in.

```sh
npm run offline
cp /path/to/saved/Abyss.html dist/parent.html
node --test transit-wash.test.js stern*.test.js wash189.test.js wake.test.js bow-foam.test.js playback.test.js naval-register.test.js
for ship in kiev nimitz kresta2
do
  WASH=parent MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/parent.html /tmp/parent-$ship
  WASH=1 MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/revised-$ship
done
```

Run the count on the original captures before converting them to WebP for review.

```python
from pathlib import Path
from PIL import Image

for path in sorted(Path('/tmp').glob('*-*/overhead.jpg')):
    gray = Image.open(path).convert('L')
    print(path.parent.name, [sum(v >= 145 for v in gray.crop((32, 330, end, 570)).getdata())
                             for end in (400, 200)])
```

## Verification

- Both production and offline builds passed. All 456 focused tests passed. The wider suite passed 2,234 of 2,235. The prior branch also fails the Moss finish estimate at `moss-hold.test.js:72`.
- [Kiev at the normal Quarter preset](evidence/carrier-wash/nav-quarter.webp) and [starboard Shtorm](evidence/carrier-wash/nav-shtormb.webp) passed the standard patrol, Economy switch and reload. The saved journal SHA-256 remains `7e3ff945d5adfd18ca04d431e7a078eb21b37f7654aa7a84017af9f5dd5dc06a`.
- The [62.5 m Flower corvette](evidence/carrier-wash/flower.webp) passed all four views in the 1943 sea, with a 103.125 m taper limit. The regular spacing of the heavy sea crests is particularly visible here. This was a separate smoke test.
- A temporary assembly with main at `df85f707` passed both builds, 440 focused tests and [Kiev through 00:09](evidence/carrier-wash/assembly-quarter.webp). The linked frame is at 00:03. Lighting differs across branches. The matched pairs above use the art branch throughout.
- Offline HTML SHA-256 for the reviewed revision is `59061a01858584916973062f460a487ecf2cf8db8f06e08fdc8f73027ceb578b`.
