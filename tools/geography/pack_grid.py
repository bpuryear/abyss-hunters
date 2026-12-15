#!/usr/bin/python3
"""Pack a signed_grid.py GeoTIFF for offline terrain tests. Verify source rights and datum separately."""
import argparse
import json
import math
import re
from pathlib import Path
import numpy as np
from osgeo import gdal, osr
from signed_grid import CENTRES

MAX_CELLS = 2_340_000  # 100 m full regional frame


def pack(source):
    with gdal.OpenEx(str(Path(source).resolve(strict=True)), gdal.OF_RASTER,
                     allowed_drivers=['GTiff']) as ds:
        w, h = ds.RasterXSize, ds.RasterYSize
        if ds.RasterCount != 1 or len(ds.GetFileList()) != 1 or w*h > MAX_CELLS:
            raise ValueError('Expected a self-contained single-band tile within cell limit')
        meta = ds.GetMetadata()
        for key in ('SOURCE_EDITION', 'SOURCE_NAME', 'VERTICAL_DATUM', 'SOURCE_CRS'):
            if not meta.get(key, '').strip() or key in ('SOURCE_EDITION', 'VERTICAL_DATUM') and re.search(r'\b(unknown|n/a)\b', meta[key], re.I):
                raise ValueError('Missing ' + key)
        if not re.fullmatch('[0-9a-f]{64}', meta.get('SOURCE_SHA256', '')):
            raise ValueError('Invalid source hash')
        if meta.get('REGION') not in CENTRES or meta.get('AREA_OR_POINT') != 'Area':
            raise ValueError('Invalid chart region or registration')
        lat, lon = CENTRES[meta['REGION']]
        expected = osr.SpatialReference()
        expected.ImportFromProj4(f'+proj=eqc +lat_ts={lat} +lat_0={lat} +lon_0={lon} +R=6371008.8 +units=m +type=crs')
        if not ds.GetSpatialRef() or not expected.IsSame(ds.GetSpatialRef()):
            raise ValueError('Wrong chart projection')
        spacing = 180000 / w
        if (spacing*h != 130000 or 10000 % spacing or
                ds.GetGeoTransform() != (-90000, spacing, 0, 65000, 0, -spacing)):
            raise ValueError('Invalid north-up chart frame')
        band = ds.GetRasterBand(1)
        missing = band.GetNoDataValue()
        if (band.DataType != gdal.GDT_Float32 or band.GetUnitType() != 'm' or
                band.GetScale() not in (None, 1) or band.GetOffset() not in (None, 0) or
                meta.get('POSITIVE') != 'up' or missing is None or not math.isnan(missing) or
                band.GetMaskFlags() != gdal.GMF_NODATA):
            raise ValueError('Expected positive-up unscaled metre heights with NaN NoData')
        a = band.ReadAsArray().ravel()
        if np.isinf(a).any() or np.isnan(a).all():
            raise ValueError('Infinite elevations or empty tile')
        meta.update(GRID_CRS=ds.GetProjection(), GRID_UNIT='m')
        return dict(width=w, height=h, west=-90000, north=65000, spacing=spacing,
                    values=[None if math.isnan(v) else v for v in a.tolist()], metadata=meta)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    tile = pack(args.source)
    with args.output.open('x', encoding='utf8') as output:
        json.dump(tile, output, allow_nan=False, separators=(',', ':'))
