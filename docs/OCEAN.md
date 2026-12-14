# Ocean cost experiment

The full renderer retains the original CSS pixel resolution, antialiasing, five waves, four noise octaves, atmospheric rays and model geometry. The explicit third argument to `render(state, time, eco = false)` switches to half resolution (480 px width cap), and reduces the 300×300 surface grid to 100×100. Eco affects only the external view.

The original renderer drew both the sky and a densely tessellated sea overhead. Now opaque objects draw first. When the camera is over 10 m underwater and the boat is deeper than 12 m, the dome shader estimates the visible water surface along the view ray with one wave correction. It skips fogged rays beyond 600 m. Surface ships are hidden in this mode to prevent above-water geometry showing through. Near the waterline the displaced mesh remains essential for silhouettes. A seeded 512² field replaces per-fragment hashing. The pattern changes and can repeat at long distances. The underwater approximation can briefly shift ripples when crossing the threshold. Surface aliasing and waterline transitions still need work.

## Synchronized render samples, milliseconds

Debian 13, Xeon Platinum 8370C host, four CPU quota, Chromium 156.0.8078.79 headless with SwiftShader. 960×540 viewport, default camera, own vessel only, speed 18 and storm 0.35. Baseline from 0db3ebb. One warm-up per depth then five sequential calls timed via performance.now including a one-pixel readback to force completion. The readback stalls the pipeline. Short runs and shared machine load make small differences inconclusive. These measurements isolate rendering and cannot verify play rate or M2 performance.

| View | Baseline median | Ray change median | Ray + noise median | Eco median |
| --- | ---: | ---: | ---: | ---: |
| 38 m | 1010 | 257 | 130 | 95 |
| Surface | 1282 | 973 | 1131 | 221 |

The underwater saving warrants retaining the change. Full surface rendering remains very expensive on software. The surface result worsened between intermediate and final versions, within the broad observed variation. Review of stills at t=3 showed the same framing, visible underwater shafts, hull silhouette and wake, with changed wave highlights and clouds.

Reproduce in an isolated Vite page with a full-viewport canvas and the same browser. Refresh between modes. Use a fixed canvas with CSS width and height to prevent resizing feedback.

```js
import { createOcean } from './ocean.js'
const canvas = document.querySelector('canvas')
const draw = createOcean(canvas)
const gl = canvas.getContext('webgl2')
const eco = false
for (const depth of [38, 0]) {
  const samples = Array.from({length:6}, (_,i) => {
    const t = performance.now()
    draw({depth, speed:18, storm:.35}, 2.5 + i/10, eco)
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return performance.now() - t
  })
  console.log(depth, samples.slice(1))
}
```

## Second pass

After two losses in [blind still review](QUALITY_SCORECARD.md), rotate octave coordinates, use trilinear mip filtering, average distant facets into haze, add a rim light and sample a moving light pattern on the vessel. The isolated timings in [PERFORMANCE.md](PERFORMANCE.md) supersede the intermediate measurements above for the current build. The game keeps full detail until the player opts into economy graphics.

## 0.15 · Wave field and trial results
The [research log](WATER_RESEARCH.md) records the open-source comparisons. A single analytic field now drives water height, surface normals and a 21-patch heave and inclination estimate. Phase is chart anchored, so yaw and translation change the sample position. The vessel footprint uses an analytic area integral per patch. Roll and pitch are smoothly limited for presentation. Tests compare the predicted orientation with 40,320 midpoint samples for each of four cases. They do not validate actual sea trials.

The WebGL2 vertex check covered 2,400 positions and conditions. Maximum height discrepancy was 0.00057 m, below the 0.02 m threshold. This measures CPU versus GPU arithmetic before triangle interpolation. It does not measure the distance from the hull to the displaced mesh. The game still samples a mean plane to decide when the camera changes medium.

At 960 × 540 in Chromium SwiftShader, tools/sea-profile.js forces a synchronous pixel read after each draw. There are six samples per depth, including cold start, with the median of the final five used as a rough diagnostic. The baseline medians were 235 ms underwater and 1,382 ms above. The release run was slower at 364 ms underwater and 1,915 ms above. These tiny samples have high host variance. Neither the reported timings nor the visual tests establish M2 performance. Logs include the two rejected underwater passes for comparison.

An immediate repeat on the same release measured 249.5 ms underwater and 1,382.2 ms at the surface. This leaves the net performance impact inconclusive. Both runs are well below real-time responsiveness on the software renderer.
