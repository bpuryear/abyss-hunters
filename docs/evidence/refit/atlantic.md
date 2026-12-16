# Atlantic twelve · internal visual review for #3, #8 and #215

Retain all twelve baseline models for this pass. The closest calls are Swiftsure against dark water and Tango behind a wave. The quarter views still show both outlines. The captures give too little evidence to attribute broadside losses to the meshes. Prioritize a moving comparison of those two before changing their shapes.

## Evidence and limits

I inspected the archived 1440 × 900 game views in docs/evidence/atlantic12/*-quarter.jpg reduced to 620 pixels wide, the Spruance and Tango sequence in motion.jpg, the isolated v2.jpg sheet and the matching scratch/eras/review/v2 renders. The last two expose shape below the waterline and normalize apparent length. Those features cannot decide recognition in play. No Atlantic twelve game views appeared in scratch/eras/final or calm. All observations below concern prior captures. I made no new captures, measured no new performance and ran no player trials.

The Cold Waters manual port inset on page 43 leaves a quiet strip for text while the skyline remains visible. The Sea Power still separates a pale side from darker, broken reflections with a short bright patch near the bow. In these game frames the Photo bar clears the subject, but bright parallel waves compete with long low forms. These are composition checks using the two supplied stills and docs/COLD_VISUALS.md and SEA_VISUALS.md. Lighting and framing differ.

The Atlantic sources.md log records two inspected Udaloy photographs and nine catalog leads. The later sister ship supports lighting comparisons only. The additional supplement.md images have uncertain dates and provenance, especially the Oscar variant and Swiftsure attribution. I read the logs without independently authenticating the photographs. No period or historical accuracy verdict follows.

## Per-class decisions

Side overlap below is archived full versus distant silhouette intersection over union from metrics.json at 2.4 pixels per metre. It measures detail retention within a model. It cannot show whether two different models look alike. Proposed tests use the same distance, light and elapsed time across classes, with names and painted numbers hidden. For motion, sample ten one-second intervals in each of beam and quarter at normal zoom, reviewing at half size. For pair tests, shuffle five examples per class and score each class separately. All thresholds are proposed and untested.

| Class | Decision · side overlap | What survives and what weakens | Next measurable check |
|---|---|---|---|
| Los Angeles | Retain · 99.70% | A short sail over a long shallow arc leaves a large stretch of bare back. Glare softens the rounded bow until the foam becomes its strongest edge. | Trace the bow independently of foam in at least 8/10 samples per angle. |
| Sturgeon | Retain · 99.94% | The sail stands higher relative to the shorter body than on Los Angeles. A nearly continuous bright rim flattens the near side. | Score at least 4/5 against Los Angeles and count frames where a bright rim spans over half the visible length. |
| Swiftsure | Retain · 99.80% | A broad, upright sail interrupts a compact smooth back. Dark water consumes the aft shoulder, leaving the sail to carry most of the shape. | Mark both ends in at least 8/10 samples per angle, then repeat in softer light if it fails. |
| Foxtrot | Retain · 99.35% | The raised central step and straight upper run to a blunt end distinguish it from Tango. Fine edge detail vanishes early. | Score at least 4/5 against Tango in both detail settings at the same distance. |
| Tango | Retain · 99.42% | The tall central block and descending nose read well in quarter. In the small running sequence a wave merges with the forward slope. | Count consecutive hidden bow samples. Flag two or more in a row and compare a slightly higher camera at fixed range. |
| Oscar I | Retain · 99.81% | A long low sail sits on a much wider lit shoulder. Broad flat sections interrupt the curved highlight, particularly forward. | Review a ten-step orbit and flag any fixed straight break crossing over a quarter of the lit shoulder in three successive frames. |
| Oliver Hazard Perry | Retain · 99.71% | One prominent peak and a sloped funnel rise from a long level block. The pale side and roof merge aft as the view shrinks. | Score at least 4/5 against Type 22 at half size without the large bow numeral. |
| Spruance | Retain · 99.84% | Two tall groups frame a clear central notch even in the running strip. Repeated vertical seams dominate the long blue flank at closer range. | Keep the notch visible in at least 9/10 samples per angle and compare seam visibility at full and half size. |
| Type 42 | Retain · 99.65% | Two high peaks bracket a lower funnel. The dark aft peak weakens on the isolated sheet but remains distinct at sea. | Identify two separate peaks in at least 9/10 samples per angle against both bright sky and darker water. |
| Type 22 | Retain · 99.69% | One tall forward peak contrasts with a low aft cluster and broad central funnel. The smaller aft shapes merge into the roof. | Score at least 4/5 against Type 42 in grayscale at half size. |
| Udaloy I | Retain · 99.86% | The paired funnels and upper peaks step down to a low aft block. The valley survives, though uniform orange roofs reduce separation between levels. | Score at least 4/5 against Sovremenny with color removed, then compare the count in color. |
| Sovremenny | Retain · 99.92% | One broad stack occupies the gap between unequal peaks. The open central deck is persuasive from above but compresses at low angles. | Score at least 4/5 against Udaloy at beam as well as quarter, recording any loss when the deck disappears. |

These decisions cover visual retention only. Reload, motion stability, current build parity and unaided human recognition remain separate checks.
