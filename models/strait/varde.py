"""Varde • 1987 short-sea carrier loaded with planed spruce, 85 × 14 m.
blender -b -t 2 --python models/strait/varde.py [-- preview]
+Y bow, loaded waterplane Z=0. Uses the Atlantic pack's metric UVs.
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
                      GLASS, RUST, RED, ORANGE, BLACK, CLOUD, SALT, DARK, TIRE, STRAW)

out = root/'results'/'strait'
out.mkdir(parents=True, exist_ok=True)
rng=Random(87051)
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

def legend(y,z,s,h,aft=False):
    # Hand-lettered name on both quarters and across the transom.
    letters=['083068','00284860 1353','00084867655404 2460',
             '00084866624000','68080060 0454']
    for j,glyph in enumerate(letters):
        for path in glyph.split():
            points=list(zip(map(int,path[::2]),map(int,path[1::2])))
            def at(a,b):
                u=(a-3+9*(j-2))*h/8
                v=z+(b-4)*h/8
                return (u,y,v) if aft else (s*7.055,y+s*u,v)
            for p,q in zip(points,points[1:]):
                line(at(*p),at(*q),h*.082,paint)

def hull():
    part('Raked stem and cruiser stern')
    # station, half breadths at load line and deck, local depth, sheer, stem rake
    stations=[
      (-42.5,3.5,4.8,.34,4,0),(-42,4.47,5.5,.53,3.92,0),
      (-41,5.18,6.02,.78,3.8,0),(-39,5.96,6.52,1,3.64,0),
      (-37,6.42,6.78,1.68,3.5,0),(-34,6.75,6.95,2.93,3.33,0),
      (-30,7,7,4.05,3.18,0),(-26,7,7,4.55,3.1,0),
      *[(y,7,7,4.6,3.1,0) for y in range(-22,21,4)],
      (22,7,7,4.56,3.1,0),(25,6.9,6.99,4.53,3.13,0),
      (28,6.59,6.89,4.5,3.22,0),(31,6,6.62,4.36,3.42,.12),
      (34,5.03,6.01,4.2,3.79,.43),(36,4.07,5.44,4.11,4.14,.74),
      (38,2.95,4.58,3.96,4.56,1.12),(39.5,1.96,3.66,3.78,4.89,1.44),
      (41,.98,2.32,3.46,5.23,1.84),(42,.39,1.05,3.09,5.44,2.13),
      (42.5,.012,.035,2.67,5.54,2.29)]
    rows=[]
    for y,b,g,d,h,r in stations:
        f=min(1,max(0,(y+40)/14),max(0,(42-y)/11))
        a=y-r
        p=[(0,a,-d),(b*(.1+.58*f),a,-d),(.83*b*(.36+.64*f),a,-d*.976),
            (.95*b*(.65+.35*f),a,-d*.86),(.994*b*(.91+.09*f),a,-d*.61),
            (b,a,-.45*d),(b,a,-.18*d),(b,a,0)]
        for z in [.28,.52,h-1.25,h-.5,h-.32,h]:
            p.append((b+(g-b)*z/h,a+r*z/h,z))
        p.extend([(g,y,h+.83),(g,y,h+.98)])
        rows.append(p)
    colors=['652b28','79332b','8f392d','983e2e','933527','833129','342e2d',
            '252e33','344545',sea,sea,gold,sea,sea,'113b40']
    for s in sides:
        for j,(ra,rb) in enumerate(zip(rows,rows[1:])):
            a,b=([(s*x,y,z) for x,y,z in row] for row in (ra,rb))
            for i,c in enumerate(colors):
                shade=tint(c,rng.uniform(.935,1.05))
                face([a[i],b[i],b[i+1],a[i+1]][::s],shade,i<13)
            x,y,z=a[13]
            u,v,w=b[13]
            cuts=8 if y<-21 or y>28 else 1
            for k in range(cuts):
                i,t=k/cuts,(k+1)/cuts
                face([(i*x,y,z),(t*x,y,z),(t*u,v,w),(i*u,v,w)][::s],DECK)
            face([a[13],b[13],b[-1],a[-1]][::-s],DECK)
            line(a[-1],b[-1],.086,INK)
            line(a[12],b[12],.04,paint)
            if j>2 and j<22:
                line(a[8],b[8],.072,BLACK)
                for t in (.21,.75):
                    m=V(a[13]).lerp(V(b[13]),t)
                    line(m-V((s*.24,0,0)),m+V((0,0,.9)),.075,CLOUD)
        for j in range(-6,6):
            y=4*j
            mark(s*7.013,y,1.86,s,'144e4e',.031,2.51)
            mark(s*7.024,y+.94,3.38,s,INK,1.27,.33)
            mark(s*7.032,y+.94,3.2,s,STEEL,1.41,.08)
            for offset in (.32,1.56):
                for dx in [0,.07,.11]:
                    h=rng.uniform(.24,1.24)
                    mark(s*(7.026+dx*.02),y+offset+dx,3.16-h/2,s,
                        rng.choice([RUST,'825537','623932']),.06,h)
        for i in range(180):
            z=rng.uniform(.08,.46)
            mark(s*(7.014+i*.0001),rng.uniform(-28,21),z,s,
                rng.choice(['523d31','385152','202d2c']),rng.uniform(.14,1.3),.062)
        for y in [-26.2,20.9]:
            for j in range(14):
                mark(s*7.043,y,.23+.16*j,s,paint,.34 if j%2 else .17,.05)
        hoop((s*7.04,0,1.37),(1,0,0),.28,.028,paint)
        mark(s*7.054,0,1.37,s,paint,.9,.045)
        legend(16.34,1.77,s,1.18)
    for k in [0,-1]:
        row=rows[k]
        for i,c in enumerate(colors):
            if i==0:continue
            x,y,z=row[i]
            u,v,w=row[i+1]
            face([(-x,y,z),(x,y,z),(u,v,w),(-u,v,w)][::1 if k==0 else -1],c)
    legend(-42.56,2.49,1,1,True)
    # Single screw and fairwater.
    rod((0,-28,-2.93),(0,-38,-2.93),.76,RUST,16,.31)
    slab(0,-40.29,-4.51,.47,2.68,3.39,'8b3628')
    post(0,-40.29,-2.6,-.41,.24,RUST)
    part('Bronze screw')
    rod((0,.58,0),(0,-.69,0),.39,'9c632c',16,.23)
    for i in range(4):
        a=i*pi/2
        prev=None
        for r,w,t in [(.2,.23,0),(.74,.36,.04),(1.22,.39,.17),(1.44,.28,.29),(1.49,.074,.38)]:
            ring=[(r*cos(a)-(t+u*w)*sin(a),-u*w*.61+v,r*sin(a)+(t+u*w)*cos(a))
                  for u,v in [(-1,0),(0,.061),(1,0),(0,-.071)]]
            if prev:connect(prev,ring,'ba813e',True)
            prev=ring
        face(prev,'bf884a')

def cargo():
    for d in sides:
        part(('Forward' if d==1 else 'After')+' hold and hatch coamings')
        y0=4.2+d*12.96
        slab(0,y0,3.09,11.36,23.68,1.15,'244543')
        slab(0,y0,4.24,11.68,23.83,.24,DARK)
        for s in sides:
            for j in range(17):
                y=y0+(j-8)*1.39
                box((s*5.69,y,3.65),(.28,.17,1.09),sea)
            rail([(s*6.86,y0-11.78,4.06),(s*6.86,y0+11.78,4.06)],.42,2.6,SALT,.036,False)
        for j in range(4):
            y=y0+(j-1.5)*5.86
            layers=3 if (d,j) in [(-1,0),(1,3),(1,2)] else 4
            top=4.48+layers*1.09
            part('Spruce parcels • '+str(d)+' • '+str(j))
            for k in range(layers):
                z=4.48+k*1.09
                for a in [-2,0,2]:
                    box((0,y+a,z+.045),(10.81,.17,.09),'674328')
                for i in range(8):
                    x=(i-3.5)*1.35
                    l=rng.uniform(5.35,5.77)
                    c=rng.choice(['ce925b','dda66d','eac18b','daa46b','bc8657'])
                    wrap=k==layers-1 and rng.random()<.18
                    if wrap:c=rng.choice(['768e80','b4b49e','5b8179'])
                    box((x,y,z+.58),(1.32,l,.98),tint(c,.49))
                    if k==layers-1:
                        for n in range(6):
                            box((x+(n-2.5)*.218,y,z+1.073),(.201,l+rng.uniform(.02,.096),.034),tint(c,rng.uniform(.82,1.21)))
                    if i in (0,7):
                        s=-1 if i==0 else 1
                        for n in range(8):
                            mark(s*5.394,y,z+.161+n*.119,s,tint(c,rng.uniform(.72,1.21)),l,.099)
                        if wrap:
                            mark(s*5.401,y+.17,z+.59,s,paint,1.02,.47)
                            for u in [-.19,0,.19]:
                                line((s*5.42,y+u,z+.43),(s*5.42,y+.31+u,z+.76),.061,sea)
                    for s in sides:
                        if j!=1.5+1.5*s and k<layers-1:continue
                        a=y+s*(l/2+.007)
                        for n in range(7):
                            for m in range(4):
                                u=x+(m-2)*.323
                                v=z+.109+n*.137
                                face([(u,a,v),(u+.315,a,v),(u+.308,a,v+.123),(u,a,v+.123)][::-s],
                                     tint(c,rng.uniform(.88,1.21)))
            part('Tie-downs and timber stanchions')
            for n in [-2.12,-.78,.78,2.12]:
                a=y+n
                box((0,a,top+.021),(10.86,.091,.054),INK)
                for s in sides:
                    box((s*5.42,a,(4.48+top)/2),(.046,.09,top-4.48),INK)
                    box((s*5.46,a,5.38),(.073,.19,.28),STEEL)
                    if n in (-2.12,.78):
                        box((s*5.74,a,(3.1+top)/2),(.21,.22,top-2.61),buff)
                        box((s*5.74,a,top+.19),(.235,.25,.19),STRAW)
                        box((s*5.74,a,4.65),(.32,.42,.38),DARK)
                        line((s*5.69,a,top+.064),(s*5.93,a+2.07,4.49),.046,STEEL)

def derricks():
    part('Twin kingposts and stowed booms')
    for s in sides:
        x,y=s*3.3,4.2
        slab(x,y,3.1,3.43,1.89,2.32,sea)
        turned(x,y,[(5.42,.72,buff),(6,.72,buff),(6.11,.49,INK),
                    (15.63,.34,gold),(16.03,.34,paint),(16.38,.36,INK)],12)
        ladder(x-.55*s,y,5.49,15.77,.47,INK,True)
        for z in (6.3,9.1,12,15.6):
            line((x,y,z),(x-s*.55,y,z),.071,DARK)
        for z in (9.88,15.31):
            post(x,y,z,z+.25,.51,buff)
        end=(x,y+s*17.3,10.13)
        rod((x,y,10),end,.29,gold,10,.205)
        for p in (.03,.12,.91,.98):
            a=y+s*17.3*p
            rod((x,a,10+.13*p),(x,a+s*.24,10+.13*p),.31,buff,10)
        for u in sides:
            line((x+u*.2,y,15.45),(x+u*.2,end[1],10.18),.043,INK)
            line((x,y,15.49),(s*5.85,y+u*1.14,4.37),.044,DARK)
        line((x,y,15.46),(x,y-s*.63,6.3),.059,INK)
        rod((x-.84,y-s*.61,6),(x+.84,y-s*.61,6),.48,DARK,12)
        # Removable gallows landed on outer hatch lip.
        for u in (-.31,.31):
            line((5.68*s,end[1]+u,8.94),(x,end[1],9.93),.128,gold)
            line((5.68*s,end[1]+u,4.4),(s*5.68,end[1]+u,9.81),.12,gold)
        line((x,end[1],9.84),(s*5.73,end[1],9.84),.14,gold)
        rod((x-.38,end[1],10.19),(x+.38,end[1],10.19),.34,INK,10)
        for u in sides:
            line((x+u*.14,end[1],10),(x+u*.14,end[1],9.28),.041,DARK)
        box((x,end[1],9.25),(.46,.33,.35),buff)
    box((0,4.2,14.45),(6.61,.47,.52),gold)
    for s in sides:line((s*3.3,4.2,12.14),(0,4.2,14.49),.14,buff)

def house():
    part('Accommodation, boat deck and chart room')
    for z,w,l,y,f in [(3.1,11.66,14,-29.9,13),(5.8,8.63,12,-29.1,11.24),
                      (8.5,7.3,7.82,-26.91,13.49)]:
        slab(0,y,z,w,l,2.54,paint,.38)
        slab(0,y,z+2.54,f,l+1.34,.16,CREAM,.41)
        slab(0,y,z+2.69,f-.21,l+1.21,.04,DECK,.41)
        for s in sides:
            a,b=y-l/2-.42,y+l/2+.42
            rail([(s*.41,a,z+2.73),(s*(f/2-.31),a,z+2.73),
                  (s*(f/2-.31),b,z+2.73),(s*.41,b,z+2.73)],spacing=1.58)
            for i in range(int(l/1.68)):
                u=y+l/2-1.22-1.67*i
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
            ladder(s*(f/2-1.48),a-.32,z,z+3.46)
    part('Wheelhouse • angled panes and wing bridges')
    y=-26.02
    slab(0,y,11.19,10.21,5.31,1.02,paint,.85)
    def rim(w,l,z):
        return [V((s*x,y+d,z)) for s in sides for x,d in (
            (w,l-.88),(w,-l+.88),(w-.88,-l),(-w+.88,-l))] if False else [
            V((x,y+d,z)) for x,d in [(-w+.89,-l),(w-.89,-l),(w,-l+.89),
             (w,l-.89),(w-.89,l),(-w+.89,l),(-w,l-.89),(-w,-l+.89)]]
    a,b=rim(5.1,2.65,12.21),rim(5.33,2.96,13.53)
    for i in range(8):
        n=round((a[i]-a[i-1]).length/1.28)
        for j in range(n):
            p,q=[a[i-1].lerp(a[i],t/n) for t in (j,j+1)]
            u,v=[b[i-1].lerp(b[i],t/n) for t in (j,j+1)]
            face([p,q,v,u],rng.choice(GLASS))
            line(p,u,.081,paint)
            line(p.lerp(u,.81),q.lerp(v,.81),.044,'699296')
            line(p,q,.064,DARK)
    slab(0,y,13.52,11.18,6.36,.22,WHITE,.93)
    slab(0,y,13.74,10.91,6.21,.08,DECK,.89)
    for s in sides:
        for u in [-29,-24]:
            line((s*3.58,u,8.58),(s*6.46,u,11.1),.17,CREAM)
        box((s*6.29,-24,12.35),(.51,.77,.36),sea)
        post(s*6.29,-24,12.5,12.82,.16,RED if s<0 else '28a461')
        post(s*4.48,-25.42,13.79,17.43,.046,INK)
        line((0,-27,19.88),(s*4.62,-27.32,13.8),.034,INK)
        rod((s*3.39,-24.71,13.79),(s*3.39,-24.71,14.72),.15,WHITE)
        rod((s*3.39,-24.91,14.72),(s*3.39,-24.27,14.72),.29,CREAM)
    part('Funnel • mountain insignia')
    slab(0,-33.21,8.48,3.81,3.57,1.71,paint)
    for s in sides:
        for j in range(6):mark(s*1.921,-33.21,8.69+j*.223,s,INK,2.82,.123)
    for z,h,c in [(10.19,.32,DARK),(10.51,3.49,'ce4929'),(14,.33,paint),(14.33,1.09,INK)]:
        def contour(v):
            return [(x,-33.21+u-.24*(v-10),v) for x,u in [
                (-1.21,-1.74),(1.21,-1.74),(1.59,-1.36),(1.59,1.36),
                (1.21,1.74),(-1.21,1.74),(-1.59,1.36),(-1.59,-1.36)]]
        connect(contour(z),contour(z+h),c)
    face(contour(15.42),INK)
    for s in sides:
        for u in sides:
            line((s*1.63,-33.63,11.46),(s*1.63,-34.02+u*1.13,13.24),.24,WHITE)
        post(.68*s,-34.72,15.42,15.95,.43,BLACK)
        post(.68*s,-34.72,15.95,15.98,.37,'090e12')
        part('Liferafts and boarding stations')
        x=5.05*s
        for u in [-34.32,-32.54]:
            box((x,u,6.03),(1.82,1,.39),STEEL)
            rod((x-.84,u,6.68),(x+.84,u,6.68),.52,WHITE,12)
            for t in sides:
                rod((x+.46*t,u,6.68),(x+.46*t+.097,u,6.68),.537,ORANGE,12)
        for u in [-32,-35]:
            box((x*.9,u,8.55),(1.91,1.93,.36),STEEL)
            post(x*.9,u,8.72,9.54,.73,paint)
            post(x*.9,u,9.54,9.81,.79,INK)
            post(x*.9,u,9.81,9.89,.81,WHITE)
    part('Scanner platform and foremast')
    post(0,-27,13.82,22.49,.22,paint,10,.089)
    for z,w in [(16.35,2.38),(18.35,1.79),(20.9,1)]:
        box((0,-27,z),(2*w,.18,.14),paint)
        for s in sides:
            line((0,-27,z-.95),(s*w,-27,z),.051,paint)
            post(s*w,-27,z,z+.27,.098,'ffb347')
    line((0,-27,15.08),(0,-25,16.23),.136,WHITE)
    line((0,-27,16.23),(0,-25,16.23),.14,WHITE)
    post(0,-25,16.23,16.89,.31,CREAM)
    post(0,35,3.74,14.61,.186,paint,10,.084)
    box((0,35,12.07),(3.51,.15,.17),paint)
    for s in sides:
        line((s*3.97,33,4.68),(0,35,13.13),.043,INK)
        line((s*1.68,35,12.08),(0,35,10.42),.064,paint)
        line((s*1.68,35,12.08),(s*1.68,35,14.03),.038,INK)
    part('Radar sweep')
    box((0,0,.14),(1.22,.42,.31),DARK)
    box((0,0,.46),(3.61,.32,.38),WHITE)
    box((0,-.16,.46),(3.43,.04,.29),CREAM)

def ends():
    part('Windlasses and capstans')
    for s in sides:
        for x,y,z in [(s*2.32,33.17,3.43),(s*2.6,-39,3.49)]:
            slab(x,y,z,2.62,2.25,.71,STEEL)
            rod((x-1.16,y,z+1.31),(x+1.16,y,z+1.31),.55,'9c8058',14)
            for u in [-1.19,-.42,.42,1.19]:
                rod((x+u,y,z+1.31),(x+u+.097,y,z+1.31),.76,INK,14)
            for u in [-.66,.66]:
                a=s*(abs(x)+2.01)
                post(a,y+u,z,z+1.32,.25,TIRE)
                post(a,y+u,z+1.32,z+1.51,.32,INK)
        line((s*2.32,33.17,5.22),(s*3.18,36.21,4.49),.12,DARK)
        post(s*3.18,36.21,4,4.51,.39,STEEL)
        rod((s*4.06,35.49,2.43),(s*5.32,36.15,2.06),.71,DARK,16)
        rod((s*5.32,36.15,2.06),(s*5.4,36.19,2.028),.56,INK,16)
        line((s*5.4,36.18,2),(s*5.67,36.31,1.27),.25,TIRE)
        line((s*6.09,35.55,1.27),(s*5.22,37.07,1.27),.21,TIRE)

def fittings():
    part('Forecastle • jackstaff and stores')
    post(0,41.61,5.29,8.92,.082,paint)
    post(0,41.61,8.92,9.09,.103,gold)
    slab(0,38.32,4.51,2.39,1.88,.68,sea)
    slab(0,38.32,5.19,2.57,2.01,.16,STEEL)
    for j in range(-2,3):
        box((0,38.32+.35*j,5.31),(2.48,.093,.15),CLOUD)
    for s in sides:
        for y,x,z in [(38.12,3.32,4.42),(30.14,4.29,3.21)]:
            post(s*x,y,z,z+1.01,.289,STEEL)
            post(s*x,y,z+1.01,z+1.21,.416,INK)
            post(s*x,y,z+1.21,z+1.29,.432,paint)
        for y,x,z in [(37.6,4.72,5.14),(34.24,5.87,4.31),(-40.72,5.97,4.34)]:
            box((x*s,y,z),(.77,1.38,.24),INK)
            for u in [-.46,.46]:
                post(s*x,y+u,z,z+.74,.158,STEEL)
                post(s*x,y+u,z+.74,z+.81,.203,INK)
        rail([(s*x,y,z) for x,y,z in [(6.32,31,4.38),(5.76,34,4.75),
               (5.14,36,5.1),(4.31,38,5.52),(3.31,39.5,5.85),
               (1.92,41,6.19),(.22,42.27,6.46)]],.46,1.71,SALT,.038,False)
        for j in range(6):
            y=-28.8+j*1.63
            rod((s*6.97,y,2),(s*7.027,y,2),.31,STEEL,12)
            rod((s*7.027,y,2),(s*7.04,y,2),.235,GLASS[0],12)
        # Manila line led out through a chock and through the fairlead rollers.
        line((s*3.21,-39,5.34),(s*4.67,-39.41,4.77),.081,'956d44')
        line((s*4.67,-39.41,4.77),(s*5.87,-40.67,4.68),.081,'a57c4d')
        for j in range(3):
            hoop((s*4.32,-40.97,3.91+j*.088),(0,0,1),.64,.053,'bd935e',18,5)
        for y in [-16.3,-9.1,7.8]:
            line((s*7.07,y-.4,4.08),(s*7.16,y-.34,2.52),.042,'885338')
            line((s*7.07,y+.4,4.08),(s*7.16,y+.34,2.52),.042,'885338')
            hoop((s*7.18,y,2.12),(1,0,0),.56,.169,TIRE,20,8)
        # Running lights, wipers and weathertight roof access.
        for j in range(3):
            x=s*(.63+j*1.27)
            line((x-.46,-23.16,12.28),(x+.073,-23,13.35),.031,BLACK)
            line((x-.09,-23.19,12.32),(x+.34,-23.11,12.94),.04,BLACK)
        rail([(s*4.92,-27.97,13.82),(s*4.92,-25.79,13.82)],.82,1.4,WHITE)
        rod((s*2.16,-27.77,14.39),(s*2.16,-26.33,14.39),.129,CREAM,12,.37)
        rod((s*2.16,-26.33,14.39),(s*2.16,-26.27,14.39),.32,DARK,12)
        post(2.16*s,-27.39,13.82,14.37,.12,STEEL)
    slab(-3.43,-27.49,13.82,1.36,1.71,.27,CLOUD)
    slab(-3.43,-27.49,14.09,1.45,1.83,.114,WHITE)
    part('Stern ensign')
    # The pole is inset to keep the flying cloth inside the overall length.
    post(0,-39.48,3.59,9.19,.083,paint)
    post(0,-39.48,9.19,9.34,.102,gold)
    def flag(u,v):
        return (.32*sin(u*.57+.13*v)*min(u/5,1)+.028*u,-39.48-.122*u,9.06-.122*v-u*.021+.026*sin(.68*u))
    for i in range(22):
        for j in range(16):
            color='bb252f'
            if 6<=i<10 or 6<=j<10:color=WHITE
            if 7<=i<9 or 7<=j<9:color='183654'
            quad=[flag(i+x,j+y) for x,y in [(0,0),(1,0),(1,1),(0,1)]]
            face(quad,color,True)
            face([(x-.014,y,z) for x,y,z in quad[::-1]],color,True)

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
    motion={'Bronze screw':((0,-38,-2.93),1,5),'Radar sweep':((0,-25,16.89),2,-1)}
    shade_static(motion)
    batch=defaultdict(list)
    for (name,mat),items in buffers.items():
        assert all(0 <= v <= 1 for _,cols,_ in items for color in cols for v in color),name
        mesh_object(name+' • '+mat,items,mats[mat])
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
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'varde.blend'),compress=True)
    for obj in list(scene.objects):
        if not obj.animation_data:bpy.data.objects.remove(obj,do_unlink=True)
    for mat,items in batch.items():
        mesh_object('Varde • '+mat,items,mats[mat])
    print('Varde',sum(len(p)-2 for batch in buffers.values() for p,_,_ in batch),'tris')
    bpy.ops.export_scene.gltf(filepath=str(out/'varde.glb'),export_format='GLB',
        export_yup=True,export_vertex_color='MATERIAL',export_animations=True,
        export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,
        export_nla_strips_merged_animation_name='Coastal passage')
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
        cam.location=V(d)*87+V((0,0,6))
        cam.rotation_euler=(-V(d)).to_track_quat('-Z','Y').to_euler()
        cam.data.ortho_scale=88 if j==0 else 80
        scene.render.filepath=f'/tmp/varde-{j}.png'
        bpy.ops.render.render(write_still=True)

hull()
cargo()
derricks()
house()
ends()
fittings()
write()
