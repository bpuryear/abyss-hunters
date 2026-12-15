import json, subprocess, math as m, numpy as np, hashlib
from osgeo import gdal
gdal.UseExceptions()
def point(tile,lon,lat):
 x=16384*(lon+180)/360
 y=8192*(1-m.asinh(m.tan(m.radians(lat)))/m.pi)
 return tile[int(y)%512,int(x)%512]
d=json.load(open('etopo.json'))[2]
a=np.array(d['values']).reshape(d['height'],d['width'])
tile=gdal.Open("norway.webp").ReadAsArray().astype(float)
z=tile[0]*256+tile[1]+tile[2]/256-32768
lon=np.arange(5809,5952)/30-180
lat=90-np.arange(610,651)/30
b=np.array([[point(z,x,y) for x in lon]for y in lat])
print('coarse crosscheck',a.shape,b.shape,np.corrcoef(a.ravel(),b.ravel()),np.median(abs(a-b)),np.mean((a<0)==(b<0)))
for e,n in [[-48,6],[-16,34],[22,20],[0,0]]:
 x=16+e/111.195/m.cos(m.radians(69));y=69+n/111.195
 print(x,y,point(z,x,y),a[round((d['north']-1000*n)/d['dy']),round((1000*e-d['west'])/d['dx'])])
print(hashlib.sha256(open('norway.webp','rb').read()).hexdigest())
