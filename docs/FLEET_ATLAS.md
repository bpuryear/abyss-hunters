# From family register to individual ships

[Production atlas](FLEET_ATLAS.csv) · [Original census and comparison limits](FLEET_EXPANSION.md) · [Integration queue #215](https://github.com/bpuryear/abyss-hunters/issues/215)

## What exists

The [main crossing register](https://github.com/bpuryear/abyss-hunters/blob/4150170a/naval-register.js) has 12 entries. The [art review scorecard](https://github.com/bpuryear/abyss-hunters/blob/14c0bce2/docs/evidence/yard/ships.csv) adds 76 pending entries across #207, #218 and #228. Only ten of the 88 also have a scheduled actor on the review branch. A crossing selection is an AI contact. It says nothing about campaign eligibility or player control.

[The original register](FLEET_REGISTER.csv) includes 250 proposed new families, of which 75 now have crossing art. Thirteen of the other 29 rows also have crossing art. The remainder is eight earlier art families for separate audit, eight legacy roster entries needing dedicated art and 175 new families. That gives **183 candidate builds**. These are research priorities subject to #1 and #215. Build retains encounter selection, game systems and save compatibility.

| Research period | Rows | Crossing art including review | Earlier art | Builds to scope |
|---|---:|---:|---:|---:|
| 1984 and 1987 Cold War studies | 182 | 70 | 8 | 104 |
| 1943 North Atlantic | 29 | 6 | 0 | 23 |
| 1944 Pacific | 45 | 6 | 0 | 39 |
| 1917 Mediterranean | 23 | 6 | 0 | 17 |

## Next decisions

1. Finish #215 verification of the current fleet before distributing a larger runtime pack. Check startup to helm, memory, first-selection stalls and ten class swaps on target hardware. The Cold War selection is still set in 1987. Check each 1984 fit separately with Build before using it in #223.
2. Start research on **04A**, the 1980s Tide, Regent and Hecla families. Resolve RFA Tidespring A75 against its later namesake. Use the Resource sister-ship image as a starting point for Regent's gantries. Establish Hecla's survey finish outside the 1982 medical conversion. Compare each with the existing Rover and Olna models in identical lighting and scale. The first decision is whether a shared deck module preserves the silhouettes.
3. Continue through 04B–04F for support and landing ships. Hold Don until the individual vessel is established. Resolve the service area of Ob and Ivan Rogov. Reserve 05A–05I for northern regional traffic, 06A–06F for the wider 1987 fleet and 07A–07D for the Baltic. Each batch has at most five families.
4. In the other theaters, start 08A with Dithmarschen and the two contrasting 1943 capital ship profiles. Use Tirpitz as the Bismarck-family candidate. Start 09A with North Carolina and Matsu, checking the month first. For 10A compare the 1917 Conte di Cavour profile with Courbet before developing the other Mediterranean studies. Continue in register order through 08E, 09H and 10D. Do not import a later reconstruction into an earlier scene.
5. For each selected family, check at least two dated exterior views, individual identity, theater, month, refit and reuse rights. Record the artistic choices and uncertainties. Make a common-scale Blender profile and a contrasting sister or neighboring class. Export UVs, pivot animation and near and distant states. Review paired gameplay at the same seed, inspect clearances and clock replay, then record per-ship geometry, compressed size, draw count and frame intervals. Keep alternate skins or dated refits attached to their family until a distinct hull is justified.

## How to read the evidence

The original seven columns retain their meaning from #199. Use **stage** for the newer status. **batch** groups remaining work in original wave order. The example field contains 271 named candidates and eight open choices. Seven rows retain a project or series in lieu of a named hull. Don remains unresolved. An example is a research lead, even when a related ship already has game art. The cue describes what to inspect or draw.

- The source column contains 65 family image references, two illustrations, 30 secondary date, name or class records and 182 unresolved leads. A search URL is a starting point. Blank URLs mark missing sources. The corresponding notes identify conversions, sister ships and other limitations. No third-party image is redistributed.
- The date columns add 129 separate name matches to a [secondary data index](https://github.com/BigDaMa/raha/tree/7be1334b8c7bbdac3f47ef514fb3e1e8c5fc181c/supplementaries/knowledge-base). These leads can help reject a later namesake. They cannot establish identity, active service or appearance by themselves. For example, the German SM U-27 record must not be assigned to the Austro-Hungarian boat.
- The model, selection, name, year, length and scheduled columns apply only to entries in the crossing scorecard. The source PR records the original crossing delivery. Follow-up art may be on a later branch.

Run `python3 docs/check_atlas.py` to check this snapshot. Pass the path to the reviewed ships.csv as an optional argument to reconcile every model, actor and crossing entry.
