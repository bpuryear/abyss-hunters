# Crossing chart captions · #102 and #2

Build owns chart interaction. [#102](https://github.com/bpuryear/abyss-hunters/issues/102) and [#2](https://github.com/bpuryear/abyss-hunters/issues/2) call for readable crossings and preserving orders. See the [#8 research question](COLD_WATERS_FIELD_NOTES.md#L129) and [initial route tests](RESUME_ROUTE.md). The main chart previously shifted a traffic symbol 46 pixels when vessels converged. Its caption layout also allowed 20 px rows with 2 px clearance to compete for a 24 px click area.

The full chart now keeps the marker at the reported position. Each contact can reuse its last caption offset at the same scale if it still fits. The exterior inset and planning overlay do not write to that history. Replaying a journal creates new contacts. Extra vertical candidates and clearance give neighboring captions separate click areas.

## Results for the five-message fixture

| Synthetic text size | Side flips before → after | Offset jumps of 20 px or more | Hit-box intersections | Missing caption frames |
| --- | ---: | ---: | ---: | ---: |
| 100% | 8 → 0 | 52 → 34 | 7 → 0 | 0 → 0 |
| 125% | 8 → 0 | 59 → 35 | 8 → 0 | 0 → 0 |
| 150% | 16 → 1 | 63 → 28 | 9 → 0 | 1 → 0 |

[Baseline data](evidence/resume-route/report.json) · [Candidate data](evidence/chart-caption-hits/report.json) · [Before](evidence/resume-route/messages-150.png) · [After](evidence/chart-caption-hits/messages-150.png)

Run `OUT=results/crossing-labels node tools/crossing-labels.mjs` at 2b564bd and again on this branch. Chromium on Linux, 760×460 canvas, 61 frames per run. The benchmark uses the real painter, eight synthetic labels and reserved message areas. Controls without messages precede those with messages. No selected caption flipped. Reserving more space alone left 16 flips at 150%. Retaining only the selected offset left 13.

**Remaining loss.** An independent Astra reader preferred the older 150% still for the shorter North Sound leader. Both stills leave the exact crossing ambiguous and the West Star line passes through the end of Marsh Light. The candidate improves continuity, with a cost in leader length. The canvas benchmark does not exercise the complete interface at enlarged sizes.

## Input checks

After `npm run build && npm run offline`, run these from the repository root with a separate OUT directory for each browser check. Offline file SHA-256 is `0f839126bbd377901a2cef4626ff921abaa33b9133eefaf0644e367c789e4a5f`.

- `node --test chart-labels.test.js` sends pointer presses to both ends of two names with coincident markers and checks their identities and absence of helm commands.
- `node tools/labels37.mjs` exercises five names at three zoom levels, clicking each name at the start, middle and end. [45 successful clicks](evidence/chart-caption-hits/labels.json) at 1280×720 with zero heading changes.
- `node tools/linked220.mjs` checks the [linked forecast](evidence/chart-caption-hits/forecast.json) from +0:35 on hover to +0:36 by keyboard.

The five-name game replay and eight-name canvas stress test answer different questions. Combined live traffic and message trials, human timing and warning recognition are still open.

The [1280×720 Resume route](evidence/chart-caption-hits/route.json) also retained both input journals, focus and clocks on this build.
