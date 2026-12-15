# Regional elevation source

Derived from **GEBCO Compilation Group (2026), GEBCO 2026 Grid**, [doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa](https://doi.org/10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Reprojected, interpolated and rounded for a fictional game. No provider endorsement is implied. Unsuitable for navigation.

We downloaded only the elevation layer of [Seafloor Atlas at revision 32ccb33](https://github.com/ismoilovdevml/seafloor-atlas/tree/32ccb331cd930690882cfd075b7a000e4edb5797/web/public/tiles/dem/5). The upstream [licence table](https://github.com/ismoilovdevml/seafloor-atlas/blob/32ccb331cd930690882cfd075b7a000e4edb5797/LICENSES.md) identifies GEBCO attribution and OGL v3 for this layer. The [data contract](https://github.com/ismoilovdevml/seafloor-atlas/blob/32ccb331cd930690882cfd075b7a000e4edb5797/docs/data-contract.md) identifies a one-arcminute overview of the GEBCO 2026 ice-surface elevation grid in EPSG:4326. The [upstream generator](https://github.com/ismoilovdevml/seafloor-atlas/blob/32ccb331cd930690882cfd075b7a000e4edb5797/pipeline/tiles.py) averages it into Web Mercator and encodes signed metres in RGB. Direct verification against the GEBCO portal was unavailable. The tile has no vertical datum metadata. We use zero as nominal sea level and apply no tidal or datum corrections.

Source cells span roughly 1.85 km north–south. At 69° N the zoom 5 pixels span approximately 880 m, increasing to 2.43 km at 6° N. The game's 500 m output spacing adds interpolation only. GEBCO combines measured and inferred relief. Neither the grid nor its zero crossing establishes small islands, navigable channels or historical harbour shapes. The four frames use modern terrain.

## Rebuild

With curl and Python 3 with GDAL, WebP and NumPy support, run from the repository root.

```sh
/usr/bin/python3 tools/geography/relief_data.py /tmp/abyss-relief relief-data.js
sha256sum relief-data.js
```

Each source tile is pinned by SHA-256 in the generator. The build mosaics adjacent tiles before bilinear sampling at the centres of 362 × 262 cells in each [local chart](COASTS.md), including one cell of margin around the 180 × 130 km frame. It rounds to signed 16-bit little-endian metres, positive up. Reference file digest with GDAL 3.10.3 is `f6a9759f47b43517d043a314ee35eb685850a8f5b1a019c6324a7020305b496d`.

| Chart | Elevation range (m) | Bilinear elevation at the three chart pins (m) |
|---|---:|---|
| Reykjanes | −953 to 804 | −88.25, −141, −129.5 |
| Mindanao | −5590 to 1747 | −2211.25, −2283, −1647.25 |
| Vesterålen | −2730 to 1199 | −107.25, −80, −145.5 |
| Eastern Sicily | −3503 to 849 | −1803.5, −2432, −70.5 |
