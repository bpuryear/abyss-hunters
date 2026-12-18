# Kite 36 · an airborne silhouette for June 1984

[Patrol still](evidence/kite/high-offStern.jpg) · [Nine-second pass](evidence/kite/patrol.mp4) · [Close inspection](evidence/kite/detail.jpg) · [Replay measurements](evidence/kite/report.json)

Art handoff for [#60](https://github.com/bpuryear/abyss-hunters/issues/60), [#397](https://github.com/bpuryear/abyss-hunters/issues/397) and [#215](https://github.com/bpuryear/abyss-hunters/issues/215). The Build team's [flight watch](ESCORT.md#a-flight-during-repairs) remains off screen in the shipped game. This branch supplies the independent actor and a repeatable exterior staging tool. It leaves the parked rescue aircraft on Invincible alone.

![Kite clear of Tern's stern at a low camera angle](evidence/kite/high-offStern.jpg)

## What dates the aircraft

* The [7 September 1984 deck photograph aboard Novorossiisk](https://commons.wikimedia.org/wiki/File:RIAN_archive_139612_Helicopters_on_deck_of_the_Novorossiisk_cruiser.jpg) shows paired intake lips high over divided glazing, a pale chin fairing, a narrow front track and wide braced main gear. The head-on view also shows stars on the outward fin faces.
* The [1988 Ka-27PL profile](https://commons.wikimedia.org/wiki/File:Ka-27PL-SovietUnion-1988.jpg) and [aft view near Enterprise](https://commons.wikimedia.org/wiki/File:Ka-27_helo_near_USS_Enterprise_(CVN-65)_1988.jpg) clarify the twin fins, side exhaust, differences between cabin openings and short boom. Treat these as later shape references. The fictional paint number, scale, timing and sortie do not document an aircraft operating with Tern. No deck launch from the Krivak I is implied.

Original procedural surfaces use paint on vertices, rounded skins with hard cap seams, a fixed shaft and two staggered three-blade rotors. [First pass](evidence/kite/first.jpg) → [revision](evidence/kite/detail.jpg). An independent period critic found the raised numerals and three round windows toy-like. A masked second reader chose the revised flush paint, asymmetric panes, recessed intakes and smoother chin. The smaller fins cost some visibility of the star. The nose still looks blunt, the glass is opaque and the cockpit lacks a crew interior.

## What the player can see

The external harness on 0d66d0dd restores an Intercept Kelda journal, selects C06 and takes Foe Cam on 18 June 1984 at 06:08:21 UTC. This is a **paused placement test after the scripted event**. It injects the actor only for a render, then removes it. No private intent, new report or contact is sent to the HUD. Compare [quiet](evidence/kite/high-empty.jpg), [bank](evidence/kite/high-bank.jpg), [hover](evidence/kite/high-hover.jpg), [recall](evidence/kite/high-recall.jpg) and [Economy hover](evidence/kite/economy-hover.jpg).

Both tiers held the clock, Tern label and camera, returned to Sable via Home and saved the exact journal generated independently by the simulation. The quiet frame repeated byte for byte after removal and reload. Staging the hover again also repeated its hash. The harness waits for fonts and disables UI transitions in stills after observing an intermittent difference in the top-right controls. The film moves only the actor and wash. Its shutter approximation places 11 exposures per head over 1/50 s for the recording. The stills and draw counts use the runtime geometry. The film predates a final triangle winding correction inside the fin star.

### External comparison

Reviewed 16 Cold Waters and 14 Sea Power Steam gallery images alongside the [exterior study](COLD_VISUALS.md). Individual readers compared anonymized 600 × 338 images. Scores out of five are subjective. These are different poses and HUDs, with no shared scenario or claim about actual performance. No commercial images are distributed.

| Reader and frame | Silhouette | Maritime grounding | Legibility | Atmosphere |
| --- | ---: | ---: | ---: | ---: |
| 1 · [Cold Waters aircraft](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/541210/ss_41b1d09cc729e048ee1648c9fd16e852b3454735.1920x1080.jpg?t=1731022734) | 5 | 3 | 4 | 4 |
| 1 · [Sea Power helicopter](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1286220/ss_9e4e5243b23deeca763d7f3e1d0ffd052c4fd46e.1920x1080.jpg?t=1797431434) | 5 | 5 | 5 | 5 |
| 1 · Kite bank | 4 | 3 | 4 | 4 |
| 1 · Kite hover | 3 | 5 | 3 | 4 |
| 2 · Sea Power helicopter | 4 | 5 | 5 | 4 |
| 2 · Kite hover | 3 | 5 | 3 | 5 |
| 2 · [Same hover, lower eye](evidence/kite/high-low.jpg) | 2 | 4 | 2 | 4 |
| 2 · [Low eye, clear of stern](evidence/kite/high-offStern.jpg) | 5 | 3 | 5 | 4 |

Both readers preferred Sea Power's bank against the sky and strong ship wake. The hover shows height well but wave highlights hide the blades. Lowering the eye from 20.06 to 6.79 m through a 14 px orbit drag put the wheels on the apparent deck line. Moving the pass clear of the stern improved separation at a cost to visible wash. Preserve the player's orbit. Test oblique, banked approaches against a moving wake next.

## Integration for Build

1. Import `navalKite()` from `models/naval-kite.js` and `kiteWash()` from `models/kite-wash.js`. Allocate once per active aircraft and keep the groups separate. Metres, +Y up, −Z forward, origin on the ground under the mast. Place and bank the root in world space. The 7.95 m swept radius needs open space. Rotor pivots are at 5.82 and 4.67 m.
2. Call `actor.userData.sample(phaseSeconds, rpmFraction, near)`. Phase is integrated equivalent full-speed seconds at four turns per second. With constant speed use elapsed simulation time including the fractional second. Freeze phase on pause. The 0–1 speed input changes streak opacity only. Use the same public overhead pose until the crew reports a change. Never infer a hunt or early recall from hidden seed flags. Use a date and faction gate for this paint scheme.
3. Put the unbanked wash at mean sea level under the hover. Call `wash.userData.sample(seconds, strength, near, height)` with local metres in and height **above mean water** out. See the actual `eyeWave` adapter in `tools/kite-patrol.mjs`. Hold the last footprint during fade, then set strength to zero. Hide it outside the view. The test uses a calm front, fixed water time and a 32 m grid. Storm transitions and continuous wave fit remain open.
4. Keep placement, journal, sound and camera policy in Build. Check the actual 02:16–03:01 schedule, 02:24 recall, hidden exterior, reduced motion, chart, cold save, cloud and moonlight when connected. Remove both groups on teardown and dispose unique materials and geometries once. The heads share their material.

## Cost and verification

| 1440 × 900 Chromium via SwiftShader | Quiet | Airborne | Hover |
| --- | ---: | ---: | ---: |
| High draws / triangles | 3 / 198,792 | 8 / 204,482 | 10 / 205,954 |
| Economy draws / triangles | 3 / 32,766 | 6 / 35,238 | 8 / 35,942 |

Both tiers sample 289 heights for active wash. Economy removes streaks and fine drops and shortens the solid draw ranges. It retains the same backing buffers. No native GPU was available. Draw counts do not measure frame time.

Run from a full checkout with Node 24, Blender 4.3.2 on PATH, Chromium and FFmpeg with libx264.

```sh
node --test naval-kite.test.js flight-watch.test.js
node tools/kite-export.mjs /tmp/kite
node tools/kite-export.mjs /tmp/kite --far
npm run build
npm run offline
node tools/kite-patrol.mjs
FILM=patrol.mp4 OUT=results/kite-film node tools/kite-patrol.mjs
```

The first Blender round trip lost 48 duplicate faces at the windshield post and numeral joints. Removing the duplicates restored identical counts. Both saved Blender scenes now reopen and pass 97 sampled clearance checks, excluding only the central bearing within 15 cm. Three.js replays the GLBs at those frames. Maximum corner error was 0.000024 m rounded up, normal error below 0.00015 and paint error zero. High exports 5,546 solid triangles and Economy 2,472. Blender uses one material with repeating overlapping UVs. Runtime metalness, wash and streaks stay in Three.js. The two-second 48 fps clip loops on frames 0–95.

Production build and offline packaging passed. The suite on the flight-watch base with this work passed 1,941 of 1,943 tests. Two unrelated Moss hold assertions also failed before this asset was added.
