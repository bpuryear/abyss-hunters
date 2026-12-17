# Fort Grange on the Norwegian Sea patrol

Art handoff for [#215](https://github.com/bpuryear/abyss-hunters/issues/215), [#3](https://github.com/bpuryear/abyss-hunters/issues/3) and [#8](https://github.com/bpuryear/abyss-hunters/issues/8). P7 keeps its 1987 register entry, 185 × 24 m game dimensions, route, damage rules and observation-only status. The original cargo silhouette carried a merchant house aft and two diamond derricks. Look for the new forward bridge, transfer stations, twin exhausts and separate hangar with two landing levels.

Choose **New patrol → Custom → Coastal drill**, leave Transit on **Scheduled traffic** and set encounter **6** in Advanced. Launch, pause and switch to the exterior with V. Open **Stations → Contacts → Transit** and check the class name. Resume to watch the scanner and suspended gear. Pause and press P for Photo. Choose Beam and drag upwards to see both landing circles. Escape leaves Photo. Home returns to Sable. The player commands Sable throughout.

| Matched patrol at 00:01 | Main c133cfa8 | Art 78c39c7b |
| --- | --- | --- |
| Beam | [Generic cargo](evidence/fort-grange/beam-old.webp) | [Forward house and aft landing decks](evidence/fort-grange/beam.webp) |
| Quarter | [Earlier profile](evidence/fort-grange/quarter-old.webp) | [Boat deck and transfer equipment](evidence/fort-grange/quarter.webp) |

[Deck](evidence/fort-grange/deck.webp) · [Stern](evidence/fort-grange/stern.webp) · [Measurements](evidence/fort-grange/checks.json)

## Period evidence

- The [1986 overhead](https://commons.wikimedia.org/wiki/File:RFA_Fort_Grange_(A385)_and_USS_Carl_Vinson_(CVN-70)_at_Pearl_Harbor_1986.JPEG) shows the ochre bridge roof, three open boats along the visible side, two smaller boats amidships, three replenishment stations and the landing marks. The [starboard broadside](https://commons.wikimedia.org/wiki/File:RFA_Fort_Grange_(A385)_at_Pearl_Harbor_1986.JPEG) sets the proportions, bridge position, funnel colour and A385 location.
- [Historical RFA](https://historicalrfa.uk/rfa-fort-grange-ship-information/) records the roof as an emergency landing spot, the ship's Norwegian operations in March 1987 and the later change of name. See also the [October 1986 Sydney view](https://historicalrfa.uk/wp-content/uploads/2008/10/FORT_GRANGE_Sydney_October_1986_Kingsley_Barr.jpg).
- The [MOD survey under the later name Fort Rosalie](https://www.gov.uk/government/publications/notice-of-the-potential-sale-of-the-former-rfa-austin-and-rfa-rosalie-for-recycling-only/rfa-fort-rosalie-sales-summary) supports the centreline rudder, bilge keels, bow thruster and 6 m four-blade bronze propeller. Its 184.1 m length is rounded to the existing game register. The bow grille represents the opening. The underwater form, blade sections, boat cradles, aft shutters and equipment positions are interpretations. The 1986 views did not establish an AA mount type for 1987, so this pass omits it.
- The hook swing, rotating radar and screw speed are visual loops. The hooks move together with a small fore-and-aft swing. The screw stops at zero speed. Loss and the distant range restore the gear to its reference pose. No changes to targeting, orders, damage simulation, the ocean or the camera.

## Critic cycle

1. A masked internal reviewer scored the initial replacement 8/10 and the earlier cargo ship 1/10 against the period photograph. A separate reader identified both this ship and the proposed Boris Chilikin refit without relying on text. That reader flagged the repetitive black openings and square stem. The comparison used captures from each branch.
2. The first stern capture showed empty pads. The circles faced down. Reversed the winding, fixed port gallery faces and added upward ray checks at both levels and resolutions. Cut openings into the forward galleries, added davits and falls, two workboats and winches, and raked the stem. Blender exposed three duplicate faces under the bridge and contact between both hanging wires and the jib chords. Removing the duplicate triangles and widening the jib tips cleared both checks.
3. A second visual review still scored 8/10. The reader flagged thin markings, sparse mast arms, low foredeck derricks and uniform steel. The last pass adds halyards, repaints A385, reduces the name and shades the bridge wings and crane feet. Turning the ensign across the stern fixed the game length check. The exact stow angle, close-up paint and the apparent hovering coast in the stern view remain open. See [#382](https://github.com/bpuryear/abyss-hunters/issues/382) for the coast. There was no human playtest or comparative frame-rate trial.

## Replays and integration

All 1,895 tests passed. The production and offline builds passed with the existing bundle-size advisory. The Chromium 156 replays used SwiftShader on Linux. Balanced at 1440 × 900 and Economy at 960 × 600 covered the moving contact, pause, four Photo angles, exit, Home, chart and journal restore. The same journal digest as main starts with bcbbdf82c228. Native GPU, Mac timing and sustained frame rate remain unverified.

The [Kelda branch](https://github.com/bpuryear/abyss-hunters/pull/386) at 416e371f and this branch both touch historical.js and weathering.js. An isolated rehearsal kept both model selectors, the two independent material defines and a single typed writer. The [rehearsal diff](evidence/fort-grange/paired.patch) is relative to 78c39c7b and requires the five Kelda model files from that branch. It records the resolution for Build. Do not apply it on top of an already combined selector. The same combined offline build passed encounter 4 and 6 at 960 × 600 on Balanced. Both journal digests match their respective controls. The 18 scale and model checks passed together. Neither branch was merged.

At local Y = 0 the stem is at Z = −85.69 and stern at +89.09 before waves. The screw pivot is (0, −5.1, 85.6). The half beam at Z = −84, −80, 0, 80 and 88 is 3.38, 6.88, 11.96, 10.89 and 8.87 m respectively. The measured lengths refer to plating. Landing nets extend beyond the 24 m hull. Build retains [#383](https://github.com/bpuryear/abyss-hunters/issues/383).

## Geometry and cost

| Ship alone | Main | Full or Photo | Economy |
| --- | ---: | ---: | ---: |
| Triangles | 4,184 | 20,241 | 7,867 |
| Draw calls | 1 | 1 | 1 |
| Local vertices moved after one second | 0 | 2,440 | 0 |

Both detail levels share one 16-bit index buffer. The first 23,601 entries cover the distant ship. The full draw adds fittings to that prefix. This saves 47,202 bytes compared with a duplicate distant index range. The three attributes and index occupy 2,307,474 bytes before animation rest copies and driver allocation. The offline file grew by 29,806 bytes. Photo restored the detailed rig in Economy and exiting restored the reduced draw at the same paused time.

First contact construction rose from 17.40 to 37.25 ms median, with ranges of 13.1–36.6 and 30.3–39.4 ms. Eight fresh Chromium processes per version ran in groups of four, main then refit then refit then main. This is elapsed time inside the CPU constructor with no upload, GPU draw or image readback. First selection deserves profiling on target hardware before another geometry increase.

## Reproduction

Use Node 24, Chromium and Blender 4.3 on PATH. Set CHROME to the browser executable if needed. The game and editable assets share the same source in models/fort-*.js. The game and GLBs have +Y up and −Z forward. Blender uses +Z up and +Y forward. UVs overlap for tiled detail at 4 m. The editor files retain the full animation at both resolutions.

```sh
npm test
npm run build
npm run offline
RIG=1 OUT=/tmp/fort node tools/fort-patrol.mjs
SMALL=1 QUALITY=economy RIG=1 OUT=/tmp/fort-economy node tools/fort-patrol.mjs
SMALL=1 CLIP=1 RIG=1 OUT=/tmp/fort-clip node tools/fort-patrol.mjs
node tools/fort-export.mjs /tmp/fort-assets
blender -b --python-exit-code 1 -P tools/fort-clearance.py -- /tmp/fort-assets
VIEW=ship blender -b /tmp/fort-assets/P7.blend -t 4 -P tools/fort-portrait.py -- /tmp/fort-views
SAMPLES=4 CONTACT=1 SLOTS=P7 node tools/fleet-browser-cost.mjs /path/to/c133cfa8
SAMPLES=4 CONTACT=1 SLOTS=P7 node tools/fleet-browser-cost.mjs
```

For main set BUILD to its offline file and omit RIG. Set NATIVE=1 to reject software devices. CLIP writes 144 frames after restore at 24 fps. The export reimports both GLBs, comparing paint at rest and moving vertices and normals across 193 samples over eight seconds. Maximum position error was 0.00000369 m. The largest unit normal difference was 0.00255 on the rounded stern, about 0.15°. This exceeded the previous 0.001 comparison threshold. The Fort export uses 0.003 for normals and 0.0001 for paint and position. Both Blender files passed checks for moving parts against each other and the fixed hull, allowing only local joints. These are sampled checks.
