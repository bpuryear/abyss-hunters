# Two Royal Navy Sea Cat installations

[Art for #215](https://github.com/bpuryear/abyss-hunters/issues/215) and [#397](https://github.com/bpuryear/abyss-hunters/issues/397), following [#454](https://github.com/bpuryear/abyss-hunters/pull/454). The Type 21 and Leander already have individual hulls. Both had the same alternating red and yellow missile noses and heavy straight rails. This refit gives the escorts different loads, silhouettes, paint and starting views. The patrol clock moves the launcher. The number of rounds shown is fixed. Build owns ammunition state, targeting and firing events.

![Amazon on patrol](evidence/sea-cat/amazon-turn.webp)

Choose **New patrol → Custom → Coastal drill**. For Transit vessel choose **Type 21** or **Leander**. Set Advanced encounter 4. Follow Transit from Contacts and pause at 00:03. Press P and choose **Sea Cat launcher**. Select **Keep angle** and resume on High to watch the mount reverse. Switch boat to clear the angle. On Economy use Photo for the close view.

| Ship | Photo at 00:03 | Running at 00:09 | Full triangles | Reduced triangles |
| --- | --- | --- | ---: | ---: |
| HMS Amazon F169 | [Open guides](evidence/sea-cat/amazon.webp) | [Turn](evidence/sea-cat/amazon-turn.webp) | 35,006 → 34,938 | 15,870 → 15,942 |
| HMS Ariadne F72 | [Four rounds](evidence/sea-cat/ariadne.webp) | [Turn](evidence/sea-cat/ariadne-turn.webp) | 39,128 → 39,628 | 20,694 → 21,238 |

## Reading the photographs

[Amazon at Pearl Harbor on 1 June 1986](https://upload.wikimedia.org/wikipedia/commons/b/ba/Lynx_HAS2_on_HMS_Amazon_%28F169%29_at_Pearl_Harbor_1986.JPEG) is the key correction. Look above the hangar, near pixel 2380, 400. The long yellow cylinder occupies the center. Two red points sit above the dark bodies. Daylight shows through the nearer lower guides. The game leaves both lower positions open by inference and pauses at a comparable elevated angle. The second empty rail and the exact appearance in 1987 are uncertain.

[Ariadne at Portsmouth in August 1984](https://www.flickr.com/photos/jahenton/52093025253/) shows the launcher over the hangar door. [A firing photo captioned 1977](https://www.flickr.com/photos/22236689@N08/2143766525/) shows thin guides, a curved band and dark breech openings. The director obscures the launcher in [the October 1987 view](https://www.flickr.com/photos/203266522@N05/54888079613/). The pale aerial and full rack are artistic choices. [NavWeaps](https://www.navweaps.com/Weapons/WMBR_Sea_Cat.php) distinguishes the Leander and Amazon installations. The game shares the mechanical model between them and does not reproduce every mark-specific detail.

## Criticism and revision

The first pass still had a broad, faceted aerial hiding a missile. The revised Blender source shares vertices around the aerial and noses for smooth lighting, narrows the transverse straps, recesses the rear outlets and opens Amazon's lower rails. Guides and rounds move with the elevating body. The tight sun shadow is limited to the selected close-up.

The [blinded comparison](evidence/sea-cat/blind.webp) includes two comparisons against the old meshes and two against the first revision. The reviewer chose left, right, right, right. The revised model won both Amazon comparisons. On Ariadne the first revision won the last row because the two upper rounds overlapped in the shared camera angle. The [follow-up](evidence/sea-cat/ariadne-angle.webp) changes only Ariadne's starting view. The reviewer preferred the right image, where all four tips are distinct. These are judgments of complete shots. Some views differ in pose and framing.

## Verification

[Clearance, animation comparison, screen bounds, shadow sampling and journal checks](evidence/sea-cat/checks.txt). Blender 4.3.2 cleared both rigs at 289 frames each. The largest sampled difference between the packed model and GLB was under 0.000003 m across 8,927,788 vertex samples. Rebuilding the two ships reproduced the packed register and cover map exactly. The other 61 ships are unchanged. The cost increased most on Ariadne's reduced hull. Both loads and aerials remain visible at both levels. Neither ship needs a separate draw for each round.

At 2.4 pixels per metre, the silhouette checks returned 0.9852 side and 0.9986 overhead on Amazon, 0.9898 and 0.9970 on Ariadne. These numbers measure overlap between detail levels. They do not establish historical accuracy. The six one-second samples after Keep angle check that the shadow and visible geometry agree. Both patrols preserved the parent journal hash after the Photo subject switch and return. Economy restored each launcher when Photo reopened.

The Vite and offline builds passed. All 388 focused checks passed. The full art suite passed 2,197 of 2,198, with the existing Moss East hold estimate failure in moss-hold.test.js. The browser used SwiftShader. Hardware frame time remains unverified.

A disposable fleet assembly against main a173a3ed used fa620ef1 before the final Ariadne camera adjustment. It built and passed 400 focused checks. Both [assembled patrols](evidence/sea-cat/assembly.webp) preserved their mount, ensign and journal hashes. The images differed slightly. The preview's bearing pass retained more geometry at distance, bringing Amazon to 16,502 triangles and Ariadne to 21,654. The final camera adjustment was verified on the art branch. Build retains control of integration.

## Next reference to check

Bristol uses the shared Type 42 Sea Dart asset. [Bristol in August 1975](https://commons.wikimedia.org/wiki/File:Sea_Dart_missile_system_on_HMS_Bristol_-_geograph.org.uk_-_7266138.jpg) shows deep tapered overhead beams, a broad central housing and boxy lower cabinets. Compare those with the current narrow supports. The red display rounds are poor evidence of operational paint. [Ascension in 1982](https://commons.wikimedia.org/wiki/File:Bristol_at_Ascension_2.JPG) provides a wider context. Check the Type 42 separately before changing a shared model.

## Reproduce

In a complete art checkout with Blender, Node 24 and npm dependencies installed, run the two generators and export the animated handoff. The first directory holds the unadorned rigs used for clearance. The animated subdirectory includes the ensigns.

```sh
work=$(mktemp -d)
ships="type21 leander"
blender -b --factory-startup -t 3 --python-exit-code 1 -P tools/wave2/inshore.py -- "$work" $ships
node tools/pack-naval.mjs "$work" $ships
git diff --exit-code -- models/naval.json models/deck-cover.json
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/cg47-clearance.py -- "$work" $ships
node tools/eastern-parity.mjs "$work" $ships
blender -b --factory-startup -t 2 --python-exit-code 1 -P tools/wave2/animate.py -- "$work" "$work/animated" $ships
node tools/wave2/check.mjs "$work/animated" $ships
node tools/check-naval.mjs
node --test seacat.test.js mk26.test.js fleet-stations.test.js deck-motion.test.js
npm run offline
for ship in $ships
do
  MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship"
  LIVE_RAILS=1 MODEL=$ship node tools/wave2/cg47-patrol.mjs dist/Abyss.html "$work/$ship-live"
done
```
