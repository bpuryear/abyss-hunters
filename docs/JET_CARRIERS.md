# A flight deck at sea in 1987

Choose **New patrol → Custom → Coastal drill**. Set **Transit** to **Forrestal** or **Kitty Hawk** and choose encounter 4 in Advanced. Follow Transit from Contacts. After three seconds, pause and open **Photo → Deck detail**. Look for an A-7E partway down the forward starboard elevator. Return to the patrol, save, change quality to Economy and use Continue. Check that Deck detail restores the same position.

[Forrestal before and after](evidence/jet-carriers/forrestal.webp) · [Kitty Hawk before and after](evidence/jet-carriers/kittyhawk.webp) · [Test record](evidence/jet-carriers/patrol.txt)

Each comparison shows the parent on the left and the updated model on the right. The lower view looks down on the deck from the bow quarter.

![Elevator at three seconds on each ship](evidence/jet-carriers/elevators.webp)

## What the photographs establish

* **USS Forrestal, CV-59.** [1986 Mediterranean cruise book, plate 515](https://www.navysite.de/cruisebooks/cv59-86/515.jpg) shows paired bridle catchers at the bow, outlined numerals and the broad port shoulder. Compare the [1987 underway view, NH 97657-KN](https://upload.wikimedia.org/wikipedia/commons/5/52/USS_Forrestal_%28CV-59%29_underway_at_sea_in_1987_%28NH_97657-KN%29.jpg). One starboard elevator lies ahead of the long island and two lie aft. The port number placement and red E extrapolate from [October 1988 Mayport views 081 and 084](https://www.seaforces.org/usnships/cv/CV-59-USS-Forrestal.htm).
* **USS Kitty Hawk, CV-63.** [July 1986 replenishment](https://commons.wikimedia.org/wiki/File:USS_Kawishiwi_%28AO-146%29_refuels_USS_Kitty_Hawk_%28CV-63%29_and_USS_Missouri_%28BB-63%29_in_25_July_1986.jpg) and a [1987 VA-146 flyover](https://upload.wikimedia.org/wikipedia/commons/a/a8/A-7E_VA-146_over_USS_Kitty_Hawk_%28CV-63%29_1987.jpg) inform the landing lane, stepped port quarter and open tower aft of the compact island. Two starboard elevators lie ahead of it. The model represents the ship before her service life extension. [Overhaul notes](https://www.seaforces.org/usnships/cv/CV-63-USS-Kitty-Hawk.htm) inform the two forward Phalanx positions. Aft positions and obscured fittings are estimates.
* **Deck parks.** [VA-105](https://www.navysite.de/cruisebooks/cv59-86/391.jpg) and [VA-146](https://www.navysite.de/cruisebooks/cv63-87/054.jpg) inform the AE and NG markings. Each deck has twelve aircraft, including the elevator load, plus three tractors. Parking, colors, weathering and timings are interpretations. The patrol uses the existing class entries.

![Sea Sparrow and Phalanx on both ships in the inspection viewer](evidence/jet-carriers/mounts.webp)

Each model has three eight-cell Mk 29 launchers and three early Phalanx mounts, separately animated in train and elevation. A 50-star flag moves at the masthead. One of the four platforms cycles over eight metres. The load and platform share a translation in the same hull draw. The loop takes twelve seconds with different timing for each ship. Other aircraft, elevators, radars and catapults are stationary. Combat tracking and fire remain with Build.

## Critique and verification

Two reviewers independently preferred the new models in all four unlabeled gameplay pairs, choosing A, A, B, B. They could see the ship labels. This measured version preference only. The review preceded the final adjustments.

* Deck numerals broke into dots. The paint now uses wider strokes. The islands gained small fittings and Kitty Hawk's dark bow panel was split for shading. Adding Forrestal's missing bow projections initially put the length at 331.95 m. Including them in the overall dimension restored 325.00 m.
* The wheels held contact mathematically but looked suspended in the game. Short-range shading under each aircraft and tractor now follows the moving platform. The tire check covers all four tires across 289 poses, including every rim vertex in the reduced draw.
* At reduced detail the original export dropped all twelve fixed bearings, losing 3,468 of 6,936 sampled contacts. Preserving the first 75 cm recovered the launcher seats. The gun seats extend to 1.01 m. Keeping components along the first 1.10 m recovered all contacts. The regression test counts the upper ring of each fixed support. The separate Blender check tests triangle contact at both interfaces throughout travel. Neither check measures mechanical tolerances.

| Ship | Original triangles | New triangles | Reduced | Side / top overlap | Deck update median / p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| CV-59 | 17,018 | 74,920 | 36,168 | 99.64% / 99.27% | 0.050 / 0.099 ms |
| CV-63 | 17,680 | 71,823 | 36,111 | 99.66% / 99.20% | 0.054 / 0.127 ms |

The offline build grew from 41,319,610 to 43,539,436 bytes. Both hulls use 32-bit indices. Overlap compares each reduced silhouette with its full mesh at 2.4 pixels per metre. Timings cover 2,160 Node updates per ship on a shared CPU. Chromium used SwiftShader. Native GPU timings remain open.

Both Blender sweeps cleared 289 poses. The runtime matched the rig within 0.000009 m across 7,362,275 moving vertex samples. The 31 earlier deck rigs matched the previous animator byte for byte. The offline inspection page passed all 24 preset views plus seek, playback and portrait checks.

At 041681f9 the production and offline builds passed. The focused branch suite passed 291 tests. Of 2,105 tests in the complete suite, 2,104 passed. The Moss forecast for clear East without launching also failed on unchanged parent d5c48e15. The carrier work leaves it untouched.

At 1440 × 900 both art-branch patrols passed motion, pause, three Photo views, return, save, Economy reload, recovery and exit. Each journal matched its own parent byte for byte. The forward camera excludes the masthead flag, which is checked separately in the wider views.

## Reproduce the art branch

Use Blender 4.3.2, Node 24 and Chromium. For the previous capture, run the same patrol driver with BEFORE=1 and the parent build beside its original models directory.

```sh
npm ci
work=$(mktemp -d)
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/decks.py -- "$work" forrestal kittyhawk
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" forrestal kittyhawk
node tools/pack-naval.mjs "$work" forrestal kittyhawk
node tools/wave2/check.mjs "$work/animated" forrestal kittyhawk
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" forrestal kittyhawk
node tools/eastern-parity.mjs "$work" forrestal kittyhawk
node tools/check-naval.mjs > "$work/lod.json"
git show d5c48e15:models/deck-batteries.js > "$work/baseline.mjs"
ln -s "$PWD/node_modules" "$work/node_modules"
node tools/wave2/deck-compare.mjs "$work/baseline.mjs"
node tools/wave2/frigate-inspect.mjs "$work/animated/forrestal.glb" "$work/animated/kittyhawk.glb" "$work/Inspect.html" jets
node --test carrier-lift.test.js soviet-ensign.test.js white-ensign.test.js cg47.test.js naval-register.test.js four-eras-reload.test.js
npm run build
npm run offline
for ship in forrestal kittyhawk
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
done
npm test
```

For the independent bearing check, fetch the review branch of #403, then run the following in the same shell.

~~~sh
git show 0304746e:tools/fleet-contact.py > "$work/contact.py"
node --input-type=module -e 'import h from "./models/naval.json" with {type:"json"}
const {forrestal,kittyhawk}=h
console.log(JSON.stringify({forrestal,kittyhawk}))' > "$work/pair.json"
blender -b --factory-startup -t 2 --python-exit-code 1 -P "$work/contact.py" -- "$work/pair.json" --frames
~~~

## Combined fleet trial

A temporary copy of the [#403 builder](https://github.com/bpuryear/abyss-hunters/blob/0304746e0c0307fe779b48b68bdd4b358e8d5aa5/tools/fleet-preview.mjs) used main c0de3f5d and art source 041681f9. The trial retained the northern screws and escort scanners, took the current wave's deck animator and packer, and allowed the four newer carrier and support records. The combined production and offline builds passed, as did 307 focused tests and both patrols through Continue. Both journal hashes matched their respective art-branch controls. This was a local integration check. The published preview and main remain unchanged.
