# Western convoy movement

[Track diagram](ribbon41.svg) · [PNG](ribbon41.png)

Seed 1987 ran for 1,320 seconds with ordinary surface traffic. The test postponed Sable’s incidents beyond the deadline to observe the full passage. It sampled all three ships every second. The map panels share one scale. Symbols are enlarged.

At 02:12 Bergen begins slowing and Puffin adjusts its speed. Fjord starts pacing the group at 03:19. By 05:26 the three speeds have fallen to 2.4, 1.0 and 0.9 knots. The delay ends at 05:33. Bergen and Puffin accelerate while Fjord still paces the group. By 22:00 all three ships are within 0.1 knots of 9 knots.

The main limitation is the fixed shape of the lanes. Puffin’s “Matching pace” status means it matches pace in a separate lane. There is no rendezvous or tow. Bergen’s delay is timed by the seed. “Pacing” depends on separation along the north axis, so bends can trigger the label near cruising speed. The group can yield to nearby ships but does not plan a new route around them.

Reproduce from the project root with `node tools/ribbon41.mjs > results/ribbon41.svg`. The diagram shows simulated movement, not a browser frame-rate test.
