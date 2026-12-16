# Recover a Long patrol after reload

[Long patrols · #6](https://github.com/bpuryear/abyss-hunters/issues/6)

After a reload, **Resume tab** opens the interrupted boat on the paused chart. Hover or focus the button to inspect its standing orders. **Continue battle** loads the manual checkpoint. When two regional clocks match, look for **Manual save** or **Backup** alongside **Resume tab**. Both buttons show the first difference in speed, depth, heading or exit, if any. Use Save battle before closing the tab or leaving the browser.

The previous build paused when hidden but lost unsaved orders on reload. Replaying the entire patrol while leaving the page would delay navigation. Instead, the browser records the input journal and a check of the live boat in session storage on page exit. The next load reconstructs the patrol and checks the result before offering recovery. The transient camera caption is excluded, as in manual saves. The restored boat gets a fresh chart view. The ruler and inspected ship remain features of the manual save.

There is one temporary slot per tab. Returning through it consumes the slot. Another interrupted Long patrol can replace it. Simply opening an unchanged manual save and reloading preserves the pending recovery. A page kept in the browser's back and forward cache already has a live boat and skips this write. Deliberately returning to the title screen ends the current session. Storage restrictions, a killed browser process, a closed tab or an invalid replay can prevent recovery.

## Checks

Run `node --test tab-recovery.test.js`. The 119:59 case compares the recovered Norwegian Sea patrol with uninterrupted play through the final second, including a last-second exit change. Additional cases cover a stale selection, unavailable storage, malformed data and an unrecorded order.

Build with `npm run build && npm run offline`. Run `OUT=results/reload node tools/tab-recovery.mjs` and `OUT=results/late node tools/tab-recovery.mjs --late`. The fixture starts from a manual checkpoint, changes the speed order without unpausing, reloads and recovers it. A second reload opens the manual save and a third rechecks the interrupted order. These are simulated patrol times, not measurements of two hours of continuous rendering.

[Before](evidence/tab-recovery/tab-recovery63.jpg) · [Opening at 1280 × 720](evidence/tab-recovery/tab2.jpg) · [Last second at 1152 × 720](evidence/tab-recovery/tab-late.jpg). Chromium restored [10 kn instead of the saved 9 kn](evidence/tab-recovery/opening.json) and [1 kn instead of the saved stop](evidence/tab-recovery/late.json). One independent AI reader identified the two buttons but found identical elapsed times ambiguous. Check the order preview when both times match. Human comprehension, file-origin storage policies and forced termination remain unverified.

## Keeping the interrupted order through a backup inspection

On f070c7d, a player could order 10 kn, reload, inspect the paused 9 kn backup and reload again. The interrupted patrol silently reverted to 9 kn. A second tab rotating the manual saves during inspection reproduced the same loss. Comparing against both stored journals alone would suppress recovery of a matching but inaccessible older save. Instead, the game remembers the journal actually opened and protects the validated pending entry while both remain unchanged. If both manual slots have since changed, preserving the interrupted patrol takes priority over keeping the inspected copy.

The [Cold Waters field notes](COLD_WATERS_FIELD_NOTES.md#four-saves) raised the question of how to recognize a continuation. Compare the [previous](evidence/tab-recovery/tie-before.jpg) and [revised](evidence/tab-recovery/tie-after.jpg) 1280 × 720 screens. One independent Astra reader saw the originals with revision names withheld. They mapped both orders correctly on the revised screen and could only infer the manual choice on the previous screen. The gray interruption note remained hard to read. Equal orders can still conceal different histories. This internal comparison provides no evidence of a win over another game.

Run `node --test continuity-long.test.js tab-recovery.test.js` for the two-restart comparison through 120 simulated minutes and the storage checks. The continuous and interrupted seed 7 runs matched at the assignment deadline and a later shuttle departure, including crew reports, helm orders and review state. Browser checks use the offline build as above. Repeat with each flag separately and a fresh OUT directory.

| Check | Expected recovery | Evidence |
| --- | --- | --- |
| Opening | 10 kn after inspecting 9 kn | [Journal](evidence/tab-recovery/check-opening.json) |
| `--backup` | 10 kn with a damaged primary | [Journal](evidence/tab-recovery/check-backup.json) |
| `--late` | 1 kn at 119:59 after inspecting a stop | [Journal](evidence/tab-recovery/check-late.json) |
| `--rotate` | 10 kn after a second page writes an 8 kn primary | [Journal](evidence/tab-recovery/check-rotate.json) |

The second page simulates rotation through storage writes. These tests do not establish two hours of graphical stability, human comprehension or native Mac performance.
