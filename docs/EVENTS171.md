# Recent events · 0.171

Click a timestamped line in the chart sidebar to see the boat’s depth and orders at that second. Tab to the line and press Enter or Space for the same action. Esc closes the log. K opens the log at the current second. The selected time is for review only. The simulation clock stays put while the log is open.

## Why the list changed

In 0.170 a single change of exit produced two identical messages in the right panel. An independent reviewer also found an incident from 02:12 still highlighted at 03:24. Removing the newest history row would have left a gap at 720p and hidden its timestamp. Instead, the chart uses the Watch log timeline for patrol and contact events. A recorded notice no longer needs a second incident strip there. The exterior and compact layouts keep their existing fallback. The pause banner still gives a reason for an automatic stop.

The preview merges earned reports and elapsed expirations with the patrol log. It reads neither hidden positions nor future reports. The list refreshes on clock changes and on new entries, including renewals when the list is full. Selecting a row uses the stored second, including zero. Same-second entries remain distinct and share a depth sample. No changes to save formats or elapsed time.

## Reproduction

Run npm test, npm run build and npm run offline. Then run these commands from the project root.

```sh
BUILD=../Abyss-0.170.0.html OUT=docs/evidence/core171/before node tools/events171.mjs
node tools/events171.mjs
WIDTH=1440 HEIGHT=900 OUT=docs/evidence/core171/large node tools/events171.mjs
RECENT=1 OUT=docs/evidence/core171/seek node tools/seek168.mjs
OUT=docs/evidence/core171/log node tools/log105.mjs
node tools/standalone.js
```

[Before](evidence/core171/before/switched.jpg) · [After](evidence/core171/play/switched.jpg) · [Time review](evidence/core171/play/review.jpg)

This is a scripted comparison in Chromium. No screen reader listening, target Mac frame timing, or blinded competitive test was performed.
