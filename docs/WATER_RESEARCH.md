# Water, waves and underwater rendering for Project Abyss

This review compares public source code with the ocean.js revision at bd5c1a5. The external projects were inspected statically. No reference game was run, no performance comparison was made and no external code or assets were imported. The implementation and test ideas below are proposals.

## First experiment · let the sea move the ships

The surface already has credible propagation rates. The larger mismatch is spatial. The shader samples waves in player-relative coordinates. A heading change rotates the surrounding world while the wave directions stay fixed in the player's frame. The vessel poses at lines 776–828 use separate clocks. A stationary tug can rise into a trough while the visible crest passes its bow.

1. Keep the camera-relative grid. Use a single table of wave vectors, angular frequencies, amplitudes and initial phases for both JavaScript and GLSL. Rotate the vectors into the local frame. Fold world displacement into each phase on the CPU in double precision, then reduce modulo 2π. Keep the wake in the hull frame initially. Check the north-to-negative-Z conversion on a 90° turn.
2. Sample the shared surface at port and starboard pairs near the bow, center and stern. Fit a plane using the mean and longitudinal and transverse height differences. Use pitch and roll relative to each vessel's heading. Suppress short ripples when sampling a long hull to avoid isolated waves tipping an entire ship. Blend the motion out with immersion. Preserve authored sinking motion separately.
3. Start with direct, spatially averaged presentation poses. If measured accelerations look abrupt, compare a damped response updated at a fixed step. Render-only springs must reset on reload, discontinuous time changes or newly visible models. Keep vessel movement and save outcomes independent of graphics rate.

This combines [Crest's multi-point sampling](https://github.com/wave-harmonic/crest/blob/03cad6837584918bfcc9c8cb54b8888b987178cc/crest/Assets/Crest/Crest/Scripts/Interaction/BoatProbes.cs#L150-L205) with the distinction between probe forces and actual hull clearance in [Contril's TypeScript boat-racing game](https://github.com/SourabhX16/Contril/blob/2e1e025434920998c4aa90c1e419316dae94b459/src/boat/boatPhysics.ts#L280-L325). Contril integrates pitch and roll with damping. Its racing-boat response cannot calibrate the larger vessels here. Plane fitting approximates visual attitude and does not solve hydrodynamic forces.

## Wave spectrum and detail

At lines 254–260, wavelength is 2π divided by the wave-vector magnitude. Assuming metres and seconds, the existing values give the following comparison with the linear deep-water relation ω = √(9.81 |k|). The difference is under 7% for each component. This says nothing about direction, wave energy, shallow water or vessel response.

| Wavelength (m) | Existing ω (rad/s) | Deep-water ω (rad/s) |
|---:|---:|---:|
| 34.2 | 1.26 | 1.34 |
| 21.8 | 1.64 | 1.68 |
| 10.7 | 2.42 | 2.40 |
| 7.6 | 2.88 | 2.84 |
| 4.3 | 3.70 | 3.79 |

Storm currently multiplies all amplitudes alike. The longest component is shorter than many hulls. Before adding more shader work, try replacing one component with longer swell and favor a family of wind-aligned waves for the others. Give swell and wind independent headings and vary their energy continuously. Preserve phase through weather changes. At grid spacings larger than half a wavelength, fade the corresponding geometric displacement and represent that detail with filtered shading. Inspect the horizon during a turn.

- The Three.js sailing simulator Namhae Sail separates [wind sea and swell](https://github.com/myeonnnn/namhae-sail/blob/610328cb4aa62b5bbd1e1211402e5f33adad577f/src/ocean/seaSpectrum.ts) and [smooths exposure changes](https://github.com/myeonnnn/namhae-sail/blob/610328cb4aa62b5bbd1e1211402e5f33adad577f/src/ocean/waves.ts#L55-L102). It iterates back to an undisplaced coordinate when sampling horizontally displaced waves. That inversion is unnecessary for the present height-only shader. Revisit it if adding Gerstner horizontal motion.
- [GodotOceanWaves](https://github.com/2Retr0/GodotOceanWaves/blob/a171446f8174348895aaafc426576c26261058b9/assets/shaders/compute/spectrum_compute.glsl#L81-L113) evaluates a JONSWAP spectrum, directional spreading and depth attenuation. A few weighted waves can borrow this structure without claiming spectral accuracy. Its compute pipeline cannot be dropped into WebGL2.
- [Bouny's Three.js FFT demo](https://github.com/jbouny/fft-ocean/blob/930c09676a7a86dd9b811a69907987704c55de96/js/shaders/FFTOceanShader.js) separates spectrum initialization, phase evolution, transforms and normals in WebGL shaders. Its older Three.js APIs and multiple texture passes make this a separate benchmark candidate. Measure floating-point render-target support, memory, readback risk and GPU time before adoption.

## Breaking crests and curved wakes

The present whitecaps depend on surface height, noise and a hull mask. The straight trail at lines 292–293 turns instantly with the player. Distinguish three phenomena.

- **Breaking waves.** [Godot's unpack pass](https://github.com/2Retr0/GodotOceanWaves/blob/a171446f8174348895aaafc426576c26261058b9/assets/shaders/compute/fft_unpack.glsl#L59-L67) and [Crest's foam update](https://github.com/wave-harmonic/crest/blob/03cad6837584918bfcc9c8cb54b8888b987178cc/crest/Assets/Crest/Crest/Shaders/Resources/UpdateFoam.compute#L45-L113) track compression and decay prior foam. With vertical displacement only, the horizontal mapping has determinant one. Instead test positive crest curvature, accumulated from the existing sine terms weighted by squared wave number, with a cap on the shortest band. Noise can break up its edges. Describe this as a visual proxy.
- **Wash.** Retain narrow waterline disturbance even at low speed. Keep it distinct from a forward-moving trail. Vary it with the sampled local wave and fade it as a hull submerges.
- **Wake memory.** [Namhae Sail](https://github.com/myeonnnn/namhae-sail/blob/610328cb4aa62b5bbd1e1211402e5f33adad577f/src/ocean/wake.ts#L120-L165) records time, heading, speed and position in a bounded history. Test one short player trail ribbon anchored to past stern positions, expanded by age and faded with elapsed simulation time. Avoid a per-pixel loop over every point. Never infer other ships' true motion from hidden simulation data.

## Crossing the surface

The camera currently switches media at mean sea level. A separate threshold swaps the mesh for an approximate underwater dome. [Crest's underwater effect](https://github.com/wave-harmonic/crest/blob/03cad6837584918bfcc9c8cb54b8888b987178cc/crest/Assets/Crest/Crest/Shaders/Underwater/UnderwaterEffect.hlsl#L85-L141) uses a surface mask, surface depth, scene depth and a meniscus term. This handles different water paths across a frame at additional cost.

Use sampled local surface height for the camera's medium and audio first. Apply the same value to sky, surface shading and scene fog. Keep the displaced mesh across the whole crossing and defer the dome until safely beneath the maximum wave excursion. A single sample cannot produce a correct split view. If the horizon still flashes, evaluate a near-surface-only mask and per-pixel underwater path length, with stronger red attenuation than blue-green. Validate with a fixed exposure and the same vessel crossing in both directions.

## Evidence to collect

| Trial | Proposed rejection condition |
|---|---|
| Sample 100 known mesh vertices at several headings and fixed times, compare CPU and GPU displacement via an offline debug pass | Maximum difference exceeds 2 cm within 500 m of origin. Compare vertices separately from interpolation between triangles. |
| Render the same calm and storm timelines with a tug and long ship at two frame rates | Motion diverges at common simulation times or flat water introduces rotation. Record waterline intersections at all six points. |
| Turn, stop, pause and reload during a wake | Prior trail swivels with the hull, advances during pause, or bridges a reload discontinuity. |
| Sweep camera through a crest, trough and dome threshold in both directions | One-frame full-screen tint reversal, inverted horizon, visible seam or sunlit geometry leaking through the sea. |
| Repeat the surface and deep tests in OCEAN.md at identical settings, then run on target M2 | Report p50, p95, p99 and worst frame with cold and warm runs separate. Keep the 30 FPS target open until measured on target hardware. |

## Provenance

Pinned repository license files identify [Wave Harmonic and contributors](https://github.com/wave-harmonic/crest/blob/03cad6837584918bfcc9c8cb54b8888b987178cc/LICENSE), [Ethan Truong](https://github.com/2Retr0/GodotOceanWaves/blob/a171446f8174348895aaafc426576c26261058b9/LICENSE), [myeonnnn](https://github.com/myeonnnn/namhae-sail/blob/610328cb4aa62b5bbd1e1211402e5f33adad577f/LICENSE) and [Jérémy Bouny](https://github.com/jbouny/fft-ocean/blob/930c09676a7a86dd9b811a69907987704c55de96/LICENSE) as MIT licensors. No root license was found in the inspected Contril tree. Treat that source as observation only. Repository license checks do not clear third-party assets or embedded code for redistribution.

## Underwater lighting sources

A second review checked these public graphics implementations. Their approaches informed the experiments. The shipped shaders are original.

- [Three.js Water r180](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/objects/Water.js#L150-L208) blends moving normal fields with Fresnel reflection. The [Three.js shaft demo](https://github.com/mrdoob/three.js/blob/r180/examples/webgl_postprocessing_godrays.html#L314-L353) blurs a depth mask three times. Additional passes remain a performance experiment. [MIT terms](https://github.com/mrdoob/three.js/blob/r180/LICENSE).
- [Crest underwater processing](https://github.com/wave-harmonic/crest/blob/master/crest/Assets/Crest/Crest/Shaders/Underwater/UnderwaterEffectShared.hlsl#L229-L247) applies caustics and color-dependent exponential fog. A dark red surface should lose its color before a comparable blue surface at distance. The experimental absorption values were chosen visually.
- [Evan Wallace’s WebGL Water](https://github.com/evanw/webgl-water/blob/master/renderer.js#L250-L269) estimates caustic intensity using projected area. That approach needs a light projection onto receiving geometry. The current hull shading uses a simpler moving pattern.
- [OpenMW’s water shader](https://github.com/OpenMW/openmw/blob/master/files/shaders/compatibility/water.frag#L208-L230) shows how directional sun scattering and a deep-water tint can coexist. GPL reference for observation only. The original conference talks could not be inspected.

## Implemented in 0.15

One table now drives GPU waves and CPU hull sampling. The ocean shader transforms local coordinates into the chart frame. Hull attitude uses 21 averaged patches. The main vessel's response fades as it submerges. A curvature term contributes to whitecaps, and a speed-dependent surface wash follows visible moving ships. Two experimental submarine shaders used separate RGB transmission factors over the submerged part of the camera ray. Reviewers preferred the original shading in both trials. The release retains the original submarine lighting. There is no FFT transform, wake history, full buoyancy solver or per-pixel interface mask.

The original five wave periods and wavelengths remain unchanged. The shader uses single-precision world positions. The two-wave buoy approximation still omits short chop. tools/wave-check.js uses WebGL2 transform feedback at 100 points, four headings, three times and two sea states. See docs/evidence/v15 for results and OCEAN.md for performance limitations.

### Comparison artifacts

- [Gale and moving ship](evidence/v15/weather-rain.png)
- [Original underwater light](evidence/v15/before-deep.png), [first trial](evidence/v15/rejected-deep.png) and [second trial](evidence/v15/revised-deep.png)
- [Second trial patch](evidence/v15/attenuation.patch), preserved separately from the release
- [CPU and GPU agreement](evidence/v15/waves.log)
- [Original surface](evidence/v15/before-surface.png) and [revised surface](evidence/v15/after-surface.png)

The first blind reviewer preferred the original underwater hull contrast. Both surface images tied. A second reviewer preferred the original underwater light by a small margin, citing more legible seams and stern details. The second trial restored the lower silhouette but darkened the fins. The surface still has regular wave patterns and streaked clouds. No matched footage from external games was available. These are internal still-image reviews.
