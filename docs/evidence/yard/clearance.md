# Clearance review

Blender 4.3.2 checked 347 secondary meshes in 88 scenes against the fixed hull and one another at 24 poses per scene, from 0 to 11.5 seconds in half-second steps. This caught three cases where an edge passed through another surface well away from its intended joint. A separate support check caught a small gap beneath the Essex deck mounts.

| Scene | First observation | Change and retest |
|---|---|---|
| Golf | Both screws overlapped fixed surfaces near the tips at every pose. | Moved the pivots aft. Neither side crossed outside the hub region in a 72-frame rotation. |
| Olna | Six moving frames crossed the platform or railing at six poses. | Adjusted their placement. All six passed 24 samples, with a separate 96-sample check of the revised frames. |
| Oscar I | Both rails crossed adjacent details at ten poses. | Shortened and repositioned the rails. The revised clearances passed all 288 frames. |
| Essex | Two shoe assemblies were 42 mm above deck. | Extended the feet down 90 mm. Both now meet the underlying deck at all 24 samples. |

A suspended hose on an earlier supply export extended over 50 m below the waterline. The revised geometry clears that anomaly. The packer checks the lowest point on each new static model and the GLB playback check samples moving parts.

Persistent contacts at hinges, shafts, sliders and bearings are expected. An overlap between triangles does not measure penetration depth. Half-second samples cannot rule out clipping between poses or enclosed surfaces. No fluid or mechanical loads were modeled.
