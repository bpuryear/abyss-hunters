# Norwegian Sea crossing register

[Issue #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Art PR #203](https://github.com/bpuryear/abyss-hunters/pull/203) at [b6a4cd7](https://github.com/bpuryear/abyss-hunters/tree/b6a4cd72f5e39ddeadb2c3a6fc5dce47048b37fe) · [Build integration e9ce77e](https://github.com/bpuryear/abyss-hunters/commit/e9ce77e)

All twelve classes are **selectable crossings** in Coastal drill. One appears per departure as the public **Transit** contact. Sable remains the player boat with its existing Trafalgar exterior. None of these twelve has an ordinary scheduled placement or a player helm in this edition.

## Find a vessel

1. Choose **New patrol → Custom → Coastal drill → Transit vessel**. Leave **Scheduled traffic** selected for the comparison run. Training → Coastal drill bypasses the picker.
2. Open **Advanced**, enter Scenario ID **4**, choose **Review briefing** and **Start**. Pause the live exterior. Open **Stations → Contacts** and select **Transit**. The second line gives the class. Close the desk and check the camera name and length.
3. Press **P** for Photo, compare **Broadside** and **Quarter**, then **Escape**. **Home** returns to Sable. **V** switches to Chart with the default bindings. Save and reload the patrol, return to Exterior and reselect Transit to check identity.
4. Repeat with one named choice, then repeat both runs with Scenario ID **5**. Keep exit, helm and crew choices fixed.

## Class and edition

Each row uses the same source and owners. **Art** owns #203 geometry, materials, rigs and anchors. **Build** owns planner selection, actor mapping, rendering integration, controls and journal compatibility. The playable setting is **1987, Norwegian Sea, Vesterålen, Norway** (region 2). [#199, wave 1](https://github.com/bpuryear/abyss-hunters/blob/087505a5058f8b391ab0ecbb792087065f7a8bed/docs/FLEET_REGISTER.csv) proposes both 1984 and 1987. Its edition notes below identify what still needs historical review. Each ID currently selects one illustrative 1980s model. There is no separate 1984 fit or year switch.

The [runtime register](../naval-register.js) defines the stable model ID, picker wording and approximate visual dimensions. The class name before the nation suffix is the camera name. Prefix the ID with `transit-` for the picker value and opening journal key. The final column gives the East exit's closure duration in game seconds for either test scenario.

| Stable ID | Transit vessel selection | Length × beam (m) | Edition or review limit | Closure (s) |
|---|---|---:|---|---:|
| `losangeles` | Los Angeles · US | 110 × 10 | Early hull proposed, later sail changes deferred | 76 |
| `sturgeon` | Sturgeon · US | 89 × 9.7 | Short hull proposed, sister-ship reference | 72 |
| `swiftsure` | Swiftsure · UK | 82.9 × 9.8 | Compare with Trafalgar at equal scale | 71 |
| `foxtrot` | Foxtrot · USSR | 91.3 × 7.5 | Older profile, check glare against Tango | 72 |
| `tango` | Tango · USSR | 90.2 × 9.1 | High casing, compare with Foxtrot | 72 |
| `oscar` | Oscar I · USSR | 143 × 18.2 | Oscar I label, photograph does not resolve variant | 82 |
| `perry` | Oliver Hazard Perry · US | 135.6 × 13.7 | US short hull proposed, Spanish fit separate | 81 |
| `spruance` | Spruance · US | 171.6 × 16.8 | Period deck profile needs dated confirmation | 88 |
| `type42` | Type 42 · UK | 125 × 14.3 | Sheffield class, short hull with D88 marking | 79 |
| `type22` | Type 22 · UK | 131 × 14.8 | Broadsword class, Batch 1 proposed, F88 marking | 80 |
| `udaloy` | Udaloy I · USSR | 163 × 19.3 | Udaloy I, later sister used for lighting | 86 |
| `sovremenny` | Sovremenny · USSR | 156 × 17.3 | Specific 1984 sister remains unverified | 85 |

The first six appear under **Surfaced submarines**, the remaining six under **Escorts**. See the [Art review and per-class captures](ATLANTIC_TWELVE.md), [source index](evidence/atlantic12/sources.md) and [supplement](evidence/atlantic12/supplement.md). Markings alone do not establish a named ship's presence in this region.

## Scheduled fallback and scope

The fallback is the scenario's existing traffic slot whenever the player leaves the picker on **Scheduled traffic**. [Traffic](../traffic.js) assigns the actor ID independently of the class. [Region lookup](../regions.js) resolves it against the [standard fleet](../fleet-late.js) unless the Coastal drill has an explicit selection.

| Scenario | Actor | Scheduled class | Length × beam (m) | East closed | Reopens |
|---|---|---|---:|---|---|
| 4 | P5 | Invincible | 210 × 28 | 03:22 | 04:57 |
| 5 | P6 | Iowa | 270 × 33 | 02:13 | 03:59 |

For either scenario a selected vessel keeps the actor ID and closure start. The reopening changes with length, using `55 + Math.round(length * 0.19)` seconds. These figures come from [encounter setup](../planner.js) with both defaults and all twelve selections. They describe the simulation. Visual, input and hardware checks require separate evidence.

[Save replay](../single-check.js) reconstructs the selection from the opening key. [The renderer](../ocean.js) uses the selected ID for its model cache and keeps the same class at reduced detail. A missing or wrong selected class is a failure. The scheduled vessel is never an acceptable silent replacement for a named choice.

**Why defer ordinary placement for all twelve?** Each substitution changes the published closure duration in both fixtures. Scheduling it by default could alter a prior patrol's return window. Build needs a versioned ordinary 1987 encounter and a replay comparison before changing the schedule. Art needs dated evidence for the regional fit of each class. Keep [#207](https://github.com/bpuryear/abyss-hunters/pull/207) and its actor substitutions separate until checked against this base.

## First integration checks

[Clipped bow](evidence/crossings-215/clipped.jpg) · [Revised framing](evidence/crossings-215/whole.jpg) · [270 m comparison](evidence/crossings-215/long.jpg) · [Chart after reload](evidence/crossings-215/chart.jpg)

Scenario 4 cropped the scheduled 210 m hull at 1440×900. An independent Astra reviewer confirmed the loss before and approximately 150 px of room after. Build adapted the coastal camera calculation from [Art #123](https://github.com/bpuryear/abyss-hunters/pull/123). The new default coastal distance is at least one hull length. A quarter view brings the near corner closer to the camera. The projection check samples both ends at full beam every three degrees at 1440×900 and 1920×1080. It covers the starting zoom. Deliberate close zoom can crop the subject. Match scale, Sable, sites and the open ocean keep their existing rules.

The chart initially returned to “TRANSIT” after a named selection, even though Contacts and the exterior identified the class. On the revised build the chosen name is clickable on the chart. The two scheduled cases keep “Transit” and show the class in Contacts. The scheduled 270 m exterior remains the simpler existing asset. Coordinate [#117](https://github.com/bpuryear/abyss-hunters/pull/117) with Art before replacing it.

- Run `node --test crossing-identity.test.js naval-register.test.js`. Both scenarios exercise all twelve selections plus the original schedule, 12 seconds of play, saved selection and restored chart hit targets.
- Build with `npm run build && npm run offline`. Run `SEED=4 OUT=results/resume4 node tools/crossing-resume.mjs` and repeat with `SEED=5 OUT=results/resume5`. These [scenario 4](evidence/crossings-215/scenario4.json) and [scenario 5](evidence/crossings-215/scenario5.json) browser runs cover scheduled traffic and Los Angeles. Save at 00:02, reload the paused chart, reselect the exterior, use Home, edit and restore speed, then return to Chart. Check the clock, exact orders and original storage throughout.
- Run `node tools/check-naval.mjs` to compare both detail ranges. The minimum side or top [silhouette intersection over union](evidence/crossings-215/metrics.json) was 99.35% across twelve classes at 2.4 pixels per metre. This does not measure visible popping while moving through the 650 m threshold.
- Run `node tools/sea-trials.mjs` for the scenario 5 camera sequence. [Broadside glare](evidence/crossings-215/glare.jpg) makes the smaller boats harder to distinguish against the waves, especially Sturgeon and Swiftsure. The [quarter view](evidence/crossings-215/quarter.jpg) gives a clearer edge and wake. Art should revisit glare in rough water. The captures cannot prove continuous wake motion.

All twelve [camera sequences](evidence/crossings-215/cameras.txt) passed on the initial integrated build e9ce77e. The independent reviewer found all twelve visible in both Photo angles. The revised build 77164fa repeated the two scheduled and two Los Angeles reload runs, the [drag cancellation checks](evidence/crossings-215/orbit.json) in `tools/orbit-touch.mjs` and 1,436 tests. The starting orbit also changed for Spruance. Its revised framing has projection coverage only. These are Linux Chromium software rendering checks at desktop and laptop sizes.

## Startup comparison

Use `BEFORE=/path/to/cbf4603.html BUILD=dist/Abyss.html node tools/crossing-startup.mjs`. Add `--routed` with a separate OUT directory to repeat with Playwright response delivery. Each run opens a fresh browser and starts timing at navigation. It resumes a scheduled patrol at high detail on the chart, changes the speed order one step and checks that it can be restored. Two calm and two gale runs per build at 1440×900. These timings exclude browser launch, exterior rendering and first model use. The OS file cache may be warm.

| Median of four | Previous | Integrated |
|---|---:|---:|
| Offline bytes | 8,081,529 | 10,861,054 |
| [Loopback](evidence/crossings-215/startup.json) to first speed change | 1,506.5 ms | 1,151.5 ms |
| Loopback JS heap before forced collection | 10.07 MB | 13.20 MB |
| Loopback JS heap after forced collection | 4.710 MB | 4.715 MB |
| [Playwright transfer](evidence/crossings-215/routed.json) to first speed change | 1,374.5 ms | 1,865.5 ms |

The timing results disagree. The offline bundle grew by 34.4% and initial JS heap use rose. Retained JS heap was similar after forced collection. This excludes GPU allocations and browser process memory. Keep native cold startup, repeated swaps, first observation stalls, high-detail frame pacing and M2 performance open before the larger pack. The #207 dry merge conflicts in ocean.js at the coastal camera choice. Reconcile its per-class framing with the scheduled camera check.
