# USS Long Beach · Boats beside the after mast

![USS Long Beach at three seconds in the packaged patrol](evidence/cgn9-boats/patrol.webp)

[Prior patrol](evidence/cgn9-boats/prior.webp) · [Upper launch](evidence/cgn9-boats/launch.webp) · [Port whaler](evidence/cgn9-boats/port.webp) · [Starboard whaler](evidence/cgn9-boats/starboard.webp)

The two white cabin boats aft on CGN-9 were copies of a launch used near the bridge. The after deck now carries three open craft at two levels. In Photo, choose **Phalanx forward** and drag down toward the starboard deck. The long hatch covers identify the upper boat. Look below the four round launcher lids to find the smaller one beside the raft cases.

## Interpreting the photographs

The US Navy [overhead](https://commons.wikimedia.org/wiki/File:Overhead_view_of_USS_Long_Beach_(CGN-9),_circa_1990.jpg), [starboard beam](https://commons.wikimedia.org/wiki/File:USS_Long_Beach_(CGN-9)_stbd_beam_view.jpg) and [bow](https://commons.wikimedia.org/wiki/File:USS_Long_Beach_(CGN-9)_underway_off_the_coast_of_Southern_California,_21_June_1989_(6445401).jpg) views give complementary evidence for 21 June 1989. The overhead file title rounds the date to circa 1990.

* The upper boat points inboard toward the forward gun. The square frame initially suggested a landing craft. Inside it the bow narrows and the stern ends in a broad transom. The photograph gives no clear evidence of a ramp. The model uses a 10.46 × 3.24 m open utility launch turned 11° in its cradle.
* The two smaller boats have pointed ends. Their dark bottoms fall below the after deck edge in the beam view. Each 7.90 × 2.34 m motor whaler sits in two cradles. The rig has a sheave at the head of each davit, a double fall and a sling over the boat.
* The beam photo shows a steep spar forward of the lattice mast. Its centerline position, purchases and attachment to the platform are estimates. The precise launch and whaler types, dimensions, interior fit, colors, securing gear and exact 1987 load remain uncertain. All three boats and their gear are static. The six existing mounts still train and elevate.

## Internal art review

| Version | Triangles near / distant | Assessment |
|---|---:|---|
| [#485](evidence/cgn9-boats/prior.webp) | 73,628 / 37,406 | The roof reads well at a distance. It obscures the deck and repeats the bridge silhouette. |
| [First open layout](evidence/cgn9-boats/first.webp) | 76,460 / 38,430 | A blind photo reviewer preferred the open outlines. The stern appeared to touch the raft rack and the upper boat lacked tie-downs. |
| [Secured for sea](evidence/cgn9-boats/secured.webp) | 77,516 / 39,802 | Moved both whalers forward a meter, brought the upper frame inboard, fitted straps and saddles, and added the service boom. A geometry review caught a boat hook through the console and a loose forward rail. Both were moved before export. |

A second blind reviewer compared the first two patrols against a [Sea Power publisher view of CGN-38](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_46e5d526c24acee6682f9ceadb9038ad14605ca3.1920x1080.jpg?t=1797431434). The old profile won 7–6 for the visible outboard davits and cabin, despite the blank roof. The open interiors read better from above. We retained the arrangement shown on CGN-9 and strengthened the handling gear. The other cruiser is a different class. This is an internal comparison of selected images.

The final patrol reviewer used the [Cold Waters study](COLD_VISUALS.md), the CGN-38 image, the two Navy reference angles, both paired views and a moving frame. Scores were **8/10 for silhouette**, **8/10 for scale** and **7/10 for lighting**. The gunwales catch the light but the launch bow crowds the painted circle. Shadows under fittings are weak and repeating ocean highlights compete with the ship in the wide shot. The camera clearance check and the 289-frame geometry sweep passed. Neither measures how crowded a scene looks.

## Next comparison

Leave the four existing bridge launches as a separate problem. The [November 1987 starboard view](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image024.jpg) suggests a small high cabin launch forward of a rectangular gantry carrying stacked craft. The [June 1989 view](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image020.jpg) lacks the upper boat. The [August 1987 port view](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image026.jpg) shows the frame empty. Compare the open port craft in [October 1983](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image032.jpg) and [May 1994](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach-Dateien/image018.jpg). Check dates in the [gallery](https://www.seaforces.org/usnships/cgn/CGN-9-USS-Long-Beach.htm) before combining features.

## Reproduce

Follow the [Blender, packing and animation steps](LONG_BEACH.md#verify) with the prior GLB from 7cf4f6d8. The offline comparison opens on **Boat deck**. Select either whaler or **Utility launch** and switch ships without changing the playback time.

```sh
node --test longbeach-gallery.test.js
npm run offline
BOATS=1 MODEL=longbeach node tools/wave2/cg47-patrol.mjs dist/Abyss.html /tmp/cgn9/boats
```

The patrol follows Transit in Coastal drill, pauses at 00:03 and orbits from Phalanx forward. The camera uses the packaged controls. The harness checks projected points and all 12 moving groups before saving two crops of a 2600 × 1200 viewport. Use the same harness with the prior game and its own packed fleet for the baseline. Chromium used SwiftShader. Native GPU performance is unmeasured.

## Results on d6821b31

The [verification log](evidence/cgn9-boats/checks.txt) gives animation errors, hashes and test counts. A clean rebuild reproduced the packed fleet and deck map exactly. The other 63 hull records stayed identical, along with the six mount bases, joints and keyframes. Vertex offsets changed. The two new ray tests failed on #485 and passed at both distances here. The patrol recorded identical camera positions and moving group hashes.

The extra 3,888 near and 2,396 distant triangles buy three hulls with modeled interiors and supports. Using the CPU timing loop from tools/eastern-parity.mjs, we ran each hull four times in ABBA order twice, each run with 720 warmup and 2,160 timed frames. The median of the run p95 values was 0.284 ms before and 0.295 ms after during concurrent checks. After the other jobs ended both measured 0.168 ms rounded. This measures deck posing alone. The extra triangles still cost memory and rendering time.

Production and offline builds passed with 510 focused checks. The full suite passed 2,288 of 2,289. The same Moss East hold forecast failed on [the prior branch](evidence/long-beach/checks.txt). A temporary fleet assembly using main at 8b41ca39 retained the cruiser shading and deck covers, passed 494 focused checks and [tracked the forward Phalanx](evidence/cgn9-boats/integration.webp) through 00:09. Main stayed unchanged.
