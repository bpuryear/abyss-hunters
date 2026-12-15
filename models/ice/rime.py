"""Rime • 1987 fictional civilian icebreaker. Bow +Y, sea Z=0.
blender -b -t 2 --python models/ice/rime.py [-- preview]
Colour baking and animated export adapted from this project's Varde.
"""
import sys
from pathlib import Path
from collections import defaultdict
from random import Random
from math import pi, sin, cos, tau
import bpy
from mathutils import Vector as V

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root/'models'/'atlantic'))
from offshore import (face, box, rod, rail, line, loft, connect, mesh_object, buffers, part,
                      ladder, post, hoop, tint, turned, STEEL, CREAM, WHITE, INK, DECK,
                      GLASS, RUST, RED, ORANGE, BLACK, SALT, DARK, TIRE)

out = root/'results'/'ice'
out.mkdir(parents=True, exist_ok=True)
rng=Random(198702)
sides=(-1,1)
sea='116061'
gold='e7a337'
paint='f4ecd4'
buff='be7325'

def slab(x,y,z,w,l,h,c,r=.16):
    def ring(u):
        return [(x+i,y+j,u) for i,j in [(-w/2+r,-l/2),(w/2-r,-l/2),(w/2,-l/2+r),
          (w/2,l/2-r),(w/2-r,l/2),(-w/2+r,l/2),(-w/2,l/2-r),(-w/2,-l/2+r)]]
    loft(ring(z),ring(z+h),c)

def mark(x,y,z,s,c,w,h):
    a=[(x,y+i*w,z+j*h) for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
    face(a[::s],c)

band='d84720'
def name(y,z,s,h,aft=False):
    for j,glyph in enumerate(['000848666404 2460','0828 1810 0020','0008346860','68080060 0454']):
        for path in glyph.split():
            pts=list(zip(map(int,path[::2]),map(int,path[1::2])))
            def at(a,b):
                u=(a-3+[0,9,14,23][j]-11.5)*h/8
                v=z+(b-4)*h/8
                return (u,y,v) if aft else (s*9.54,y+s*u,v)
            for p,q in zip(pts,pts[1:]):line(at(*p),at(*q),h*.082,paint)

def hull():
    part('Ice belt • flared shoulders and spoon bow')
    # Y, WL beam/2, deck beam/2, draft, freeboard, stem projection
    rows=[]
    for y,b,g,d,h,r in [
        (-42,4.2,5.9,.67,5.25,0),(-41,5.35,7.1,1.13,5.25,0),
        (-39,6.44,7.99,1.83,5.25,0),(-36,7.6,8.82,2.6,5.25,0),
        (-32,8.61,9.21,4.11,5.25,0),(-28,9.3,9.46,5.8,5.25,0),
        *[(u,9.5,9.5,6.7,5.25,0) for u in [-25,-21,-17,-13,-9,-5,-1,3,7,11,15,19]],
        (22,9.46,9.5,6.65,5.29,.11),(25,9.32,9.48,6.43,5.43,.32),
        (28,8.96,9.33,6.07,5.72,.78),(31,8.41,9.01,5.53,6.11,1.3),
        (34,7.5,8.44,4.76,6.61,1.98),(36,6.55,7.76,4.09,6.98,2.58),
        (38,5.33,6.73,3.31,7.39,3.32),(39.5,4.1,5.49,2.91,7.72,3.97),
        (41,2.36,3.61,2.59,8.05,4.66),(41.7,1.2,2.07,2.47,8.19,5.1),
        (42,.02,.04,2.39,8.27,5.32)]:
        a=y-r
        f=min(1,max(.08,(y+39)/15),max(.12,(39-y)/15))
        row=[(0,a-r*.44,-d)]
        for t,u,k in [(.63,.99,.42),(.82,.94,.39),(.94,.79,.32),(.99,.55,.22),
                      (1,.28,.1),(1,.12,.038)]:
            row.append((b*t*(1-u*(1-f)),a-r*k,-d*u))
        for z in [0,.39,.74,h-1,h-.36,h,h+1,h+1.16]:
            w=min(1,z/h)
            row.append((b+(g-b)*w,a+w*r,z))
        rows.append(row)
    colors=['572625','74342f','833c30','923d2b','873e30','60322b','302e2b',
            '394247','435052','202d34','202d34','202d34','202d34',INK]
    for s in sides:
        for j,(a,b) in enumerate(zip(rows,rows[1:])):
            a,b=([(s*x,y,z) for x,y,z in row] for row in (a,b))
            for i,c in enumerate(colors):
                if 9<=i<13 and 3<=j<15:c=band
                if i==11 and j<15:c='ef6324'
                face([a[i],b[i],b[i+1],a[i+1]][::s],tint(c,rng.uniform(.93,1.05)),i<12)
            if j>=18 or j<6:
                # Split scuffs on the load line and high on the icebreaking shoulders.
                # Each small patch follows the station surface as the bow flares.
                for i,n in [(7,7),(8,9),(9,16 if j>=18 else 4)]:
                    for t in range(n):
                        du=rng.uniform(.03,.31)
                        dv=rng.uniform(.021,.14) if i!=9 else rng.uniform(.006,.036)
                        u=rng.uniform(0,1-du)
                        v=rng.random()**3*(1-dv)
                        def paint_point(f,h):
                            p=V(a[i]).lerp(V(a[i+1]),h)
                            q=V(b[i]).lerp(V(b[i+1]),h)
                            normal=(q-p).cross(V(a[i+1])-V(a[i])).normalized()
                            return p.lerp(q,f)+normal*s*(.022+.0007*t)
                        marks=[paint_point(u,v),paint_point(u+du,v+dv*.29),
                               paint_point(u+du,v+dv*.72),paint_point(u+.16*du,v+dv)]
                        face(marks[::s],rng.choice(['525853','545858','394344','626560','39444a']))
            x,y,z=a[12]
            u,v,w=b[12]
            face([(0,y,z),(x,y,z),(u,v,w),(0,v,w)][::s],DECK)
            face([(x*.994,y,z) for x,y,z in [a[12],b[12],b[-1],a[-1]][::-s]],DARK)
            line(a[-1],b[-1],.093,INK)
            line(a[11],b[11],.068,paint)
            line(a[9],b[9],.11,TIRE)
            q=V(a[-1]).lerp(V(b[-1]),.5)
            line(q,q-V((s*.26,0,1.16)),.087,STEEL)
        for u in range(120):
            a=rng.uniform(-24.5,10.8)
            z=.87+2.72*rng.random()**4
            mark(s*(9.524+u*.0001),a,z,s,rng.choice(['9f3924','b44326','ca5839']),
                 rng.uniform(.14,.78),rng.uniform(.03,.095))
        name(15,3.17,s,1.43)
        for i in range(11):
            y=-23+4*i
            mark(s*9.521,y,5.73,s,INK,1.46,.36)
            mark(s*9.532,y,5.53,s,STEEL,1.59,.093)
            for t in [-.7,.7]:
                for dx in (0,.081,.14):
                    h=rng.uniform(.23,2.38)
                    mark(s*(9.52+dx*.01),y+t+dx,5.49-h/2,s,rng.choice(['804430','963326','a34027'] if y<11 else ['4e3931','483e37']),.07,h)
        for i in range(170):
            mark(s*(9.52+i*.0001),rng.uniform(-24.8,18.4),rng.uniform(.04,.62),s,
                 rng.choice(['586669','333e43','63483b']),rng.uniform(.18,1.08),.055)
        for y in (-23.7,18.64):
            for i in range(17):mark(s*9.54,y,.21+i*.18,s,paint,.35 if i%2 else .18,.06)
        hoop((s*9.55,0,1.67),(1,0,0),.32,.032,paint)
        mark(s*9.55,0,1.67,s,paint,1,.055)
    for k in [0,-1]:
        for i,c in enumerate(colors):
            if not i:continue
            x,y,z=rows[k][i]
            u,v,w=rows[k][i+1]
            face([(-x,y,z),(x,y,z),(u,v,w),(-u,v,w)][::1 if k==0 else -1],c)
    name(-42.05,3.97,1,1.29,True)
    box((0,-41.93,5.83),(11.74,.1,1.16),DARK)
    rod((-5.9,-41.97,6.41),(5.9,-41.97,6.41),.09,TIRE)
    for x in [-4,-2,0,2,4]:
        line((x,-41.87,6.39),(x,-41.55,5.25),.093,STEEL)
    part('Aft skegs')
    for s in sides:
        x=s*3.71
        rod((x,-27,-4.31),(x,-37,-4.31),.92,RUST,16,.45)
        slab(x,-39.42,-6.49,.54,3.19,5.02,'873f31')
        post(x,-39.42,-4.33,-.73,.32,RUST)
        part('Port screw' if s<0 else 'Starboard screw')
        rod((0,.58,0),(0,-.96,0),.53,'9c632c',16,.29)
        for i in range(4):
            a=i*pi/2
            prev=None
            for r,w,t in [(.31,.31,0),(.98,.54,.04),(1.63,.59,.19),(2.05,.42,.35),(2.16,.12,.45)]:
                ring=[(r*cos(a)-(t+u*w)*sin(a),-s*u*w*.61+v,r*sin(a)+(t+u*w)*cos(a))
                      for u,v in [(-1,0),(0,.083),(1,0),(0,-.083)]]
                if prev:connect(prev,ring,'ba813e',True)
                prev=ring
            face(prev,'bf884a')
        part('Aft skegs')

def boat(x,y,z):
    part('Enclosed lifeboats • fall blocks and cradles')
    p=[(-3.77,0),(-3.36,.86),(-2.1,1.19),(1.95,1.2),(2.92,.93),(3.84,0)]
    profile=[(a,b) for b,a in p]+[(-a,b) for b,a in p[-2:0:-1]]
    def outline(k,h):return [(x+a*k,y+b*k,z+h) for a,b in profile]
    prev=outline(.51,.16)
    face(prev[::-1],RED)
    for k,h,c in [(1,.96,ORANGE),(1,1.16,INK),(.93,1.29,WHITE),(.68,1.93,ORANGE)]:
        ring=outline(k,h)
        connect(prev,ring,c)
        prev=ring
    face(prev,ORANGE)
    slab(x,y,1.91+z,1.53,2.68,.64,ORANGE)
    for s in sides:
        for t in sides:
            mark(x+s*.78,y+t*.49,z+2.22,s,GLASS[0],.82,.36)
        slab(x,y+s*1.91,z+1.93,1,.59,.11,paint)
        a=y+s*2.35
        box((x,a,z+.16),(2.5,.49,.31),TIRE)
        for t in sides:
            line((x+t*.68,a,z+.12),(x+t*1.14,a,z+.94),.16,INK)
        rod((x*.76,a,z),(x*.78,a,z+3.4),.18,WHITE)
        rod((x*.78,a,z+3.4),(x*1.05,a,z+3.83),.17,WHITE)
        rod((x-.21,a,z+3.59),(x+.21,a,z+3.59),.24,TIRE)
        line((x,a,z+3.44),(x,a,z+1.88),.062,DARK)

def house():
    part('Accommodation, boat deck and chart room')
    for z,w,l,y,f in [(5.25,14.2,34,1,17.44),(7.95,10.2,20,6,14.3),
                      (10.65,9.23,12.9,8,13.32),(13.35,8.5,8.7,9,18.72)]:
        slab(0,y,z,w,l,2.54,paint,.38)
        slab(0,y,z+2.54,f,l+1.34,.16,CREAM,.41)
        slab(0,y,z+2.69,f-.21,l+1.21,.04,DECK,.41)
        for s in sides:
            a,b=y-l/2-.42,y+l/2+.42
            rail([(s*.41,a,z+2.73),(s*(f/2-.31),a,z+2.73),
                  (s*(f/2-.31),b,z+2.73),(s*.41,b,z+2.73)],spacing=2.1)
            for i in range(int(l/1.68)):
                u=y+l/2-1.22-1.68*i
                x=w*s/2
                if i==1:
                    mark(x+s*.026,u,z+1.1,s,STEEL,1.05,2.15)
                    mark(x+s*.043,u,z+1.1,s,WHITE,.89,2.02)
                    mark(x+s*.054,u,z+1.57,s,GLASS[1],.49,.49)
                else:
                    mark(x+s*.029,u,z+1.48,s,DARK,.96,1.04)
                    mark(x+s*.041,u,z+1.48,s,rng.choice(GLASS),.79,.89)
                box((x,u,z+2.06),(.29,1.13,.086),SALT)
            for i in range(int((w-1)/1.52)):
                box(((i-(int((w-1)/1.52)-1)/2)*1.52,y+s*l/2,z+1.51),(.87,.078,.85),rng.choice(GLASS))
            hoop((s*(f/2-.25),b-1.44,z+3.31),(1,0,0),.355,.084,ORANGE,16,5,True)
            ladder(s*min(5.11,f/2-1.48),a-.32,z,z+3.46)
    part('Wheelhouse • angled panes and wing bridges')

    y=9
    slab(0,y,16.05,16.28,6.48,1.06,paint,.89)
    def rim(w,l,z):
        return [
            V((x,y+d,z)) for x,d in [(-w+.89,-l),(w-.89,-l),(w,-l+.89),
             (w,l-.89),(w-.89,l),(-w+.89,l),(-w,l-.89),(-w,-l+.89)]]
    a,b=rim(8.14,3.24,17.11),rim(8.45,3.62,18.76)
    for i in range(8):
        n=round((a[i]-a[i-1]).length/1.28)
        for j in range(n):
            p,q=[a[i-1].lerp(a[i],t/n) for t in (j,j+1)]
            u,v=[b[i-1].lerp(b[i],t/n) for t in (j,j+1)]
            face([p,q,v,u],rng.choice(GLASS))
            line(p,u,.081,paint)
            line(p.lerp(u,.81),q.lerp(v,.81),.044,'699296')
            line(p,q,.064,DARK)

    slab(0,y,18.75,17.54,7.75,.26,WHITE,.93)
    slab(0,y,19,17.31,7.51,.08,DECK,.9)
    for s in sides:
        for u in [5.95,9,12.05]:
            rod((s*4.21,u,13.54),(s*8.78,u,15.94),.23,CREAM)
        post(s*9.05,11.78,16.08,17.2,.099,paint)
        box((s*9.05,11.78,17.21),(.63,.79,.39),sea)
        post(s*9.05,11.78,17.38,17.79,.17,RED if s<0 else '28a461')
        post(s*7.41,9,19,23.11,.047,INK)
        line((0,8,26.6),(s*6.93,7,19.06),.042,INK)
        rod((s*6.71,11,19.07),(s*6.71,11,20.23),.19,WHITE)
        rod((s*6.71,10.55,20.23),(s*6.71,11.58,20.23),.43,CREAM)
        rod((s*6.71,11.58,20.23),(s*6.71,11.62,20.23),.36,'9cc4ce')
        boat(s*6.64,-10.33,7.98)
    part('Raked exhaust casing')
    slab(0,-9,7.95,7.52,8.62,4.26,paint,.47)
    for s in sides:
        for i in range(10):mark(s*3.77,-9,9.1+i*.26,s,DARK,6.63,.18)
    def stack(z):
        return [(2.81*cos(t*tau/20),-9+3.61*sin(t*tau/20)-.23*(z-12.2),z) for t in range(20)]
    for a,b,c in [(12.21,12.58,DARK),(12.58,17.5,band),(17.5,17.97,paint),(17.97,20,INK)]:
        connect(stack(a),stack(b),c,True)
    face(stack(20),INK)
    for s in sides:
        # Painted ice star follows the rake and curvature of the funnel.
        def star(angle,r):
            u,h=r*cos(angle),r*sin(angle)
            return s*(2.847-.111*u*u),-9-.23*(h+2.8)+u,15+h
        for k in range(6):
            a=tau*k/6
            line(star(a,.001),star(a,1.94),.131,paint)
            for t in sides:
                line(star(a,1.01),star(a+.37*t,1.52),.1,paint)
        for t in sides:
            post(s*1.07,-10.91+t*1.32,20,20.71,.68,TIRE)
            post(s*1.07,-10.91+t*1.32,20.71,20.75,.56,BLACK)
    part('Mast and rigging')
    post(0,8,19.08,30.46,.51,paint,12,.097)
    for z,w in [(22,3.38),(25,2.91),(28.1,1.35)]:
        box((0,8,z),(2*w,.26,.21),paint)
        for s in sides:
            line((0,8,z-1.41),(s*w,8,z),.09,paint)
            post(s*w,8,z,z+.38,.13,gold)
    for s in sides:rod((s*2,6,19.08),(0,8,25),.19,paint)
    line((0,8,21.37),(0,11,22.9),.22,WHITE)
    line((0,8,22.9),(0,11,22.9),.19,WHITE)
    post(0,11,22.9,23.51,.36,CREAM)
    post(0,35,6.76,14.61,.186,paint,10,.084)
    box((0,35,12.07),(3.51,.15,.17),paint)
    for s in sides:
        line((s*3.97,33,6.46),(0,35,13.13),.043,INK)
        line((s*1.68,35,12.08),(0,35,10.42),.064,paint)
        line((s*1.68,35,12.08),(s*1.68,35,14.03),.038,INK)
    part('Radar sweep')
    box((0,0,.14),(1.22,.42,.31),DARK)
    box((0,0,.46),(3.61,.32,.38),WHITE)
    box((0,-.16,.46),(3.43,.04,.29),CREAM)

def ends():
    part('Windlasses and capstans')
    for s in sides:
        for x,y,z in [(s*2.32,33.17,6.28),(s*2.6,-39,5.25)]:
            slab(x,y,z,2.62,2.25,.71,STEEL)
            rod((x-1.16,y,z+1.31),(x+1.16,y,z+1.31),.55,'9c8058',14)
            for u in [-1.19,-.42,.42,1.19]:
                rod((x+u,y,z+1.31),(x+u+.097,y,z+1.31),.76,INK,14)
            for u in [-.66,.66]:
                a=s*(abs(x)+2.01)
                post(a,y+u,z,z+1.32,.25,TIRE)
                post(a,y+u,z+1.32,z+1.51,.32,INK)
        line((s*2.32,33.17,8.05),(s*3.18,36.21,7.61),.12,DARK)
        post(s*3.18,36.21,6.9,7.61,.39,STEEL)

    part('Tow winch and fairlead')
    slab(0,-20,5.25,8.9,5.04,.87,DARK)
    rod((-4,-20,7.68),(4,-20,7.68),1.36,'90795b',20)
    for x in [-4,-3,-.34,.34,3,4]:
        rod((x-.11,-20,7.68),(x+.11,-20,7.68),1.84,INK,20)
    for s in sides:
        slab(3.51*s,-20,6.12,.61,3,1.76,gold)
        rod((1.83*s,-21,8.61),(.61*s,-40,6.38),.093,TIRE)
        for y in [-27,-35,-40]:
            post(1.94*s,y,5.25,7.35,.49,INK)
            post(1.94*s,y,7.35,7.53,.62,gold)
        for x in [4.21,6.46]:
            slab(s*x,-29,5.25,1.98,9,.28,STEEL)
            slab(s*x,-29,5.53,1.86,8.88,.11,DECK)
    slab(0,25,5.21,10,6,.94,CREAM)
    slab(0,25,6.15,10.42,6.21,.18,DARK)
    for i in range(-5,6):box((i*.87,25,6.37),(.11,5.88,.14),STEEL)

def equipment():
    part('Deck access and engine room fans')
    for s in sides:
        # Caged stairs from the shelter deck to the upper gallery.
        for x,y,z in [(7.98,11,5.25),(6.17,.14,7.98),(5.67,4.74,10.68)]:
            for t in sides:
                xx=s*x+.49*t
                line((xx,y,z),(xx,y-2.41,z+2.66),.124,STEEL)
                line((xx,y,z+.94),(xx,y-2.41,z+3.6),.05,paint)
                for i in [0,.5,1]:
                    post(xx,y-2.41*i,z+2.66*i,z+2.66*i+.94,.043,paint,6)
            for i in range(9):
                box((s*x,y-.268*(i+1),z+.294*(i+1)),(.96,.28,.085),CREAM)
        for y in [-1.41,.24]:
            turned(3.52*s,y,[(10.68,.51,DARK),(11.46,.51,paint),(11.5,.64,STEEL),
                             (11.81,.64,INK),(11.89,.72,paint),(12,.61,paint)],12)
        for y in [-3.12,-1.16,1]:
            x=7.95*s
            box((x,y,8.12),(1.32,1.47,.26),STEEL)
            rod((x,y-.81,8.79),(x,y+.81,8.79),.56,WHITE,14)
            for d in [-.53,.53]:
                rod((x,y+d,8.79),(x,y+d+.096,8.79),.59,ORANGE,14)
        for y in [-11,-8,-4,1,5,9,13]:
            post(8.34*s,y,5.25,7.86,.078,CREAM)
        for y in [-13,-7,-3,5]:
            x=7.21*s
            post(x,y,5.36,7.82,.072,STEEL)
            for z in [5.77,7.34]:rod((x,y,z),(x-.16*s,y,z),.11,INK)
        # Aft floodlights illuminate the winch and roller.
        x=s*6.55
        rod((x,-15.31,7.98),(x,-15.31,13.75),.14,paint,10,.08)
        rod((x,-15.32,10.44),(s*5.45,-15.31,7.98),.084,paint)
        box((x,-15.31,13.68),(1.98,.19,.14),paint)
        for t in sides:
            c=x+.68*t
            rod((c,-15.27,13.69),(c,-15.81,13.41),.33,CREAM,10)
            rod((c,-15.81,13.41),(c,-15.84,13.39),.28,'bbb9a2',10)
        # Bridge roof service rail.
        rail([(s*.3,5.67,19.08),(s*7.19,5.67,19.08),(s*8.12,6.58,19.08),
              (s*8.12,11.41,19.08),(s*7.2,12.32,19.08),(s*.3,12.32,19.08)],.77,2.18)
        for y in [7.09,8.74]:
            slab(s*4.41,y,19.07,1.46,1.23,.32,CREAM)
            slab(s*4.41,y,19.39,1.22,1.07,.084,DARK)
        # Anchor pocket on the dark shoulder.
        a,b=V((s*6.55,33.21,4.85)),V((s*8.22,34.34,4.58))
        rod(a,b,.92,STEEL,16)
        rod(b,b+(b-a)*.04,.74,INK,16)
        rod(b,b+V((s*.39,.09,-1.27)),.31,TIRE)
        for t in sides:
            rod(b+V((s*.39,.09,-1.27)),b+V((s*.36-.57*s*t,.12+t*1.19,-1)),.27,INK)
            rod(b+V((s*.36-.57*s*t,.12+t*1.19,-1)),
                b+V((s*.22-.66*s*t,.11+t*1.34,-.34)),.29,TIRE,6,.085)
        for x in [5.45,6.86]:
            for y in [22.16,27.79]:
                slab(s*x,y,5.22,1.24,1.31,.65,DARK)
                post(s*x,y,5.86,6.93,.38,TIRE)
                post(s*x,y,6.91,7.1,.52,gold)
        for y in [29.8,39]:
            h=5.9 if y<30 else 7.57
            x=6.55 if y<30 else 2.17
            slab(s*x,y,h-.21,1.52,2.18,.84,CREAM)
            slab(s*x,y,h+.63,1.61,2.29,.14,STEEL)
        # Ribbed case and reels of wire rope.
        for i in range(14):
            x=s*(.55+.177*i)
            rod((x-.046,-20,7.68),(x+.046,-20,7.68),1.398,'ac9469',20)
        for y in [-33,-29,-25]:
            for x in [4.21,6.46]:
                box((s*x,y,5.71),(1.96,.22,.14),buff)
        slab(s*6.35,-36.18,5.25,2.21,3.24,.51,STEEL)
        for i in range(3):
            hoop((s*6.35,-36.18,5.84+i*.171),(0,0,1),.92,.109,'b49660',18,6)
        for y in [-40.74,-34,-24]:
            hoop((s*(5.68 if y<-39 else 8.68),y,6.25),(1,0,0),.37,.086,ORANGE,16,5,True)
    part('Cargo derrick • twin sheave and outrigger')
    x=-6.37
    turned(x,-20,[(5.25,1.23,STEEL),(6.03,1.23,STEEL),(6.15,1,gold),(9.82,.87,gold),
                   (10.02,1.1,INK),(10.44,1.1,gold)])
    slab(x,-20,10.44,2.03,2.62,1.31,gold)
    slab(x,-19.66,11.75,1.81,1.89,.98,DARK)
    slab(x,-19.66,12.73,1.96,2.04,.16,gold)
    for s in sides:
        p=x+s*.69
        rod((p,-20.31,11.05),(p,-31.27,13.45),.36,gold,8,.22)
        rod((p,-20.04,11.05),(p,-19.64,15.46),.15,buff)
        rod((p,-19.64,15.46),(p,-22.64,11.57),.12,gold)
        line((p,-19.64,15.46),(p,-31.27,13.45),.06,INK)
        rod((p-.13,-31.27,13.45),(p+.13,-31.27,13.45),.39,TIRE,12)
        line((p,-31.27,13.45),(x+s*.21,-31.28,10.81),.061,INK)
    for j in range(10):
        y=-20.31-j*1.096
        z=11.05+j*.24
        t=(-1)**j
        rod((x+t*.69,y,z),(x-t*.69,y-1.096,z+.24),.11,gold,6)
    box((x,-31.28,10.61),(.74,.67,.87),gold)
    hoop((x,-31.28,9.94),(1,0,0),.32,.091,INK,12)
    line((x,-31.28,9.65),(x,-31.28,5.65),.069,DARK)

def colours():
    part('Flagstaff')
    post(0,-38.76,5.25,11.64,.092,WHITE,10,.064)
    part('Ensign')
    for j in range(15):
        for k in range(9):
            def corner(u,v):
                return (.23*u/15,-38.76-u*.171,11.53-.177*v-.024*u)
            pts=[corner(j,k),corner(j+1,k),corner(j+1,k+1),corner(j,k+1)]
            col='182f48' if j==4 or k==4 else WHITE if j in (3,5) or k in (3,5) else RED
            for s in sides:face([(x+s*.006,y,z) for x,y,z in pts[::s]],col,True)

def flutter(obj):
    obj.shape_key_add(name='Halyard')
    for i in range(4):
        a=pi*i/2
        key=obj.shape_key_add(name='Gust '+str(i))
        for v,point in zip(obj.data.vertices,key.data):
            t=(-38.76-v.co.y)/2.565
            ph=a-7.82*t+v.co.z*.52
            point.co=v.co+V((.41*sin(ph),.062*sin(ph),.131*cos(ph)))*t
        for frame in range(61):
            key.value=max(0,cos(tau*frame/20-a))
            key.keyframe_insert('value',frame=frame)

def shade_static(motion):
    """Bake local occlusion once, before joining the static parts for export."""
    from mathutils.bvhtree import BVHTree
    verts,faces=[],[]
    for (group,mat),items in buffers.items():
        if group in motion:continue
        for points,_,_ in items:
            faces.append(tuple(range(len(verts),len(verts)+len(points))))
            verts.extend(points)
    tree=BVHTree.FromPolygons(verts,faces)
    for (group,mat),items in buffers.items():
        if group in motion:continue
        if mat=='Glazing':
            # A reflection strip near the upper frame and a darker lower sill.
            for points,colors,_ in items:
                low,high=min(p[2] for p in points),max(p[2] for p in points)
                if high-low<.32:continue
                for j,p in enumerate(points):
                    h=(p[2]-low)/(high-low)
                    colors[j]=(*(v*(.51+1.11*h) for v in colors[j][:3]),1.)
            continue
        for points,colors,_ in items:
            a,b,c=map(V,points[:3])
            n=(b-a).cross(c-a).normalized()
            # Keep slender wires and small, high-contrast stencil marks bright.
            if min((b-a).length,(c-b).length)<.14:continue
            center=sum(map(V,points),V())/len(points)
            u=n.orthogonal().normalized()
            v=n.cross(u)
            dirs=[(n+u*cos(i*2.4)+v*sin(i*2.4)).normalized() for i in range(8)]
            for j,p in enumerate(points):
                origin=V(p).lerp(center,.047)+n*.045
                blocked=0
                for d in dirs:
                    distance=tree.ray_cast(origin,d,2.65)[3]
                    if distance is not None:blocked+=1-distance/2.65
                colors[j]=(*(t*(1-.054*blocked) for t in colors[j][:3]),1.)

def write():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.frame_start,scene.frame_end=0,60
    scene.render.fps=24
    mats={}
    for name in ['Enamel','Glazing']:
        mat=mats[name]=bpy.data.materials.new(name)
        mat.use_nodes=True
        p=mat.node_tree.nodes['Principled BSDF']
        p.inputs['Roughness'].default_value=.21 if name=='Glazing' else .66
        p.inputs['Metallic'].default_value=.26 if name=='Glazing' else .06
        n=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name='Pigment'
        mat.node_tree.links.new(n.outputs[0],p.inputs['Base Color'])
    motion={'Port screw':((-3.71,-37,-4.31),1,4),'Starboard screw':((3.71,-37,-4.31),1,-4),'Radar sweep':((0,11,23.51),2,-1)}
    shade_static(set(motion)|{'Ensign'})
    batch=defaultdict(list)
    for (name,mat),items in buffers.items():
        assert all(0 <= v <= 1 for _,cols,_ in items for color in cols for v in color),name
        mesh_object(name+' • '+mat,items,mats[mat])
        if name=='Ensign':
            flutter(bpy.context.collection.objects[-1])
            continue
        if name not in motion:
            batch[mat].extend(items)
            continue
        obj=bpy.context.collection.objects[-1]
        obj.location,axis,speed=motion[name]
        for f in range(0,61,3):
            obj.rotation_euler[axis]=speed*tau*f/60
            obj.keyframe_insert('rotation_euler',frame=f)
        for curve in obj.animation_data.action.fcurves:
            for point in curve.keyframe_points:point.interpolation='LINEAR'
    scene.frame_set(0)
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='VERTEX'
            view.region_3d.view_distance=66
            view.region_3d.view_rotation=V((-1,-.68,-.37)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'rime.blend'),compress=True)
    for obj in list(scene.objects):
        if not obj.animation_data and not obj.data.shape_keys:bpy.data.objects.remove(obj,do_unlink=True)
    for mat,items in batch.items():
        mesh_object('Rime • '+mat,items,mats[mat])
    print('Rime',sum(len(p)-2 for batch in buffers.values() for p,_,_ in batch),'tris')
    bpy.ops.export_scene.gltf(filepath=str(out/'rime.glb'),export_format='GLB',
        export_yup=True,export_vertex_color='MATERIAL',export_animations=True,
        export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,
        export_nla_strips_merged_animation_name='Ice escort')
    if 'preview' not in sys.argv:return
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_x,scene.render.resolution_y=1560,860
    scene.render.resolution_percentage=100
    scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='WORLD'
    scene.view_settings.view_transform='Standard'
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    for j,d in enumerate([(1,.59,.35),(-.86,-.89,.53)]):
        cam.location=V(d)*87+V((0,0,10))
        cam.rotation_euler=(-V(d)).to_track_quat('-Z','Y').to_euler()
        cam.data.ortho_scale=88 if j==0 else 96
        scene.render.filepath=f'/tmp/rime-{j}.png'
        bpy.ops.render.render(write_still=True)

hull()
house()
ends()
equipment()
colours()
write()
