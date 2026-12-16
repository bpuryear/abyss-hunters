"""Snowcap • 1987 refrigerated produce carrier, 116 × 17.8 m, loaded draft 6.4 m.
blender -b -t 2 --python models/ice/snowcap.py -- preview
Metres, +Y bow, waterplane Z=0. Shares the Atlantic and Varde paint workflow.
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

out = root/'results'/'ice'
out.mkdir(parents=True, exist_ok=True)
rng=Random(87092)
sides=(-1,1)
sea='145b74'
gold='e9b154'
paint='e9e7d6'
buff='be7325'

def slab(x,y,z,w,l,h,c,r=.16):
    def ring(u):
        return [(x+i,y+j,u) for i,j in [(-w/2+r,-l/2),(w/2-r,-l/2),(w/2,-l/2+r),
          (w/2,l/2-r),(w/2-r,l/2),(-w/2+r,l/2),(-w/2,l/2-r),(-w/2,-l/2+r)]]
    loft(ring(z),ring(z+h),c)

def mark(x,y,z,s,c,w,h):
    a=[(x,y+i*w,z+j*h) for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
    face(a[::s],c)

navy='163451'
deck='34736d'

def nameplate(y,z,s,h,aft=False):
    for k,g in enumerate(['68180705045463615000','00086068','105061675818070110',
                          '0810345068','681807011060','00284860 1454','00085867655404']):
        def point(a,b):
            t=(9*(k-3)+int(a)-3)*h/8
            return (t,y,z+int(b)*h/8) if aft else (8.945*s,y+t*s,z+int(b)*h/8)
        for stroke in g.split():
            pts=list(map(point,stroke[::2],stroke[1::2]))
            for a,b in zip(pts,pts[1:]):line(a,b,h*.078,navy)

def hull():
    part('Ice belt • flared forecastle and elliptical quarters')
    # deck station, waterline and deck beams / 2, draft, freeboard, stem offset
    stations=[(-58,3.21,4.4,.46,6.2,0),(-57.4,4.48,5.93,.63,6.11,0),
        (-56,5.8,7.12,.84,5.91,0),(-53,6.94,8.06,1.35,5.68,0),
        (-50,7.78,8.56,2.81,5.55,0),(-46,8.36,8.81,4.66,5.5,0),
        (-41,8.78,8.9,5.85,5.5,0),(-37,8.9,8.9,6.36,5.5,0),
        *[(i,8.9,8.9,6.4,5.5,0) for i in range(-34,31,4)],
        (34,8.85,8.9,6.36,5.52,0),(38,8.41,8.78,6.26,5.66,.19),
        (41,7.77,8.51,6.16,5.99,.52),(44,6.74,7.94,6,6.88,1),
        (47,5.46,7.12,5.83,7.77,1.66),(50,4.06,5.89,5.62,8.56,2.33),
        (53,2.51,4.24,5.53,9.09,3.19),(55,1.51,2.8,5.39,9.39,3.78),
        (57,.5,1.09,5.23,9.63,4.39),(58,.02,.04,5,9.74,4.68)]
    rows=[]
    for y,b,g,d,h,r in stations:
        f=min(1,(y+59)/18,(59-y)/17)
        v=y-r
        pts=[(0,v,-d),((.08+.61*f)*b,v,-d),((.22+.66*f)*b,v,-d*.97),
             ((.47+.51*f)*b,v,-d*.83),((.78+.22*f)*b,v,-d*.57),(b,v,-d*.26),
             (b,v,-.4),(b,v,0)]
        # Round the immersed forefoot, blending into the flat keel aft.
        scale=max(0,(y-47)/11)
        pts=[(x,y0+off*scale,z) for (x,y0,z),off in zip(pts,[-2.9,-2.84,-1.66,-.32,.36,.21,.08,0])]
        for z in [.43,.68,1.52,3.04,h-1.16,h-.85,h-.71,h,h+.77,h+.9]:
            t=min(z/h,1)
            pts.append((b+t*(g-b),v+t*r,z))
        rows.append(pts)
    colors=['622624','783128','89392d','a34632','9d3f34','893729',INK,'25393c',
            '51574e','c3bfae','dedbc9',paint,sea,'de782c',paint,paint,navy]
    for s in sides:
        for i,(aa,bb) in enumerate(zip(rows,rows[1:])):
            a,b=([[s*x,y,z] for x,y,z in row] for row in (aa,bb))
            for j,c in enumerate(colors):
                face([a[j],b[j],b[j+1],a[j+1]][::s],tint(c,rng.uniform(.945,1.045)),j<15)
            x,y,z=a[15]
            u,v,w=b[15]
            for k in range(6):
                l,t=k/6,(k+1)/6
                face([(l*x,y,z),(t*x,y,z),(t*u,v,w),(l*u,v,w)][::s],deck)
            def inset(p):return (p[0]-.067*s,p[1],p[2])
            face(list(map(inset,[a[15],b[15],b[-1],a[-1]]))[::-s],STEEL)
            line(a[-1],b[-1],.079,navy)
            if i>1 and v<57:
                for t in [.17,.69]:
                    p=V(a[15]).lerp(V(b[15]),t)
                    line(p-V((s*.3,0,0)),p+V((0,0,.86)),.067,SALT)
        rail([(s*r[-1][0],*r[-1][1:]) for r in rows[2:-2]],.47,2.21,WHITE,.043,False)
        for y in range(-36,30,4):
            mark(s*8.914,y,2.53,s,'b9b7aa',.03,3.59)
            mark(s*8.919,y+1,5.81,s,DARK,1.57,.34)
            mark(s*8.924,y+1,5.81,s,BLACK,1.38,.23)
            for u in [.32,1.59]:
                for k in range(4):
                    h=rng.uniform(.23,2.11)*(1 if k else .54)
                    w=.17 if not k else rng.uniform(.025,.094)
                    v=y+u+.05*k
                    face([(s*(8.925+.002*k),v+du,dz) for du,dz in
                          [(-.19*w,5.62-h),(.16*w,5.62-h),(.5*w,5.62),(-.5*w,5.62)]][::s],
                         [paint,paint,'b4997b',rng.choice(['ac6746','bf8c54',RUST])])
        for j in range(330):
            mark(s*(8.916+j*.00005),rng.uniform(-36,29),rng.uniform(.2,.91),s,
                 rng.choice(['a58667','6d5b49','66705e','9f9586']),rng.uniform(.1,1.06),.058)
        for y in [-35,29]:
            for k in range(17):mark(s*8.953,y,.19*k,s,navy,.22 if k%2 else .42,.068)
        hoop((s*8.95,0,1.68),(1,0,0),.42,.046,navy)
        mark(s*8.96,0,1.68,s,navy,1.42,.092)
        nameplate(22,2.12,s,1.61)
        for k in range(8):
            y=-35+1.89*k
            rod((8.86*s,y,3.42),(8.95*s,y,3.42),.36,STEEL,12)
            rod((8.95*s,y,3.42),(8.97*s,y,3.42),.265,GLASS[0],12)
    for i in [0,-1]:
        row=rows[i]
        for j,c in enumerate(colors):
            if j==0:continue
            x,y,z=row[j]
            u,v,w=row[j+1]
            face([(-x,y,z),(x,y,z),(u,v,w),(-u,v,w)][::1 if i==0 else -1],c)
    nameplate(-58.06,3.18,1,1.01,True)
    rod((0,-39,-3.86),(0,-51,-3.86),1.25,RUST,16,.46)
    slab(0,-54,-6.3,.68,3.64,5.32,'8d392a')
    post(0,-54,-2.3,-.39,.39,'773529')
    part('Bronze screw')
    rod((0,.58,0),(0,-.69,0),.39,'9c632c',16,.23)
    for i in range(4):
        a=i*pi/2
        prev=None
        for r,w,t in [(.2,.23,0),(.74,.36,.04),(1.22,.39,.17),(1.44,.28,.29),(1.49,.074,.38)]:
            ring=[(1.4*r*cos(a)-1.4*(t+u*w)*sin(a),-u*w*.61+v,1.4*r*sin(a)+1.4*(t+u*w)*cos(a))
                  for u,v in [(-1,0),(0,.061),(1,0),(0,-.071)]]
            if prev:connect(prev,ring,'ba813e',True)
            prev=ring
        face(prev,'bf884a')

def holds():
    for i,y in enumerate((-15,1,17,33)):
        part('Insulated hold '+str(4-i))
        slab(0,y,5.48,10.6,11.62,1.18,sea)
        slab(0,y,6.66,10.92,11.92,.22,INK)
        for k in range(6):
            a=y+1.97*(k-2.5)
            box((0,a,7.02),(10.86,1.91,.31),tint('85aba3',rng.uniform(.84,1.03)))
            for u in [-.65,0,.65]:box((0,a+u,7.18),(10.39,.11,.09),'afc7b8')
            for s in sides:
                box((s*5.3,a,6.06),(.4,.18,1.11),CLOUD)
                box((s*5.5,a,6.82),(.19,.56,.4),buff)
        for s in sides:
            x=s*6.71
            slab(x,y,5.46,1.84,8.44,1.92,SALT)
            slab(x,y,7.38,1.92,8.54,.18,STEEL)
            for k in range(4):
                a=y+(k-1.5)*2.04
                post(x,a,7.55,7.69,.88,WHITE,16)
                post(x,a,7.68,7.71,.77,INK,16)
                post(x,a,7.71,7.89,.18,CLOUD)
                for n in range(7):
                    b=tau*n/7
                    face([(x+r*cos(b+t),a+r*sin(b+t),7.77)
                          for r,t in [(.14,0),(.74,.32),(.66,.82),(.14,.38)]],STEEL)
                for d in sides:line((x-.57,a-.57*d,7.86),(x+.57,a+.57*d,7.86),.045,WHITE)
                for n in range(7):
                    mark(s*7.65,a,5.84+n*.21,s,DARK,1.69,.112)
            for d in sides:
                a=y+5.27*d
                turned(x,a,[(5.5,.61,STEEL),(5.87,.61,STEEL),(5.96,.44,WHITE),
                            (8.19,.44,WHITE),(8.26,.47,sea),(8.72,.46,WHITE)],10)
                rod((x-.26*s,a,8.65),(x+.65*s,a,8.65),.53,paint,12,.75)
                rod((x+.65*s,a,8.65),(x+.75*s,a,8.65),.77,ORANGE,12)
                rod((x+.75*s,a,8.65),(x+.78*s,a,8.65),.64,'661f15',12)
                for n in [-1,0,1]:
                    line((x+.79*s,a-.56,8.65+.26*n),(x+.79*s,a+.56,8.65+.26*n),.026,CREAM)

def gear():
    for y in [-7,25]:
        part('Union purchase • '+str(y))
        slab(0,y,5.5,11.54,3.41,2.41,paint)
        slab(0,y,7.91,11.76,3.66,.19,sea)
        for s in sides:
            x=4.31*s
            turned(x,y,[(8.1,.81,INK),(9,.81,buff),(9.24,.61,gold),
                   (21.94,.42,gold),(22.54,.43,WHITE),(22.96,.46,navy)],12)
            ladder(x-.66*s,y,8.1,22.33,.54,DARK,True)
            for z in [9.5,13,17,21.53]:
                line((x,y,z),(x-.68*s,y,z),.074,DARK)
                post(x,y,z,z+.31,.62,buff)
            for d in sides:
                v=y+d*14.43
                a,b=V((x,y,10.4)),V((x,v,8.24))
                rod(a,b,.37,gold,10,.23)
                for t in [.06,.29,.88,.97]:
                    rod(a.lerp(b,t),a.lerp(b,t+.02),.41-.13*t,buff)
                for k in sides:
                    line((x+.23*k,y,21.61),(x+.23*k,v,8.3),.049,INK)
                    line((x,v,8.21),(x+.52*k,v,5.52),.099,gold)
                rod((x-.36,v,8.26),(x+.36,v,8.26),.37,navy)
                line((x,y,21.55),(x,y+1.3*d,8.16),.057,INK)
                line((x,y,21.55),(s*7.7,y+d*1.85,5.63),.058,DARK)
            rod((x*.39-1,y,8.76),(x*.39+1,y,8.76),.61,DARK,12)
            for u in [-.95,0,.95]:rod((x*.39+u,y,8.76),(x*.39+u+.14,y,8.76),.73,buff,12)
            line((x,y,17.4),(0,y,21),.24,buff)
            rail([(s*5.71,y-1.62,8.1),(s*5.71,y+1.62,8.1)])
        box((0,y,21.06),(8.78,.75,.8),gold)
        post(0,y,21.44,25.62,.21,paint,10,.099)
        box((0,y,23.71),(4.98,.22,.15),paint)

def house():
    part('Crew quarters and boat deck')
    for j,(w,l,y,f) in enumerate([(14,21,-36,16),(12,19,-35,15),(9,13,-32,11),(8,9,-30,17)]):
        z=5.5+j*2.77
        slab(0,y,z,w,l,2.54,paint,.48)
        slab(0,y,z+2.54,f,l+1,.23,WHITE,.51)
        slab(0,y,z+2.74,f-.22,l+.82,.06,deck,.47)
        for s in sides:
            x=w*s/2
            a,b=y-l/2-.26,y+l/2+.26
            rail([(.2*s,a,z+2.8),(s*(f/2-.27),a,z+2.8),(s*(f/2-.27),b,z+2.8),(.2*s,b,z+2.8)])
            for k in range(int(l/1.7)):
                v=y+l/2-1.39-1.66*k
                if k==2:
                    mark(x+.022*s,v,z+1.1,s,STEEL,1.11,2.19)
                    mark(x+.04*s,v,z+1.1,s,WHITE,.95,2.03)
                mark(x+.058*s,v,z+1.44,s,rng.choice(GLASS),.53 if k==2 else .96,.81)
                box((x,v,z+1.93),(.24,1.16,.093),CLOUD)
            for k in range(int(w/1.55)):
                box(((k-(int(w/1.55)-1)/2)*1.55,y+s*l/2,z+1.48),(1.01,.09,.91),rng.choice(GLASS))
            ladder(s*(f/2-1.15),a-.42,z,z+3.45)
            hoop((s*(f/2-.19),b-1.44,z+3.37),(1,0,0),.38,.09,ORANGE,16,5,True)
    part('Wheelhouse')
    slab(0,-28.36,16.58,11,5.3,1.11,WHITE,.75)
    def rim(w,l,h):
        return [V((x,-28.36+y,h)) for x,y in [(-w+.8,-l),(w-.8,-l),(w,-l+.8),
                  (w,l-.8),(w-.8,l),(-w+.8,l),(-w,l-.8),(-w,-l+.8)]]
    a,b=rim(5.5,2.65,17.69),rim(5.83,3,19.12)
    for i in range(8):
        n=round((a[i]-a[i-1]).length/1.28)
        for j in range(n):
            p,q=[a[i-1].lerp(a[i],t/n) for t in (j,j+1)]
            u,v=[b[i-1].lerp(b[i],t/n) for t in (j,j+1)]
            face([p,q,v,u],rng.choice(GLASS))
            line(p,u,.081,paint)
            line(p.lerp(u,.81),q.lerp(v,.81),.044,'699296')
            line(p,q,.064,DARK)
    slab(0,-28.36,19.12,12.31,6.48,.25,navy,.78)
    slab(0,-28.36,19.37,12.14,6.31,.12,WHITE,.78)
    for s in sides:
        for v in [-27,-33]:line((s*4,v,13.92),(s*8,v,16.44),.22,paint)
        post(s*5,-28,19.46,24,.063,INK)
        line((s*5,-29,19.49),(0,-29,28.38),.042,INK)
    part('Uptake • Polar star')
    slab(0,-41.58,11.04,6.58,5.5,2.81,paint)
    for z,t,c in [(13.85,15,navy),(15,19.78,'db4421'),(19.78,20.41,gold),(20.41,21.97,navy)]:
        def contour(h):
            return [(x,-41.6+y-.27*(h-14),h) for x,y in [(-1.42,-2.72),(1.42,-2.72),
               (2.17,-1.95),(2.17,1.95),(1.42,2.72),(-1.42,2.72),(-2.17,1.95),(-2.17,-1.95)]]
        connect(contour(z),contour(t),c)
    face(contour(21.97),INK)
    for s in sides:
        for k in range(8):
            mark(s*3.31,-41.58,11.41+.28*k,s,INK,4.76,.18)
            a=k*tau/8
            line((s*2.21,-42.52,17.44),(s*2.21,-42.52+1.56*cos(a),17.44+1.56*sin(a)),.17,WHITE)
        post(s*.91,-43.78,21.94,22.68,.69,BLACK)
    part('Signal mast')
    post(0,-29,19.46,30,.32,WHITE,12,.09)
    for z,w in [(23,3.6),(25.7,2.6),(28.64,1.27)]:
        box((0,-29,z),(2*w,.22,.22),paint)
        for s in sides:
            line((0,-29,z-1.6),(s*w,-29,z),.078,WHITE)
            post(s*w,-29,z,z+.37,.126,ORANGE)
    line((0,-29,21.26),(0,-26,23),.16,paint)
    line((0,-29,23),(0,-26,23),.16,paint)
    post(0,-26,23,23.51,.34,CREAM)
    part('Radar sweep')
    box((0,0,.24),(1.56,.56,.5),DARK)
    box((0,0,.7),(4.74,.46,.44),WHITE)
def outfit():
    part('Davit boats • covered orange tenders')
    for s in sides:
        x=6.03*s
        y=-39.37
        def chine(w,l,h):
            return [(x+w*a,y+l*b,h) for a,b in [(-.53,-1),(.53,-1),(.9,-.76),(1,-.4),
                    (1,.51),(.65,.84),(0,1),(-.65,.84),(-1,.51),(-1,-.4),(-.9,-.76)]]
        a=chine(.53,3,11.62)
        face(a[::-1],RED)
        for w,l,h,c in [(1.08,3.48,12.21,RED),(1.26,3.69,12.72,ORANGE),
                        (1.29,3.71,12.89,INK),(1.2,3.68,13.05,ORANGE),
                        (.83,2.87,13.51,'ec842a'),(.54,1.76,13.72,ORANGE)]:
            b=chine(w,l,h)
            connect(a,b,c)
            a=b
        face(a,ORANGE)
        for d in sides:
            v=y+d*2.47
            box((x,v,11.37),(2.11,.24,.61),navy)
            rod((x-1.22*s,v,11.11),(x-1.13*s,v,14.59),.22,paint)
            rod((x-1.13*s,v,14.59),(x+.19*s,v,14.78),.21,paint)
            line((x,v,14.78),(x,v,13.51),.066,INK)
            line((x,v,14.21),(x+s*1.11,v,12.85),.045,DARK)
            for k in range(3):mark(x+1.239*s,y+d*(.27+.4*k),12.56,s,WHITE,.18,.23)
            u=-35.19+d*.72
            box((x,u,11.2),(1.94,.76,.26),STEEL)
            rod((x-.97,u,11.83),(x+.97,u,11.83),.54,WHITE,12)
            for t in sides:rod((x+t*.57,u,11.83),(x+t*.57+.12,u,11.83),.56,RED,12)
    part('Mooring drums • windlasses and hawsepipes')
    for s in sides:
        for x,y,z in [(s*2.31,46,7.13),(s*3.56,-52,5.46)]:
            slab(x,y,z,3.26,2.56,.83,sea)
            for t in sides:
                box((x+1.18*t,y,z+1.05),(.19,1.54,1.14),STEEL)
            rod((x-1.45,y,z+1.57),(x+1.45,y,z+1.57),.63,'a58d67',16)
            for n in [-1.48,-.64,.62,1.35]:
                rod((x+n,y,z+1.57),(x+n+.13,y,z+1.57),.89,INK,16)
            for i in range(7):
                hoop((x+.15*(i-3),y,z+1.57),(1,0,0),.634,.069,'bea582',12,4)
            for v in [-1,1]:
                u=x+s*2.49
                post(u,y+v,z+.09,z+1.26,.32,DARK)
                post(u,y+v,z+1.26,z+1.46,.42,navy)
        line((s*2.31,46,9.31),(s*3.31,49.18,8.44),.165,INK)
        post(s*3.31,49.18,8.06,8.5,.56,DARK)
        end=(s*5.15,49.12,5.25)
        rod((s*3.02,48.04,5.25),end,1.04,STEEL,16)
        rod(end,(s*5.27,49.18,5.25),.83,INK,16)
        p=V((s*5.19,49.26,3.61))
        line((s*5.27,49.18,5.25),p,.36,TIRE)
        for t in sides:
            q=p+V((s*.71*t,-1.22*t,0))
            line(p,q,.23,TIRE)
            rod(q,q+V((.14*s,0,.87)),.39,INK,6,.13)
        for u,v,z in [(6.86,43,6.51),(4.36,50.26,8.52),(6.51,-54.36,5.72),
                      (7.62,-49,5.46),(7.56,8.9,5.48),(7.56,-22.9,5.48)]:
            slab(u*s,v,z,.91,1.98,.26,DARK)
            for d in sides:
                post(u*s,v+.61*d,z+.25,z+1.07,.219,TIRE)
                post(u*s,v+.61*d,z+1.07,z+1.21,.31,INK)
        line((s*3.56,-52,7.57),(s*6.52,-54.36,6.65),.094,'b99b62')
        for k in range(4):
            hoop((s*2.16,-55.19,5.91+.125*k),(0,0,1),.96,.081,'c29d60',16,5)
        for y,z in [(9,5.47),(-22.9,5.47),(-49,5.43)]:
            x=5.77*s
            turned(x,y,[(z,.84,STEEL),(z+.25,.84,STEEL),(z+.36,.59,WHITE),
                        (z+1.56,.59,WHITE),(z+1.63,.71,INK),(z+1.96,.71,INK),
                        (z+2.11,.77,WHITE),(z+2.23,.67,WHITE)],12)
    part('Foremast • navigation lights')
    slab(0,52.74,8.81,3.03,2.21,.83,sea)
    slab(0,52.74,9.64,3.24,2.36,.21,WHITE)
    post(0,52.74,9.85,17.92,.19,WHITE,10,.083)
    box((0,52.74,15.53),(4.18,.16,.2),paint)
    for s in sides:
        line((0,52.74,14.32),(s*1.88,52.74,15.53),.066,paint)
        line((0,52.74,16.23),(s*3.79,51.49,8.97),.041,DARK)
        post(s*1.96,52.74,15.53,15.89,.11,gold)
        box((s*7.88,-25.43,17.61),(.81,1.44,.48),navy)
        post(s*7.88,-25.43,17.82,18.24,.24,RED if s<0 else '22b064')
        post(s*3.43,-26.73,19.49,20.28,.21,STEEL)
        rod((s*3.43,-26.73,20.28),(s*3.43,-25.97,20.28),.36,paint,12)
        rod((s*3.43,-25.97,20.28),(s*3.43,-25.92,20.28),.29,GLASS[4],12)
        rail([(s*5.63,-30.66,19.49),(s*5.63,-27.94,19.49)])
        for k in range(4):
            x=s*(k+.5)*1.18
            line((x-.47,-25.62,17.74),(x+.36,-25.28,18.98),.037,BLACK)
    slab(0,-49,5.41,4.36,3.32,1.21,paint)
    slab(0,-49,6.62,4.58,3.49,.21,sea)
    for i in range(8):
        box((0,-50.37+.39*i,6.87),(4.2,.14,.16),STEEL)
    part('Stern ensign')
    post(0,-54.4,5.57,12.62,.097,paint)
    def cloth(i,j):
        return (.17*sin(.72*i+.14*j)+.023*i,-54.4-i*.14,12.52-j*.14-.028*i+.11*sin(.62*i))
    for i in range(22):
        for j in range(16):
            c='bb2927'
            if 6<=i<10 or 6<=j<10:c=WHITE
            if 7<=i<9 or 7<=j<9:c=navy
            quad=[cloth(i+u,j+v) for u,v in [(0,0),(1,0),(1,1),(0,1)]]
            face(quad,c,True)
            face([(x-.015,y,z) for x,y,z in quad[::-1]],c,True)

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
        p.inputs['Roughness'].default_value=.21 if name=='Glazing' else .86
        p.inputs['Metallic'].default_value=.26 if name=='Glazing' else .06
        n=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name='Pigment'
        mat.node_tree.links.new(n.outputs[0],p.inputs['Base Color'])
    motion={'Bronze screw':((0,-51,-3.86),1,5),'Radar sweep':((0,-26,23.51),2,-1)}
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
            view.region_3d.view_distance=86
            view.region_3d.view_rotation=V((-1,-.68,-.37)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'snowcap.blend'),compress=True)
    for obj in list(scene.objects):
        if not obj.animation_data:bpy.data.objects.remove(obj,do_unlink=True)
    for mat,items in batch.items():
        mesh_object('Snowcap • '+mat,items,mats[mat])
    print('Snowcap',sum(len(p)-2 for batch in buffers.values() for p,_,_ in batch),'tris')
    bpy.ops.export_scene.gltf(filepath=str(out/'snowcap.glb'),export_format='GLB',
        export_yup=True,export_vertex_color='MATERIAL',export_animations=True,
        export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,
        export_nla_strips_merged_animation_name='North Atlantic passage')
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
        cam.data.ortho_scale=120 if j==0 else 114
        scene.render.filepath=f'/tmp/snowcap-{j}.png'
        bpy.ops.render.render(write_still=True)


hull()
holds()
gear()
house()
outfit()
write()
