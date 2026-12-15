#!/usr/bin/python3
"""Build the offline chart comparison. All inputs are pinned, no runtime network."""
import base64, hashlib, json, math, subprocess, sys
from pathlib import Path
from osgeo import gdal, ogr
import numpy as np

gdal.UseExceptions()
here = Path(__file__).resolve().parent
cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
base = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_bathymetry_'
regions = [('Reykjanes',63.65,-23),('Mindanao',6,125),('Norway',69,16),('Sicily',37,15)]
degree = 6371.0088 * math.pi / 180
width, height = 720, 520
frames = []
for name, lat, lon in regions:
    east = degree * math.cos(math.radians(lat))
    ds = gdal.GetDriverByName('MEM').Create('',width,height,1,gdal.GDT_Byte)
    ds.SetProjection('EPSG:4326')
    ds.SetGeoTransform((lon-90/east,.25/east,0,lat+65/degree,0,-.25/degree))
    frames.append(ds)

levels = []
for index, line in enumerate(reversed((here/'bands.sha256').read_text().splitlines()),1):
    digest, file = line.split()
    src = cache/file
    if not src.exists():
        subprocess.run(['curl','-fsSL',base+src.stem+'.geojson','-o',str(src)],check=True)
    if hashlib.sha256(src.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected data in {src}')
    levels.append(int(src.stem.split('_')[1]))
    vector = ogr.Open(str(src))
    layer = vector.GetLayer()
    for grid in frames:
        x, dx, _, y, _, dy = grid.GetGeoTransform()
        layer.SetSpatialFilterRect(x,y+dy*height,x+dx*width,y)
        layer.ResetReading()
        gdal.RasterizeLayer(grid,[1],layer,burn_values=[index])

encoded = []
for region,grid in zip(regions,frames):
    values = grid.ReadAsArray()
    print(region[0],dict(zip(*[x.tolist() for x in np.unique(values,return_counts=True)])))
    # Lossless monochrome image. 0 means no marine coverage, 1 is the shallowest band.
    gdal.GetDriverByName('PNG').CreateCopy('/vsimem/atlas.png',grid)
    png = gdal.VSIGetMemFileBuffer_unsafe('/vsimem/atlas.png')
    encoded.append(base64.b64encode(png).decode())
    del png
    gdal.Unlink('/vsimem/atlas.png')
coast = (here/'../../coasts.js').read_text().split('export const coasts=')[1]
page = (here/'viewer.html').read_text().replace('/*DATA*/',
    'const [regions,levels,images]='+json.dumps([regions,levels,encoded])+';const coasts='+coast+';')
license_text = (here/"../../docs/COASTS.md").read_text().split("## World Atlas license")[1]
page += "\n<!-- World Atlas license"+license_text+"-->\n"
Path(sys.argv[2]).write_text(page)
