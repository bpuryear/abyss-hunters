# Real shorelines and seafloor data for ABYSS

**0.164 · [Regional sandbox](REGIONAL_SANDBOX.md)** · Open ocean starts off Norway. In Scenario setup choose Standard battle → Area chart → a region → Use. Command Sable and press Home to return from observing a ship. Choose a watch station for a 12-second report. Tracks expire after three game minutes.

**Use a signed relief grid as the common source for land and sea.** Pilot a single regional grid in Norway first. It had the largest measured disagreement between the two overview masks. Keep the current terrain available for earlier saves. This is a sandbox data study and changes no gameplay.

## Working comparison

[Open the offline atlas](evidence/geography/atlas.html) or [view Mindanao](evidence/geography/mindanao.png). Toggle the outline and mask differences. Hover to sample a generalized depth band.

The existing [coasts](COASTS.md) are Natural Earth v4.1.0 through World Atlas. The atlas adds twelve [Natural Earth v5.1.2 bathymetry layers](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson) from 0 to 10,000 metres. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) permit public domain use. The scale is 1:10 million. Neither the 250 m output pixel nor the filename “10m” measures source accuracy.

For each 180 × 130 km frame, GDAL rasterizes the marine polygons in ascending depth order at cell centres. The deepest covering threshold selects the band. Zero in the encoded image means no marine coverage. Chromium compares coverage with the game's projected land rings at 50% alpha. Disagreement counts both marine coverage on game land and missing coverage on game water. Counts depend on generalization, mask conventions, registration and rasterization. They do not measure surveyed error.

| Frame | Cells in disagreement out of 374,400 | Deepest band present |
|---|---:|---|
| Reykjanes | 202 | 200–1,000 m |
| Mindanao | 464 | 5,000–6,000 m |
| Norway | 1,425 | 2,000–3,000 m |
| Sicily | 250 | 3,000–4,000 m |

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

## In-game regional atlas · 0.162

Open **Scenario setup → Norwegian Sea · 1987 · Area chart**. The planner keeps the local route sheet as its default. Browse the four regions and return with Escape or Return to plan. Only Norway has a departure here. A gold dot marks its position. Viewing another chart leaves the starting area and current orders unchanged.

The [previous register](evidence/core162/baseline/region-2.jpg) shaded the sea using parallel strokes around land. The [updated register](evidence/core162/region-2.jpg) uses generalized bands beneath the existing shoreline. Separate [Norway](evidence/core162/sheet-2.jpg), [Iceland](evidence/core162/sheet-0.jpg), [Philippines](evidence/core162/sheet-1.jpg) and [Italy](evidence/core162/sheet-3.jpg) sheets give an explicit key. Grey is missing coverage. Depth bands are modern even when the chart shows a historical game year.

[Upstream metadata](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/10m_physical/ne_10m_bathymetry_all/ne_10m_bathymetry_K_200.README.html) identifies SRTM Plus, deliberate buffering of the 200 m band and generalization on steep slopes. These bands have no role in local terrain, pressure, grounding or saved games. Rendered colour data reuses the original compressed grayscale rows with a palette and transparent index zero. Run `node tools/geography/depth-bands.mjs` from the project root with Node 22.2+ to regenerate from the offline atlas.

Review found the planner year missing and a Norwegian mission title above foreign reference maps. The revision restores the year and separates the atlas heading. Comparing exact pixel counts exposed one unused deeper category on the Philippines, Norway and Italy keys. The table above and keys now match the raster. Run `npm run offline` and `node tools/area162.mjs` for the [browser trace](evidence/core162/report.json). It checks the palette histogram, heading restoration, departure changes, retained selections and a launch through the controls.

### Signed grid import

Run `/usr/bin/python3 -B tools/geography/test_signed_grid.py` for synthetic coverage. The [importer](../tools/geography/signed_grid.py) accepts one self-contained GeoTIFF with a two-dimensional horizontal CRS and unscaled positive-up metres. Supply the verified edition and vertical datum explicitly. It records them without converting heights or verifying the labels. Explicit NoData is required unless the caller has verified all cells and passes `--all-valid`.

```sh
/usr/bin/python3 tools/geography/signed_grid.py "$SOURCE" /tmp/norway.tif norway \
  --edition "$EDITION" --datum "$DATUM" --spacing 500
```

The output retains negative depths, land heights, true zeros and missing cells separately. Nearest-neighbour sampling preserves input values but can miss features smaller than a cell. The 500 m spacing controls output dimensions only. A validation run on the legacy 20 arcminute sample produced 360 × 260 cells ranging from −2,687.438 to +768.312 m. Its unknown edition and vertical datum preclude gameplay use. No grid is included or activated in this build.

## Depth practice · 0.163

From **Scenario setup → Area chart → Depth practice**, run the boat across a synthetic terrain section. Choose a depth of 20 m before the central ridge or leave the original 80 m order in place to see how grounding changes the crossing. For a pressure comparison, reset, stop and order 195 m. Select Northern gap to try a route with incomplete coverage. The reset and section controls restart the practice boat. Return to plan or Escape discards practice and preserves the original setup.

The [previous chart](evidence/core163/baseline/area.jpg) offered only broad regional depth bands. The [new chart](evidence/core163/area.jpg) opens a separate [practice view](evidence/core163/start.jpg). Coarse bands cannot answer whether a boat will clear a ridge. The practice view uses a signed synthetic grid at 50 m spacing, with a 70 m hull interval and 5 m keel offset. The plot exaggerates vertical distance by two. Orders stay in effect after bottom contact, so a continuing dive can keep damaging the hull. The boat changes depth by up to 2 m per simulated second in this exercise. Speed changes are immediate. These are simplified controls for a fixed east–west crossing.

The sampler checks both tips and every grid centre line under the hull. Along an east–west cut, bilinear elevation is linear between those lines. A high point between bow and stern therefore cannot disappear between probes. At 12 kn the hull moves about 6.2 m per second, so consecutive hull intervals overlap. Missing coverage, land or water too shallow for a surfaced hull stop movement. The selected direction must change before the boat can move clear. This method applies to an axis-aligned section. General free steering, imported production charts and save migration remain open.

The procedural patrol still uses its existing depth shortcut. The practice path feeds a checked water column to the same pressure and hull-loss calculation and bypasses that shortcut. Practice has no crew damage ledger, patrol persistence, audio or 3D renderer. The independent review found that a distance heading clipped the shore and restarting from zero speed erased the boundary warning. The revised view moves the heading, retains the warning through stationary ticks and pauses on a hidden document.

### Offline grid checks

Use `/usr/bin/python3 tools/geography/pack_grid.py /tmp/norway.tif /tmp/norway.json` on an independently verified regional tile from the importer. The packer checks projection, frame, units, registration, metadata and source hash format, and caps output at 2,340,000 cells. Review edition, datum, rights and the source digest independently. The game does not load arbitrary files. The test path uses JSON null for missing cells and restores them to NaN before interpolation. Run `/usr/bin/python3 -B -m unittest discover -s tools/geography` for a synthetic GeoTIFF through projection, packing and the JS sampler, plus rejection tests.

### Browser controls

Run `npm run offline`, then `node tools/shelf163.mjs` for [the trace](evidence/core163/report.json). Regenerate the comparison with `BASELINE=1 BUILD=../Abyss-0.162.0.html node tools/shelf163.mjs`. The controlled browser clock exercises pause, single step, speed, ordering depth, reversing after a stop and launching the original plan. Compare [grounding](evidence/core163/scrape.jpg), [pressure](evidence/core163/stress.jpg), [missing data](evidence/core163/gap.jpg) and [the shallow boundary](evidence/core163/coast.jpg). These are scripted runs, with human comprehension and target hardware performance still unverified.
