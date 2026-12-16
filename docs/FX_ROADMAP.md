# Torpedoes, VLS missiles and environmental effects

**Planned for the 1987 art track.** Work starts alongside the civilian fleet. These are proposed fictional game visuals. The current studio inventory and its 48-model count exclude these additions. Each batch gets a separate review and a fallback for Economy.

## First batch · Underwater

- **Torpedo art.** Create two original exterior silhouettes in Blender. Provide editable surfaces, UVs, paint masks, restrained wear and reduced versions for distance. Test recognition in clear water and green coastal haze.
- **Trail art.** Build a shared library of suspended bubbles, broken foam, drifting particles and fading turbulence. Preserve the distinction between a transient trail, a vessel wake and an existing leak.
- **Review.** Inspect the silhouette in profile and at an oblique angle, then watch the full fade in motion. Check silhouettes at 200 pixels, look for repeated particle patterns, and reject a trail that pops or restarts after a camera cut.

## Second batch · Air and water

- **Vertical launch system (VLS) missile art.** Develop a fictional exterior model, a simplified distant silhouette and a separate animated deck vignette. Keep this as a standalone visual study until the game has an appropriate public event.
- **Atmospheric effects.** Layer brief reflected light, smoke, vapour, backlit mist and wind-blown spray. Test the same effect against open sky, clouds and a dark sea. Offer a reduced-flash setting.
- **Review.** Compare a wide view, deck-level framing and a waterline crossing. Reject square particle edges, abrupt clipping at the surface, persistent bloom or any camera effect that hides important instruments.

## Third batch · Impact and aftermath

- **Water.** Add splash crowns, foam patches, underwater bubble clouds, surface ripples and suspended sediment with different appearances over rock and sand.
- **Vessel condition.** Build wet and scorched paint masks, small floating debris, smoke, firelight and fading steam. Reuse the existing visible damage and repair states. Keep old stains distinct from fresh emissions.
- **Sound and accessibility.** Pair the effects with original above-water and submerged sound layers. Check muted playback, reduced flashes and reduced camera motion. The incident should remain readable with sound off.

## Handoff and acceptance

Art owns the meshes, materials, effects, animation clips and sound references. Gameplay owns the event and its visibility. Render only states made available to the player. No new simulation rules are proposed here.

1. Start in an isolated art scene. Supply one near and one distant representation with a bounded effect count. Keep original sources and a reproducible export command.
2. Capture two angles and matched 10-second clips at 1440 × 900, with identical lighting, time and camera movement. Include clear water, overcast conditions and at least one night shot.
3. Test pause, accelerated time, camera changes, chart return and save restoration. Require no duplicated bursts, sound repeats, lingering particles after expiry or hidden-state cues.
4. Record draws, transparent overdraw, peak live particles, memory and frame-time percentiles on Balanced and Economy. Compare against the same scene with effects disabled. Keep hardware results separate from software rendering.
5. Ask an independent reviewer to score silhouette, scale, material, motion, scene readability and continuity. Shuffle the candidate and baseline clips, retain losses and record unresolved defects. Submit only the verified slice for team review.
