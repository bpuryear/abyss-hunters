# AK-630s on the two Krestas

The [Drozd gallery revision](DROZD_GALLERY.md) supersedes the two-gun Drozd fit below. This first trial records the six original mounts on the two ships.

Choose **Custom → Coastal drill → Transit → Kresta I or Kresta II** and set encounter 4 in Advanced. Follow Transit in Contacts on High. Pause at 00:03, press P and pick **AK-630**. Use **Keep angle** and resume until 00:09. The camera follows the forward starboard gun on Yumashev. **AK-725** still goes to the larger twin.

![Matched patrol captures of the two galleries before and after, with both ships underway](evidence/kresta-watch/pair.webp)

[Art handoff for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), based on [#465](https://github.com/bpuryear/abyss-hunters/pull/465). The six guns used to be part of the static hull. Each now has its own training and elevation tracks, a fixed ribbed base and a sleeve pivot. In Photo, the close hull shadow follows the moving pose. Keep the two packed hulls and the selectors together. The first four groups on each ship retain their keys and joints. Groups 5–6 on Drozd and 5–8 on Yumashev follow them. On each side the after gun comes first. The patrol clock drives a 12-second inspection cycle. Build owns target selection, firing, damage and merge.

## Fit and independent criticism

The [earlier identification notes](KRESTA.md) cover pennants and dates. No photographs or game assets from other titles ship with this review.

- **Vice-Admiral Drozd, 097**. The [March 1986 starboard view](https://commons.wikimedia.org/wiki/File:Vitse-admiralDrozd1986a.jpg) shows a narrow projecting platform above a brace and aft of the launcher recess. The [register](https://russianships.info/eng/warships/project_1134.htm) identifies the two mounts. The clipped lip, open rail ends, scuppers and worn paint ring are estimates. The foreground rail now gives the 156.5 m ship a human scale. At three seconds the muzzle almost lines up with a stanchion. Head-on, the six ferrules lose contrast.
- **Admiral Yumashev, 688**. The [1985 photograph](https://commons.wikimedia.org/wiki/File:AdmiralYumashev1985.jpg) and [register](https://russianships.info/eng/warships/project_1134a.htm) support paired guns on a continuous raised side. The narrower director support, panel hinges, pipes and cap are interpretations. The revised rim supports the entire flared base. A [dark step](evidence/kresta-watch/step.webp) in trial two led to replacing the overlapping slab with a single gallery deck and turning the toe plate around the [forward corner](evidence/kresta-watch/final-2-9.webp). The final reviewer confirmed the continuous rim at all three times and flagged darker deck paint near the launcher. The directors still look exposed alongside the denser structures in the photograph. The 158.5 m ship retains the 688 identity for early 1987.

Two reviewers received differently labelled groups of three 1440 × 900 patrol stills per ship at 3, 6 and 9 seconds. The first preferred the articulation on both but scored historical appearance 7/10 against 8 for the static models. The foreshortened barrels, smoother paint and dark muzzle were losses. We changed the opening sweeps, lightened the sleeve collars and ferrules, and rebuilt the galleries. A different blind reviewer scored these combined changes before the final corner repair. The scores are subjective. Stills establish pose differences only.

| Ship | Parent | First motion trial | Revised trial | Final patrol |
| --- | --- | --- | --- | --- |
| Drozd | [Static](evidence/kresta-watch/parent-1.webp) | [6.5/10](evidence/kresta-watch/first-1.webp) | 8.5/10 | [3 s](evidence/kresta-watch/final-1.webp) · [6 s](evidence/kresta-watch/final-1-6.webp) · [9 s](evidence/kresta-watch/final-1-9.webp) |
| Yumashev | [Static](evidence/kresta-watch/parent-2.webp) | [6/10](evidence/kresta-watch/first-2.webp) | 8/10 | [3 s](evidence/kresta-watch/final-2.webp) · [6 s](evidence/kresta-watch/final-2-6.webp) · [9 s](evidence/kresta-watch/final-2-9.webp) |

A third reviewer compared [Drozd](evidence/kresta-watch/moving-1.webp) and [Yumashev](evidence/kresta-watch/moving-2.webp) underway with the photos, the [Cold Waters study](COLD_VISUALS.md) and store scenes. The low stern distinguishes 097. The mesh screen, paired directors and angled bank identify 688. No clear gain at whole-ship distance. Bright foreground waves compete with the bow foam, the shaded steel picks up little warm sky colour and the new moving enamel looks clean beside the walls. The scenes differ in weather, composition and scale. No head-to-head superiority claim.

## Checks and costs

Blender 4.3.2 checked both rigs at 289 samples each. The packed comparison covered 13,748,308 position samples with maximum error under 0.000003 m. Clearance applies to these tracks and the documented pivot allowances only. The patrol test checked that every new housing and barrel moved, that the shadow matched the pose through six clock steps and that switching subjects cleared the camera. The standalone viewer passed seeking, orbit, switching ships and resuming offline.

| Ship | Full triangles | Distant triangles | Side / top silhouette overlap | Position + normal traffic in 720 draws |
| --- | ---: | ---: | ---: | ---: |
| Drozd | 55,192 → 56,776 | 30,748 → 31,216 | 98.81% / 99.98% | 219,843,720 → 286,349,040 B |
| Yumashev | 65,462 → 67,878 | 38,102 → 39,654 | 98.30% / 99.93% | 220,648,320 → 340,634,160 B |

Silhouette overlap compares the full and reduced versions of the new hull at 2.4 px/m. Both still use two buffer updates per moving draw. The contiguous upload spans intervening fixed parts when separated groups move. Chromium SwiftShader matched 38 WebGL buffer readbacks per ship including skipped draws. The single-triangle readback test measures transfer correctness. Native GPU timing is open. The offline HTML grew 56,158 bytes.

The median CPU cost for a 720-step loop varied between two loaded runs. Drozd measured 72.86 → 73.37 ms and 58.19 → 72.41 ms. Yumashev measured 69.79 → 75.61 ms and 69.66 → 101.32 ms. Each run alternated the old and new geometry under the same animator, discarded two warmups per version and timed 20 loops per version using Node thread CPU time. Concurrent rendering makes the magnitude uncertain. Both revisions use the same deck cover. The other 61 ship records are unchanged.

[Run record](evidence/kresta-watch/checks.txt) · [CPU loop](evidence/kresta-watch/bench.txt)

The final art revision e11aab5b built both production and offline. All 157 focused checks passed. The full suite passed 2,237 of 2,238. The existing Moss hold wording assertion at moss-hold.test.js line 72 still expects “Possible finish 22:33”. Before the last change to Yumashev’s deck edge, the broader 459 art checks, all 27 inspector cameras, both Economy reloads and the kept bridge camera passed. The final Yumashev capture repeats the kept AK-630 angle and subject switch. A local integration preview on main c982daac built and passed 443 checks. No changes were made to main.

## Reproduce from the checkout root

Use Node 24, the lockfile dependencies, Chromium and Blender 4.3.2. For the parent images use the same patrol harness with LIVE_KRESTA=parent in a checkout containing the parent hulls and game.

```sh
work=$(mktemp -d)
ships="kresta1 kresta2"
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/northern.py -- "$work" $ships
node tools/pack-naval.mjs "$work" $ships
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/eastern-parity.mjs "$work" $ships
node tools/check-naval.mjs
node tools/wave2/frigate-inspect.mjs "$work/animated/kresta1.glb" "$work/animated/kresta2.glb" "$work/Compare.html" kresta
node tools/wave2/phalanx-study.mjs "$work/Inspect.html" --ak630
node tools/wave2/ak630-inspect.mjs "$work/Inspect.html" "$work/angles"
npm run build
npm run offline
for ship in $ships
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
  LIVE_KRESTA=1 MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/live-$ship"
done
node tools/wave2/deck-traffic.mjs models/deck-batteries.js > "$work/deck.json"
node --input-type=module -e 'import fs from "node:fs"
const data=JSON.parse(fs.readFileSync(process.argv[1]))
data.rows=data.rows.filter(row=>["kresta1","kresta2"].includes(row.model))
console.log(JSON.stringify(data))' "$work/deck.json" > "$work/pair.json"
node tools/wave2/deck-webgl.mjs "$work/pair.json"
npm test
```

Run deck-traffic separately on each revision. Compare each ship’s after field across the two files. The animator module stays the same. The raw measurements include the replay logs and the exact CPU loop.
