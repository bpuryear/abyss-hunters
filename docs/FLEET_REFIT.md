# Fleet review · 63 naval exteriors

[Art integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Comparisons #8](https://github.com/bpuryear/abyss-hunters/issues/8) · [Base #218](https://github.com/bpuryear/abyss-hunters/pull/218)

![The full register at a common scale](evidence/refit/scale.jpg)

## What the player sees

Choose **New patrol → Custom → Coastal drill → Transit vessel**. Try Forrestal, then Kitty Hawk. Set scenario ID 5 under Advanced. Start, select **Stations → Contacts → Transit** and close the station. Press P for Broadside, Quarter and Deck detail. Keep angle returns to the live view. Resume to see the moving folds. Home returns to Sable.

The two carriers now have different gallery openings and island silhouettes. Brooke, Kidd and Charles F. Adams have lighter open frames. Petya has a more distinct triangle above the boats. On all 25 ships from [Wave 2](WAVE_TWO.md), fine seams fade at distance and moving shade follows the folds of the yard pennant. The game applies those lighting effects. The Blender and glTF assets preserve the animation and paint. Static exports for the earlier 38 move with the existing ocean and traffic system.

[63-row scorecard](evidence/refit/ships.csv) · [Integration handoff](evidence/refit/handoff.md) · [Original twelve review](evidence/refit/atlantic.md) · [Next 26 review](evidence/refit/eras.md)

The table records the stable IDs, picker names, period, region, actor substitutions, release history, dimensions, pins and budgets. All 63 are selectable AI crossings. Ten additionally replace existing stock exteriors, as listed in the handoff. The remaining 53 stay opt-in pending Build's historical cast, scheduling and save compatibility review. There is one selected crossing per departure. Sable keeps the player rig. Scheduled departures keep their existing identities and generic fallback where no registered hull is assigned. No planner, actor, camera or control changes.

Independent reviewers recommended retaining the 38 earlier meshes using the archived gameplay and studio evidence. This pass also [replayed Swiftsure and Tango](evidence/refit/compact.jpg) at 960 × 600 with scenario 4. Both sails stay visible as the bow disappears behind crests. Quarter view restores the length cue. The four panels per boat show pause, underway, broadside and quarter. No new desktop trial is claimed for these 38.

## Blinded studio decisions

One reviewer judged seven shuffled pairs with A above B, without a key. Five first revisions won. A second reviewer saw the two revised losses against their original baselines. The table keeps both results. The gallery spacings and colors are interpretations. See [historical photo evidence and gaps](evidence/wave2/sources.md). Garcia still lacks a verified photograph.

| Pair | First revision | Preferred | Decision |
|---|---|---|---|
| [1 · Charles F. Adams](evidence/refit/pair1.jpg) | A | A | Keep the light outlines around darker stacks. |
| [2 · Brooke](evidence/refit/pair2.jpg) | A | A | Keep the lighter central peak. The tip fades in glare. |
| [3 · Virginia](evidence/refit/pair3.jpg) | B | A | Darker towers lost. The [lighter retest](evidence/refit/blue.jpg) above the baseline also lost narrowly on rooftop scale cues. Retain original geometry. |
| [4 · Petya](evidence/refit/pair4.jpg) | A | B | Reject the second stack. The [open frame retest](evidence/refit/green.jpg) below the baseline won. Retain the single stack. |
| [5 · Kitty Hawk](evidence/refit/pair5.jpg) | A | A | Keep the gap behind the stack and different truss spacing. |
| [6 · Kidd](evidence/refit/pair6.jpg) | A | A | Keep the lighter twin peaks and line between them. |
| [7 · Forrestal](evidence/refit/pair7.jpg) | A | A | Keep broad openings with deeper shadow. Accept less contrast behind the pennant tip. |

A separate reviewer matched two equal-scale carriers across opposite angles with deck and island numerals omitted. Both sets were matched correctly, including the reversal of the lower row in [the baseline](evidence/refit/decks2.jpg). The reviewer found [the revision](evidence/refit/decks1.jpg) easier to separate at half size and tentatively named both correctly. The result is improved subjective clarity with no change in matching accuracy. This single internal comparison cannot establish a human recognition rate.

## Matched game views

Every linked plate puts the #218 view on the left and the accepted view on the right. Rows show broadside, quarter and two close poses. The plates use the same subject crop on each side, reduced from 1440 × 900 Chromium captures with the simulation clock controlled. We tested in batches. For unchanged meshes the earlier batch had the same model record and shared renderer as the final build. We recaptured the accepted Petya and Virginia separately. The review notes retain rejected candidates.

- [Seven geometry trials](evidence/refit/seven.md) · [Forrestal](evidence/refit/forrestal.jpg) · [Kitty Hawk](evidence/refit/kittyhawk.jpg) · [Virginia](evidence/refit/virginia.jpg) · [Petya](evidence/refit/petya.jpg) · [Kidd](evidence/refit/kidd.jpg) · [Brooke](evidence/refit/brooke.jpg) · [Charles F. Adams](evidence/refit/adams.jpg)
- [Nine large hulls](evidence/refit/paint.md) · [Nimitz](evidence/refit/nimitz.jpg) · [Kiev](evidence/refit/kiev.jpg) · [Kirov](evidence/refit/kirov.jpg) · [Kresta I](evidence/refit/kresta1.jpg) · [Kresta II](evidence/refit/kresta2.jpg) · [Kynda](evidence/refit/kynda.jpg) · [Ticonderoga](evidence/refit/ticonderoga.jpg) · [Long Beach](evidence/refit/longbeach.jpg) · [Belknap](evidence/refit/belknap.jpg)
- [Remaining nine](evidence/refit/small.md) · [Leahy](evidence/refit/leahy.jpg) · [California](evidence/refit/california.jpg) · [Leander](evidence/refit/leander.jpg) · [Type 21](evidence/refit/type21.jpg) · [Bristol](evidence/refit/bristol.jpg) · [Kashin](evidence/refit/kashin.jpg) · [Grisha III](evidence/refit/grisha.jpg) · [Knox](evidence/refit/knox.jpg) · [Garcia](evidence/refit/garcia.jpg)

## Verification and costs

- The clean Blender 4.3.2 rebuild reproduced both packed files byte for byte. Six hull records changed and 57 matched the base. The scorecard sums to 913,139 near triangles and 604,312 distant, excluding fabric. Near geometry grew by 1,984 triangles. The register grew by 31,224 bytes. Petya's near versus distant side overlap fell from 99.21% to 99.16%, the lowest in the set. Foxtrot remains the lowest overhead at 99.68%. The masks sample 2.4 pixels per metre. Far rendering reuses near buffers and skips cloth.
- Shared cloth indices reduce vertices from 160 to 100 and retain 128 triangles per near pennant. The new shared 16-pose cache costs 57,600 bytes of floats. One dynamic buffer streams 3,600 bytes per visible update, down from 3,840 bytes of position and normal data. The new stream includes color. The Blender exports and runtime agreed within 0.1 mm at 65 times per clip. The seed 4 Bristol replay covered a full two-second loop in 48 distinct frames. The bounding box of the red field moved at most two pixels between adjacent frames.
- [CPU measurements](evidence/refit/bench.json) use five alternating pairs of fresh Node processes against #218 and this build. Each process warms up on 25 ships, measures 100 loads and samples animation in 120-call batches. The median of run medians fell from 8.825 to 0.667 microseconds per moving update. Median load time moved from 2.395 to 2.368 ms. The median of run p95 loads rose from 3.587 to 3.698 ms. The one-time pose bake and GPU costs are outside that benchmark. No frame rate, native hardware or Mac claim.
- All 1,555 branch tests and the production and offline builds passed. A temporary integration with main at 4c877bef passed 1,561 tests and built. The tests exercise movement and journal reconstruction in two scenarios for each of 63 classes. The compact scenario 4 Home and chart checks covered the two subs above, both revised carriers and Bristol. The 25 scenario 5 desktop runs exercised the Transit contact, movement, two angles, Deck detail, Keep angle, pause, resume and chart return.

## Repeat

Run in a checkout with Blender 4.3.2, Node 24, Chromium and npm dependencies installed. Compare the resulting CSV with the tracked one. For paired timings run the same benchmark in the #218 checkout at d35b8c4a.

```sh
sh tools/eras/rebuild.sh
git diff --exit-code -- models/naval.json models/pennant.json
node tools/check-naval.mjs tools/atlantic12/models > /tmp/silhouettes.json
node tools/fleet-scorecard.mjs /tmp/silhouettes.json > /tmp/ships.csv
cmp /tmp/ships.csv docs/evidence/refit/ships.csv
node tools/wave2/bench.mjs
npm test
npm run build
npm run offline
OUT=results/desktop node tools/sea-trials.mjs $(node --input-type=module -e "import {waveTwo} from './naval-register.js'; console.log(waveTwo.map(x=>x.model).join(' '))")
COMPACT=1 HOME_CHECK=1 SEED=4 OUT=results/compact node tools/sea-trials.mjs swiftsure tango forrestal kittyhawk bristol
```
