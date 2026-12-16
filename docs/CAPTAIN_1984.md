# A first departure in 1984

[Campaign #223](https://github.com/bpuryear/abyss-hunters/issues/223) · [Chart and port #5](https://github.com/bpuryear/abyss-hunters/issues/5) · [Continuity #6](https://github.com/bpuryear/abyss-hunters/issues/6)

Choose **New campaign**, [name the commanding officer](evidence/captain-1984/name.jpg) and compare [Ferry request](evidence/captain-1984/preview-ferry.jpg) with [Free patrol](evidence/captain-1984/preview-free.jpg). The first playable service is the Royal Navy. HMS Sable uses the existing Trafalgar artwork and Norwegian Sea setting in a fictional 1984 conflict. The departure chart is schematic. Faslane is the home port and the voyage starts at sea.

Previewing orders leaves the campaign untouched. Sailing saves the departure and opens the [paused chart](evidence/captain-1984/departure.jpg). Press Esc for **Save patrol**. [Continue campaign](evidence/captain-1984/continue.jpg) restores the named captain and the same mechanical state. Single patrol and Operations use their own saves.

## Evidence

- [Four browser runs](evidence/captain-1984/departure.json) covered both choices at 1440×900 with 120% text and 1920×1080 with 100% text. Each changed speed, advanced five seconds, saved, reloaded and checked Orders, appointment, date, boat and public event IDs. The separate 08:52 Bergen save remained byte-identical.
- [Transfer run](evidence/captain-1984/transfer.json) used the helm and time compression. At [07:30 elapsed](evidence/captain-1984/approach.jpg) the boat was still 405 m away. [One second later](evidence/captain-1984/transfer.jpg) passengers were aboard. The [restored Watch](evidence/captain-1984/restored-watch.jpg) recorded one transfer. Comparing UTC and elapsed time had confused a reviewer, so the helm now counts down and Orders labels route times.
- An independent Astra agent using screenshots, mouse and keyboard at 1440×900 saved and continued a free patrol on the first try. The tester guessed Esc. The departure briefing now names that key. No human usability claim.
- At identical elapsed time, reaching the rendezvous credits Sable even on free patrol. Without intervention Lark covers if available. With no responder the request stays unresolved. The same storm occurs at 06:20 UTC. The alternate availability case is a simulation control. There is no player toggle.
- A replay test passed 7,199 to 7,201 seconds through save and reload, preserving the reports once each. The standalone two-hour rule still applies to its own mode. No two-real-hour soak or target Mac test has been completed.

Run `npm test`, `npm run build`, `npm run offline`, `node tools/captain-first.mjs` and `node tools/captain-transfer.mjs`. The browser tests used software Chromium on Linux with controlled time.

## Remaining campaign work

This increment covers departure and at-sea recovery only. After return the title restores the last at-sea save. Port settlement, a changed sailing, a playable second departure, additional navies, career progression and conflict resolution remain open. The present storm is a public report with no port access change yet. Morrow is a chart rendezvous with no separate 3D vessel. The replay loader currently supports the first 24 simulated hours of a patrol. Long replay cost, cross-tab concurrency and a backup slot need further verification.
