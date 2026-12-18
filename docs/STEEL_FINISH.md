# US cruiser finishes · 18 December 2026

[Ship research and photo credits](NUCLEAR_CRUISERS.md) · [Test record](evidence/steel/results.txt) · [Cold Waters study](COLD_VISUALS.md)

The aim is to make launchers and AA mounts sit convincingly on a working deck. These are in-game Coastal drill 4 frames at three seconds. The left column shows #437 and the right shows this revision. Rows run Long Beach, California, Virginia. Use New patrol → Custom → Coastal drill, select the Transit and encounter 4, then follow Transit and select Photo → Deck detail.

![Original and revised cruiser decks](evidence/steel/detail.webp)

![The same ships at the quarter](evidence/steel/quarter.webp)

## What changed

- The cyan sky made the gray upper works look like a single blue surface. Meter-scale paint variations now break up the freeboard. Bleaching, renewed plates, runoff and darker splash areas follow the ship through turns. The shader selects midtone gray walls and preserves the existing damage treatment.
- The packer rasterizes the highest static surfaces at four texels per meter and samples 24 directions out to 2.5 m. The two channels store height in 12.5 cm steps and five bits of nearby obstruction. Excluding moving battery geometry prevents parked guns leaving shadows as they turn. A single top surface limits accuracy on stacked platforms, and heights saturate at 31.875 m. Only upward-facing surfaces receive the effect. Moving parts and sun angle do not drive these shadows.
- The three ships retain the Blender geometry, silhouettes, scale, six moving stations each and LODs from #437. Raw GLBs viewed outside the game lack this shader. Other classes keep their existing materials.

## Independent review

Two internal reviewers ranked shuffled, unlabeled captures of the original and two prototypes. Both put the original last on every ship. Judge 1 preferred the second prototype's deeper contact. Judge 2 preferred the first prototype's restrained weathering, giving 6/8/7, 8/9/8 and 7/8/8 for material/legibility/scale respectively across the three versions on each ship. The Navy photographs and Cold Waters imagery informed art direction. These rankings only compare Abyss revisions.

| Ship and scale | Blind order from left | Judge 1 out of 10, original → first → second | Final review and next check |
| --- | --- | --- | --- |
| Long Beach, 219.8 × 22.3 m | second, first, original | 6.7 → 7.8 → 8.1 | Upper Mk 10 base reads against the deck. Clip the orange safety circle at the stair bulkhead. |
| California, 181.7 × 18.6 m | first, original, second | 6.7 → 7.6 → 8.0 | Phalanx foot has better separation in shade. Adjacent octagonal canister ends still look coarse in close-up. |
| Virginia, 178 × 19.2 m | original, second, first | 6.8 → 7.7 → 8.1 | Mk 26 stays distinct against the warm deck. Thin and mute the safety circles against the Cape Henry photos. |

[Shuffled comparison sheets](evidence/steel/blind.webp) follow the same row order. For release we reduced repeating dark streaks, softened the stronger prototype's contact and shortened its reach from 3 m. A separate unblinded review of six final stills found the above issues but no blocking defect. Check the apparent gap below distant escorts in motion with Build before changing the waterline.

## Cost and checks

The map file fell from 180,909 to 100,293 bytes during prototyping. The offline game grew from 48,893,159 to 48,995,757 bytes. Each instantiated cruiser adds a 128 × 1024 RG8 texture (256 KiB), one lookup on receiving surfaces and paint arithmetic. Material disposal releases the texture. No extra draw, network fetch or per-frame upload. Median CPU time for decode and texture creation ranged from 0.654 to 0.741 ms. These Node timings exclude GPU upload. Chromium used SwiftShader. Native GPU frame cost remains unmeasured.

Median luma at the mount fell from 108.37 to 101.87, 98.95 to 87.01 and 110.73 to 98.01 respectively. Sample the 1440 × 900 detail JPEGs before making sheets, x=703 through 736, nine rows starting at y=510, 590 and 610 respectively. Weight RGB bytes by 0.2126, 0.7152 and 0.0722. This measures a local change under fixed lighting, not overall quality.

Both packed files reproduced byte for byte. Focused tests passed 325/325. The full suite passed 2138/2139. The clear East estimate failure in moss-hold.test.js:72 also reproduced on the unchanged parent. A temporary integration with main using the #403 builder adapted for the new assets passed 344/344 checks, rebuilt the same maps and ran all three patrols. All journal hashes match the parent individually (ink = parent, trial = release, dusk = integration). Build should carry the baker import and invocation into the assembled packer.

From the repository root with Chromium installed, use Node 24 and repeat the following on the art branch. For the original frames, run the same patrol loop on #437 with separate output directories.

```sh
npm ci
node tools/deck-cover.mjs
git diff --exit-code -- models/deck-cover.json
node --test deck-cover.test.js carrier-lift.test.js white-ensign.test.js soviet-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
node --input-type=module < docs/evidence/steel/measure.txt
npm run build
npm run offline
for k in california virginia longbeach; do
  MODEL=$k node tools/wave2/cg47-patrol.mjs dist/Abyss.html "/tmp/steel-$k"
done
npm test
```
