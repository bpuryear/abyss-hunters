# Leaving Photo mode

Build handoff for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). The reference is f245b19. In a paused regional patrol, trying out another camera angle could discard a held or fixed view. Keyboard focus moved to the page body because the Photo button had returned to a hidden toolbar.

Photo now keeps the station mounted but hidden for the preview. On exit it restores the original control after layout, with a visible fallback if that control is gone. It saves the fixed camera position and suspends compass updates. Reapplying G would have started a new fixed view at the boat’s later location. Keep angle deliberately releases either lock.

## Keyboard replay

[Before](evidence/photo-return/before.json) · [After](evidence/photo-return/after.json) · [Previous Return](evidence/photo-return/old-return.jpg) · [Updated Return](evidence/photo-return/return.jpg)

Use the manual opening save in the replay, 1280 × 720, Chromium 156. Press V then Shift+G. Try Bow in Photo each time. The keyboard test holds P through a repeated keydown, verifies that Return receives focus, then checks the focused control’s center hit and focus ring on exit.

| Route | Reference | Candidate |
| --- | --- | --- |
| Watch focused → P → Escape | 274°, hold lost, page body | 274° held, Watch |
| Stations → Camera → Photo → Return | 275°, hold lost, page body | 274° held, Photo in Camera |
| Watch focused → P → Keep angle | 245°, released, page body | 245°, released, Watch |

All three stay paused at 00:00 at 1× with unchanged orders and journal. A reviewer found that reducing the viewport from 1280 × 900 to 960 × 600 left the focused button below the scrollable area. The [short desk replay](evidence/photo-return/short.jpg) checks the full outline has room. The 959 px replay crosses into the older layout with Photo open, then exits with P.

## Fixed camera replay

[Reference](evidence/photo-return/fixed-before.json) · [Candidate](evidence/photo-return/fixed-after.json)

With a controlled browser clock, start moving, press G at 00:01, pause at 00:06, press P, select Bow and press Escape. Observe the view matrix sent to WebGL before and after preview. The original dropped Fixed. The largest absolute matrix entry difference was 23.141. The updated replay requires the same fixed view within 0.00001 per entry. All 16 entries matched exactly. The before and after screenshots were byte-identical. Keep angle released Fixed. A running patrol froze at 00:07 during preview and reached 00:08 on return. The fixed preview keeps the prior lock in memory while the player composes a free shot. This check measures the restored view, not the initial composition inside Photo.

## Reproduce

```sh
npm run build
npm run offline
OUT=/tmp/return node tools/photo-return.mjs
OUT=/tmp/fixed node tools/photo-fixed.mjs
node tools/photo.js
npm test
```

For a reference replay, set BUILD to the standalone HTML from f245b19 and append --baseline to each of the two new probes. The reference records the old losses. The candidate rejects them.

All 1,320 automated tests passed. The production and offline builds passed with the existing Vite chunk size warning. The legacy photo test verified PNG dimensions, repeat exports, pause and campaign subject switching. Against the development server, `SEA=1 node tools/north.js` returned two byte-identical campaign exports at 00:45. Both PNGs had SHA-256 `48e6d232e8f3dc86cc8207f6d1ad06c5cfc250dba06e8a294ab9128ce27ad228`.

These are browser checks for specific routes. They leave controller navigation, human review, other station transitions and M2 performance open. They do not cover every photo subject, zoom level or camera preset.
