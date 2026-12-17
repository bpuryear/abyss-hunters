# Recognising Kelda underway

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215), [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8). Build owns runtime and integration. The 1987 C05 contact retains its original orders, speed, damage rules and 162 × 21 m register dimensions.

Choose **New patrol → Custom → Coastal drill**, leave scheduled traffic selected and enter **4** in Advanced. Pause, press V, open Stations → Contacts and choose **Kelda**. Resume for a second. Pause and press P. Inspect the two rig heads from Quarter and the distinct levels of the after house from astern. Home returns to Sable. Gear holds during Photo. The observed oiler remains AI controlled.

| 1440 × 900 · same clock and camera | Main 19e3aeb6 | Refit f8d282df |
| --- | --- | --- |
| Beam | [Earlier](evidence/kelda-oiler/beam-old.webp) | [Recess and posts](evidence/kelda-oiler/beam.webp) |
| Quarter | [Earlier](evidence/kelda-oiler/quarter-old.webp) | [Covered platforms and derricks](evidence/kelda-oiler/quarter.webp) |

[Deck](evidence/kelda-oiler/deck.webp) · [Stern](evidence/kelda-oiler/stern.webp) · [Measurements](evidence/kelda-oiler/checks.json)

## Reading the photographs

The original pair of gold frames and oversized bridge windows gave few clues to scale. Repainting the pipes would have left a merchant silhouette. The replacement uses a new hull and a recessed gallery with slanting webs, sloped cutouts and a strip of pipework just below the deck. The broadside test is whether the larger handling mast forward, two transfer rigs, stepped house and tall striped funnel separate at patrol distance.

* [1983 broadside](https://commons.wikimedia.org/wiki/File:Proekt1559V%26Gnevnyy1983.jpg). Follow the line of the recess, higher forward deck, aft accommodation and red funnel band.
* [Dnestr amidships](https://commons.wikimedia.org/wiki/File:A_starboard_view_of_the_amidships_section_of_the_Soviet_Boris_Chilikin_class_replenishment_oiler_DNESTR_-_DPLA_-_928badf7fc459bdc5caa3f35c198ddcf.jpeg). Open boats on davits, kingpost platforms, mushroom vents, recess returns and bridge wings. The photograph informed the compact hose stowage. The precise route and motion are interpretations.
* [Dnestr forward](https://commons.wikimedia.org/wiki/File:A_starboard_view_of_the_bow_of_the_Soviet_Boris_Chilikin_class_replenishment_oiler_DNESTR_-_DPLA_-_8740056bd86027f2e2ffd9686ec17082.jpeg). Paired booms, circular covered foundations, two windlasses and short anchor runs. The image shows no guns on those platforms.
* [Project 1559V](https://russianships.info/eng/support/project_1559.htm). Sister ships and their fits differ. This is a Northern Fleet interpretation using Dnestr for the class slot. The underwater sections, four-bladed screw, gear colours, scanner timing and fine equipment are illustrative. The single screw turns at a fixed display rate while underway. Damage and the distant range return the gear to its reference pose.

## Review and revisions

Two independent internal 6.3 readers compared anonymised desktop captures of the first draft and the previous build. The naval history reader scored W 8.4/10 and T 3.5/10. The patrol reader scored W 8 and T 5, identified both headings and correctly attributed helm control to Sable. W was the refit. The [Cold Waters study](COLD_VISUALS.md) informed composition only. There was no external playtest.

1. In the draft the hanging loops crossed most of the beam. Stow each fold against its upright, add guides and feed risers and keep the four lower bends clear of the platforms. The dark recess originally read as flat paint. Curved returns, lighter handrails and pipework help reveal its depth.
2. The control reader found the sunset light cold and the wake hard to read. Warm the paint slightly and shade the post feet and front of the house. A local spray experiment was excluded from the branch. The focused effect belongs to Build under [#383](https://github.com/bpuryear/abyss-hunters/issues/383).
3. Blender found a scanner collision at frame 12 of the revised detailed rig. Raising the spindle 0.34 m cleared the rail. All six parts passed all 193 sampled poses in both files, including checks between each moving pair. Only local joints may meet the fixed hull. This is a discrete intersection check.
4. Final independent review scored the model 8.5/10 and silhouette 9/10. Remaining weaknesses include low contrast in the gallery, spare aft fittings and visible facets on the screw in extreme close-up. The suspended-looking land in the stern view also appears in the old camera path. Track the coast separately under #382.

## Waterline handoff for Build

Game and GLB coordinates are metres, +X starboard, +Y up, bow toward −Z. The deck amidships is at 6.40. At local Y = 0 the stem is at Z = −75.69 and the stern at +78.80, measured before waves and pose. The screw pivot is (0, −4.68, 75.25). Its radius is 2.49. The visual stem overhangs the waterline by 5.31 m. The last test in kelda.test.js raycasts both ranges.

| Z | −75 | −72 | −65 | −56 | 0 | 70 | 78 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Half beam at Y = 0 | 1.86 | 5.16 | 8.16 | 9.77 | 10.47 | 9.21 | 5.27 |

## Costs and reproduction

The ship alone still uses one submission. The previous mesh drew 5,344 triangles. Full detail draws 22,116 and Economy draws 7,754. Opening Photo in Economy restores all fittings and closing it restores the reduced range. The rig uploads only positions and normals in six contiguous runs. After one second 3,324 vertex positions had moved. Hull attribute and index arrays occupy 2,746,968 bytes, excluding rest copies and driver allocation. The offline build grew by 25,313 bytes. The 66,348 full corners put the mesh just over the 16-bit index limit. Removing hidden faces or packing the two ranges into a shared vertex prefix merits a separate parity check.


First contact construction rose from 22.20 to 38.75 ms median on Linux in Chromium 156. The ranges were 14.4–56.5 and 28.3–43.7 ms. Eight fresh browsers per version ran in groups of four, main then refit then refit then main. This measures elapsed time inside the CPU constructor only. Profile first selection on native hardware before increasing detail.

The patrol runs used SwiftShader at 1440 × 900 and 960 × 600 on Balanced, plus Economy at 960 × 600. They returned to Sable and restored the same journal as main (SHA-256 starts with 096f56108b52). Native GPU and Mac performance remain unverified. Set `NATIVE=1` to reject software rendering. The build and offline packaging passed with the existing bundle size advisory. All 1,893 tests passed including the waterline check.

The game and the editable exports share the same mesh source in models/kelda*.js. Blender 4.3 uses +Y forward and +Z up. UVs overlap for tiled 4 m surfaces. Reimporting both GLBs checks position, normal and paint against the runtime mesh over eight seconds at 24 fps. The final sample includes the endpoint.

```sh
npm test
npm run build
npm run offline
RIG=1 OUT=/tmp/kelda node tools/kelda-patrol.mjs
SMALL=1 QUALITY=economy RIG=1 OUT=/tmp/kelda-eco node tools/kelda-patrol.mjs
SMALL=1 CLIP=1 RIG=1 OUT=/tmp/kelda-clip node tools/kelda-patrol.mjs
node tools/kelda-export.mjs /tmp/kelda-assets
blender -b --python-exit-code 1 -P tools/kelda-clearance.py -- /tmp/kelda-assets
VIEW=ship blender -t 3 -b /tmp/kelda-assets/C05.blend -P tools/kelda-portrait.py -- /tmp/kelda-views
SAMPLES=4 SLOTS=C05 CONTACT=1 node tools/fleet-browser-cost.mjs /path/to/19e3aeb6
SAMPLES=4 SLOTS=C05 CONTACT=1 node tools/fleet-browser-cost.mjs
```

For the earlier patrol, point `BUILD` to its offline HTML file and omit `RIG`. The clip run writes 144 frames from 00:01 through the six seconds following restore.
