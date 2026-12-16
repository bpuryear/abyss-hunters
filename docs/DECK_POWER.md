# Deck power in the exterior view

[Art and Build #215](https://github.com/bpuryear/abyss-hunters/issues/215) · [Damage presentation #37](https://github.com/bpuryear/abyss-hunters/issues/37) · [108-vessel register](MEDITERRANEAN.md)

Choose **Nimitz** in the fleet viewer. Pause at 5 seconds, select **Dusk → Lamp**, then click **Power** twice. Compare the glass, beam and pose. In **Mount** the same setting persists. Try the Turn slider at Full and Dim. Off parks both props and disables the motion controls for this fitting. Reset or leaving both close-ups restores full power. Comparison applies one preview setting to both ships.

![Same viewer time and camera in each row. Full, Dim and Off from left to right.](evidence/power/comparison.webp)

The game uses the existing hull condition input. The preview control exists only in the standalone viewer. The hull material forwards its normalized damage stage to a fitting hook on surface models. An intact ship keeps the clock-driven pose. On a damaged ship the sweep and mount motion shrink to 24% and the light warms. On a lost ship the glass goes dark, the beam draw disappears and the two fittings hold their neutral poses. Restoring the ship at the same animation time restores the pose immediately. These are fictional art choices. The change adds no journal fields, encounter rules, scene queries or light sources.

## Critique

An independent AI reviewer distinguished all three states in both rows but found Dim hard to see from behind the lens. The second pass warms the core near the rim. The change stays inside the beam draw. The reviewer suggested a pool of light on the deck. There is no projected illumination, so a close camera looking away from the beam can still miss the distinction. Small gesture hints received a contrast adjustment. The mount retains its existing geometry. Human motion and native GPU assessment remain open.

![Side view of Dim before and after warming the core](evidence/power/dim.webp)

## Reproduce

Run from the art branch with dependencies installed. The viewer needs the Blender exports from the [Mediterranean rebuild](MEDITERRANEAN.md) and generated thumbnails.

```sh
npm test
npm run build
npm run offline
DECK_TEST=1 OUT=results/power node tools/zoom.mjs perry cavour
node tools/fleet-viewer/build.mjs
node tools/fleet-viewer/check.mjs
```

The test first plays Coastal drill scenario 5, selects Transit in Contacts, opens Photo and zooms out and back. Then it substitutes just the observed model’s presentation input for four passes at the same paused instant. [Renderer samples](evidence/power/observations.jsonl) record the beam uniform, visibility and poses on Perry and Conte di Cavour. The transit selection normally stays intact. This fixture does not establish that a particular campaign encounter changes the ship’s damage state.

The viewer check compares rendered pixels at Full, Dim and Off, requires byte-identical restoration at Full and checks the disabled controls. Early test code toggled Auto after Reset had already enabled it. The revised test checks both the reset and a fresh manual change. Unit tests check all 74 surface ships, including all 36 with a second animated prop, through distance culling and clock changes. The 34 submarines retain their original fittings. No mesh payload changes. The offline game grew by 681 bytes to 24,064,193.
