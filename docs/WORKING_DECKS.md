# Working decks · 88 maritime exteriors

[Art integration #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Scale #3](https://github.com/bpuryear/abyss-hunters/issues/3) · [Comparison #8](https://github.com/bpuryear/abyss-hunters/issues/8)

![Blender fleet at a common scale](evidence/yard/scale.jpg)

## Play the crossing

Choose **New patrol → Custom → Coastal drill → Transit vessel** on the art branch. On main the first button reads **Single patrol**. Set scenario ID 5 under Advanced. Start, open **Stations → Contacts**, select the transit vessel and close the desk. Press **P**, choose **Deck detail** and use **Keep angle** to watch underway. The 25 ships from #218 retain their separate **Pennant** close-up.

The register adds 17 submarine exteriors and eight fleet auxiliaries to the 1987 scenario. The selection follows the remaining submarine families on the art roadmap, skipping Alfa, Kilo, Typhoon and Resolution already in the game, then takes eight fleet support families. The earlier 63 ships retain their original hulls with individual fitting layouts. The additions are optional AI traffic. The player roster, campaign and encounter rules stay with Build.

### New crossings in the running game

Each sheet pairs a quarter view with two close-ups. Each row shows one ship. The camera reframes for each subject. Use the scale plate above to compare actual sizes.

- [Permit, Skipjack, Benjamin Franklin, Lafayette and James Madison](evidence/yard/yard1.webp)
- [Valiant, Churchill, Porpoise, Romeo and Whiskey](evidence/yard/yard2.webp)
- [Golf, Delta III, Yankee, Charlie I and Echo II](evidence/yard/yard3.webp)
- [November, Juliett, Sacramento, Wichita and Mars](evidence/yard/yard4.webp)
- [Kilauea, L. Y. Spear, Algol, Rover and Olna](evidence/yard/yard5.webp)

### Earlier ships in paired close-ups

[Los Angeles to Perry](evidence/yard/refit1.webp) · [Spruance to Kilo](evidence/yard/refit2.webp) · [Typhoon to Nimitz](evidence/yard/refit3.webp) · [Forrestal to Kynda](evidence/yard/refit4.webp) · [Ticonderoga to Leander](evidence/yard/refit5.webp) · [Type 21 to Knox](evidence/yard/refit6.webp) · [Garcia to Flower sloop](evidence/yard/refit7.webp) · [Novara to River](evidence/yard/refit8.webp) · [Tribal to LST-1](evidence/yard/refit9.webp)

## Review record

[Per-ship critiques and blind comparisons](evidence/yard/review.md) · [Clearance checks](evidence/yard/clearance.md) · [Initial references](evidence/yard/sources.md) · [Supplemental imagery](evidence/yard/supplement.md)

The blind review favored nine of twelve revisions. Two tied. Rover lost and received a third pass. Its new open forward gallery keeps the aft bridge distinct. Echo II and Juliett now have different shoulders. Golf, Romeo and Whiskey carry continuous paint boundaries. Dark wells sit below raised hatch lids. Later coverage includes closer views of Swiftsure and Tango and a wider Spear view. Several sister designs still rely on fine details at distance. Glare can hide the ends of low hulls. The early image pairs document the review stages, including earlier framing where the camera was subsequently adjusted.

All geometry is original. References include photographs, a processed crop, drawings and related ships. Direct photo verification remains open for the British Porpoise and L. Y. Spear. Individual year, markings and fitting arrangements are approximate. These 12-second demonstration loops use the game clock. The reel lines, hooks, covers, cranes and deck vehicles do not react to loads or crew orders.

## Budgets and verification

[Scorecard for 88 ships](evidence/yard/ships.csv) · [Static hull comparisons](evidence/yard/metrics.json) · [Blender to runtime playback](evidence/yard/poses.json)

| Measurement | Result |
|---|---|
| Animated fittings | 252 tracks with motion, plus 25 cloth pennants |
| Near geometry summed across the register | 1,374,569 triangles, up to 26,682 on one ship |
| Distant geometry summed across the register | 870,816 triangles, down 36.6% |
| Near draws per ship | Two, plus one on ships with a pennant |
| Distant draws per ship | One on 31 ships, two on the other 57 |
| Lowest static side and top silhouette overlap | 99.15% and 99.68% at 2.4 pixels per metre |
| Largest sampled difference from a GLB fitting | Under 0.012 mm over 103 sample times per ship |

These sums describe the catalog. Only selected models are instantiated. Static hull comparisons exclude fitting and cloth motion. A single skinned draw groups rigid fittings, with one bone per part and one weight per vertex. The game samples the same keys as Blender, including after pause or a backward seek. At distance or in economy mode it stops sampling and drops small assemblies. Larger assemblies keep their previous pose so a crane cannot disappear at the threshold. This costs up to one additional distant draw. The detailed view requests the full model.

### Performance limits

[Hardware probe](evidence/yard/native.json) · [Software calibration](evidence/yard/software.json)

Headless Linux Chromium 156 exposed no native WebGL 2 adapter with software fallback disabled. Native GPU performance remains **unverified**. A short SwiftShader calibration at 1440 × 900 ran alongside other jobs. Twelve browser frame intervals per subject gave medians of 1,633 ms for Skipjack and 1,450 ms for Algol. This is a functional check of adapter reporting, live scene selection and clock advance. It cannot establish a hardware performance budget. The benchmark reports browser frame intervals, including CPU work and display pacing.

### Reproduce

Use Blender 4.3.2, Node 24, npm dependencies and Chromium. Run from the checkout root. A full export writes editable scenes, GLBs and motion sidecars under tools/atlantic12/models. The animated subfolder contains the complete ships. Both the initial two-second pennant check and the combined twelve-second deck check run during the build.

```sh
sh tools/eras/rebuild.sh
git diff --exit-code -- models/naval.json models/pennant.json models/yard.json models/refit.json
node tools/check-naval.mjs tools/atlantic12/models > /tmp/hulls.json
node tools/fleet-scorecard.mjs /tmp/hulls.json
node tools/wave3/check.mjs tools/atlantic12/models
npm test
npm run build
npm run offline
node tools/sea-trials.mjs swiftsure nimitz valiant olna
HEADED=1 node tools/fleet-gpu.mjs
SOFTWARE=1 FRAMES=12 node tools/fleet-gpu.mjs skipjack algol
```

The native command uses 240 measured frames after 30 warmups on each of Forrestal, Skipjack and Algol. Set CHROME for a different executable. Exit code 2 means the adapter was missing, masked or unconfirmed. The software command is explicitly separate. Omit the model arguments to sea-trials.mjs for the entire register. The review sheets use a shorter capture sequence with a 1024 × 640 window and paired states 1.2 seconds apart. Full trials also check setup and overview states.

## Build handoff

This branch sits on #221. Keep #215 open. The branch passed 1,693 tests and both builds. A temporary integration with main at 398b3e8d passed 1,713 tests, both builds and the live Swiftsure and Olna contact, close-up and chart return checks. No merge was published.

For that integration, retain both captain imports and the waveTwo import at the top of main.js. In ocean.js retain the art detail pin, distance, close elevation and transitOrbit branches. Use main's five-argument orbitDistance fallback including its coastal-contact flag. Keep Build's startup and chart changes. The combined test used those resolutions outside the branch. Build owns the final integration.
