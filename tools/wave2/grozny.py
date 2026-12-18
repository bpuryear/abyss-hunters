"""Project 58. Groznyy 179 as photographed in the mid-eighties."""
from mathutils.bvhtree import BVHTree
from slip import *
from frigate_pair import bake_recesses
from royal_names import _glyphs, _stroke
from grisha import rbu
import grozny_house, grozny_masts, grozny_mounts


def markings():
    # The number sits well abaft the launchers and close to the waterline.
    plating=BVHTree.FromPolygons(base.v,base.f)
    start=len(base.f)
    for s in sides:
        def project(p):
            y=17+s*p.x
            x=plating.ray_cast(V((s*11,y,p.y)),V((-s,0,0)))[0].x
            return x+s*.052,y,p.y
        for i,c in enumerate('179'):
            path=[(0,8.34),(2.39,10),(2.39,0)] if not i else _glyphs[c][0]
            line=[]
            for x,z in path:
                b=V((1.83*(i-1)+.26*(x-2.5),1.85+.221*z))
                if line:
                    a=line[-1]
                    n=ceil((b-a).length/.28)
                    line.extend(a.lerp(b,j/n) for j in range(1,n))
                line.append(b)
            _stroke(line,.181,project,'fffbee')
        # Small, grouped scuttles. Keep the lower waist clean.
        for y in (-18,-14,-9,-7,-5,1,3,8,11,21,24,26,28):
            o=V((s*(y-17),4.87))
            for r,c,h in [(.174,steel,0),(.126,black,.011)]:
                rim=[]
                for i in range(8):
                    x,v,z=project(o+V((r*cos(i*tau/8),r*sin(i*tau/8))))
                    rim.append((x+s*h,v,z))
                add(rim,c)
    return set(range(start,len(base.f)))


def bow(sheer):
    def h(y):return sheer(y/71.35)
    for s in sides:
        # Twin fans ahead of the Volna casing.
        x=s*2.31
        post(x,54,h(54)-.16,1.41,.42,steel,16,.96)
        rbu(x,54,h(54)+.26)
        # Breakwater with a thin turned lip and triangular web frames.
        a=(s*4.18,55.64,h(55.64))
        b=(0,56.49,h(56.49))
        face=[a,b,(0,56.42,b[2]+.73),(s*4.18,55.57,a[2]+.45)]
        add(face,steel)
        add(face[::-1],shade)
        rod(face[2],face[3],.064,pale,4)
        for j in range(1,5):
            p=V(a).lerp(V(b),j/5)
            t=V(face[3]).lerp(V(face[2]),j/5)
            rod(p+V((0,-.41,-.04)),t,.06,shade,4)

        x=s*1.32
        z=h(59.1)
        post(x,59.1,z-.11,.69,.32,shade,12)
        post(x,59.1,z+.21,.42,.61,steel,12,.86)
        post(x,59.1,z+.44,.49,.14,deck,12)
        post(x,59.1,z+.82,.48,.14,pale,12)
        for i in range(24):
            u=i/23
            y=59.1+5.78*u
            p=V((x+s*(.39-.64*u),y,h(y)+.14+.3*(1-u)**6))
            if i:
                rod(last,p,.086,black,5)
                v=V((.123,0,0) if i%2 else (0,0,.123))
                rod(p-v,p+v,.058,deck,4)
            last=p
        post(p.x,p.y,p.z-.32,.31,.36,shade,10)
        post(p.x,p.y,p.z+.04,.21,.025,ink,10)
        for y in (57.6,58.31):
            post(s*2.87,y,h(y)-.09,.2,.61,deck)
            post(s*2.87,y,h(y)+.52,.25,.09,steel)
    # Keep a worn walkway down each side of the launcher deck.
    for s in sides:
        for y in [26.3,39.85,41.22]:
            x=s*(5.36 if y<30 else 4.57)
            box(x,y,h(y)-.14,1.01,1.09,.73,steel,.09)
            box(x,y,h(y)+.58,1.055,1.13,.09,shade,.09,ash)
            box(x+s*.53,y,h(y)+.39,.063,.21,.11,deck)
        for y in range(25,41):
            add([(s*x,v,h(v)+.052) for x,v in [(5.75,y),(5.87,y),(5.87,y+1),(5.75,y+1)]][::s],'844334')
        for i in range(6):
            x=1.13*s+i*.61*s
            box(x,23.89,6.05,.09,.19,2.83,shade)
        for j in (0,1):
            x=s*(1.07+1.94*j)
            box(x,24.01,7.12,1.65,.17,1.46,steel,.09,ash)
            for i in range(5):
                box(x,24.11,7.43+i*.17,1.31,.068,.084,shade)
    post(0,69.31,h(69.31)-.14,.079,3.24,pale,6,.63)


def quarterdeck():
    h=3.65
    # Flat helicopter working area with clipped corners, four edge lights
    # and tiedowns. No hangar or permanent air detachment on this silhouette.
    a=ring(0,-62,h+.047,10.21,11.92,1.04)
    b=ring(0,-62,h+.047,9.95,11.66,.98)
    join(a,b,'c8b99b')
    paint_start=len(base.f)
    for i in range(-2,3):
        for j in range(-2,3):
            x,y=i*1.85,-62+j*2.16
            add([(x+.088*cos(i*tau/6),y+.088*sin(i*tau/6),h+.026) for i in range(6)],'603f39')
    decals=range(paint_start,len(base.f))
    for s in sides:
        for y in (-66.88,-57.12):
            post(s*4.98,y,h,.113,.14,deck)
            post(s*4.98,y,h+.14,.084,.09,'eed7a2')
        for y in (-69.7,-68.99,-55.36,-54.65):
            x=s*(3.8 if y<-60 else 5.17)
            post(x,y,h,.18,.56,deck)
            post(x,y,h+.56,.244,.09,black)
        # After gallery lockers and angled flagstaff stays.
        for i in range(3):
            y=-47.7+i*1.12
            box(s*5.41,y,h,.92,.97,.84,steel,.07)
            box(s*5.41,y,h+.84,1.03,1.04,.09,ash,.1)
            box(s*5.89,y,h+.48,.039,.37,.11,shade)
        rod((s*1.43,-69.33,h),(0,-70.92,h+3.42),.042,shade,4)
        for y in [-38,-27]:
            box(s*6.2,y,h,1.05,2.42,.23,shade,.09)
            for i in (-1,1):
                post(s*6.2,y+i*.54,h+.23,.29,.63,deck)
                post(s*6.2,y+i*.54,h+.86,.37,.13,steel)
    post(0,-70.92,h,.086,4.31,ash,6,.59)
    # Scuttles, coamings, cable trays and ladder along the deck break.
    for s in sides:
        for i in range(3):
            y=-24.26
            x=s*(1.14+i*1.36)
            box(x,y,4.57,1.21,.43,1.15,shade,.08)
            box(x,y-.23,4.64,1.14,.08,1.04,steel)
            box(x,y-.285,5.52,.32,.053,.092,deck)
        for x in (5.52,6.04):
            rod((s*x,-24.42,3.65),(s*x,-24.42,6.8),.042,pale,4)
            for z in (3.84,5.88):
                rod((s*x,-24.42,z),(s*x,-24,z),.042,steel,4)
        for j in range(8):
            z=3.89+j*.288
            rod((s*5.52,-24.42,z),(s*6.04,-24.42,z),.042,ash,5)
        rail((s*6.27,-23.96,6.05),(s*7.57,-23.96,6.05))
        rail((s*2.94,-23.96,6.05),(s*5.27,-23.96,6.05))
    return decals


def build(sheer):
    paint=markings()
    bow(sheer)
    paint.update(quarterdeck())
    grozny_house.draw()
    scanner=grozny_masts.draw()
    rig=grozny_mounts.draw()
    grozny_masts.array()
    bake_recesses(strength=.65,reach=3.4,deck_height=3.65,freeboard=True,paint_faces=paint)
    finish(0,-70.92,7.96,rig,scanner=scanner)
