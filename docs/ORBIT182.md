# Low follow camera · 0.182

The 0.181 lighting comparison lost the entire boat when a diagonal drag carried the camera above water. Reproduce this in Open ocean at 1440×900 with a paused drag of 120 px right and 55 px down, then reverse it. The acceptance check is a visible hull throughout the three sampled poses and a return angle within 2° at the same clock reading.

A hard stop would leave a stretch of unresponsive input. The revised low camera progressively compresses upward pitch as the eye approaches the surface. The calculation uses the displayed orbit radius after zoom and viewport correction, with the pivot and bob offset included. The stored pitch remains reversible within the existing drag limits. The effect fades out between 14 and 8 m of water above the lifted pivot. Photo mode saves the uncompressed input and starts free orbit at the displayed pitch. A separate fix takes the starting elevation for the first manual drag in Match scale from the last displayed elevation.

The limit applies to ordinary low exterior follow on the player's regional boat. Photo mode, Match scale, other subjects, scripted shots and formation cameras keep their own framing. A player can still cross the surface in Photo mode. Keeping a steep photo pose can reapply the limit. A strong upward drag near the limit has little visible effect.

| Version | Start | Drag | Reverse |
|---|---|---|---|
| 0.181 | [Start](evidence/core182/before/initial.jpg) | [Drag](evidence/core182/before/orbit.jpg) | [Reverse](evidence/core182/before/returned.jpg) |
| 0.182 | [Start](evidence/core182/play/initial.jpg) | [Drag](evidence/core182/play/orbit.jpg) | [Reverse](evidence/core182/play/returned.jpg) |

Reproduce with the last standalone beside the checkout.

```sh
npm test -- --test-concurrency=4
npm run build
npm run offline
BUILD=../Abyss-0.181.0.html node tools/orbit182.mjs
node tools/orbit182.mjs
node tools/standalone.js
```

The [previous](evidence/core182/before/report.json) and [revised](evidence/core182/play/report.json) reports both record zero return error in degrees. Angular checks alone miss the loss of the boat in 0.181. Compare the [previous photo](evidence/core182/before/photo.jpg) with the [revised photo](evidence/core182/play/photo.jpg). Review of the first implementation found a shallow-water gap at 15 m and a risk of jumping to the raw pitch in Photo mode. The revision reaches full compression at 14 m and carries the displayed pitch into the free camera. Tests cover nine water heights by six radii by 261 input angles. Physical wave crossings at shallower depths, other presets and prolonged movement remain unverified.

Independent visual review confirmed matching subject framing, lighting and seabed detail between orbit and Photo mode in 0.182. Both older frames showed only water. Stills cannot establish transition smoothness.
