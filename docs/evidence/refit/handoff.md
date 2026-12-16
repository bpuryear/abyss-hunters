## Which exteriors change

At [#218, d35b8c4a](https://github.com/bpuryear/abyss-hunters/tree/d35b8c4a), `regions.js` resolves a matching custom departure before looking up the scheduled P5–P9 slot. A shared slot alone does not establish a duplicate. Compare the year, roster name, model ID and scene with Scheduled traffic selected.

**Superseded in the stack.** [#207](https://github.com/bpuryear/abyss-hunters/pull/207) replaces the generic `historical()` exterior with `navalModel()` for these ten stock actors only. Keep the actors, their public names and the shared fallback renderer.

| Year | Scheduled actor → model |
| --- | --- |
| 1917 | C04 → `u27`, C05 → `gaa`, C06 → `huszar`, P7 → `sloop` |
| 1943 | C04 → `viic`, C06 → `z36`, P6 → `flower` |
| 1944 | C04 → `b1`, P5 → `essex`, P8 → `cimarron` |

**Deferred for separate review.** None of these seven proposed 1987 Norwegian Sea exteriors is superseded by the 63. The stock rows in `fleet-late.js` still use `historical()` without register IDs. Art should compare each scheduled scene before retiring any asset. Build should integrate the common distance and pennant updates once.

| Art pass | Scheduled actor and identity | Boundary |
| --- | --- | --- |
| [#100](https://github.com/bpuryear/abyss-hunters/pull/100) | C04 Victor III, C05 Boris Chilikin, P7 Fort Grange, P9 Oberon | Haldor and Kestrel remain tool studies outside the roster. |
| [#107](https://github.com/bpuryear/abyss-hunters/pull/107) | P5 Invincible, C06 Krivak I | A custom carrier in P5 leaves scheduled Invincible intact. |
| [#117](https://github.com/bpuryear/abyss-hunters/pull/117) | P6 Iowa, 270 × 33 m | Keep the 1944 Pacific P6 Iowa class, 270.4 × 33 m, separate. |

**Independent work.** [#112](https://github.com/bpuryear/abyss-hunters/pull/112) changes player hull wear. Art should compare clean and marked rigs after integration. [#123](https://github.com/bpuryear/abyss-hunters/pull/123) still covers long stock coastal contacts such as Iowa. Build should check both ends during a drag and chart return while preserving the distinct Transit, Deck detail and Match scale views. Keep #97 wildlife separate. Port #122’s drill separately into the current planner.

## Integration and anchor requests

Follow the [roadmap order](https://github.com/bpuryear/abyss-hunters/issues/1#issuecomment-7775560141). Land #203 first, confirm #207’s base, then reassess #218 against the integrated 38. Art owns geometry, materials, rigs, anchors and asset PRs. After helm work, agree on one Build integrator for `ocean.js` and `main.js`. Build owns compatibility, planner, encounters, saves and controls. Keep the merged #205 status import once and preserve #213’s drag cancellation across views.

- **Deck detail.** Only #218’s 25 records carry a pennant pin. For any of the first 38 receiving Deck detail, request a verified local pin and cloth clearance check from Art. Keep ordinary framing on unpinned models.
- **Playable rigs.** No new playable boat here. Keep Sable’s [four existing rigs](../../MAST_ART.md), including the separate player versions of E class, T class and Gato. Before making any crossing boat playable, request a movable mast and named `MastLens` from Art for [#73](https://github.com/bpuryear/abyss-hunters/issues/73), with local axes, metre scale, stowed and raised transforms and paired side and waterline views at both limits. Build connects the camera and station state.
