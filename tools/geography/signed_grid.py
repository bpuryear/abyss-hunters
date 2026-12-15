#!/usr/bin/python3
"""Clip one local, single-band, positive-up metre GeoTIFF to a chart frame.
The caller verifies the vertical datum. This tool does no vertical conversion.
"""
import argparse
import hashlib
import math
from pathlib import Path
from osgeo import gdal

gdal.UseExceptions()
CENTRES = {'reykjanes': (63.65, -23), 'mindanao': (6, 125),
           'norway': (69, 16), 'sicily': (37, 15)}


def project(source, region, edition, datum, spacing=500, all_valid=False):
    source = Path(source).resolve(strict=True)
    if not edition.strip() or not datum.strip():
        raise ValueError('Specify source edition and vertical datum')
    if spacing < 50 or 10000 % spacing:
        raise ValueError('Use a spacing of at least 50 m dividing 10000 m')
    src = gdal.OpenEx(str(source), gdal.OF_RASTER, allowed_drivers=['GTiff'])
    if not src or src.RasterCount != 1 or len(src.GetFileList()) != 1:
        raise ValueError('Expected a self-contained single-band GeoTIFF')
    band = src.GetRasterBand(1)
    crs = src.GetSpatialRef()
    if not crs or crs.GetAxesCount() != 2 or not src.GetGeoTransform(can_return_null=True):
        raise ValueError('Need a 2D horizontal CRS and affine transform')
    if (band.GetUnitType() not in ('m', 'metre', 'meter') or
            band.GetScale() not in (None, 1) or band.GetOffset() not in (None, 0)
            or gdal.DataTypeIsComplex(band.DataType)):
        raise ValueError('Expected unscaled real elevations in metres')
    missing = band.GetNoDataValue()
    if missing is None and not all_valid:
        raise ValueError('Missing NoData metadata. Verify coverage before using --all-valid')
    if band.GetMaskFlags() & gdal.GMF_PER_DATASET:
        raise ValueError('Convert separate mask to explicit NoData values first')
    lat, lon = CENTRES[region]
    proj = f'+proj=eqc +lat_ts={lat} +lat_0={lat} +lon_0={lon} +R=6371008.8 +units=m +type=crs'
    # Exact projection, nearest original cell. Preserve gaps and avoid blending across land.
    grid = gdal.Warp('', src, format='MEM', dstSRS=proj, resampleAlg='near',
                     errorThreshold=0, overviewLevel='NONE', outputType=gdal.GDT_Float32,
                     outputBounds=(-90000, -65000, 90000, 65000),
                     xRes=spacing, yRes=spacing, dstNodata=math.nan)
    dest = grid.GetRasterBand(1)
    dest.SetUnitType('m')
    if not dest.GetMaskBand().ReadAsArray().any():
        raise ValueError('No valid cells inside frame')
    with source.open('rb') as data:
        digest = hashlib.file_digest(data, 'sha256').hexdigest()
    grid.SetMetadata(dict(AREA_OR_POINT='Area', REGION=region, VERTICAL_DATUM=datum,
                          POSITIVE='up', SOURCE_EDITION=edition, SOURCE_SHA256=digest,
                          SOURCE_CRS=crs.ExportToWkt(), SOURCE_NAME=source.name,
                          SOURCE_AFFINE=str(src.GetGeoTransform()),
                          SOURCE_REGISTRATION=src.GetMetadataItem('AREA_OR_POINT') or 'Area',
                          SOURCE_NODATA='all valid' if missing is None else str(missing)))
    return grid


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('region', choices=CENTRES)
    parser.add_argument('--edition', required=True)
    parser.add_argument('--datum', required=True)
    parser.add_argument('--spacing', type=int, default=500, help='output cell size in metres')
    parser.add_argument('--all-valid', action='store_true', help='confirm all source pixels valid when NoData absent')
    args = vars(parser.parse_args())
    output = args.pop('output')
    if output.exists():
        parser.error('Choose a new output path')
    grid = project(**args)
    gdal.GetDriverByName('GTiff').CreateCopy(str(output), grid, options=['COMPRESS=DEFLATE']).Close()
