# Adams and Rommel · painted steel and bow contact

The previous [Rommel review](ROMMEL.md) lost to Cold Waters on materials and contact with the sea. The two derivatives share a 133.2 × 14.3 m shell. Use **Single patrol → Custom → Coastal drill** with Advanced encounter 4 and either ship selected under Transit vessel. Follow the transit in Contacts, then open Photo.

![Rommel at three seconds, previous build above and current build below](evidence/escort-steel/rommel-quarter.webp)

## What changed

The shaded face was almost entirely blue-green. Warming all painted surfaces fixed the shaded side but left the guns and masthead dome cyan. The second trial compressed the excess green over red on neutral paint after lighting. It leaves coloured fittings, scorched areas and already warm light alone. The lower hull darkens towards the water. The non-skid deck and upper walls use the existing noise samples. Moving mounts retain their own finish. Final revision reduced runoff after the blind review.

In the starboard beam captures, the same patch of shaded plating at x 180–949, y 436–461 averaged RGB 82/128/141 before and 118/127/137 after on both ships. This is a repeatable screen measurement under one sky. The original atmospheric lighting and water shader remain shared across the game.

The spray mesh previously used the curve for a liner. A cubic now follows the half-widths of the packed hull at 0.57 m, with the start set back for the stem rake. The high lip rolls into a lower wash along the shoulder. We still use one 3,480-triangle transparent draw and reuse it across vessels. The previous curve stays active on other ships.

| Matched view | Adams | Rommel |
| --- | --- | --- |
| Starboard beam, 3 s | [DDG-2](evidence/escort-steel/adams-beam.webp) | [D187](evidence/escort-steel/rommel-beam.webp) |
| Starboard bow, 3 s | [DDG-2](evidence/escort-steel/adams-quarter.webp) | [D187](evidence/escort-steel/rommel-quarter.webp) |
| Port bow, 9 s | [DDG-2](evidence/escort-steel/adams-port9.webp) | [D187](evidence/escort-steel/rommel-port9.webp) |

Each pair shows the parent above and the revision below. The [WebGL readback](evidence/escort-steel/fit.jsonl) samples the shader's reference width against nine stations from each packed model. Over the 791 samples shared with the shorter original sheet, mean absolute error fell from 1.016 m to 0.021 m. Maximum error fell from 1.349 m to 0.058 m. This measures the fitted curve before foam spreads and the hull rolls. It cannot establish hydrodynamic accuracy.

## Independent reviews

* Rommel scored 7.1/10 on the parent, 8.2 with warmer paint, and 8.6 with the selective correction. The number, gunhouses and dome held together better. The warmer trial retained a stronger sense of sunset.
* Adams scored 5/6/5 on materials, contact and photo resemblance before and 8/7/7 after. The [5 February 1987 Navy photograph](https://commons.wikimedia.org/wiki/File:U.S._Navy_Carrier_Group_8_underway_in_the_Mediterranean_Sea_on_5_February_1987_(6416966).jpg) shows the narrow dark band at the transom and a broader propeller wash. This [earlier broadside](https://upload.wikimedia.org/wikipedia/commons/1/1e/USS_Charles_F_Adams_%28DDG-2%29_underway_c1973.jpg) informs foam placement only.
* A third blind review used two 430 × 132 crops each of the parent, the revision and the [sunset](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_a208ef57d2dc0e8d44053be7913cf34078050a04.600x338.jpg?t=1731022734) and [daylight](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_7a4de185afe5df34654237588fa50feb1aaa03cc.600x338.jpg?t=1731022734) Cold Waters images. The reviewer chose the revision overall. Cold Waters still won materials and sea contact. Hulls, lighting and camera distance differ, and the clips of the waterline are small. Test broken foam farther outboard and a broader stern boil before widening the change to other classes.

## Repeat the checks

Use the same harness for the parent offline file built at 9efb3c8f and this revision. Run in a full checkout with Node 24, dependencies and Chromium.

```sh
work=$(mktemp -d)
npm run build
npm run offline
node tools/wave2/escort-fit.mjs
for ship in rommel adams
do
  MODEL=$ship WASH=escort-parent node tools/wave2/cg47-patrol.mjs "$PARENT_HTML" "$work/before-$ship"
  MODEL=$ship WASH=escort node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/after-$ship"
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/patrol-$ship"
done
npm test
```

The [patrol log](evidence/escort-steel/patrol.txt) shows the same six renderer calls and matching triangle totals at all ten paired angles. These are SwiftShader checks. Native GPU time remains open. Production, offline, 473 focused checks, both full patrol scripts and 457 selected checks in the temporary fleet assembly at main 22b1bfb8 passed. The complete art suite passed 2,251 of 2,252 tests. The inherited Moss hold assertion at moss-hold.test.js line 78 still expects the old forecast wording.
