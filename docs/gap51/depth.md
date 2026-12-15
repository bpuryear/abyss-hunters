# Did the boat do what I asked?

**Sable was still at 55 m when the order read 25 m. She reached 25 m thirty seconds later.** In the [previous log](../evidence/core106/before/external-log.jpg) the captain could see a change in depth but had to guess its purpose. The [new log](../evidence/core106/release/external-log.jpg) puts the request and the response on the same time axis.

## What the reference games suggest

The [Cold Waters review](cold-waters.md) shows station tabs leaving the horizon visible. The [Sea Power review](sea-power.md) shows a map that can change size alongside contextual details. See the [interface study](interface.md) for sources and page numbers. We borrowed the principle of keeping the world in sight. Abyss still suspends play during inspection. Sea Power’s accessible time controls remain a meaningful difference.

## Try the comparison

Choose Plan battle → Convoy crossing → Bergen → Auto → Outer reach, encounter 1987. Set 70 m at departure. Advance with N to 01:00. Set 25 m and zero speed. Advance to 03:00. Press **K** and select **01:15**.

- The scene stays at 03:00 and 25 m. Only the readings in the log move. The dashed gold line is the order and solid green is actual depth.
- **First sample** jumps to 01:01. The journal samples before each second’s inputs, so the change made at 01:00 first appears one second later. Repeated orders at the same depth appear as one interval.
- **Reached** jumps to 01:45, the first matching whole metre in this interval. A superseding order or the end of the available record can leave the earlier order unfulfilled.
- Move the panel to the [left](../evidence/core106/wide/side.jpg) to uncover the bow or [expand](../evidence/core106/wide/wide.jpg) to read longer reports. The selected time stays put. See [watch history](history.md) for report retention.

## What changed at 1280 × 720

| Canvas | 0.105 covered | 0.106 covered |
|---|---:|---:|
| Chart | [75.10%](../evidence/core106/before/chart-log.jpg) | [18.65%](../evidence/core106/release/chart-log.jpg) |
| Exterior | [62.03%](../evidence/core106/before/external-log.jpg) | [37.19%](../evidence/core106/release/external-log.jpg) |

The [baseline](../evidence/core106/before/review.json) and [revision](../evidence/core106/release/review.json) use identical closed-log images for each camera. Percentages measure the intersection of the dialog and canvas rectangles. Other instruments still cover some of the view. The revised backdrop removes blur. The [1920 × 1080 run](../evidence/core106/wide/review.json) also checked jumping between readings, moving the panel, expanding and closing.

Two independent agent readers saw anonymized A and B stills in opposite orders. Both preferred B (0.106) and read all five values correctly. Both could estimate the current depth in A but could not verify what was ordered or when it was met. Both flagged B covering the depth controls and part of the boat. This tests two Abyss layouts with different information available. Human comprehension, live interaction and competitive preference remain unmeasured.

The [timing run](../evidence/core106/trace.json) measured SVG string generation on Linux for 1,321 synthetic samples. Across 200 calls per layout the compact median was 99 microseconds and the wide median 117. The slowest calls took 10.4 and 20.7 milliseconds respectively. Browser layout, GPU work and Mac frame rate remain unmeasured.

## What deserves the next build?

1. **Give the captain a reason to revise a plan.** In [Pilot slots](slots.md) the larger displayed margin won every held-out case. Preserve those runs as a control. Try two identical departures with a later public change to a ship’s schedule in one. Compare staying committed, always switching and responding to the update. Require cases where each fixed choice loses and where a player can explain why from the journal.
2. **Test the cost of stopping time.** Ask first-time players to find the first matching depth and return to the same view. Record wrong readings, missed reports and unintended clock changes. Compare a small live readout against the held log before adding another station.
3. **Prove the change survives real play.** Repeat the same passage with saves, a long voyage and high detail on the target M2. Compare equivalent tasks in actual reference builds before claiming parity. Keep campaign expansion behind the [encounter tests](roadmap.md).
