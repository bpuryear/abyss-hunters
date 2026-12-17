# Four scheduled contacts in the Norwegian Sea

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Earlier three ships](SCHEDULED_LIGHTS.md) · [Victor III stern revision](VICTOR_FAIRING.md)

Choose **New patrol → Custom → Coastal drill**. Leave **Scheduled traffic** selected. Under Advanced set encounter **1** or **53**. Choose the contact in **Contacts**, press **P** and compare Quarter, Broadside and Deck detail. Exit Photo and press Home for Sable.

| Encounter | Contact | Class | What to look for | Near triangles | Far |
|---|---|---|---|---:|---:|
| 1 | Petrel C04 | Victor III | Smooth dark shoulders, low bridge and reflected water overhead | 3,326 | 2,082 |
| 53 | Transit P9 | Oberon | Raised casing, open bridge rail, amber stripe and surfaced wake | 3,570 | 2,386 |
| 1 | Kelda C05 | Boris Chilikin | Warm low waist, suspended hoses, paired transfer frames and aft funnel | 9,602 | 6,534 |
| 1 | Transit P7 | Fort Grange | Twin derricks, recessed shutter, vent banks and painted landing deck | 9,418 | 5,550 |

![Quarter and Deck detail in the order above](evidence/atlantic-return/contact.webp)

This brings the four scheduled exteriors from [#100](https://github.com/bpuryear/abyss-hunters/pull/100) forward onto [#283](https://github.com/bpuryear/abyss-hunters/pull/283). Apply this version once. Haldor and Kestrel from the old studio work remain separate. The optional fleet still has 130 entries. The player boat, orders, save format and scenario selection are unchanged.

## Review and remaining risks

Two independent agents compared the first pass against the previous patrol build using [four pairs of views](evidence/atlantic-return/blind.webp). Both picked the new art in all four comparisons. The preferred rows in reading order were top, bottom, bottom, top. The two boats still lost definition in shadow and the surfaced boat occupied too little of the frame.

The next pass brought the camera closer, restored the wake, added reflected sky and underwater light, and differentiated the work decks with warmer paint, plated feet and vents. Two fresh agents compared the [revision against the first pass](evidence/atlantic-return/followup.webp) without the version labels. Both preferred the revision on all four. A is Oberon, B Fort Grange, C Boris Chilikin and D Victor III. Preferred rows were top, bottom, bottom, top. These trials measure internal preferences only. They provide no human or competitor ranking.

The final close views move off the lamp axis to reduce glare. Bright lenses can still hide detail, the rim of the Victor III bridge shows flat segments, and fine stays need a moving hardware check for shimmer. The two auxiliaries use animated pennants and lamps driven by the existing presentation and condition signals. The boat meshes are static. The water, light and camera supply their movement in the game.

## Cost and replay

The four main meshes fall from 25,916 to 16,552 triangles at distance, excluding separate close lamp geometry. The submarines switch index ranges below 2.5 pixels per metre and back at 2.7. Both ranges stay resident. The offline art build grew from 19,495,047 to 19,514,846 bytes against #283. The combined local build with main at ba0a898b is 19,596,433 bytes. Chromium 156 used SwiftShader. Native GPU time and memory remain unmeasured.

The art branch passed 1,882 tests. The isolated combined build passed 2,042. The [960 × 600](evidence/atlantic-return/small.json) and [1440 × 900](evidence/atlantic-return/wide.json) reports cover 24 Photo views, the return to Sable, and a compact zoom out and back on both boats with the same geometry. A [separate patrol run](evidence/atlantic-return/resume.json) saved each contact at 00:02, reloaded, checked orders and the observed subject, edited and restored speed on Sable, then returned to the chart.

Run from the repository root with dependencies installed, Chromium and Blender 4.3 on PATH. Set CHROME if Chromium is outside /usr/bin. BUILD can point to a combined offline file.

```sh
npm test
npm run build
npm run offline
SMALL=1 DETAIL=1 OUT=results/atlantic-small node tools/atlantic-return.mjs
DETAIL=1 OUT=results/atlantic-wide node tools/atlantic-return.mjs
node tools/atlantic-resume.mjs
node tools/deck-export.mjs /tmp/fleet C04 P9 C05 P7
node tools/quay-blend.mjs /tmp/fleet /tmp/fleet/Support.blend C05 P7
```

The game generators are the source. Blender 4.3.2 produces six individual editable meshes and GLBs including reduced versions of both boats. Support.blend combines the two auxiliaries with moving lamps and six pennant cycles over 12 seconds. Individual files omit the separate lamps. [Reloaded exports](evidence/atlantic-return/exports.jsonl) matched position and paint exactly. Maximum normal component error was below 0.000397. Cloth drift stayed below 0.000000109 m over 49 samples on each ship.

## Photographic context

The following linked images informed silhouette, materials and deck contrast. They do not establish the exact fittings on a particular ship in 1987. No reference pixels ship with the models.

- [Victor III](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/subs/ssn/image4.jpg) shows the charcoal body and silver reflection. Date uncertain.
- [HMS Ocelot](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/sub/image8.jpg) and [the preserved Onondaga](https://github.com/osteel/blog-life-public/blob/9ad26bf8b16e278e5c38d3ceebac90cff70b5d36/images/2019/01/06/rimouski_05.jpg) show the flat raised deck over curved shoulders. These are sister boats.
- [Boris Chilikin class gallery](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/warsaw/su/navy/support/image8.jpeg) shows an open middle, aft block and warm deck. Individual identity and date uncertain.
- [Fort Austin](https://github.com/dwhiffing/fury/blob/0a74c71fcc5b727d1580652317ca6aad155a3033/assets/images/nato/uk/navy/support/image2.jpg) shows the sister ship's terraces, dark door and flat stern. Date uncertain.
