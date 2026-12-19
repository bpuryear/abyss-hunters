# Escort and scheduled deck controls

Art baseline for [#215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397) at [95ef07f6](https://github.com/bpuryear/abyss-hunters/tree/95ef07f6857e259f259ae61baf96418a741914fd), before the flight station changes. Art owns meshes, pivots, motion and anchors. Build owns eligibility, public events, renderer, saves and camera.

See [flight stations](FLIGHT_STATIONS.md) for the subsequent art controls, verification and remaining work.

## Which ships load

**Intercept Kelda uses the 1984 calendar and the 1987 models.** [Career startup](../captain-patrol.js) (#355, `7cf825c7`) selects `ocean207-2`. [Region 2](../regions.js) supplies the year and [fleet slots](../fleet-late.js). [Ocean](../ocean.js) calls `periodModel → patrolContact` in [historical.js](../historical.js). The nonregional `escort()` path is bypassed. There is no separate 1984 fit here. Build must decide wartime eligibility before assigning a flight.

In a fresh `startCareerPatrol('raider', false, 7)`, order Sonar at 00:00 and 00:12. [Public contacts](../watch-view.js) include C05 at 00:12 and C06 at 00:24. Repeating Sonar every 12 s reveals C06 at 00:12 on seed 8 and 00:36 on seed 10. Seed 10 also schedules P6. For quiet controls use **Custom → Coastal drill → Scheduled traffic**, Advanced encounter 4 or 5, then exterior Contacts. Keep Sable at the helm.

| Actor and fixture | Source head → integrated SHA | Existing patrol evidence |
| --- | --- | --- |
| C05 Kelda · Boris Chilikin, 162 × 21 m · Intercept | Generic tanker. History stops at shallow boundary `82e3455a`. Original PR and merge unknown. | [Kelda engagement](CAMERA_COMBAT.md#when-sable-is-hit) · [interruption film](evidence/event-helm/interruption.mp4) covers Sable’s breach |
| C06 Tern · Krivak I, 123 × 14 m · Intercept and drill 4 | #379 `8a6df4f4` → `df162299` | [Drill replay and pose measurements](KRIVAK.md#integration-on-the-wartime-helm). No dedicated Tern film checked in. |
| P5 Transit · Invincible, 210 × 28 m · drill 4 | #376 `5701b810` → `3633b824` | [High](evidence/transit-motion/Invincible-beam-high.mp4) · [Economy](evidence/transit-motion/Invincible-beam-economy-cruise.mp4) |
| P6 Transit · Iowa, 270 × 33 m · drill 5 | #369 `2e122a4d` → `39f8fb7b` | [High](evidence/transit-motion/Iowa-beam-high.mp4) · [Economy](evidence/transit-motion/Iowa-beam-economy-cruise.mp4) |

#380 `1e89d5f7` → `73d84e6a` changed construction for both transits. The beam films compare ship motion. Matched close footage and a wartime interrupted deck action remain open.

## Runtime register

All three animated models use one hull draw each. Hull space is metres, −Z forward, +Y up, +X starboard. Angles are radians. [Battery transforms](../models/iowa-motion.js) apply local X pitch under Y yaw. Positive pitch raises forward tubes, negative raises aft-facing bind geometry.

**Ambient only** applies to every moving row. Ocean calls `userData.animateDeck(time, speed, storm, near, loss)` on visible contacts, using patrol seconds plus interpolation. Near means camera distance below 900 m outside Economy. Pause holds phase. Either loss level selects the authored time-zero pose. Economy or ≥900 m also selects zero and hides fine detail and cloth. Returning healthy and near samples current time. Expect a snap, including [up to 8.68 m on Tern’s screen](evidence/krivak/transitions.json). No event interrupt, blend, firing, tracking or independent damaged action exists. A direct battery pose lasts until the next deck update.

| Component | Hook, driver and limit |
| --- | --- |
| [Tern](../models/krivak.js) upper and lower stern twins | `poseBattery(krivakPose(t))` takes both houses plus the screen. Entries 0–1 yaw ±0.36 over 12 s with two independent pitches each. Bow covers and rocket clusters stay fixed. |
| Tern radar | Entry 2, `screen`, turns about Y every 6 s. Include it when posing the guns. No radar returns. |
| [Iowa](../models/capital-deck.js) three main houses and nine rifles | `poseBattery(batteryPose(t), secondaryPose(t))`, 24 s. Three pitches per house. Two houses face forward and one aft. |
| Iowa six twins and twelve rifles | Second argument, port then starboard, three houses each. Two pitches per house. Omission parks all twins at time zero. Directors stay fixed. |
| [Invincible island](../models/invincible-island.js) | `aerials` supplies ForeScreen and MastheadScanner pivots. `spinAerials` uses `sweep` for Y revolutions every 6 and 4 s respectively. |
| Invincible empty DeckRails | `launcher` shares that update. Y oscillates ±0.18 over 12 s. Elevation fixed, no missile. |
| All three [pennants](../models/deck-pennant.js) | `pennantMotion` deforms cloth aft of its tie using time, speed and local storm. Visible but frozen at phase zero on near loss. |

**Unavailable at this baseline.** Kelda’s transfer frames, piping and catwalk are fixed through every condition and distance. None of these four hulls exposes a screw drive, moving shadow control or flight anchor. Tern has no deck aircraft. Keep cargo handling separate.

[Invincible](../models/invincible.js) stores `craft` pivots and vertex ranges only. All three remain parked through interruption and damage, with fine parts omitted at distance. Under [#60](https://github.com/bpuryear/abyss-hunters/issues/60), Art must supply independent poses, occupancy and matching contact shading before Build can transfer a single aircraft to flight.

| Parked piece · deck X, Z | Missing motion and attachment |
| --- | --- |
| Rescue · 8.7, 43 | Folded blades, fixed rotor and gear. Chocks and shade are in [flight-deck.js](../models/flight-deck.js), outside the aircraft ranges. |
| Tractor · 8.7, 31.9 | No wheel or tow control. Separate deck shade. |
| Harrier · 8.42, 77 | Fixed gear and surfaces. [Tyre patches](../models/sea-harrier.js) travel with its geometry. |

## Verification and pending branches

At baseline, `node --test invincible.test.js krivak.test.js iowa-battery.test.js` passed 11 tests. Direct patrol model probes at speed 10 and storm 0.2 compared position buffers at 0 and 2 s. All three moved, returned byte-for-byte to zero at distance and at losses 1 and 2, then recovered the 2 s pose. These are geometry checks. Separate Blender and GLB reports cover [Tern](KRIVAK.md), [Iowa](IOWA_BATTERY.md) and [Invincible](INVINCIBLE.md). Exported cloth is static. Rescue, Tractor and Harrier are separate meshes in export only.

GitHub reported these heads **open** at review. Arrows indicate parent → child. None supplies a baseline control.

- From main, #386 `416e371f` refits 1987 Kelda and #387 `a6b8ec66` covers Fort Grange. #388 `1be76b24` (1944 Matsu) → #392 `615e9817` (1943 Dithmarschen) belongs to different eras.
- From main, #390 `f385099b` (four Iowa Phalanx mounts) → #391 `993611f8` (closed galleries). Retest the batteries and keep the galleries closed.
- From main, #394 `1a5e9f3b` (Soviet destroyers) → #396 `71f0e677` (Perry and Spruance). Then #398 `0a05159a` covers British escorts. Check these variants separately before assigning any event.
