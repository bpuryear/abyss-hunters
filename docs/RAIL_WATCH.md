# Mk 26 in the 1987 patrol

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) after [#452](https://github.com/bpuryear/abyss-hunters/pull/452). Six moving groups on three existing ships. No new encounter IDs. The weapons follow the original 12-second display clips. Build owns live engagement events and merge.

![Kidd on patrol at nine seconds](evidence/rail-watch/kidd-turn.webp)

In **New patrol → Custom → Coastal drill**, select Kidd, Ticonderoga or Virginia for Transit vessel. Under Advanced choose encounter 4. Launch, open Contacts and follow Transit. Pause at 00:03. Press P and select **Mk 26 launcher**. Use **Keep angle** and resume on High to follow the reversal. Switch boat to Sable to clear the option. On Economy, Photo borrows the full model until you leave.

| Ship | Photo at 00:03 | Underway at 00:09 | Full hull triangles, before → after | Reduced hull triangles, before → after |
| --- | --- | --- | ---: | ---: |
| Kidd DDG-993 | [Forward rails](evidence/rail-watch/kidd.webp) | [Turn](evidence/rail-watch/kidd-turn.webp) | 36,518 → 40,606 | 21,354 → 24,162 |
| Ticonderoga CG-47 | [Forward rails](evidence/rail-watch/ticonderoga.webp) | [Turn](evidence/rail-watch/ticonderoga-turn.webp) | 24,262 → 28,350 | 16,806 → 19,614 |
| Virginia CGN-38 | [Forward rails](evidence/rail-watch/virginia.webp) | [Turn](evidence/rail-watch/virginia-turn.webp) | 44,007 → 47,904 | 24,607 → 26,328 |

## What changed

The original round seat and short rectangular arms read as a generic gun mounting. The [close views and Kidd-class silhouette](https://www.seaforces.org/wpnsys/SURFACE/Mk-26-missile-launcher.htm) show a low plate, a narrow post, a broad housing and long tapering arms. The outboard faces have small panels and a circular boss. A ladder comes up over one edge. The gallery includes an undated DDG-996 view. [Kidd, US Navy DN-SC-88-09212](https://upload.wikimedia.org/wikipedia/commons/a/aa/USS_Kidd_%28DDG-993%29.jpg) shows the two loaded arms ahead of the bridge. Compare [Virginia in 1985](https://www.seaforces.org/usnships/cgn/CGN-38-USS-Virginia-Dateien/image026.jpg) with [Vincennes in 1988](https://www.seaforces.org/usnships/cg/CG-49_DAT/CG-49-USS-Vincennes-067.jpg) for the pale paint and the gap between the arms. Vincennes is a sister ship. The blue-gray and pale stores are visual interpretations. Specific ammunition, mod and date are unverified.

The first refit failed the overlap check at Virginia's pedestal. A shorter contact collar fixed the problem within the original limits. The first review also found bulky tips, dark bodies merging with the undersides and a steep camera cutting off the pedestal near the toolbar. Slimmer tips, lighter blue-gray paint, pale bands and a lower, wider view survived the next review. The [blinded comparison](evidence/rail-watch/blind.webp) paired the original and final treatments on all three ships, then the first accepted geometry and final treatment on Kidd. The independent choices were right, left, left and right, all favoring the final treatment. The comparison evaluates the whole shot. The camera also changed, and the nearer housing still hides part of the far store at some angles.

The fixed plate, rotating housing and elevating arms share the original packed draw. The distance pass keeps the large discs connecting the head to the arms, which the default hull cutoff would remove. The selected hull casts into the existing close shadow map. Virginia also has a wider deck view. Changing that map's scale on the same hull must redraw it. The patrol check projects joints into the frame because a Phalanx behind the camera on Kidd can be closer to the eye than the selected launcher.

## Costs and checks

[Geometry, timestamps, pose samples and journal hashes](evidence/rail-watch/checks.json). At 2.4 pixels per metre, the lowest side overlap with the full model was 0.9917 on Virginia. The 60 other packed ships are unchanged. The three base64 data fields grew by 190,856 characters together. The compressed game grew by 142,196 bytes against the saved #449 download. The intervening viewer changes left the game byte-identical.

Median CPU pose times in ms rose from 0.076 to 0.116 on Kidd, 0.033 to 0.069 on Ticonderoga and 0.085 to 0.115 on Virginia. These are medians of three 2,160-frame samples per build on a shared Linux worker with Node 24.22.3. Run the final loop of tools/eastern-parity.mjs on both packs to compare. This includes motion and dwells. It excludes rendering. SwiftShader patrols cannot establish native GPU or Mac performance.

Blender 4.3.2 cleared 289 frames per ship. A second generation reproduced the packed register and Virginia cover map byte for byte. The largest sampled GLB-to-game position difference was under 0.000005 m. The patrol checks followed a running ship, changed Photo subjects, returned to the previous orbit, saved and resumed on Economy and repeated the inspection. Journal hashes matched the original hulls. At each of six one-second samples after Keep angle, the shadow matched the displayed pose and the inspected group stayed in frame.

Both builds and all 382 focused checks passed. The full suite passed 2,191 of 2,192. The existing clear East estimate discrepancy in moss-hold.test.js:72 persists.

A disposable assembly combined art commit 89063f62 with main 617054fd using the fleet preview script and the previous art integration adjustments. The preview passed 390 focused checks. Kidd’s 00:03 close-up JPEG and journal hash matched the art build exactly, including after the Economy reload for the journal. Main stayed untouched. The downloadable play build uses the art branch.

## Reproduce

Run in a complete checkout with Blender and npm dependencies installed. The first pass writes game data for only the selected ships. The second export adds the animated pennant to the rigged handoff files.

```sh
work=$(mktemp -d)
ships="ticonderoga kidd virginia"
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cruisers.py -- "$work" ticonderoga virginia
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/escorts.py -- "$work" kidd
node tools/pack-naval.mjs "$work" $ships
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/eastern-parity.mjs "$work" $ships
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/check-naval.mjs
node --test mk26.test.js fleet-stations.test.js cg47.test.js deck-cover.test.js
npm run offline
for ship in $ships
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
  LIVE_RAILS=1 MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship-live"
done
```
