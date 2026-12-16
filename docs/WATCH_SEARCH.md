# Find an earlier Watch report

Build owns Watch for [#102](https://github.com/bpuryear/abyss-hunters/issues/102). Press K and then / or click Find report. Type part of a name, a source such as Visual, or a time. Combine terms in any order. Results stay newest first. Enter reviews the first match. Tab moves through individual results. Esc clears the search within Watch, and Latest clears it and returns the depth record to the live sample. Closing Watch discards the query.

Only the retained report lines and their displayed timestamps are searchable. The search never reads hidden contacts. A linked earlier schedule change stays attached to its delivery and does not become a separate report.

## Finding the first Skeld entry at 03:24

[Original](evidence/watch-search/before.jpg) · [Name search](evidence/watch-search/1152-name.jpg) · [Time search](evidence/watch-search/1152-oldest.jpg) · [Empty results](evidence/watch-search/1152-none.jpg)

[Before](evidence/watch-search/before.json) and [after](evidence/watch-search/after.json) used the same [public patrol](CROSSING_WATCH.md) in Linux Chromium at 1152×720 then 1440×900. With the 908fbd9 build the forward keyboard path from the time slider took 11 Tabs and Enter. On the revised build, / followed by 00:12 and Enter reaches the report directly when the timestamp is known. Searching Skeld instead shows both reports and the intervening expiry. These are automated paths, without human task-time or preference measurements.

An independent Astra reviewer spotted the first candidate moving the search box when fewer rows matched. The list now keeps its opening height while filtering. Across eight captures per size the input stayed at y=362.06 and y=389.06 CSS px respectively. Another reader identified that newest-first ordering was unclear while typing. The filtered footer now states the order and how to clear the query. The panel still covers part of the chart and can be moved or expanded.

## Replay

Run `npm ci`, `npm test`, `npm run build` and `npm run offline`. Use a separate OUT directory for each browser script. The test reports include the SHA-256 of the standalone game.

- `BUILD=/path/to/908fbd9.html OUT=results/search-before node tools/watch-search.mjs --baseline` checks the original path.
- `OUT=results/search-after node tools/watch-search.mjs` checks five Visual reports, mixed case, no matches, shortcut isolation, clearing from the field and a result, focus, helm, rate and the manual journal.
- `OUT=results/search-pair node tools/watch-pair.mjs` checks the two 00:36 reports and their filtered count.
- `OUT=results/search-earlier node tools/earlier212.mjs` checks [the linked change](evidence/watch-search/earlier.json) at 119:59.
- `OUT=results/search-crew node tools/crewdesk108.mjs` checks the held crew record and clipping. `OUT=results/search-route node tools/crossing-watch.mjs` checks the camera and Watch return path.
