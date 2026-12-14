# Sea Power stills compared with Project Abyss v17

**Keep the readable chart and consistent ship sizing. Improve waterline detail and separation between ships before changing the camera scale.** On the chart I can pick out each of the five named units in the v17 event frame. In the exterior view, two ships briefly look like one structure where the foreground funnel crosses the farther hull.

## Evidence and viewing conditions

I inspected three public screenshots directly through GitHub at the revisions linked below. They come from community mod projects. Their composition is evidence for these particular images only. The original game's default presentation remains unverified. No reference image is bundled here.

| Sea Power still | Source dimensions | Visible comparison |
| --- | --- | --- |
| [SeaPowerUX chart with picture-in-picture](https://github.com/MoseySauce/SeaPowerUX/blob/dd01dfec00ab39448b96be19a448a167f6f7df97/docs/screenshots/pip.png) | 1920 × 1200 | Chart coverage, labels and inset |
| [Hearts of Oak surface view](https://github.com/brothermunro/heartsofoak/blob/02accce9fd1fec433f787b2d28b68538bc7307d3/Type%2023%20Duke%20Class/Screenshot%202024-12-05%20084334.jpg) | 2560 × 1440 | Broadside framing, spray, reflections and light |
| [Hearts of Oak underwater view](https://github.com/brothermunro/heartsofoak/blob/02accce9fd1fec433f787b2d28b68538bc7307d3/Swiftsure%20Class/Screenshot%202024-11-29%20100541.jpg) | 2560 × 1440 | Water above the hull and tonal separation |

I viewed the complete reference frames. I checked the seven 1280 × 720 [v17 stills](evidence/v17/) at 640 × 360 for overall composition and reopened the event chart and Kelda exterior at source size. I viewed the wide chart at 1920 × 810. This was a single, unblinded still-image review. The subjects, weather, camera angles, lenses and screen resolutions differ. Widths below are visual estimates across the full frame including interface space. These images cannot establish motion, physical simulation accuracy, performance or player preference.

## Chart and controls

The SeaPowerUX chart fills almost the whole screen. Thin gray lines and a restrained coastline keep the background quiet. The lower-left inset shows the ship and sky without leaving the chart, though the dark ship nearly disappears into the water. Several blue labels overlap near the centre despite open space to the right.

The v17 [local](evidence/v17/scale-local.png) and [event](evidence/v17/scale-event.png) charts trade space for a persistent roster and instruments. The plotted area takes roughly 60% of the event frame. The gold North Passage label clears Skeld, and the highlighted roster row and pause message agree. The event panel fits down to “All clear”. Kelda and Tern still sit close to the gold ring. At [coast scale](evidence/v17/scale-coast.png), similar-weight contour lines compete with the two inactive patrol markers. The [wide view](evidence/v17/scale-wide.png) leaves large empty margins outside the rectangular chart.

## Sea, framing and scale

The surface reference gives one ship about 54% of frame width. Small patches of spray, a broken reflection below the hull, uneven paint and scattered whitecaps connect the ship to the sea. The darker water beneath the hull helps separate its edge from the horizon. In [Kelda](evidence/v17/scale-C05.png) and [Tern](evidence/v17/scale-C06.png), the warm haze and receding headland give a strong sense of distance. The foreground highlights form long, evenly spaced lines. The hulls meet the water with little local change in texture. The pale orders panel draws the eye away from Tern.

Kelda spans about 470 pixels and Tern about 330 pixels. Their width ratio of roughly 1.42 agrees closely with the displayed lengths of 179 m and 127 m. In the [museum](evidence/v17/scale-museum.png) and [hull chart](evidence/v17/scale-hulls.png), the 84 m boat spans about 1.7 ruler lengths against a 50 m scale. These checks support internal visual consistency in the sampled views.

The underwater reference hull occupies about 35% of frame width. The low viewpoint puts the dark underside against open blue water. Fine streaks of reflected light above the sail and a softer gradient below give separate depth cues. V17 has no corresponding submerged exterior, so that comparison remains open.

## Next comparison

1. Capture the same two exterior subjects at 00:18, 1280 × 720 with Match scale enabled. Keep the width ratio within 5% of 179/127. Check whether both ships have distinct outlines and waterlines at half size.
2. Compare the current sea against a version with shorter broken highlights and localized reflection and foam. Hold the camera, weather and lighting fixed. Ask a blinded reviewer which hull sits more convincingly in the water, allowing a tie.
3. Repeat the event and coast views. Require five legible unit names on the local chart, three distinct patrol markers on the overview and no clipped status text. Capture a separate underwater view before judging underwater atmosphere.

## December 14 · Desktop stations in 0.19

The uploaded [Stormbirds hands-on](https://stormbirds.blog/2024/11/09/hands-on-with-sea-power-naval-combat-in-the-missile-age/) shows two different uses of screen space. Page 4 gives a lower-left chart roughly half the width and height while leaving time controls exposed. Page 9 shrinks the chart beside a contextual reference panel. Page 8 gives a separate underwater lighting benchmark, with the hull fading into darker water below a broken bright surface. The reviewer's impression of smoothness supplies no frame timing.

[Basalt On Fire’s Cold Waters review](https://medium.com/@BasaltOnFire/how-great-is-cold-waters-5e8062f1367c), read from the supplied PDF, shows campaign scale and news on pages 4–6 and a dark tabbed station under a visible horizon on page 7. Page 9 describes the frustration of being unable to leave after apparent success. For Abyss, a visible reason for delayed return takes priority over adding another modal. The campaign news idea remains open. Both PDFs are private research sources. No assets from either are included.

The bright panel in [0.18](evidence/v18/visual-supply.png) competes with the horizon. The independent desktop reviewer suggested folding it. An extra sea window over the main chart would obscure contacts. Instead the existing sea view now has two chart sizes, plus a live folded mode in either view. In a paused 1280 × 720 Iceland patrol the chart expands from 980 to 1280 pixels across. The 32 pixel strip uses some vertical space. It keeps the objective and condition visible while detailed orders require reopening the panel.

Compare the [first attempt](evidence/v19/rejected-wide.png) with the [revised framing](evidence/v19/layout-wide.png) at 00:18. The first pass clipped the bow and crowded names around the transit vessel. The revision budgets for both obscured edges and separates inset labels with leader lines. Check the [folded chart](evidence/v19/layout-chart.png) and [open water](evidence/v19/layout-sea.png) too. The stopping test is unchanged camera subject and helm orders through display changes, a working clock on resume and a return to the original chart width.
