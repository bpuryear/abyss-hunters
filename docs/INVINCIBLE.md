# HMS Invincible in the Norwegian Sea

Start **New patrol → Custom → Coastal drill**. Keep **Scheduled traffic** and enter **4** under Advanced. In the exterior, open Stations → Contacts → **Transit · Invincible**. Watch the two aerials and forward rails turn. Press P, choose Beam and drag down to look across the flight deck. Esc restores the moving view and Home returns to Sable.

![Invincible from the starboard quarter](evidence/invincible/quarter.webp)

[Previous hull](evidence/invincible/before.webp) · [Broadside](evidence/invincible/beam.webp) · [Flight deck](evidence/invincible/deck.webp) · [Underway](evidence/invincible/moving.webp) · [960 × 600](evidence/invincible/compact.webp) · [Blender model](evidence/invincible/ship.webp)

## Why this fit

The 1987 P5 slot on main used a generic flat deck. The game already schedules the 210 m ship. Its real [1986–89 refit](https://en.wikipedia.org/wiki/HMS_Invincible_(R05)) makes this an imagined deployment. This version uses a shallow early ramp. The ship remains an observation contact. The existing register, encounter seed, 28 m beam, contact rules and patrol orders are unchanged. The outermost fittings span 30 m in the art. Choosing a different transit still overrides the scheduled model.

The hull and flight deck adapt our earlier Norwegian Sea work at 2ea7e37c. The helicopter and tractor return from that branch. The parked jet, island rig, launcher and stepped forecastle are new to this appearance. The three deck objects remain parked. The radar sweeps, moving empty rails and cloth are visual cues. They have no effect on detection, targeting or firing.

| Photographs consulted | What changed |
| --- | --- |
| [US Navy broadside, c. 1981](https://commons.wikimedia.org/wiki/File:HMS_Invincible_(R05)_underway_c1981.jpg) | Keep R05 low on the inboard island wall. Raise the forward funnel, darken the caps and put the tall tapered mast between them. |
| [Anefo, Amsterdam, January 1985](https://commons.wikimedia.org/wiki/File:Engelse_vliegdekmoederschip_Hr._Ms._Invincible_op_bezoek_in_Amsterdam,_Bestanddeelnr_933-2162.jpg) | Give the bridge a second tier, place pale domes at the island ends and separate the forward empty launcher from the ski jump. |
| [800 Squadron, 1984](https://commons.wikimedia.org/wiki/File:SeaHarrier_800_Sqn_parked_on_USS_Eisenhower_(CVN-69)_1984.JPEG) and [another angle](https://commons.wikimedia.org/wiki/File:SeaHarrier_800_Sqn_on_USS_Eisenhower_(CVN-69)_1984.JPEG) | Model the FRS.1 with a high canopy, projecting intakes, drooping wings, central main gear, small outriggers and subdued roundels. No squadron assignment is implied. |
| [Flight deck](https://commons.wikimedia.org/wiki/File:HMS_Invincible_(R05)_flight_deck_view_1990.JPEG) and [ski jump, 1990](https://commons.wikimedia.org/wiki/File:FRS.1_ski-jump_take-off_HMS_Invincible.JPEG) | Use a dark launch lane with continuous pale edges, light crossing marks and a clear run to the lip. These later images guide appearance only. The helicopter, tractor, rail motion and markings are artistic approximations. |

[Island close-up](evidence/invincible/island.webp) · [Sea Harrier](evidence/invincible/jet.webp) · [Parked group](evidence/invincible/group.webp)

## Review and revisions

Two independent GPT-6.3 reviewers saw masked pairs at 1440 × 900. Both preferred the first carrier pass to the generic ship in all four game views. One scored it 8/10 against 3/10. The other rated its silhouette 8 but its materials only 4. Both saw a masonry pattern in the steel and a blank forecastle. The [first deck](evidence/invincible/trial.webp) also had bright yellow circles and a full-width ramp.

The revision tones down plating on this model, divides the ramp from the level foredeck, adds anchor fittings and recessed boats, and breaks up the bridge with railings and a braced foremast. Triangular rails reduced a late draft from 18,276 to 17,044 triangles. An independent code review found an open underside where the hangar extends over water. Closing both overhangs added 28 triangles. Four upward rays now check the underside. All 16 desktop and compact screenshots were byte-identical after that fix. The [Cold Waters study](COLD_VISUALS.md) and available port menu image support composition comparisons only. These scores are internal judgments.

| Object | Elevated deck / moving, out of 10 | Final independent review |
| --- | --- | --- |
| Carrier | 9 / 8 | The twin funnels, mast and anchor hold up. The shallow ramp nearly disappears underway. The island is bulky and evenly blue at sunset. |
| Sea Harrier | 8 / 6 | The roughly 14 m jet spans about 86 pixels in the elevated view and 40 underway. The canopy and wings carry its identity. The roundels and outriggers need a close view. |
| Folded helicopter | 8 / 7 | Orange panels and the hub stand out. Its folded blades merge into the tail underway. |
| Tractor and cart | 6 / 3 | Yellow helps on deck. At about 20 pixels underway the wheels disappear. |

## Cost and handoff

[Replay record and CPU timings](evidence/invincible/checks.json) · [Fleet integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Play evidence #8](https://github.com/bpuryear/abyss-hunters/issues/8)

| Measure | 5604c742 | Carrier branch |
| --- | ---: | ---: |
| Hull draws | 1 | 1 |
| Near triangles | 10,624 | 17,072 |
| Economy or at least 900 m away | 10,624 | 11,849 |
| Offline bytes | 11,105,060 | 11,132,945 |

A 1,440-frame Node run measured a median of 0.007 ms and a 95th percentile of 0.054 ms per frame across 60 batches. One moving frame marks 64,224 bytes for update. Paused and distant poses make no further writes once settled. This is Node CPU work plus Chromium software WebGL replay. Native GPU timing remains unmeasured.

The optional deck animation call and pennant module match #369. Keep one call when integrating both ships. Build owns the shared ocean loop, contacts and merge. The older fleet stack has its own Norwegian Sea dispatcher. Reconcile that dispatcher before combining it with this branch.

The Blender file and GLB separate the hull, aircraft, tractor and three moving components. Vertex paint and overlapping 4 m tile UVs travel with them. The game adds weathering, damage, detail changes and wind on the pennant. The exported pennant stays still. GLB reload checked the hull at rest and the six child meshes over 289 frames. Maximum position error was below 0.006 mm. The clearance sweep allows only the pedestal joints and low deck contact around tyres and chocks.

A scratch build with main at 10fd64fe, the Iowa art in #369 and the Sable art in #364 passed 45 focused tests plus all three patrol replays. After sealing the hangar, a second combined build using b1b34bdf passed 58 focused tests and the Invincible patrol. Both checks used temporary copies and left the shared branches alone.

## Reproduce

Use Node 24, Blender 4.3.2 and Chromium at /usr/bin/chromium or set CHROME. Omit RIG for the baseline. CLIP=1 records six seconds after restore.

```sh
npm test
npm run build
npm run offline
RIG=1 OUT=results/desktop node tools/invincible-patrol.mjs
SMALL=1 RIG=1 OUT=results/laptop node tools/invincible-patrol.mjs
node tools/invincible-bench.mjs
node tools/invincible-export.mjs results/carrier
blender -b results/carrier/Invincible-1987.blend --python-exit-code 1 -P tools/invincible-clearance.py
for view in ship deck jet island
do
  VIEW=$view blender -b results/carrier/Invincible-1987.blend --python-exit-code 1 -P tools/invincible-portrait.py -- results/carrier
done
```
