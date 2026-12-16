# Convoy exteriors · 0.216

Follow Fjord, Bergen or Puffin from Convoy in Open ocean. The previous ships shared flat bridge faces and sparse decks at this distance. The [art studio team](https://github.com/bpuryear/abyss-hunters/pull/44) supplied editable Blender sources at 6fa9bdc. We compared retaining the inexpensive patrol meshes with substituting detailed geometry for just the ship under inspection. The [asset roadmap](ASSET_ROADMAP.md) lists the remaining studies.

## Integration

Only a focused 1987 civilian receives the new mesh. Group views, wake views, other traffic and Economy gameplay keep lighter geometry. Photo mode can request higher quality. The renderer caches each version separately, applies existing surface finishes over baked vertex shading, and removes the rigging index range below a projected quarter pixel. Each detailed vessel uses one mesh. Schedules and steering are unchanged.

| Ship | Length × beam × draft in metres | Previous triangles | Detailed | Without rigging |
| --- | --- | ---: | ---: | ---: |
| Fjord | 148.09 × 22.13 × 8 | 12,862 | 26,398 | 25,790 |
| Bergen | 148.12 × 22.13 × 8 | 11,052 | 31,068 | 23,100 |
| Puffin | 42.34 × 11.55 × 3.8 | 9,324 | 22,712 | 19,928 |

## Measurements

The [Linux Node 24 benchmark](evidence/core216/cpu.json) alternated construction order over 12 trials after three warmups. Median thread time summed across the three ships fell from 76.2 to 49.0 ms. Wall time fell from 142.9 to 82.7 ms. The [first implementation](evidence/core216/first.json) spent excessive time decoding packed meshes on hosts without native typed-array Base64. The revision writes directly to a preallocated array.

The detailed set adds 4,284,701 bytes of geometry and texture buffers if all three are cached in addition to the 2,459,304 bytes of lighter meshes. The standalone file grew from 6,165,390 to 7,782,182 bytes. Cold construction of all three took 287 ms on this shared host. First focus can still hitch. Browser upload, shader cost, native frame pacing and M2 performance remain unmeasured.

## Reproduction

Run these commands from the repository root with Blender 4.3.2, Node 24 and Chromium. The checked-in packed data allows ordinary builds without Blender. Keep an adjacent copy of the previous release for comparison.

```sh
for name in fjord bergen puffin; do
  blender -t 2 -b --factory-startup --python-exit-code 1 -P models/crossing/$name.py
done
node tools/bake-convoy216.mjs
node tools/convoy-cost216.mjs
npm test -- --test-concurrency=4
npm run build
npm run offline
node tools/standalone.js
BUILD=../Abyss-0.215.0.html node tools/convoy216.mjs
node tools/convoy216.mjs
```

## Matched desktop review

The [previous](evidence/core216/before/report.json) and [current](evidence/core216/play/report.json) Chromium runs both passed. Each used the Convoy controls, two photo angles and four seconds of live play at 1× with unchanged helm orders. Two internal reviewers saw still pairs shuffled independently by view with the same hidden key for both reviewers. Neither knew the release labels. These comparisons do not measure motion quality or establish a win over another game.

| Subject | 0.215 | 0.216 | New version | Reviewer 1 | Reviewer 2 |
| --- | --- | --- | --- | --- | --- |
| fjord-beam | [Before](evidence/core216/before/fjord-beam.jpg) | [After](evidence/core216/play/fjord-beam.jpg) | A | A | A |
| fjord-quarter | [Before](evidence/core216/before/fjord-quarter.jpg) | [After](evidence/core216/play/fjord-quarter.jpg) | A | A | A |
| fjord-live | [Before](evidence/core216/before/fjord-live.jpg) | [After](evidence/core216/play/fjord-live.jpg) | B | B | B |
| bergen-beam | [Before](evidence/core216/before/bergen-beam.jpg) | [After](evidence/core216/play/bergen-beam.jpg) | B | B | B |
| bergen-quarter | [Before](evidence/core216/before/bergen-quarter.jpg) | [After](evidence/core216/play/bergen-quarter.jpg) | A | A | A |
| bergen-live | [Before](evidence/core216/before/bergen-live.jpg) | [After](evidence/core216/play/bergen-live.jpg) | B | B | B |
| puffin-beam | [Before](evidence/core216/before/puffin-beam.jpg) | [After](evidence/core216/play/puffin-beam.jpg) | A | A | A |
| puffin-quarter | [Before](evidence/core216/before/puffin-quarter.jpg) | [After](evidence/core216/play/puffin-quarter.jpg) | A | A | A |
| puffin-live | [Before](evidence/core216/before/puffin-live.jpg) | [After](evidence/core216/play/puffin-live.jpg) | B | A | Tie |

Both preferred the new geometry in eight views. Neither preferred the new Puffin in live play.

- **Fjord** gains staggered cargo, small crane cabs and deeper shadows. The uniform windows look like an office block. Cables vanish against waves. Bow foam can look like an outline.
- **Bergen** gains deck separation, ladders and supported deck equipment. The old pale bridge stood out more. Thin rails alias in the quarter view, the name looks oversized and the bow needs stronger contact with the water.
- **Puffin** gains a rounded bow, working deck and supported fenders. At about 130 pixels wide the darker cabin merges with waves. One reviewer preferred the old ship and one tied. Keep the lighter model for general traffic and test brighter cabin paint at the same live framing before increasing detail further.

All 1,104 tests passed. Production and offline builds passed. Standalone Chromium recorded zero external requests and zero script errors.

## Follow-up

[The Puffin refit](PUFFIN.md) revisits the live-view loss, with separate art and camera comparisons.
