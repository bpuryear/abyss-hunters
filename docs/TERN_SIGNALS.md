# Tern’s wartime silhouette

[Independent passage](ESCORT.md) · [Original Krivak](KRIVAK.md) · [Art #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Fleet #397](https://github.com/bpuryear/abyss-hunters/issues/397)

![Project 1135 in the wartime observer after arrival](evidence/tern-signals/high-revised.jpg)

[High arrival film](evidence/tern-signals/high.mp4) · [Economy arrival film](evidence/tern-signals/economy.mp4) · [Normal distance](evidence/tern-signals/arrival.jpg) · [High before](evidence/tern-signals/high-original.jpg) · [Economy before](evidence/tern-signals/economy-original.jpg) · [Economy after](evidence/tern-signals/economy-revised.jpg)

## What the captain sees

On 18 June 1984, Reid’s Intercept Kelda departure uses the Norwegian Sea C06 model, a 123 m Project 1135 Krivak I. The same slot still serves the 1987 Coastal drill. The revised high sides run past the funnel, dropping towards the two stepped stern mounts. Look along either side for four closed tube ends, a boat and then the black uptake. The earlier model placed the funnel ahead of the boats and omitted both banks. The rocket clusters by the bridge are anti-submarine fittings. These references do not justify adding exposed close-in autocannons.

| Photographic evidence | Interpretation |
| --- | --- |
| [Deyatelnyy, March 1982](https://commons.wikimedia.org/wiki/File:Deyatel%27nyy1982.jpg) and [October 1985](https://commons.wikimedia.org/wiki/File:Deyatel%27nyy1985.jpg) | The same hull brackets the campaign. High sides, paired unequal antenna faces, launch and uptake placement, aft dish above the dark cap. |
| [Razumnyy, April 1985](https://commons.wikimedia.org/wiki/File:Razumnyy1985.jpg) and [Retivyy, December 1985](https://commons.wikimedia.org/wiki/File:Retivyy1985.jpg) | Four parallel tubes per side, working space amidships and broad round aft cover ahead of the upper twin. |
| [Bezzavetnyy, February 1988](https://commons.wikimedia.org/wiki/File:USS_Yorktown_collision.jpg) | Later close view of pale lamp rims around dark faces. The shutter count, pivots and handgrips are artistic estimates. |

This represents a mid-1980s class fit. Pennant 713 and the precise June 1984 equipment remain unverified. No change to displacement, speed, contacts, eligibility, weapons, damage rules or orders.

## Disagreement and revision

A masked reviewer using the [Cold Waters visual study](COLD_VISUALS.md) preferred the earlier profile 8/10 to 6/10. The large space behind the bridge looked empty. Both versions scored 7 on detail and 8 on atmosphere. A second masked reader with period photographs preferred the new equipment order in both views and flagged the flat exhaust. We kept the photo-supported order, added a tapered ventilated enclosure between the tube banks and replaced the shallow exhaust rings with a recessed throat. The first scores predate those changes. The available competitor port illustration cannot establish gameplay parity.

[Amidships](evidence/tern-signals/amidships.jpg) · [Lamp](evidence/tern-signals/shutter.jpg) · [Dusk demonstration](evidence/tern-signals/dusk.jpg). The game retains ambient motion on both twin mounts, four rifles, the screen and the pennant. **The separate inspection viewer demonstrates the lamp motion and light.** Both lamps remain dark and parked in normal patrols. Distant detail drops shutter slats and handles. The banks, antenna faces and aft cover are fixed. The forward casing still looks flat, rigging fades in Economy and the wake is weak.

## Build handoff

The sixth, optional argument of `animateDeck(time,speed,storm,near,loss,lights)` is a port then starboard pair of absolute `{yaw,pitch}` angles in radians. The same pair may be supplied as the second argument of the existing manual `poseBattery` hook. Use a single writer. The yoke turns around hull +Y. Positive pitch about its local X lifts the forward-facing drum. Hull space uses metres with +X starboard and −Z forward.

`userData.lamps[i].origin` follows the centre of the front rim, and `direction` follows its optical axis. Both are hull-local vectors. Apply the ship transform after wave motion. An interrupted cue may hold by repeating its sample. Omission, either loss level, Economy or ≥900 m parks the lamps. Supply the current sample to resume. Build owns the public event and any renderer effects. No private target data enters the model.

The Blender bench take adds two forks and two drums to the existing seven moving parts. The 12 s export and game agreed to under 0.005 mm across 289 samples, with maximum normal error 0.000134 and identical paint. Blender checked all 289 poses against the fixed hull and unrelated moving parts. Intended parent joints are excluded. The cloth remains static in the export. [Recovery checks](evidence/tern-signals/recovery.json) still show the earlier abrupt reset, up to 8.68 m at the screen.

## Measurements

[Control at acac2558](evidence/tern-signals/baseline.json) · [Revised](evidence/tern-signals/trial.json) · [Five alternating CPU runs](evidence/tern-signals/timing.json)

| Measure | Control | Revision |
| --- | ---: | ---: |
| Draws per ship | 1 | 1 |
| High triangles | 17,320 | 17,802 |
| Economy triangles | 11,294 | 11,840 |
| Geometry bytes | 1,870,560 | 1,922,616 |
| Near dirty bytes per ambient frame | 316,800 | 316,800 |
| Median pose work, µs | 46.63 | 56.61 |
| p95 pose work, µs | 52.45 | 66.85 |

The extra detail costs 52,056 bytes and about 10 µs per near pose at median. Each CPU run used 1,440 samples in batches of 24. Paused and distant steady states uploaded zero bytes. The films use software rendering and a controlled clock. Native GPU timing remains open.

The muted 1440 × 900 replay starts at 08:21 elapsed after four Sonar orders. Select Tern in Contacts and open the exterior. The group arrives at 06:08:25 UTC. Both qualities recorded one arrival, restored the actor and matched the control’s journal bytes. Position matched at all seven samples per quality. The largest camera difference was below 0.000001 m. The clips show four seconds of play and a half-second hold on the arrival, downscaled to 864 × 540. Each replay also checks the elevated quarter view after reload.

```sh
npm test
npm run build
npm run offline
CLIP=1 node tools/tern-passage.mjs
node tools/krivak-bench.mjs
node tools/tern-transition.mjs
KIT=1 node tools/krivak-export.mjs results/tern
blender -b results/tern/Krivak-1987.blend --python-exit-code 1 -P tools/krivak-clearance.py
```

Use Node 24, Blender 4.3.2, Chromium at /usr/bin/chromium or set CHROME, and ffmpeg for CLIP. All 14 focused tests passed. The full run passed 1,912 of 1,914. Both Moss hold assertions also failed with unchanged acac2558 sources.
