#!/usr/bin/python3
"""Regenerate relief-data.js using pinned GEBCO 2026 DEM tiles and GDAL."""
import base64
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
import numpy as np
from osgeo import gdal

gdal.UseExceptions()
BASE = 'https://raw.githubusercontent.com/ismoilovdevml/seafloor-atlas/32ccb331cd930690882cfd075b7a000e4edb5797/web/public/tiles/dem/5/'
DIGESTS = {
    (13,8): '1681273b265e13e298bab7fd56193c588fcf6af1dadd31e346acac84098dc848',
    (14,8): '8af721c0b7fc76823ba97e99acabc93bca26a8b59089e1783f5cbeff0231911e',
    (17,7): 'a02c42c3112741cb3a7cbb8b559b2fc13d15fdb091af10b427175182fcc82e24',
    (17,12): '28402573f31cc26dc87cbae60bf755c13c6b5ec41caf811539933861dbe2810a',
    (27,15): '0ce600960d687fcf5246294296e8fc27cedd01ea8a068c686158fa3cc9a5922f',
}
REGIONS = [(63.65,-23),(6,125),(69,16),(37,15)]
CACHE = Path(sys.argv[1])
CACHE.mkdir(exist_ok=True, parents=True)


def read_tile(x,y):
    path = CACHE/f'{x}_{y}.webp'
    if not path.exists():
        subprocess.run(['curl','-fsSL',BASE+f'{x}/{y}.webp','-o',str(path)],check=True)
    if hashlib.sha256(path.read_bytes()).hexdigest()!=DIGESTS[x,y]:
        raise ValueError(f'Unexpected tile {path}')
    with gdal.Open(str(path)) as ds:
        rgb = ds.ReadAsArray().astype(float)
        if rgb.shape!=(3,512,512):
            raise ValueError('Expected 512 pixel RGB WebP')
        return rgb[0]*256+rgb[1]+rgb[2]/256-32768


def chart(lat,lon):
    # Outer edges include a single-cell margin around each chart.
    width,height,west,north,spacing = 362,262,-90500,65500,500
    degree = 6371008.8*math.pi/180
    longitude = lon + (west+(np.arange(width)+.5)*spacing)/(degree*math.cos(math.radians(lat)))
    latitude = lat + (north-(np.arange(height)+.5)*spacing)/degree
    # Global pixel centre coordinates. Assemble adjacent tiles before interpolation.
    u = 16384*(longitude+180)/360-.5
    v = 8192*(1-np.arcsinh(np.tan(np.radians(latitude)))/math.pi)-.5
    x0,x1 = int(u.min()//512),int((u.max()+1)//512)
    y0,y1 = int(v.min()//512),int((v.max()+1)//512)
    z = np.block([[read_tile(x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)])
    u -= x0*512
    v -= y0*512
    i = u.astype(int)
    j = v.astype(int)[:,None]
    a,b = u-i,v[:,None]-j
    data = (z[j,i]*(1-a)+z[j,i+1]*a)*(1-b)+(z[j+1,i]*(1-a)+z[j+1,i+1]*a)*b
    if not (np.all(np.isfinite(data)) and -12000<data.min()<0<data.max()<9000):
        raise ValueError('Suspect elevations')
    values = np.rint(data).astype('<i2')
    print(lat,lon,values.min(),values.max(),hashlib.sha256(values.tobytes()).hexdigest())
    return dict(width=width,height=height,west=west,north=north,spacing=spacing,
                base64=base64.b64encode(values.tobytes()).decode())


frames = [chart(*region) for region in REGIONS]
Path(sys.argv[2]).write_text(
    '// Derived from GEBCO Compilation Group (2026) GEBCO 2026 Grid, doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa\n'
    '// Seafloor Atlas DEM z5. Signed Int16LE metres, north first. Game use only. See tools/geography/relief_data.py\n'
    'export const reliefData='+json.dumps(frames,indent=2)+'\n')
