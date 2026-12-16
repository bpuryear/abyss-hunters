## Shelf Dive · first independent image and motion review

I inspected the 15 initial 1440 × 900 captures from `tools/fauna/capture.mjs` at widths of 680–970 pixels. Each animal has one discovery view and two orbit views. Grades are unblinded judgments of legibility, resemblance and integration. A means convincing in all views, B means readable with visible distractions, C means a major issue in a normal view. Intermediate grades indicate a close call. Sizes come from the exported rest bounds. The animal cameras refit each subject, so screen width alone cannot establish scale.

| Subject | Grade | Scale and motion | Visual result and next change |
| --- | --- | --- | --- |
| White-beaked dolphin | B+ | 2.65 m long. A 1.30 s cycle moves the tail vertically 326 mm while the snout moves just 3 mm vertically. | The high swept fin and pale saddle hold up even in foreshortening. The wet highlight reads as a hard polished stripe. In the first discovery frame the companion emerges from the belly. Separate the pair vertically and soften the pectoral highlights. |
| Grey seal | B+ | 1.85 m long. The 1.80 s cycle sweeps the hind feet 287 mm laterally. | Mottling, fan-shaped toes and the tapered neck are clearest in the side view. In the discovery frame the pale muzzle loses definition and the whiskers vanish against it. Ease the near light and let the pale throat retain some grey. |
| Lion’s mane | B | 2.03 m high including tentacles. A 3.50 s pulse gives 34 mm vertical motion at the bell and 196 mm lateral travel at the trailing ends. | Transparent bell, frills and filaments separate clearly against open water. The frills look angular in the bow view and the lower strands resolve into dotted lines against the bright bed. Vary individual curl, thicken selected threads and check temporal shimmer during a slow pan. |
| Atlantic wolffish | B | 1.18 m long. The 1.77 s cycle swings the tail 122 mm sideways, with just 2 mm lateral travel at the head. | The broad pectoral and uninterrupted upper fin carry the profile. Bold parallel gill lines, round yellow eye and exposed regular teeth dominate the face under close light. Subdue the extra lines and break up the tooth spacing. Retain the muted flank bars. |
| European lobster | B− | 0.76 m including antennae. In a 6 s idle the leading tips shift 44 mm laterally and the rear stays planted. | Asymmetric claws and warm antennae register against the blue shell. Feet appear suspended over bright sand. The bow view cuts off an antenna. Center the contact shadow under the thorax, shade the feet and pull back slightly. |

**Motion check.** I independently sampled the current GLBs in Three.js over 32 evenly spaced times per loop, excluding the repeated endpoint. Travel above is peak-to-peak movement of the mean position of vertices in the outer 14% of the starting long axis, measured in model space. For the jellyfish that axis is vertical. The other animals face negative Z. These numbers establish where the motion occurs. They cannot establish fluid drag, temporal aliasing, or continuous movement quality. Lobster and wolffish exports were under revision during capture, so the motion check and initial appearance grades can describe different revisions.

**Comparison scope.** I reviewed the Cold Waters manual images on pages 5 and 43 and the Sea Power community broadside frame cited in the visual notes. The manual backgrounds maintain readable shapes under panel text. The community frame grounds its subject through local light and water disturbance. Here the open-water subjects separate cleanly, but the bottom animal lacks that contact cue. Neither reference shows a matched animal or the same lighting. This is a composition comparison only.

### Revised discovery views

I reopened the five discovery frames in `results/fauna/final` after the first review. These are single-view judgments. The separated dolphin pair now has a clean band of water between their silhouettes (A−). The wolffish reads more naturally with one clear gill-cover seam (B+). The lobster sits among rocks with both antennae in frame and local shade below the shell (B+). Some leg tips remain weakly grounded against the sand. The seal retains more cheek tone (B+) and the jellyfish still loses fine strands where the bed becomes bright (B). Check the moving filaments and close-up foot contact next.

### Final orbit checks at 1440 × 900

I inspected all ten final `-bow` and `-side` frames at native resolution. The grades below reflect all three final views of each subject.

| Subject | Grade | Remaining issue |
| --- | --- | --- |
| Dolphin | A− | Both animals remain separate in profile. The near flipper reads as a rigid plate where it joins the shoulder and the side highlight is very smooth. Blend the shoulder transition. |
| Seal | B+ | Webbed hind feet and the dark eye read well. The coat breaks into angular blocks across the flank. Several whiskers in the forward view kink or disappear against the pale cheek. |
| Lion’s mane | B | The two views show distinct bell profiles. Frills look sharply folded and the finest threads break into dots even at native resolution. Check edge coverage on a moving camera before adding strands. |
| Wolffish | B+ | The long upper fin and uneven teeth are convincing. A perfectly round bright iris and smooth raised lip dominate the forward view. Subdue the iris rim and vary the lip surface. |
| Lobster | B | The broader shadow under the shell helps. The feet still lack small local shadows, and one antenna exits the lower edge of the forward view. Pull back enough to frame a full sweep. |

### Patrol dolphin at reduced detail

I inspected both full-size `balanced-304.png` captures in `results/fauna/orbit`. This is the paused 124° view. Comparing decoded RGB pixels, only this pair changed across nine Balanced angles. Both sampled Economy pairs were unchanged. The 4,113 changed pixels cover 0.32% of the frame in three small regions left of center. All controls remain clear.

The two complete dolphins span 108 and 113 pixels. They retain the swept fin, pale flank and tapered snout without pulling attention from the larger subject. The third animal is partly outside the left edge. The middle animal’s tail briefly appears joined to the hull in this still. The lower silhouette is the clearest. **Keep the reduced mesh for this distance.** Species markings are subtle at this size. Check a moving pass for fin shimmer, abrupt entries at the edge and changes of detail with distance. One positive angle at one paused instant cannot establish encounter frequency or animation quality.
