import zipfile,io,hashlib,numpy as np,math,subprocess,json
url='https://raw.githubusercontent.com/hperantunes/ETOPO2v2gParser/fdc77b7984ab883e08ecca58e9671bb948e54fb6/Data/ETOPO2v2g_f4_LSB.zip'
b=subprocess.check_output(['curl','-fsSL',url])
assert hashlib.sha256(b).hexdigest()=='4c51cce1b10c10c636679c68978c7b4434a88e977dd615736043f10f856b6ecc'
z=zipfile.ZipFile(io.BytesIO(b))
print(z.read('ETOPO2v2g_f4_LSB.hdr'))
a=np.frombuffer(z.read('ETOPO2v2g_f4_LSB.flt'),'<f4').reshape(5401,10801)
out=[]
for lat,lon in [(63.65,-23),(6,125),(69,16),(37,15)]:
 dy=6371008.8*math.pi/5400
 dx=dy*math.cos(math.radians(lat))
 c=round((180+lon)*30)
 r=math.floor((90-lat)*30)
 w=math.ceil(93000/dx)
 h=math.ceil(68000/dy)+1
 sub=a[r-h:r+h+1,c-w:c+w+1]
 print(lat,lon,sub.shape,sub.min(),sub.max(),a[r,c])
 out.append(dict(dx=dx,dy=dy,west=-dx*w,north=((90-lat)*30-r+h)*dy,width=sub.shape[1],height=sub.shape[0],values=sub.astype(int).ravel().tolist()))
open('etopo.json','w').write(json.dumps(out,separators=(',',':')))
