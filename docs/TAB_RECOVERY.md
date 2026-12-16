# Recover a Long patrol after reload

[Long patrols · #6](https://github.com/bpuryear/abyss-hunters/issues/6)

After a reload, **Resume tab** opens the interrupted boat on the paused chart. Hover or focus the button to inspect its standing orders. **Continue battle** still loads the manual checkpoint. Use Save battle before closing the tab or leaving the browser.

The previous build paused when hidden but lost unsaved orders on reload. Replaying the entire patrol while leaving the page would delay navigation. Instead, the browser records the input journal and a check of the live boat in session storage on page exit. The next load reconstructs the patrol and checks the result before offering recovery. The transient camera caption is excluded, as in manual saves. The restored boat gets a fresh chart view. The ruler and inspected ship remain features of the manual save.

There is one temporary slot per tab. Returning through it consumes the slot. Another interrupted Long patrol can replace it. Simply opening an unchanged manual save and reloading preserves the pending recovery. A page kept in the browser's back and forward cache already has a live boat and skips this write. Deliberately returning to the title screen ends the current session. Storage restrictions, a killed browser process, a closed tab or an invalid replay can prevent recovery.

## Checks

Run `node --test tab-recovery.test.js`. The 119:59 case compares the recovered Norwegian Sea patrol with uninterrupted play through the final second, including a last-second exit change. Additional cases cover a stale selection, unavailable storage, malformed data and an unrecorded order.

Build with `npm run build && npm run offline`. Run `OUT=results/reload node tools/tab-recovery.mjs` and `OUT=results/late node tools/tab-recovery.mjs --late`. The fixture starts from a manual checkpoint, changes the speed order without unpausing, reloads and recovers it. A second reload opens the manual save and a third rechecks the interrupted order. These are simulated patrol times, not measurements of two hours of continuous rendering.

[Before](evidence/tab-recovery/tab-recovery63.jpg) · [Opening at 1280 × 720](evidence/tab-recovery/tab2.jpg) · [Last second at 1152 × 720](evidence/tab-recovery/tab-late.jpg). Chromium restored [10 kn instead of the saved 9 kn](evidence/tab-recovery/opening.json) and [1 kn instead of the saved stop](evidence/tab-recovery/late.json). One independent AI reader identified the two buttons but found identical elapsed times ambiguous. Check the order preview when both times match. Human comprehension, file-origin storage policies and forced termination remain unverified.
