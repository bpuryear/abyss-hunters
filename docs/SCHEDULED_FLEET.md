# Scheduled traffic in Coastal drill

Build integrated the Art team’s [Iowa](IOWA_BATTERY.md) and [Invincible](INVINCIBLE.md) on 8789422a under [#215](https://github.com/bpuryear/abyss-hunters/issues/215). Both use the existing 1987 Norwegian Sea schedule. This changes the appearance of two ships already present. No additions to the class count. Invincible’s deployment is fictional because the real ship was in refit.

Choose **New patrol → Custom → Coastal drill**, keep **Scheduled traffic**, and enter 4 or 5 in Advanced. Press V, then select the Transit row in Contacts. Sable retains the helm. Open Photo with P, exit with Escape and press Home to return to Sable. Both transits remain observation only. The moving fittings are cosmetic.

## Player readings

Each Astra 6.3 reviewer saw one masked pair of full-size Chromium captures at 1440×900 with 120% UI. Both correctly identified Sable as the controlled boat. These were individual judgments of still frames, separate from the interactive replay checks.

| Encounter | Earlier | Integrated | Reading |
| --- | --- | --- | --- |
| 4 · Invincible, 210 m | [Y](evidence/scheduled-fleet/invincible-old.webp) | [X](evidence/scheduled-fleet/invincible-1440.webp) | Preferred X for the aircraft, radar and bridge. The reader called the empty forward rails a gun and wanted more bow and stern separation. |
| 5 · Iowa, 270 m | [X](evidence/scheduled-fleet/iowa-old.webp) | [Y](evidence/scheduled-fleet/iowa-1440.webp) | Preferred Y and recognized a battleship. The earlier silhouette suggested a passenger liner. Motion was hard to read. |

[Wake follow-up #378](https://github.com/bpuryear/abyss-hunters/issues/378) asks Roadmap to assess the focused spray path for these scheduled hulls. An independent geometry check found changes only to these two entries across 40 historical vessels. Model files retain Art’s submitted versions.

## Replay records

| Encounter | Previous 1440×900 | Integrated 1440×900 | Integrated 1920×1080 |
| --- | --- | --- | --- |
| Invincible | [Baseline](evidence/scheduled-fleet/invincible-old.json) | [120%](evidence/scheduled-fleet/invincible-1440.json) | [100%](evidence/scheduled-fleet/invincible-1920.json) |
| Iowa | [Baseline](evidence/scheduled-fleet/iowa-old.json) | [120%](evidence/scheduled-fleet/iowa-1440.json) | [100%](evidence/scheduled-fleet/iowa-1920.json) |

All 1,809 automated tests passed. At 1440×900 the common views matched camera and vessel positions against 8789422a. Both screen sizes produced the original save hashes, correct observation-only names and lengths, one hull draw per ship and a working Home return. The replays checked moving and paused poses of 21 Iowa barrels and three Invincible fittings and restored their saved whole-second poses.

Run `npm run build && npm run offline` and then the commands below. For the 1920×1080 pass replace SCALE=120 with DESKTOP=1 and use another OUT. For the earlier build set BUILD to the 8789422a offline HTML, keep SCALE=120 and omit the rig and close-up flags.

```sh
SCALE=120 BATTERY=1 TWINS=1 CLOSE=1 OUT=results/iowa node tools/iowa-patrol.mjs
SCALE=120 RIG=1 OUT=results/invincible node tools/invincible-patrol.mjs
```

## Resource costs

The offline HTML grew by 54,623 bytes to 11,164,491 bytes. The ocean calls the shared deck animation hook once per visible ship, with the existing simulation time and interpolation. These measurements separate first construction from ongoing animation. Node timings cannot establish browser stall duration, GPU frame rate or native M2 performance.

| Ship | Near triangles before → after | First construction, median elapsed ms | Retained array buffers, bytes | Moving pose median / p95 ms |
| --- | --- | --- | --- | --- |
| [Invincible](evidence/scheduled-fleet/invincible-pose.json) | 10,624 → 17,072 | 56.2 → 81.4 | 1,147,408 → 1,904,560 | 0.020 / 0.045 |
| [Iowa](evidence/scheduled-fleet/iowa-pose.json) | 5,864 → 19,936 | 37.1 → 98.6 | 633,328 → 2,574,016 | 0.186 / 0.279 |

[Before](evidence/scheduled-fleet/first-before.json) and [after](evidence/scheduled-fleet/first-after.json) use five fresh Node 24 processes per vessel, with the browser and test suite stopped. Run `node tools/fleet-first-use.mjs` and repeat with the earlier checkout path as its argument. Use the same dependencies and vessel specs. This measures historical() after imports and the change in array buffer bytes after collection. It excludes textures, other JS heap use and GPU allocations. First construction is synchronous and cached in ocean.js. The higher initial cost is a potential first-view hitch. Check cold selection on the target computer before expanding the pack.

For ongoing updates run `node tools/iowa-bench.mjs` and `node tools/invincible-bench.mjs`. Times shown are per-frame costs within 60 batches of 24. At close range the two ships mark 424,368 and 64,224 bytes respectively for upload per moving frame. Both settle to zero updates when paused or distant. Actual upload time is unknown.
