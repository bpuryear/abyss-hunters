# Invincible flight stations

[The Escort and scheduled rigs](ESCORT_RIGS.md) · [Carrier fit](INVINCIBLE.md) · [Art handoff #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Flight #60](https://github.com/bpuryear/abyss-hunters/issues/60) · [Fleet #397](https://github.com/bpuryear/abyss-hunters/issues/397)

The 1987 P5 transit still passes quietly. Start Custom → Coastal drill → Scheduled traffic → Advanced encounter 4. Select Transit in exterior Contacts and orbit above the starboard quarter. Look for the paired nose wheels and grey winch above the orange rescue door. Home returns to Sable.

**The hover below is a staged rig check in the game.** An external test directs one aircraft in a paused patrol. No launch order, hostile status, flight event or new journal entry ships here. Build owns the roster, wartime eligibility, interruption, damage, sound, wash, moving shadows, recovery and replay. The [1984 calendar](ESCORT_RIGS.md) alone cannot authorize this imagined deployment.

![Staged hover above the vacated starboard spot](evidence/flight-stations/high-staged-lift.webp)

[Previous build](evidence/flight-stations/high-baseline-close.webp) · [Normal distance](evidence/flight-stations/high-staged-normal.webp) · [Parked](evidence/flight-stations/high-staged-close.webp) · [Interrupted fold](evidence/flight-stations/high-staged-interrupted.webp) · [Open](evidence/flight-stations/high-staged-open.webp) · [Unavailable](evidence/flight-stations/high-staged-empty.webp) · [Returned](evidence/flight-stations/high-staged-returned.webp) · [Economy parked](evidence/flight-stations/economy-staged-close.webp) · [Economy lift](evidence/flight-stations/economy-staged-lift.webp)

## Art review

[HMS Cardiff’s Lynx 335 in rescue practice, March 1982](https://commons.wikimedia.org/wiki/File:Lynx_335_HMS_Cardiff_March_1982.jpg) informed the starboard winch, bracing, nose and paired tyres. A [second view](https://commons.wikimedia.org/wiki/File:Lynx_335.jpg) shows the nose fitting and wipers. Its capture date is uncertain. Orange 07 is fictional. The photos establish neither its paint nor its assignment to Invincible.

[First inspection](evidence/flight-stations/before.jpg) · [Revised inspection](evidence/flight-stations/after.jpg). These are standalone renders with their own lighting. The first critic scored flight credibility 4/10 for slow rotation and a mirrored return. The inspection loop now reverses bank and pitch and shows blade trails. A blind still reader picked the revised model both airborne (8.5 vs 7) and open on deck (8 vs 7), citing the hoist and cockpit. Yellow trails crossing the door remained distracting. Their opacity was reduced after scoring. The stowed winch has no cable animation.

An independent reader reviewed patrol stills against the [Cold Waters composition study](COLD_VISUALS.md). No matched competitor gameplay was available. Internal recognition scores follow.

| Subject | High normal / close | Economy close | Remaining weakness |
| --- | --- | --- | --- |
| Carrier, 210 m | 8 / 8 | 7 | Funnels and ramp read clearly. The island looks boxy and uniformly blue. |
| Rescue | 7 / 8 | 6 | Orange carries well. At [12 m](evidence/flight-stations/low-lift.jpg) the wheels overlap a stripe. The 20 m shot clears it. No airborne shadow in patrol. |
| Tractor and cart | 3 / 6 | 4 | Collapses into yellow blocks at distance. |
| Harrier | 6 / outside frame | outside frame | Roughly 40 px at normal distance. The variant needs closer inspection. |

## Hull-space controls

The parked assembly remains one draw. Always splitting the three craft would add draws to every transit. A lazy index omits empty stations and their contact patches, including the helicopter chocks. The index changes on occupancy transitions only. Returning all three restores the original nonindexed path. The separate moving mesh is requested once per actor and reused.

| Station | Pivot x, y, z in metres | Baked yaw | Limits |
| --- | --- | --- | --- |
| Rescue | 8.7, 14.6, 43 | 0 | Four folding hinges, rotating head, tail rotor at near detail. Gear fixed. |
| Harrier | 8.42, 14.6, 77 | −0.03 rad | Rigid airframe. Gear and control surfaces fixed. |
| Tractor | 8.7, 14.6, 31.9 | 0 | Rigid with cart. No tow joint or wheel animation. |

Bow −Z, starboard +X, up +Y. Each entry in `ship.userData.craft` carries its pivot, yaw, half-open corner ranges and separate contacts. The detached mesh starts at the pivot with identity rotation. Subtract baked yaw from the desired heading. Keep it parented to the hull through deck movement. Preserve the world transform when releasing it to the scene.

```js
const deck = ship.userData
const aircraft = deck.deckPiece('Rescue')
deck.setParked('Rescue', false)
ship.add(aircraft)
aircraft.userData.detail(near)
aircraft.userData.poseRotors(openFraction, phaseRadians)
```

Supply absolute samples from public event progress. Open at zero phase, then spin. Stop before folding. Hold the sample when interrupted. On return, remove the separate mesh and restore parking in the same update. For loss or absence remove it and leave parking false. Reset occupancy when recycling hulls. Dispose the detached geometry and material at retirement. No host event automatically calls these controls. Ambient aerials, launcher and cloth retain their own driver.

## Evidence

[Patrol report](evidence/flight-stations/patrol.json) covers six offline runs at 1440 × 900, with a 480 px Economy renderer. Both tiers matched the previous camera, subject and save journal. Each staged close frame returned byte-for-byte after vacancy, including the 114 High or 78 Economy deck-contact triangles. Home, quit, reload and reselect passed. Hashes refer to original PNGs. The linked WebPs are compressed copies. Pixel comparisons across different sessions can vary.

Blender 4.3.2 exported both parked and flight takes. Reloading the GLB and comparing 289 frames against the game gave a worst flight position error of 0.034 mm, normal error below 0.000158 and zero paint error. Four main blades cleared one another, the tail rotor, airframe, hull and other craft over 577 sampled poses. The tail shaft interface is excluded. These are sampled clearances. Cloth stays static in Blender. The 12 s flight take exercises hinges and spin on deck. The independent 16 s inspection loop also moves the airframe.

### Cost and reproduction

[Run 1](evidence/flight-stations/perf.json) · [Run 2](evidence/flight-stations/perf2.json) · [Run 3](evidence/flight-stations/perf3.json). Chromium 156, SwiftShader, single ship at 384 × 216, synchronous one-pixel readback. Each run has 12 warmups and 60 samples per case. Numbers below are medians of the three per-run statistics. The native probe rejected SwiftShader. Whole-game and hardware frame times remain unknown.

| Detail / state | Draws | Triangles | Upload B/frame | Median / p95 ms |
| --- | ---: | ---: | ---: | ---: |
| High base | 1 | 17,072 | 64,224 | 2.60 / 3.3 |
| High parked | 1 | 17,604 | 64,224 | 2.90 / 5.0 |
| High vacant | 1 | 14,406 | 64,224 | 2.30 / 2.8 |
| High spinning | 2 | 17,490 | 97,632 | 2.70 / 3.8 |
| Economy base | 1 | 11,849 | 0 | 2.15 / 2.9 |
| Economy parked | 1 | 11,849 | 0 | 2.10 / 3.5 |
| Economy vacant | 1 | 10,379 | 0 | 2.10 / 2.8 |
| Economy spinning | 2 | 11,771 | 33,408 | 2.15 / 3.7 |

High parked regressed 0.30 ms at median and 1.7 ms at p95. The 532 extra near triangles cost 57,456 bytes of geometry. A detached helicopter plus index adds 438,696 bytes of geometry over parked, excluding CPU rest arrays. Keep the independent piece out of idle patrols. Economy still updates hidden tail vertices when the external driver requests spin.

Use Node 24 and Chromium at /usr/bin/chromium or set CHROME. Set BASE to a 95ef07f6 offline HTML for comparison. NATIVE=1 on the benchmark rejects known software devices. Confirm the reported adapter before drawing hardware conclusions.

```sh
npm test
npm run build
npm run offline
node tools/flight-stations.mjs
node tools/flight-cost.mjs
node tools/invincible-export.mjs results/carrier --flight
blender -b results/carrier/Invincible-Flight.blend --python-exit-code 1 -P tools/invincible-clearance.py
```

All 15 targeted tests passed. The full suite passed 1,903 of 1,904 tests with the evidence fixtures present. The Moss clear-East estimate assertion for “Possible finish 22:33” also fails on unmodified 95ef07f6. No route or campaign code changed.
