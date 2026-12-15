# Planning chart land

See the [regional depth atlas and source audit](GEOGRAPHY.md) for the comparison against marine coverage.

Made with Natural Earth. [Land at 1:10 million](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) is [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The original download endpoint returned 403 in this environment. The generator uses the [World Atlas 2.0.2 redistribution](https://github.com/topojson/world-atlas/tree/v2.0.2) of Natural Earth v4.1.0. It checks the SHA-256 of land-10m.json from [the npm archive](https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz).

From the repository root, install generation dependencies in an isolated directory and regenerate.

```sh
geo=$(mktemp -d)
npm install --prefix "$geo" --no-audit --no-fund world-atlas@2.0.2 topojson-client@3.1.0 polygon-clipping@0.15.7 simplify-js@1.2.4
node tools/coasts.cjs "$geo"
git diff -- coasts.js
```

The four extents are centered at 63.65°N 23°W (Reykjanes), 6°N 125°E (Mindanao), 69°N 16°E (Norway), and 37°N 15°E (Sicily). A first trial at 63°N showed open ocean throughout the Iceland frame. The northern shift brings the peninsula into view.

The local equirectangular projection uses 6371.0088 km Earth radius with east scaled by cosine of the center latitude. Each closed exterior land ring is clipped to ±90 km east and ±65 km north. Points are simplified at 0.17 km tolerance and rounded to 0.001 km. Inland water is omitted. Source quantization and generalization limit detail. Use only for fictional game planning.

## World Atlas license

Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
