"""Coastal escorts. Blender metres, local bow +Y, rotation in patrol time."""
from types import SimpleNamespace
from slip import *
from batteries import ak725, ak630
from batteries.rig import place
from frigate_pair import bake_recesses


def planking(a,b,colors,split_flare=False,side_plate=None):
    # Keep the side plates but sample the main deck at roughly 0.9 m.
    # The four corners of a hull station alone miss shadows under the guns.
    for i in range(1,len(a)):
        # Pin both diagonals under hull numbers. Blender's BVH and the
        # glTF exporter can split a flared quad differently.
        if side_plate and i in (2,len(a)-2):
            side_plate(a,b,1 if i==2 else -1)
        elif split_flare and i in (2,len(a)-2):
            add([a[i-1],a[i],b[i]],colors[i])
            add([a[i-1],b[i],b[i-1]],colors[i])
        else:
            add([a[i-1],a[i],b[i],b[i-1]],colors[i])
    n=ceil((b[0][1]-a[0][1])/.9)
    for j in range(n+1):
        left,right=[V(a[i]).lerp(V(b[i]),j/n) for i in (-1,0)]
        row=[left.lerp(right,t/12) for t in range(13)]
        if j:
            for i in range(12):
                add([prev[i],prev[i+1],row[i+1],row[i]],colors[0])
        prev=row


def shafts(half_length, beam, draft, twin=False):
    # Centres and swept blade shapes are
    # visual estimates. The screws stay fixed on these deck-animated hulls.
    for s in sides if twin else (-1,0,1):
        x=beam*.47*s
        y=half_length*(-.87 if twin else -.81 if s else -.877)
        h=-draft*(.84 if s else .89)
        bronze='a38056'
        rod((x*.72,-half_length*.48,-draft*.58),(x,y,h),.138,red,8)
        rod((x,-half_length*.76,-draft*.19),(x,y+.84,h),.121,red)
        rod((x,y+.95,h),(x,y+.44,h),.221,shade,8)
        rod((x,y+.47,h),(x,y-.26,h),.24,bronze,12,.62)
        blades=len(base.v)
        for i in range(4):
            a=tau*i/4+s*.23
            rings=[]
            for r,width,sweep in [(.14,.121,0),(.43,.197,.047),(.81,.206,.15),(.99,.059,.32)]:
                section=[]
                for j in range(6):
                    u=width*cos(j*tau/6)
                    t=(s or 1)*(sweep+u)
                    section.append((x+r*cos(a)-t*sin(a),y+.55*u+.042*sin(j*tau/6),
                                    h+r*sin(a)+t*cos(a)))
                rings.append(section)
            loft(rings,bronze,'b19064')
        if twin:
            hub=V((x,y,h))
            for i in range(blades,len(base.v)):
                base.v[i]=hub+(V(base.v[i])-hub)*(draft*.326)
    for s in sides:
        box(s*beam*.24,-half_length*.93,-draft*1.04,.23,1.84,draft*.99,red,.074,dy=.41)


def compact_painter():
    # The AK-630 source from the destroyer yard uses a colour per course
    # and separate flat and curved faces. Keep those calls local to it.
    def curved(points,c):
        base.smooth.add(len(base.f))
        add(points,c)

    def rings(rows,c,top=None,caps=True,rounded=False):
        colors=[c]*(len(rows)-1) if isinstance(c,str) else c
        if caps:
            add(rows[0][::-1],colors[0])
            add(rows[-1],top or colors[-1])
        face=curved if rounded else add
        for lo,hi,color in zip(rows,rows[1:],colors):
            for i in range(len(lo)):
                face([lo[i-1],lo[i],hi[i],hi[i-1]],color)

    def strut(a,b,r,c,n,cap):
        d=(V(b)-V(a)).normalized()
        i=d.orthogonal().normalized()*r
        j=d.cross(i)
        rings([[V(p)+i*cos(q*tau/n)+j*sin(q*tau/n) for q in range(n)]
               for p in (a,b)],c,caps=cap)

    painter=SimpleNamespace(v=base.v,face=add,curved=curved,loft=rings,rod=strut)
    painter.limits,painter.mounts,painter.pivots=base.limits,base.mounts,base.pivots
    painter.train,painter.elevate=base.train,base.elevate
    return painter


def equip(key,z):
    base.smooth=set()
    if key=='grisha':
        import grisha, osa
        pin,stations=grisha.draw(z)
        artists=[osa,ak725,ak630]
        # Stagger the dwells and reverse the after mounts independently.
        clips=[[(0,0,0),(3,16,14),(5,16,14),(9,-15,7),(12,0,0)],
               [(0,0,0),(2,-19,6),(4,-19,6),(8,23,14),(10,23,14),(12,0,0)],
               [(0,0,0),(1,0,0),(3,25,19),(5,-28,10),(7,-28,10),(10,17,16),(12,0,0)]]
    elif key=='leander':
        import ariadne, mk6, seacat, oerlikon
        pin,stations=ariadne.draw(z)
        artists=[mk6,seacat,oerlikon,oerlikon]
        clips=[[(0,0,0),(3,16,17),(5,16,17),(9,-23,7),(12,0,0)],
               [(0,0,0),(2,-15,25),(4,-15,25),(7,21,47),(9,21,47),(12,0,0)]]
        for s in sides:
            clips.append([(0,0,0),(1,0,0),(4+s,22*s,26),(6,22*s,26),(10,-23*s,12),(12,0,0)])
    elif key in ('kresta1','kresta2'):
        if key=='kresta1':
            import drozd as ship, volna as launcher
            # The forward rails lift before turning back. The after pair
            # finishes the swing at a steady tilt and settles separately.
            clips=[[(0,0,0),(3,19,11),(5,19,11),(6,19,17),(9,-14,17),(12,0,0)],
                   [(0,0,0),(1,0,0),(4,-16,16),(6,-16,16),(9,17,16),(10,17,10),(12,0,0)]]
        else:
            import yumashev as ship, shtorm as launcher
            clips=[[(0,0,0),(1,0,0),(4,-14,18),(6,-14,18),(7,-14,7),(10,12,7),(12,0,0)],
                   [(0,0,0),(3,13,12),(5,13,12),(6,13,16),(8,-13,16),(10,-13,16),(12,0,0)]]
        pin,stations=ship.draw(z)
        artists=[launcher,launcher,ak725,ak725]
        for s in sides:
            lead=s if key=='kresta1' else -s
            clips.append([(0,0,0),(4+lead,18*lead,13),(6,18*lead,13),
                          (9-lead,-22*lead,8),(12,0,0)])
        # Use Kiev's outboard AK-630 trunnion at the root of the sleeve.
        class CloseIn:
            @staticmethod
            def draw(b):
                ak630.draw(compact_painter(),pivot_y=.48,worn=True)
        if key=='kresta1':
            # Aft then forward on each side. Stagger the holds so that
            # the pair separates at 3 seconds and returns independently.
            sweeps=[[(0,0,0),(2,-23,16),(4,-23,16),(7,20,6),(9,20,6),(12,0,0)],
                    [(0,0,0),(1,0,0),(3,24,11),(5,24,11),(9,-17,21),(10,-17,21),(12,0,0)],
                    [(0,0,0),(1,0,0),(4,-18,17),(6,-18,17),(9,25,18),(12,0,0)],
                    [(0,0,0),(3,15,13),(5,15,13),(8,-16,5),(9,-16,5),(12,0,0)]]
        else:
            # After then forward on each beam, with a pause over the director.
            sweeps=[[(0,0,0),(3,22,8),(5,22,8),(8,-19,17),(10,-19,17),(12,0,0)],
                    [(0,0,0),(2,0,0),(4,-24,18),(6,-24,18),(9,23,7),(12,0,0)],
                    [(0,0,0),(1,0,0),(3,-25,13),(4,-25,13),(7,21,19),(9,21,19),(12,0,0)],
                    [(0,0,0),(2,-24,17),(5,-24,17),(8,18,9),(9,18,9),(12,0,0)]]
        artists.extend([CloseIn]*len(sweeps))
        clips.extend(sweeps)
    elif key=='kashin':
        import kashin, ak726, volna
        pin,stations=kashin.draw(z)
        artists=[ak726,volna,volna,ak726]
        clips=[[(0,0,0),(3,20,11),(5,20,11),(9,-19,7),(12,0,0)],
               [(0,0,0),(1,0,0),(4,-17,19),(6,-17,19),(8,15,19),(10,15,15),(12,0,0)],
               [(0,0,0),(2,16,12),(4,16,12),(5,16,22),(8,-20,22),(9,-20,22),(12,0,0)],
               [(0,0,0),(1,0,0),(5,-24,8),(8,21,16),(10,21,16),(12,0,0)]]
    else:
        import petya, ak726
        pin,stations=petya.draw(z)
        artists=[ak726,ak726]
        clips=[[(0,0,0),(3,22,11),(6,22,11),(7,22,6),(9,-14,6),(12,0,0)],
               [(0,0,0),(1,0,0),(4,-23,14),(6,-23,14),(10,18,8),(12,0,0)]]
    base.limits,base.mounts,base.pivots=[],[],[]
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate
    for (kind,*station),artist,keys in zip(stations,artists,clips,strict=True):
        assert kind==artist.__name__.split('.')[-1]
        place(compact_painter() if artist is ak630 else base,artist,*station,keys)
    smooth.extend(sorted(base.smooth))
    if key in ('kashin','leander','kresta1','kresta2'):
        bake_recesses(strength=.91,reach=2.85,deck_height=z,freeboard=True)
    else:
        bake_recesses(strength=.78,reach=2.05,deck_height=z)
    finish(*pin,(base.limits,base.mounts))
