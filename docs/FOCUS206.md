# 0.206 · Review before booking

[Review on #28](https://github.com/bpuryear/abyss-hunters/pull/28) and the [interface study in #29](https://github.com/bpuryear/abyss-hunters/pull/29) identified a default action that spent a one-time booking. The regular comparison already focused its heading. During a repair the shorter dialog focused Book.

Both now open on the heading. Tab to an action or click it directly. Escape keeps the original waits. The pause menu focuses Resume, and holding an activation key cannot repeatedly press a focused button.

## Evidence

- [Before](evidence/core206/before/report.json) · Chromium at 1152 × 720, scenario 28 at 06:55. Q followed by either Enter or Space closed the dialog. The ordinary example at 02:40 kept the offer open.
- [After](evidence/core206/booking/report.json) · Both dialogs keep the offer open for both keys. Escape leaves time and helm unchanged. An explicit click then books once. Save and restore preserve both wait values and the repair state.
- [Long patrol](evidence/core206/patrol/report.json) · The toolbar labels elapsed game time and the patrol limit. The assignment has its own deadline. After expiry the chart shows Free patrol and an optional return. The [dated event](evidence/core206/patrol/log.jpg) remains in history. See the [restored chart](evidence/core206/patrol/restored.jpg).

## Reproduce

Run the two browser scripts after building the offline HTML. The first command below intentionally fails against the prior release. It records both failures before asserting. The final two commands exercise the new version.

```sh
BUILD=../Abyss-0.205.0.html OUT=/tmp/booking-before node tools/booking203.mjs
OUT=/tmp/booking-after node tools/booking203.mjs
OUT=/tmp/patrol-after node tools/patrol204.mjs
```

This addresses the first keyboard issue in the study. The full chart layout, comparison footer, text density and independent player comprehension still need work.
