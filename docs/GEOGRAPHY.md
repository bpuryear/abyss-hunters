# Real shorelines and seafloor data for ABYSS

**Use a signed relief grid as the common source for land and sea.** Pilot a single regional grid in Norway first. It had the largest measured disagreement between the two overview masks. Keep the current terrain available for earlier saves. This is a sandbox data study and changes no gameplay.

## Working comparison

[Open the offline atlas](evidence/geography/atlas.html) or [view Mindanao](evidence/geography/mindanao.png). Toggle the outline and mask differences. Hover to sample a generalized depth band.

The existing [coasts](COASTS.md) are Natural Earth v4.1.0 through World Atlas. The atlas adds twelve [Natural Earth v5.1.2 bathymetry layers](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson) from 0 to 10,000 metres. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) permit public domain use. The scale is 1:10 million. Neither the 250 m output pixel nor the filename “10m” measures source accuracy.

For each 180 × 130 km frame, GDAL rasterizes the marine polygons in ascending depth order at cell centres. The deepest covering threshold selects the band. Zero in the encoded image means no marine coverage. Chromium compares coverage with the game's projected land rings at 50% alpha. Disagreement counts both marine coverage on game land and missing coverage on game water. Counts depend on generalization, mask conventions, registration and rasterization. They do not measure surveyed error.

| Frame | Cells in disagreement out of 374,400 | Deepest band present |
|---|---:|---|
| Reykjanes | 202 | 200–1,000 m |
| Mindanao | 464 | 6,000–7,000 m |
| Norway | 1,425 | 3,000–4,000 m |
| Sicily | 250 | 4,000–5,000 m |

The lowest band covers an entire 0–200 m interval. Picking a midpoint would assign the same depth to a beach and much of the shelf. Use these polygons for orientation only.

## Sources worth pursuing

| Role | Repository and evidence | Limits |
|---|---|---|
| Global relief | [GMT GEBCO manifest](https://github.com/GenericMappingTools/remote-datasets/blob/main/docs/earth-gebco.md) and [PyGMT reader](https://github.com/GenericMappingTools/pygmt/blob/main/pygmt/datasets/earth_relief.py). [GEBCO 2025 DOI](https://doi.org/10.5285/37c52e96-24ea-67ce-e063-7086abc05f29). | 15 arcseconds, about 463 m north–south. Includes inferred depths. Finer interpolation adds no surveyed detail. Verify returned edition, vertical reference, source type grid and [distribution terms](https://www.gebco.net/) before bundling. |
| Independent global comparison | [CIRES ETOPO processing](https://github.com/ciresdem/ETOPO) and [NOAA ETOPO 2022](https://www.ncei.noaa.gov/products/etopo-global-relief-model). | MIT covers the code. Review product terms separately. A [legacy sample](https://github.com/matplotlib/basemap/tree/912b90bdf9245a84db5e523fef57b491b4b958e1/doc/examples) converted to a signed 1080 × 540 GeoTIFF has roughly 37 km spacing. Edition unclear. Excluded from atlas. |
| European waters | [EMODnet](https://emodnet.ec.europa.eu/en/bathymetry) and [NOC converter](https://github.com/NOC-OI/convert_emodnet). | Check Norway and Sicily coverage, source quality, vertical datum and rights per tile. Primary GEBCO, NOAA and EMODnet product pages returned HTTP 403 during research. No production grid from those portals was imported. |
| Regional test data | [NOAA BlueTopo tool](https://github.com/noaa-ocs-hydrography/noaabathymetry), [registry](https://github.com/awslabs/open-data-registry/blob/main/datasets/noaa-bathymetry.yaml) and [LINZ NZ coastal lidar](https://github.com/linz/coastal/blob/master/stac/auckland/mangawhai-to-snells_2025/dem_10m/2193/collection.json). | US and NZ examples outside the four frames. Preserve BlueTopo source and uncertainty. LINZ collection lists CC BY 4.0. Verify survey extent before mosaicking. |
| Independent coastline check | [GSHHG 2.3.7](https://github.com/GenericMappingTools/gshhg-gmt/releases/tag/2.3.7) offers five resolutions. [OSMCoastline](https://github.com/osmcode/osmcoastline) assembles OSM polygons. | Review LGPL obligations for GSHHG and ODbL for OSM data. Keep separate for validation. Modern harbours may differ from historical shorelines. |

## Import and simulation checks

1. Use [GDAL](https://github.com/OSGeo/gdal) and [PROJ](https://github.com/OSGeo/PROJ) offline. Request a padded extent and record edition, checksum, CRS, pixel registration, vertical datum, units, missing cells and provenance. For Norway match the existing projection with `+proj=eqc +lat_ts=69 +lat_0=69 +lon_0=16 +R=6371008.8 +units=m +type=crs`. Clip final bounds to ±90,000 m east and ±65,000 m north.
2. Keep elevation positive up and missing cells distinct from zero. Reconcile vertical references before deriving the coastline. Preserve small islands and test connected ocean versus lakes. Compare held-out points and seam samples. A higher-resolution mesh cannot recover missing observations.
3. Match [chart coordinates](../chart.js) by adding the job centre in kilometres to local metres divided by 1,000. Bind [terrain](../terrain.js), [floor mesh](../floor-mesh.js), [horizon](../horizon.js), camera and [clearance](../pressure.js) to one versioned grid. Include grid ID and origin in saves and cache keys.
4. Replace the 145 m minimum-depth shortcut in stepPressure for imported regions. Test shallow crossings between ticks, dry land, NoData, tile seams, replay and agreement between chart and simulated clearance before enabling real terrain. Keep fictional [seabed](../seabed.js) for legacy saves.

## Reproduce

From the project root with GDAL 3.10.3 Python bindings, NumPy, curl and the project's Playwright dependency. Supply CHROME if Chromium lives elsewhere. Input downloads total about 52 MB. Each is checked against [pinned hashes](../tools/geography/bands.sha256).

```sh
/usr/bin/python3 tools/geography/atlas.py /tmp/abyss-data /tmp/atlas.html
node tools/geography/check.mjs /tmp/atlas.html
```

The browser test loads the HTML contents offline, switches all four regions, verifies centre and cursor changes, checks for gross mask errors and confirms that highlighting changes canvas pixels. Direct file navigation was blocked by managed Chromium. No hardware benchmark or hydrographic accuracy claim.
