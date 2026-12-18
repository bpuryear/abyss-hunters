# Long Beach · Five boats below the bridge

![Port gallery with a high cabin launch and two open boats in the gantry](evidence/cgn9-gantries/port.webp)

[Previous port view](evidence/cgn9-gantries/port-before.webp) · [Previous starboard view](evidence/cgn9-gantries/starboard-before.webp) · [Revised starboard view](evidence/cgn9-gantries/starboard.webp)

The four matching cabin boats under the bridge have given way to two raised launches in curved davits, two long open boats and one shorter open boat. Look for the green bottom on the starboard launch and the empty space above the open boat alongside it. On the other beam, the gray cabin launch sits ahead of a stack of two open hulls. The [three boats beside the after mast](CGN9_BOATS.md) remain in place.

## Evidence by date

| View | What it establishes | Decision |
|---|---|---|
| [21 June 1989, starboard](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image020.jpg) and [bow](https://commons.wikimedia.org/wiki/File:USS_Long_Beach_(CGN-9)_underway_off_the_coast_of_Southern_California,_21_June_1989_(6445401).jpg) | White cabin, very dark side over a light stripe and green bottom. One open hull sits low behind it. | Keep the upper berth clear on starboard. Fit a drum below the raised boat. |
| [June 1989, overhead](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_Long_Beach_(CGN-9),_circa_1990.jpg) | Both light cabin roofs are visible. The overhang obscures most of the gear beneath it. | Match the forward positions. Do not infer occupancy from hidden areas. |
| [1 August 1987 at Subic Bay](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image026.jpg) | Empty port gantry exposes the frame and sheaves beside the curved davits. | Build the frame separately from the boats. |
| [1 November 1987 underway](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image024.jpg) | The starboard gantry carries an extra boat. | Keep this earlier load as an alternate reference. |
| [15 October 1983](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image032.jpg), [circa 1991](https://commons.wikimedia.org/wiki/File:USSLongBeachPersianGulfc.1991.jpg) and [21 May 1994](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image018.jpg) | Port views suggest stacked open boats. | Treat the upper port boat as an inference. A same-day port view could change it. |

The [gallery captions](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach.htm) provide the SeaForces dates. This interpretation uses the 1989 starboard fit for the game's 1987 patrol. No exact boat subtype or simultaneous five-boat load is confirmed. The 8.50 m cabin launches, 10.79 m lower boats and 8.68 m upper boat are artistic estimates. Window trim, hull colors, slings, deck fittings and winch details are approximate. All boats are secured for sea. The six existing animated mounts keep their bases, pivots and keyframes.

## Iteration

| Version | Triangles near / distant | Review |
|---|---:|---|
| [Original](evidence/cgn9-gantries/starboard-before.webp) | 77,516 / 39,802 | Four broad white roofs repeated across the two sides. Straight davits and thin supports left the boats looking suspended in space. |
| [First rebuild](evidence/cgn9-gantries/initial.webp) | 84,092 / 42,438 | A blind internal reviewer preferred the staggered levels, colors and curved arms. Cabins were boxy, the roofline sat too low and the deck below looked empty. A separate geometry review found two gaps at the bearer and brace feet. |
| [Revised gallery](evidence/cgn9-gantries/matched-new.webp) | 85,388 / 43,864 | Raised the cabin boats 45 cm and reduced the height and window area of the coach roofs. Tapered the sides, seated the bearers, added footplates and fitted cable drums, cheek plates, return lines and control boxes. |

[Cabin close-up](evidence/cgn9-gantries/inspect-pair.webp) · [Port upper berth](evidence/cgn9-gantries/inspect-rack.webp)

## Reproduce

Follow [the cruiser export and motion checks](LONG_BEACH.md#verify) using d0d24cdd for the prior GLB. Compare **Starboard gallery**, **Port gallery**, **Cabin launch** and **Upper berth**. Scrub to 3 seconds before swapping models.

```sh
node --test longbeach-gallery.test.js
npm run offline
BOATS=bridge MODEL=longbeach node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn9/bridge
```

Use Custom → Coastal drill, set Transit to Long Beach, select Advanced encounter 4 and follow Transit. Pause at 00:03, open Photo and orbit from Deck detail. The automated pass uses 1024 × 600 crops of the 4400 × 1200 game viewport. Run the same camera script with the previous game's own model register for the baseline. BOATS=1 still checks the after boats. The tests probe both mesh levels for a deck, exposed upper berth, gantry, separate launch windows, contrasting stripes, green bottom only on starboard, hoists, drum and supports.

## What the player sees

A second blind internal review used the [Cold Waters reference study](COLD_VISUALS.md), both packaged patrol angles, the archival photographs and [Sea Power’s publisher still of CGN-38](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_46e5d526c24acee6682f9ceadb9038ad14605ca3.1920x1080.jpg?t=1797431434). The reviewer preferred the new galleries on both beams.

| Gallery score out of 10 | #486 | Revised |
|---|---:|---:|
| Silhouette | 4 | 9 |
| Scale | 5 | 8 |
| Lighting | 6 | 7 |

The davit bends still look angular. Sea Power’s different cruiser has finer hardware, more surface variation and stronger contact shadows in the selected image. The port roof appears to meet the walkway from this angle. Rays above the hatch hit the roof at 15.572 m and the walkway underside at 15.790 m on both sides at both distances. The 21.8 cm gap is real but hard to see here. The test covers that spot only.

## Verification

The [test record](evidence/cgn9-gantries/checks.txt) includes camera coordinates, pose errors, build hashes and CPU runs. A clean rebuild exactly reproduced the packed data and cover map. The 63 other ship records stayed identical. All 289 frames cleared the moving parts and the peak position error over 8,009,635 samples stayed below 0.005 mm. The paired game cameras returned identical projected landmarks for the two hull revisions.

Both new tests failed on the previous cruiser. The revised hull passed 512 focused checks including the additional paint and clearance assertions. Production and offline builds passed. The full run on df5babf5 passed 2,290 of 2,291 with the [existing Moss East forecast mismatch](evidence/cgn9-boats/checks.txt). A temporary fleet assembly on main e5566812 passed 496 checks and [followed the forward Phalanx](evidence/cgn9-gantries/phalanx.webp) through 00:09. This used the prior cruiser lighting integration. The main branch was not modified.

The extra 7,872 close and 4,062 distant triangles cost about 10% on this ship. The packed data string grew by 165,768 characters. The first four CPU trials per hull showed a higher p95, so we repeated eight more per hull. In 12 alternating trials each, the median of the run medians was 0.1217 → 0.1218 ms. The median p95 was 0.1636 → 0.1783 ms. Keep the higher tail time as an open performance cost. Each trial used the timing loop in tools/eastern-parity.mjs with 720 warmup and 2,160 measured frames. The measurement covers CPU posing alone. Chromium used SwiftShader. Native GPU cost remains unmeasured.
