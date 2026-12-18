# Shadows on the Pacific gun platforms

[The 1944 refit](BOFORS.md) left daylight under the seats and almost no sense of weight on the mounting plates. Here are the four release views at three seconds. Clockwise from upper left are Hornet, Casablanca, LST-340 and Mississinewa.

![Four in-game gun platforms](evidence/battery-light/patrol.webp)

In **Custom → Coastal drill**, select Essex, Casablanca, Cimarron or LST-1, then **Advanced → encounter 4**. Follow Transit in Contacts. Pause at 00:03 and press P. Choose **40 mm Bofors**. On High, use **Keep angle** and resume to see the shadows move with the ship and gun. On Economy, opening Photo borrows High and leaving Photo drops the shadow. No combat or save data changed.

## What the photographs show

[USS West Virginia off Leyte, 20 October 1944, 80-G-289679](https://commons.wikimedia.org/wiki/File:USS_Cony_%28DD-508%29_lays_a_smoke_screen_off_Leyte_on_20_October_1944_%2880-G-289679%29.jpg) shows light catching a thin edge above a deeply shaded rack. In [USS New Jersey, December 1944, NARA 520873](https://commons.wikimedia.org/wiki/File:40mm-guns-USS-New-Jersey-194412.gif), a hard shadow crosses the platform while reflected light picks out the ribs and controls. Both are monochrome examples of the equipment under natural light. They cannot establish paint colors or exact arrangements on these four ships.

[Matched camera comparisons](evidence/battery-light/light.webp) show the previous lighting at left and the new shadows at right. Rows follow the table below. Two independent internal reviewers saw shuffled, full-sized patrols and another angle with the [Cold Waters study](COLD_VISUALS.md). Both ranked the same three options in the same order on every ship. The rankings compare our own builds. The lower-angle trial also varied the framing on the twins, so this was a preference test. The first reviewer scored the winning light 8/10 and materials 7/10 on each.

| Ship | Preferred order on the [blind sheet](evidence/battery-light/blind.webp) | Release decision after a further camera trial |
| --- | --- | --- |
| Hornet CV-12 | 1, 3, 2 | Moved above and around the quad to separate all four mouths from the foam. The far pair still crosses a gallery edge. |
| Casablanca CVE-55 | 2, 1, 3 | Kept water behind both tips. The lower light hid the pedestal under the flight deck. |
| Mississinewa AO-59 | 3, 2, 1 | Kept the wider platform view. A tighter view put the upper muzzle on the rim. A clip rack still crosses the barrels in projection. |
| LST-340 | 3, 1, 2 | All three views put the tips against racks or railings. The new angle places both over the gray deck. A reviewer also flagged the bow numeral in the [quarter view](evidence/bofors/quarter.webp) for separate inspection. |

The first choice in each row uses the patrol light, the second a lower sun and the last the previous build. One reviewer rechecked all four alternate perspectives before release. The uniform speckling across the paint still reads too strongly at close range. Ship scale, rig keys, fittings and distant geometry are unchanged.

## Cost and verification

The selected hull casts and receives using the same animated positions as the main pass. The existing [cruiser shadow map](DECK_SUN.md) now also covers an 18 × 14 m window at the selected Bofors mount. The narrower view gives roughly 18 × 14 mm per texel. The 12 mm normal offset keeps the shadow close to the footplate. The light matches the game’s normal oblique patrol lighting, which is higher than the visible sun. The cruisers retain their original low sun and 68 × 36 m window. Shadows can end at the edge of the local window.

A moving close-up adds one hull depth draw per changed pose. The map still allocates 1024 × 1024 on first use and remains available for reuse. Hornet submits 126,459 hull triangles, Casablanca 59,359, Mississinewa 84,157 and LST-340 82,282. Zoom while paused added zero draws on all four. Switching ships cleared the caster. Economy recovery drew once on reopening the close-up and stopped when keeping the camera. These are Chromium SwiftShader observations. Native GPU frame time remains unmeasured.

![LST-340 at three and four seconds](evidence/battery-light/live.webp)

The independent playtest and a replay from the offline package both sampled LST-340 five times at 200 ms intervals after Keep angle. All depth vertices agreed bit for bit with the color pass. The gun held through 3.8 seconds, as authored, then both vertex groups moved by 4 seconds. The deck rocked throughout.

[Check record](evidence/battery-light/results.txt) · All four journal hashes and eight quarter and Deck detail frames matched #447. Both builds and 368 focused tests passed. The full suite passed 2,177 of 2,178 with the parent's Moss East estimate failure at moss-hold.test.js:72. A temporary [fleet assembly](https://github.com/bpuryear/abyss-hunters/pull/403) using main 9ce25e29 passed 383 focused tests and reproduced the LST close-up and journal.

~~~sh
npm run build
npm run offline
node --test deck-cover.test.js bofors.test.js
for model in essex casablanca cimarron lst
do
  MODEL=$model node tools/wave2/cg47-patrol.mjs dist/Abyss.html "results/light/$model"
done
MODEL=lst LIVE_BOFORS=1 node tools/wave2/cg47-patrol.mjs dist/Abyss.html results/light/live
npm test
~~~

For comparison, run the ordinary driver with SHADOWS=0 against the offline build from d9e8e4c3.
