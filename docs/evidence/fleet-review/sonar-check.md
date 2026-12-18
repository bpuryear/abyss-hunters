# Playback checks

Both previews use the same 63 packed model records and the same camera sequence on High and Economy. These runs used software WebGL in Chromium. CPU and screen timings do not measure native GPU throughput.

| Main revision | Tests passed | Preview SHA-256 |
| --- | ---: | --- |
| 245e9091 · earlier #403 | 2165 / 2165 | `d8222c5b865bd5f1e51f57e3d8900b11eec9d672d7649d49fa2da7731defa19f` |
| f4e2b9db · refreshed #403 | 2176 / 2176 | `8e2c15cdcae4c6b153edd66125f58412fa12faa5807c891631143ac3e2c3acd3` |

## Matched playback

At the same patrol second, follow the chosen Transit vessel in Coastal drill 4, pause at three seconds, compare Photo, return to Sable, quit and reload. Change range on High and repeat in Economy. The centre after a journal reload differs from the live replay while interpolation resets. Restored positions agree across quality modes.

| Capture | Byte match between builds | First capture SHA-256 |
| --- | --- | --- |
| kashin-beam.jpg | Yes | `4ae03acfd0197258cd6cd18f79b2bd2b107fea8b5b6f3696882ea22a90f5a635` |
| kashin-detail.jpg | Yes | `b89d0a219ee258141c13f11988175cdc92405472b368d71eb05e72d55a32d123` |
| kashin-economy.jpg | Yes | `e4cd0be3849bad6cb075fc029a62bbff90fb58d1b9969c70fcb53e30072aa1a9` |
| kashin-moving.jpg | Yes | `a19a1b999f31dcd38af91323433d2cb3c2b7079198e691d18f2afcb7726e4212` |
| kashin-quarter.jpg | Yes | `442f40e4975c9abe106b70f58b842438a579a02f1ba0c56578942eb5816b23ad` |
| leander-beam.jpg | Yes | `a749ccf480898b21d793bafcd7c4d18afca0a8877b2b66703933dba2497415d3` |
| leander-detail.jpg | Yes | `beb8e086a79b73018e221abc758ccbdc0a5a231f15388d5a8405ec14b90a9b62` |
| leander-economy.jpg | Yes | `d9d69771864def090ee6106316e11ddeba65185cffa2fb73937b1cab35719b17` |
| leander-moving.jpg | Yes | `b965d7b5be339bf58eaa6909c6e6c1cd75ecd8ff258c2c834c7b8b733955ed57` |
| leander-quarter.jpg | Yes | `0d1f2595d138362465dcc0d042718a93d3cfc0361d3f84b3e53ad15508c17dd5` |

## Station motion

Each Fleet Studio camera sampled a 12-second motion at 12 fps for the review film. The central 256 × 172 pixels of each raw frame were compared with the preceding frame. The eight stations showed visible changes during every commanded movement. Background motion and shadows can change even when a mount is held. The Blender pose comparison tests the underlying geometry independently.

| Station | Frames | Authored hold intervals in frames | Unchanged frames during movement |
| --- | ---: | ---: | ---: |
| F72 Mk 6 | 144 | 24 | 0 |
| F72 Sea Cat | 144 | 48 | 0 |
| F72 port 20 mm | 144 | 48 | 0 |
| F72 starboard 20 mm | 144 | 24 | 0 |
| 717 bow AK-726 | 144 | 24 | 0 |
| 717 bow Volna | 144 | 36 | 0 |
| 717 stern Volna | 144 | 36 | 0 |
| 717 stern AK-726 | 144 | 36 | 0 |
