# Ice passage · Independent visual review

I inspected all fifteen initial 1440 × 900 game frames at native size. Each model has three views in `results/ice/proof`. The `main` and `motion` frames use the same camera 3.1 seconds apart. The `beam` frame uses a different angle at 4.7 seconds. Measurements come from the loaded model bounds in `stats.json`, with fittings included. Length and width are horizontal spans. Heights and depths refer to the resting waterline. Camera distance varies by model.

Grades reflect one internal reviewer’s unblinded judgment. A means convincing at this distance, B means readily identifiable with visible simplifications and C means a defect interferes with recognition. The frames establish changes in pose and immersion. They cannot verify animation continuity, submerged detail, frame rate or performance on a Mac.

## Visual comparisons

The Cold Waters manual images on pages 5 and 43 show a low horizon with overlapping vessels and a broadside against hills. Both are menu compositions. The Sea Power community still gives fine rigging room against the sky, concentrates wear near the waterline and breaks the hull reflection into patches. Here the fractured reflections work well. The continuous pale shelf beneath the dark coastal ridge makes the hills appear suspended, and several masts merge with the ridge. Vary the shelf height and soften the transition to water. A lower camera would help separate the rigging. These references differ in weather, camera and subject. The polar photographs inform particular shapes and paint choices. None verifies this fictional fleet or ice field in 1987.

## Berg · B− · 1b320632

The iceberg spans **61.73 × 35.96 m**, rising 17.21 m above water and extending 27.99 m below. The taller left shoulder, offset opening and low opposite foot in `berg-main` give the arch a recognizable profile. Light catches the crest while the underside turns a deep turquoise. The horizontal blue bands are too even, and the rounded sides lack the sharp fins and flutes in the Antarctic studies.

The stepped cuts are clearest in `berg-beam`, where the opening disappears and a launch seems perched on the crest. Try the opposite quarter. In `berg-motion` the retreating wave exposes a broad, flat blue ledge at lower left and a separate pale spot. The studio view confirms a continuous underwater shelf. Lower or break up its outer edge and recheck both wave phases. The game applies damped wave motion to a single mesh. The frames show no horizontal drift or calving.

## Rime · B+ · ec5cda42

The icebreaker spans **84.20 × 19.27 m**, with 30.46 m above water and 6.70 m below. The rising black bow, orange flanks, stepped bridge and large red funnel remain distinct in `rime-main`. The dark bow loses its lower edge over shadowed water. The pale trim helps. More uneven scraping near the shoulder would give it some of the wear seen on Polarstern. Direct contact with snow remains untested.

Compared with the earlier studio version, the snowflake replaces a plain V, and a crane, rope coils, stairs and anchor give the empty decks a clear purpose. The winch and crane shadows help in `rime-beam`, but the stern clears the lower edge by only about 9 pixels. Pull back and shift the main bearing to separate the iceberg from the funnel. The scanner turns from broadside to nearly end-on in `rime-motion` and the dark red underbody disappears behind a crest. The 2.5-second clip includes flag and twin screw animation. The screws are out of sight.

## Nansen Fjord · Fjell · B+ · e68dd00f

The research ship spans **63.23 × 13.29 m**, with 24.05 m above water and 4.40 m below. The high bow, sloping bridge windows and sudden drop to the working deck echo the Gunnerus study. In `fjell-main`, the thin white stripe and circular ports follow the rise of the blue hull. The marked hatch, anchor shadow and small tire fenders give a useful sense of scale. The dark windows and nearly uniform cream walls still look flat. Deepen the shade under the galleries and vary the glazing.

The yellow stern frame and orange sampler stand clear from both sides. In `fjell-motion` the sampler sits higher relative to the frame and the wire shortens. This is the clearest working motion in the set. The full 10-second lift and return remain unchecked. In `fjell-beam` a distant floe overlaps the mast and the right edge cuts off a background ship. The initial station name reads Fjell while the hull says Nansen Fjord. Use one public name in both places.

## Floe · B · 3097ebbd

The rafted ice spans **27.60 × 20.10 m**, reaching 2.73 m above water and 3.95 m below. In `floe-main` a wave hides much of the front edge. The low outer sheets and concentrated pile of upright slabs remain clear against the water, as in the pressure ridge study. Snow catches the light and blue fracture faces give the ice thickness. The revised studio view adds chips and streaks over the previously bare plates. Close up, some upended blocks still have perfectly straight sides and equal thickness.

The high `floe-beam` view reveals a useful wedge of dark water between the plates but clips the distant ship’s mast. Vary the edge thickness and deepen a few fissures. In `floe-motion` the wave falls away, revealing a much broader apron of rubble. The whole raft moves together. Individual fragments have no independent drift or collision.

## Snowcap · B+ · d5259214

The carrier spans **116.17 × 18.10 m**, with 30.00 m above water and 6.40 m below. The pale hull, high aft bridge, twin yellow cargo frames and long green hatch line separate it from both shorter ships. The dark stays remain legible across the open spans in `snowcap-main`. The raised view in `snowcap-beam` reveals rows of fans, red vent mouths, orange boats and mooring coils. Light picks out the roof and deck edges. The repeating vent groups and broad, evenly shaded hull panels look unusually clean. Concentrate runoff below a few openings and soften the visible bands around the stern.

In `snowcap-motion` the stern lifts enough to reveal more red paint and the scanner looks narrower. The 2.5-second clip drives the scanner and submerged screw. The stills cannot establish screw motion. The flag and cargo gear are fixed. The available photograph supports the pale hull and aft bridge only. The refrigeration equipment and period rig remain artistic interpretations.

## Second review · Revised desktop captures

I checked all 15 corresponding frames in `results/ice/accepted` at the same viewport and times, including the unchanged primary and motion frames for Nansen Fjord. I also checked the station selector in `bridge.jpg` and the animation channels in the five exported models. The earlier judgments above refer to the initial captures. The revised set keeps every primary subject fully in frame. The following grades cover the revised set.

- **Berg · B.** The opposite side now shows the entire arch and the steep cuts, with Rime just above the crest for scale. The vertical slots are conspicuously parallel and the low blue ledge remains exposed in the later wave phase.
- **Rime · B+.** The new bearing moves the ice clear of the funnel and sets the bow against sunlit water. The second view leaves about 160 pixels below the stern and shows the whole working deck. The flag also changes shape between samples. Distant waves align in conspicuous rows above the ship at right.
- **Nansen Fjord · B+.** The selector now matches the painted name. The small background overlap at the mast and the clipped carrier on the right remain in the secondary view. The primary view is still the best evidence for the sampler lift.
- **Floe · B · 01e48a3a.** The revised mesh keeps the same measured bounds. The higher camera isolates the pressure ridge and loses the background ships as scale cues. More of the fractured edge is visible in the first frame. A crest covers much of that edge in the later frame. The reverse shows a large irregular opening and a convincing trail of chips. Bright radial creases on several snow plates still reveal the underlying triangles.
- **Snowcap · B+.** The more level broadside makes the rise of the bow and the spacing of the cargo frames clearer. The aft scanner turns nearly end-on in the later sample. The higher reverse gives useful fleet context, although the right edge cuts across Nansen Fjord.

For the next pass, keep the reverse views of Berg and Rime. Recheck the iceberg ledge through a wave trough and watch one complete sampler cycle. The lower camera used in the first floe view remains useful for judging how much of the leading edge disappears behind a crest.
