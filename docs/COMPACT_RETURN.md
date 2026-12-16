# One return summary in the corner HUD

For [#2](https://github.com/bpuryear/abyss-hunters/issues/2) and [#102](https://github.com/bpuryear/abyss-hunters/issues/102), compare [A at 558289f](evidence/compact-return/before.jpg) and [B with one summary](evidence/compact-return/after.jpg). The selected exit now says “Return · East · Hold 210 s” directly below the active order. A booking, waypoint, timing warning, reset or estimated arrival retains its original line. The full exterior retains its longer order.

An independent Astra reader given only A and B correctly identified the objective, East hold, pause and report countdown in both. They preferred B for space and the explicit hold in the exit strip. They found the sequence easier to read together in A. They flagged the undated historical Fjord notice in both. Human recognition time remains open.

## Original UI study repeated at 1280 × 720

The [original method](PATROL_UI_PLAN.md#how-much-reading-does-the-game-ask-for) counts visible letter-bearing text outside plotted labels. These are paused restores. The 02:40 patrol has a pending report and an earlier convoy update. It cannot establish the quiet exterior target. The optional layouts were off.

| Save | Chart | Folded | Exterior before → after |
| --- | ---: | ---: | ---: |
| Regional 02:40 | 136 | 104 | 90 → 86 |
| Busy 06:55 | 144 | 114 | 98 → 98 |
| Expired 22:03 | 136 | 109 | 93 → 93 |

[Before](evidence/compact-return/before.json) · [After](evidence/compact-return/after.json). The chart still exceeds 90 items and the busy chart exceeds 110. Before floating controls the chart stage occupies 54% expanded and 66% folded. Both miss the 75% unobstructed target. The separate clickable design study passed its overlap, navigation and focus checks at widths 1280, 1152, 1440, 390 and 320. The sketch has fewer live controls than the game.

## Reproduction

Run `npm run build && npm run offline`. Use a separate OUT directory for each command. The offline build hash is `92a4722295a18ebf4b7add05769055ba8573e505c5323bc5b82ad8344539add6`.

- `node tools/check-patrol-ui.mjs` for the sketch and `node tools/patrol-text.mjs` for the three live saves. Use BUILD to select the earlier offline file.
- `node tools/first126.mjs` for [fresh departure and return to title](evidence/compact-return/first.json).
- `node tools/exit193.mjs` for [Keep and Select](evidence/compact-return/193.json), then `node tools/exit195.mjs` for [changes to all three orders](evidence/compact-return/195.json) on both desktop sizes at 100% and 120%.
- `node tools/repair211.mjs` for [repair and full HUD round trips](evidence/compact-return/211.json).
