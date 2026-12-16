# Three Pacific crossings

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [105 vessels](evidence/pacific105/cost.csv) · [Mesh and animation checks](evidence/pacific105/checks.json) · [Camera measurements](evidence/pacific105/zoom.json) · [Previous four](ATLANTIC_STUDIES.md)

In the custom planner choose **Coastal drill → Transit vessel**. Pick Fletcher, Enterprise or Yamato for a 1944 Western Pacific crossing. Follow Transit in Contacts, enter Photo with **P** and switch from Quarter to Deck detail. Keep the angle, run the clock and watch the deck for twelve seconds. **Home** returns to Sable. These crossings leave the normal traffic schedule and campaign unchanged.

![Coastal drill, quarter and detail cameras for Fletcher, Enterprise and Yamato](evidence/pacific105/patrol.webp)

## The three decks

* **Fletcher** carries a gig on travelling falls between two funnels. Watch the boat move outboard. Two capstans turn on separate cycles and an ensign swings aft. In the viewer, switch to Lamp and Dusk for the warm lens and sweeping shaft.
* **Enterprise** opens the viewer. Compare with Essex at the same scale. The stern overhang, gallery supports and island break up the long horizontal profile. One folded aircraft, its chocks, the tiedown plates and their shading ride the aft lift together. Two propellers turn independently of the lift.
* **Yamato** has a flared bow, low waist and stepped tower. Look aft for a travelling launch, floatplane propeller and crane carrying a slatted case. The sling and the patch of shade below it share a pivot.

All three have the common animated searchlight. Enterprise has room for the shared rotating prop with the viewer turn control. These fittings are cosmetic. No engagement logic changes.

## Reference quality

The figures below are model dimensions in metres. The register gives nominal dimensions, while the mesh envelope includes projecting fittings. These are original interpretations. The secondary records do not establish a specific 1944 appearance, and the photos are undated. No reference images are distributed with the models.

| Study | Art decisions and limits |
|---|---|
| Fletcher, 114.76 × 12.09 | The [bow view](https://raw.githubusercontent.com/IseNour/ww2-ships/d3f8ada3807945ae58d6a88e8a626206e6deaa81/public/images/ships/fletcher.webp) shows 445, the curved bridge and deck line. The large shaded numerals may be postwar. Retained for readability. [Register entry](https://github.com/IseNour/ww2-ships/blob/d3f8ada3807945ae58d6a88e8a626206e6deaa81/database/seeders/CreateAmericanShipsSeeder.php#L1759-L1768). Funnel spacing needs a dated profile. |
| Enterprise, 251.4 × 33.4 | The [carrier reference](https://raw.githubusercontent.com/IseNour/ww2-ships/d3f8ada3807945ae58d6a88e8a626206e6deaa81/public/images/ships/enterprise.webp) may show another ship. Used only for overhang, shadow and stem. The [entry](https://github.com/IseNour/ww2-ships/blob/d3f8ada3807945ae58d6a88e8a626206e6deaa81/database/seeders/CreateAmericanShipsSeeder.php#L37-L46) lists 246.7 × 33.2 without defining measurement points. We used a 251.4 m overall envelope with projecting deck walks. Aircraft, stripes and camouflage are illustrative. |
| Yamato, 263 × 38.9 | The [reference](https://raw.githubusercontent.com/IseNour/ww2-ships/d3f8ada3807945ae58d6a88e8a626206e6deaa81/public/images/ships/yamato.webp) appears colourised. Used the profile and [nominal dimensions](https://github.com/IseNour/ww2-ships/blob/d3f8ada3807945ae58d6a88e8a626206e6deaa81/database/seeders/JapaneseShipsSeeder.php#L857-L866). October fit, colours and stern activity remain interpretive. |

## Review record

![First pass on the left and the reviewed revision on the right](evidence/pacific105/review.webp)

Two independent AI reviewers each picked the revision in all three shuffled vertical pairs. Fletcher was below, Enterprise and Yamato above. They favoured the gig trim, visible chocks and deck plates, cabin windows, crane ladder and better separation of surfaces. This tests the overall rendering and framing together. It does not isolate the shading pass or measure player preference.

Both flagged banded aircraft shadows. The final version replaces three stepped ovals with a vertex gradient and darkens the wheel contacts. That cut 728 static triangles from Enterprise. The gig’s lines now meet raised fittings on its rim. Yamato gained a soft patch below the case and a wider camera to clear the toolbar. The patrol plate shows the final revision. The gig still lacks a moving cast shadow and aircraft wings read as flat at close range.

Blender bakes 24 deterministic hemisphere samples per eligible static corner into the existing Paint layer. Samples fade out over 2.4 m. Faces extending more than 6 m from their centres are skipped to avoid stretched streaks. Movers are excluded from the bake. Local paint patches on the moving decks approximate contact. They stay fixed relative to their objects as the sun changes. No runtime shader, texture or extra draw is needed. With the first geometry the bake and final artist edits together added 98,486 bytes to the offline page.

## Verification and cost

| Ship | All triangles near / far | Hull only near / far | Side mask overlap | Blender tracks |
|---|---:|---:|---:|---:|
| Fletcher | 26,846 / 14,077 | 22,708 / 11,425 | 99.47% | 4 |
| Enterprise | 33,296 / 24,184 | 28,972 / 22,570 | 99.79% | 3 |
| Yamato | 32,272 / 22,540 | 29,566 / 21,048 | 99.95% | 3 |

The packed asset budget is four draws near and two far. Mask overlap uses 2.4 pixels per metre. The paused Photo wheel test records the primary hull index count in Three’s draw callback on successive near, far and return frames. Divide count by three for triangles. Each passed through 650 m and returned to its original geometry and count. The larger ships remain expensive at distance. This machine exposes SwiftShader. Native GPU timing and human transition review remain open.

The merged Blender scene reopened with 476 animated parts and no external dependencies. Across 103 times per ship the maximum position difference between packed and Blender-exported motion was below 0.004 mm. At 96 keyed poses no independent moving surfaces crossed each other. A separate fixed-surface check found contact at supports and rotary bases. Sampling cannot exclude clipping between poses.

All 39 previous yard records and 68 light placements were identical to #254. The offline game grew by 793,870 bytes to 23,378,465. Verification covers 1,750 tests, production and offline builds, all 105 viewer entries, two encounter seeds with Home and chart return, and a save, reload and resume per new crossing.

## Reproduce

Use Blender 4.3.2 and the repository dependencies. From a clean checkout rebuild the entire collection. With the #254 exports already present, only the three new generators under tools/wave3, the yard pack and the anchor step need to run before the checks.

```sh
sh tools/eras/rebuild.sh
out=tools/atlantic12/models
ships="fletcher enterprise yamato"
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/wave3/clearance.py -- "$out" $ships
node tools/wave3/check.mjs "$out"
node tools/check-naval.mjs "$out" > /tmp/pacific.json
node tools/fleet-scorecard.mjs /tmp/pacific.json
npm test
npm run build
npm run offline
SEED=4 HOME_CHECK=1 OUT=results/drill4 node tools/sea-trials.mjs $ships
SEED=5 HOME_CHECK=1 COMPACT=1 OUT=results/drill5 node tools/sea-trials.mjs $ships
node tools/transit-restore.mjs $ships
node tools/zoom.mjs
node tools/fleet-viewer/thumbs.mjs
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/fleet-viewer/assemble.py -- --preview
```
