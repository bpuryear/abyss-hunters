"""Author in Blender space. The game stores the halyard in Y-up model space."""
import sys, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'eras'))
from yard import *

smooth=[]
def rounded(x,y,z,a,b,h,c,n=24,rows=12):
    # Weld the rings for smooth normals only where the deck camera comes close.
    rings=[]
    for j in range(rows):
        lat=pi*((j+.5)/rows-.5)
        rings.append(list(range(len(base.v),len(base.v)+n)))
        base.v.extend((x+a*cos(i*tau/n)*cos(lat),y+b*sin(i*tau/n)*cos(lat),z+h*sin(lat)) for i in range(n))
    start=len(base.f)
    base.f.append(tuple(reversed(rings[0])))
    for lo,hi in zip(rings,rings[1:]):
        for i in range(n):
            base.f.append((lo[i-1],lo[i],hi[i],hi[i-1]))
    base.f.append(tuple(rings[-1]))
    smooth.extend(range(start,len(base.f)))
    base.colors.extend(([v/255 for v in bytes.fromhex(c)]+[1.])*(2*n+4*n*(rows-1)))

def finish(x,y,z,rig=None,size=None,lift=None,scanner=None):
    save(smooth)
    smooth.clear()
    if rig:
        from batteries.rig import export_rig
        ob=bpy.context.view_layer.objects.active
        ob.select_set(True)
        export_rig(ob,*rig,base.out,lift,scanner)
    if size is None:size=round(max(2.35,min(4.65,base.L*.041)),3)
    (base.out/(base.name+'.rig.json')).write_text(json.dumps([x,z,-y,size]))
