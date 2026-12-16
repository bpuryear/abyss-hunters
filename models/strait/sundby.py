"""Sundby. An original 1980s west coast through-deck ferry in metres, +Y bow.
blender -t 2 -b --factory-startup --python-exit-code 1 -P models/strait/sundby.py -- preview
"""
import sys
from pathlib import Path
from math import sin, cos, pi, atan2
from random import Random
from collections import defaultdict

import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'models/atlantic'))
sys.dont_write_bytecode=True
from offshore import (buffers,part,tint,face,connect,loft,box,rod,post,line,
                      rail,hoop,turned,ladder,mesh_object,GLASS)
out=root/'results/strait'
out.mkdir(parents=True,exist_ok=True)
rng=Random(178)
sides=(-1,1)
milk,cream,green,deck='efe9d7','d6d2ba','19534d','547471'
red,orange,gold='b93527','eb5b20','f2bb58'
tar,tyre,steel,gray='172425','292c2b','afb5af','586666'
D=2.15

def plate(x,y,z,w,h,c,s=1,end=False):
    face([(x-a*s,y,z+b) if end else (x,y+a*s,z+b)
          for a,b in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]],c)

def octagon(x,y,z,w,l,r):
    a=w/2
    b=l/2
    return [(x+i,y+j,z) for i,j in [(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),
                                    (a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]]

def slab(x,y,z,w,l,h,c,r=.2):
    loft(octagon(x,y,z-h/2,w,l,r),octagon(x,y,z+h/2,w,l,r),c)

def hull():
    part('Shell • double ended')
    # Longitudinal stations. The broad, bluff car landings project well past the fine entries.
    rows=[]
    for y,b,w,d in [(0,7.59,7.59,3.15),(9,7.59,7.59,3.15),(15,7.59,7.57,3.12),
                    (19,7.59,7.45,2.96),(22,7.59,7.1,2.63),(24,7.54,6.62,2.13),
                    (26,7.42,5.91,1.44),(28,7.24,4.94,.98),(29.5,7,3.87,.82),
                    (30.8,6.69,2.65,.69),(31.7,6.22,1.49,.61),(32.4,5.69,.75,.55),(32.87,5.1,.09,.52)]:
        v=y-max(0,(y-23)/9.87)**2*1.17
        rows.append([(0,v,-d),(.63*w,v,-d),(.83*w,v,-.93*d),(.94*w,v,-.74*d),
                     (.99*w,v,-.41*d),(w,v,0),(.72*w+.28*b,.72*v+.28*y,.41),
                     (b,y,1.31),(b,y,1.65),(b,y,1.88),(b,y,D)])
    colors=['682d23','803328','89372a','993b2d','412c23','162825',green,green,gold,tar]
    for s in sides:
        for e in sides:
            last=None
            for row in rows:
                now=[(s*x,e*y,z) for x,y,z in row]
                if last:
                    for i,c in enumerate(colors):
                        q=[last[i],now[i],now[i+1],last[i+1]]
                        face(q[::s*e],tint(c,rng.uniform(.95,1.02)),i<7)
                    x,y,z=now[-1]
                    a,b,_=last[-1]
                    face([(0,b,z),(a,b,z),(x,y,z),(0,y,z)][::s*e],deck)
                    line(last[-3],now[-3],.14,tar)
                    line(last[-1],now[-1],.096,cream)
                    if abs(y)>19:
                        def edge(p):
                            a,b,z=p
                            return (a,b,z+1.13+max(0,abs(b)-27)*.16)
                        p,q=last[-1],now[-1]
                        pts=[p,q,edge(q),edge(p)]
                        face(pts[::s*e],milk)
                        face([(i-.13*s,j,h) for i,j,h in pts][::-s*e],cream)
                        line(edge(p),edge(q),.14,green)
                        line(q,edge(q),.135,cream)
                last=now
            for i,c in enumerate(colors):
                x,y,z=last[i]
                a,b,h=last[i+1]
                if i:
                    face([last[i],(0,y,z),(0,b,h),last[i+1]][::s*e],c)

        for j in range(-9,10):
            y=2.35*j
            box((7.64*s,y,1.03),(.25,.26,1.45),tar)
            if j%3==0:
                for a in sides:
                    line((7.74*s,y+a*.63,2.27),(7.86*s,y+a*.25,1.59),.039,steel)
                hoop((7.87*s,y,1.18),(1,0,0),.5,.15,tyre,20)
        # Upper scuffs and marine growth at the boot stripe.
        for j in range(90):
            y=rng.uniform(-17,17)
            plate(7.603*s,y,rng.uniform(.07,.32),rng.uniform(.18,1.21),rng.uniform(.026,.061),
                  rng.choice(['343c2f','293532','253838']),s)
        for y in [-27,27]:
            # Rudder blade and heel under each landing
            if s==1:
                slab(0,y*1.071,-1.91,.34,1.55,2.17,'843d2b',.14)
                rod((0,y*.83,-2.01),(0,y*1.015,-2.01),.20,gray)
                rod((0,y,-2.01),(0,y*1.035,-2.01),.34,'a57c42',12,.12)
                for i in range(4):
                    k=i*pi/2
                    def blade(t,r,v):
                        return (r*sin(k+t),y*1.012-v,r*cos(k+t)-2.01)
                    loft([blade(-.45,.18,0),blade(-.2,.9,.1),blade(.18,.98,-.03),blade(.64,.58,-.16),blade(.45,.18,-.10)],
                         [blade(-.45,.18,.05),blade(-.2,.9,.15),blade(.18,.98,.02),blade(.64,.58,-.11),blade(.45,.18,-.05)],'bd9556')

def ends():
    part('End doors • sockets & check arms')
    for e in sides:
        rod((-5,31.58*e,D),(5,31.58*e,D),.21,tar)
        def gate(x,h,d=0):return (x,e*(31.58+.33*h+d),D+.945*h-.33*d)
        for i in range(-4,5):
            box(gate(i,1.32),(1.01,.15,2.64),green,slope=-e*.336)
            box(gate(i,1.32,.13),(.14,.24,2.73),cream,slope=-e*.336)
        # Non-slip cleats and buffed, bare strips on the inside of the gates.
        for i in range(14):
            h=.17*i+.26
            box(gate(0,h,-.092),(8.91,.055,.066),gray,slope=-e*.336)
        for h in [.18,1.39,2.54]:
            box(gate(0,h,.18),(9.2,.2,.19),milk,slope=-e*.336)
        for s in sides:
            box((4.95*s,e*31.39,3.41),(.42,.76,2.65),green)
            rod((5*s,e*29,2.28),gate(4.55*s,2.28),.13,steel)
            rod((5*s,e*29,2.28),(4.8*s,e*30.69,3.33),.19,red)
            for k in range(4):
                x=(2.83+.17*k)*s
                box(gate(x,1.32,.09),(.078,.044,2.62),steel,slope=-e*.336)
            for j in range(3):
                box((5.66*s,(27.7+j*.35)*e,2.26),(.51,.31,.2),tar)
                post(5.66*s,(27.7+j*.35)*e,2.32,2.79,.124,tar)
            for j in range(6):
                plate(4.94*s,e*31.78,2.45+.39*j,.38,.18,gold,e,True)
            rail([(5.11*s,30*e,2.24),(5.35*s,22*e,2.24)])
    part('Roadway')
    for x in [-5.25,-2.65,0,2.65,5.25]:
        box((x,0,D+.013),(.087,57,.015),gold if abs(x)>5 else cream)
    for e in sides:
        box((0,28*e,D+.021),(9.3,.25,.02),cream)
    for i in range(12):
        y=rng.uniform(-24,24)
        x=rng.choice([-4,-1.33,1.33,4])
        for s in sides:
            box((x+s*.69,y,D+.006),(.17,7,.008),'486664')

def cars():
    part('Through traffic • 1987')
    colors=['be9b56','ac4132','bbb3a4','364a5a','456566','782925','ceb986','8696a0','e5deca','496481']
    for lane in range(4):
        x=(lane-1.5)*2.64+rng.uniform(-.07,.07)
        for j in range(-5,6):
            if (lane,j) in [(0,-2),(3,2),(0,3),(1,-5),(1,0),(2,2),(2,3),(3,-4),(0,5),(1,4),(3,5),(0,-5)]:continue
            y=j*4.92+rng.uniform(-.12,.12)
            slab(x,y,D+.015,1.66,3.79,.008,"354848",.35)
            kind=(lane*3+j)%5
            van=(lane,j) in [(1,-4),(2,4),(3,-2)]
            estate=kind==2
            paint=rng.choice(colors) if not van else ['b67535','d6d1bf','b85a36'][lane-1]
            L=4.56 if van else 4.32 if kind<3 else 3.81
            W=1.9 if van else 1.69
            H=2.34 if van else 1.43
            def car(z,w,l,offset=0):return octagon(x,y+offset,D+z,w,l,.129)
            # Belt, cant rails and folded roof.
            waist=.97 if van else .84
            slab(x,y,D+.45,W-.12,L-.16,.36,tar)
            loft(car(.34,W-.11,L-.10),car(.57,W,L),paint)
            connect(car(.57,W,L),car(waist,W-.046,L-.12),paint)
            face(car(waist,W-.046,L-.12),paint)
            low=L-(.56 if van else 1.31 if kind>1 else 1.66)
            rear=-.16 if van else -.45 if kind>1 else -.24
            top=low-(.29 if van else .69 if estate else 1.02)
            a=car(waist,W-.09,low,rear)
            b=car(H-.075,W-(.17 if van else .38),top,rear-.1)
            for k in range(8):
                q=[a[k-1],a[k],b[k],b[k-1]]
                face(q,paint if k%2==0 or (van and k!=5) else rng.choice(GLASS[:4]))
                if not van and k in (3,7):
                    for t in ([.46,.73] if estate else [.5]):
                        line(V(q[0]).lerp(V(q[1]),t),V(q[3]).lerp(V(q[2]),t),.061,tar)
            loft(b,car(H,W-(.20 if van else .45),top-.12,rear-.1),paint)
            if estate and not van:
                for e in sides:
                    box((x,y+rear+e*.49,D+H+.052),(1.32,.061,.104),steel)
                if j%2:
                    slab(x,y+rear,D+H+.23,.94,1.59,.29,'bca283')
                    for e in sides:
                        box((x,y+rear+e*.49,D+H+.388),(.94,.065,.024),tar)
            for s in sides:
                box((x,y+s*L/2,D+.423),(W-.055,.116,.126),tyre)
                plate(x,y+s*(L/2+.015),D+.58,.44,.12,cream,s,True)
                for e in sides:
                    rod((x+s*(W/2-.22),y+e*L*.306,D+.307),(x+s*W*.51,y+e*L*.306,D+.307),.307,tyre,10)
                    rod((x+s*W*.51,y+e*L*.306,D+.307),(x+s*W*.519,y+e*L*.306,D+.307),.179,steel,8)
                    plate(x+s*.545,y+e*L/2,D+.683,.322,.172,milk if e>0 else red,e,True)
                box((x+s*W/2,y,D+.551),(.025,L-.32,.047),tar)
                # Chrome door handle and wing mirror.
                box((x+s*W*.496,y+.11,D+waist-.079),(.043,.19,.031),steel)
                box((x+s*W*.504,y+(1.48 if van else .707),D+waist+.07),(.23,.087,.118),tyre)
                if s==1:
                    for z in [.636,.695,.754]:
                        plate(x,y+L/2+.008,D+z,.66,.038,tar,s,True)
                if van:
                    plate(x+s*(W/2-.05),y+1.27,D+1.47,.84,.71,GLASS[1],s)

def house():
    part('Saloon and stairs')
    for s in sides:
        x=s*6.55
        slab(x,0,3.64,2.08,38.4,3.0,milk,.45)
        slab(x,0,5.19,2.29,38.65,.17,green,.52)
        slab(x,0,5.29,2.23,38.61,.06,deck,.48)
        slab(x,0,2.46,2.11,37.54,.63,green,.22)
        for i in range(-9,10):
            y=i*1.89
            if abs(i)<3:continue
            for e in sides:
                plate(x+e*1.05,y,3.93,1.58,1.15,gray,e)
                plate(x+e*1.062,y,3.93,1.46,1.03,rng.choice(GLASS),e)
        for e in sides:
            rail([(7.48*s,e*5,5.32),(7.48*s,e*18.5,5.32),(5.61*s,e*18.5,5.32),(5.61*s,e*5,5.32)])
            slab(x,5.78*e,5.79,2.06,2.9,4.15,cream,.28)
            for i in range(10):
                y=(19.27+.295*i)*e
                box((x-.43*s,y,5.08-i*.293),(.9,.31,.16),gray)
            for i in [-.93,.07]:
                a=(x+i*s,e*19.12,5.2)
                b=(x+i*s,e*22.22,D)
                line(a,b,.12,milk)
                rail([a,b])
            plate(x+.53*s,e*19.21,3.29,.87,2,green,e,True)
            plate(x+.53*s,e*19.24,3.73,.53,.63,GLASS[0],e,True)
            hoop((s*7.62,e*10,5.86),(1,0,0),.36,.105,orange,20,6,True)
        slab(x,0,6.42,2.08,10.8,2.35,milk,.3)
        for i in range(-3,4):
            plate(7.61*s,i*1.33,6.38,1.13,1.04,rng.choice(GLASS),s)
    part('Bridge')
    for z,w,l,h,c in [(7.44,15.22,14.51,.29,green),(7.69,15.49,14.78,.27,milk),
                      (7.84,15.31,14.57,.05,deck),(9,12.7,9.2,2.39,milk),
                      (10.24,13.27,9.75,.22,green),(10.38,13.04,9.61,.075,deck),
                      (10.94,10.6,4.8,1.09,milk),(13.03,12.15,6.42,.24,green),
                      (13.18,12.04,6.31,.09,cream)]:
        slab(0,0,z,w,l,h,c,.83)
    for s in sides:
        rail([(6.37*s,-4.02*s,10.39),(6.37*s,4.02*s,10.39),(5.7*s,4.56*s,10.39),(-5.7*s,4.56*s,10.39),(-6.37*s,4.02*s,10.39)])
        rail([(7.5*s,-6.36*s,7.83),(7.5*s,6.36*s,7.83),(6.4*s,7.13*s,7.83),(-6.4*s,7.13*s,7.83),(-7.5*s,6.36*s,7.83)])
        for i in range(-3,4):
            plate(6.36*s,i*1.09,9.21,.95,1.09,rng.choice(GLASS),s)
        for i in range(-3,4):
            plate(i*1.06,4.62*s,9.21,.9,1.08,rng.choice(GLASS),s,True)
    a=octagon(0,0,11.39,10.65,4.83,.87)
    b=octagon(0,0,12.94,11.6,5.83,.94)
    connect(a,b,GLASS[1])
    for k in range(8):
        count=[1,9,1,4][k%4]
        for i in range(count):
            line(V(a[k-1]).lerp(V(a[k]),i/count),V(b[k-1]).lerp(V(b[k]),i/count),.094,milk)
    for s in sides:
        turned(0,1.87*s,[(13.21,.41,cream),(13.8,.25,milk),(17.3,.118,milk),(17.61,.12,red)])
        line((-1.64,1.87*s,16.3),(1.64,1.87*s,16.3),.076,milk)
        for i in sides:
            line((i*2.18,1.87*s,13.18),(0,1.87*s,16.6),.03,gray)
            post(i*4.4,1.5*s,13.14,15.92,.028,tar)
    post(0,0,13.21,14.83,.32,cream)
    part('Scanner')
    slab(0,0,14.94,2.88,.28,.29,milk,.093)
    post(0,0,14.69,15.21,.28,green)

def lettering(s):
    paths={
      'S':['6818070514546361501001'],
      'U':['080110506168'],
      'N':['00086068'],
      'D':['00084866624000'],
      'B':['00085867655404','5463615000'],
      'Y':['083468','3430']}
    for j,c in enumerate("SUNDBY"):
        for path in paths[c]:
            pts=[(7.615*s,s*((j-2.5)*1.07+(int(x)-3)*.123),3.45+int(y)*.123) for x,y in zip(path[::2],path[1::2])]
            for a,b in zip(pts,pts[1:]):
                line(a,b,.093,green)

def fittings():
    part('Fjord Line • side coamings')
    for s in sides:
        lettering(s)
        plate(7.62*s,0,3.17,6.44,.09,red,s)
        for e in sides:
            # Freeing ports in the bulwarks.
            for j in range(5):
                y=(19.51+j*.79)*e
                plate(7.592*s,y,2.49,.47,.18,tar,s)
                plate(7.594*s,y,2.59,.54,.056,steel,s)
            plate(7.62*s,e*5.75,5.91,1.45,1.41,gray,s)
            for i in range(8):
                plate(7.63*s,e*5.75,5.32+i*.17,1.4,.07,cream,s)
            for i in range(3,10):
                y=1.89*i*e
                plate(7.615*s,y,4.27,1.52,.038,steel,s)
                plate(7.615*s,y,3.36,1.62,.068,cream,s)
                for a in sides:
                    # Wash down the sides from sill corners.
                    h=rng.uniform(.13,.55)
                    plate(7.605*s,y+.72*a,3.33-h*.5,.057,h,'c8c2a9',s)
            for i in range(6):
                plate(s*7.61,17.36*e,.36+i*.20,.12+(i%2)*.19,.085,milk,s)
            # Small deck floods sweeping the apron.
            for k in (4.1,5.01):
                box((k*s,7.38*e,7.6),(.56,.23,.25),gray)
                plate(k*s,7.505*e,7.6,.4,.17,'ffe6ae',e,True)
            # Cantilever knees and transverse beams under the bridge
            a=[(s*x,6.88*e,z) for x,z in [(5.55,5.59),(5.55,7.46),(3.74,7.46)]]
            loft(a[::s*e],[(x,y+.25*e,z) for x,y,z in a][::s*e],milk)
            line((s*5.44,e*7.11,5.64),(s*3.8,e*7.11,7.31),.11,green)
            plate(7.64*s,e*5.71,6.98,.89,.39,red,s)
            plate(7.65*s,e*5.71,6.98,.29,.21,milk,s)
            box((5.04*s,e*29,D+.12),(.42,.43,.32),tar)
        # Passenger doors on the upper gallery.
        for e in sides:
            plate(4.32*s,4.619*e,8.92,.93,2.1,green,e,True)
            plate(4.32*s,4.65*e,9.28,.56,.7,GLASS[1],e,True)
            box((4.32*s,4.74*e,10),(.96,.4,.11),cream)
            # Benches, varnished wood.
            for j in range(4):
                box((2*s,5.9*e+.12*j,8.38),(2.54,.095,.084),'b07a48')
            for j in range(3):
                box((2*s,5.64*e,8.62+.134*j),(2.54,.1,.113),'a16e46')
            for i in sides:
                line((s*2+i,5.64*e,7.84),(s*2+i,5.64*e,8.98),.061,gray)
                line((s*2+i,5.64*e,8.33),(s*2+i,6.23*e,8.33),.071,gray)
                line((s*2+i,6.21*e,8.33),(s*2+i,6.21*e,7.84),.061,gray)
        for e in (s,):
            # Ventilation cowls
            x,y=6.55*s,e*17.92
            post(x,y,5.28,5.74,.18,cream)
            post(x,y,5.74,5.96,.34,milk,10,.23)
        # Navigation sidelights, horns, ladder, windscreen wiper arms
        box((s*5.87,0,13.29),(.37,.86,.24),green)
        post(s*5.88,0,13.37,13.71,.14,'35965d' if s==1 else 'e53629')
        for e in sides:
            rod((s*2.48,e*1.51,13.57),(s*2.48,e*2.51,13.57),.105,cream,9,.29)
            rod((s*2.48,e*2.51,13.57),(s*2.48,e*2.53,13.57),.237,tar,9)
            post(s*2.48,e*1.7,13.18,13.56,.087,gray)
            post(s*1.5,e*1.87,16.27,16.59,.11,'e55d37')
            post(s*.68,e*1.87,16.27,16.59,.09,'fff4b7')
        for i in [-3,-2,0,2,3]:
            line((i*.995-.29,s*2.52,11.64),(i*1.035+.19,s*2.86,12.65),.021,tar)
            line((i*.995-.04,s*2.62,11.97),(i*1.035+.32,s*2.88,12.71),.025,gray)
        plate(0,s*2.414,10.99,8.87,.177,red,s,True)
        plate(0,s*2.416,10.79,8.87,.074,gold,s,True)
        hoop((s*7.54,2.49*s,8.35),(1,0,0),.38,.111,orange,24,6,True)
    for k in range(-3,4):
        box((0,2.25*k,7.23),(10.97,.17,.27),cream)
    ladder(5.71,-1,10.42,13.66,along=True)
    # Exterior escape ladder
    ladder(-4.2,-4.89,7.86,10.91)
    for z in [8,9,10]:
        line((-4.2,-4.89,z),(-4.2,-4.37,z),.066,gray)
    part('Offset uptakes')
    for s in sides:
        x,y=6.43*s,-8.58*s
        def casing(z,b):
            return octagon(x,y-(z-5.3)*.14*s,z,1.48*b,2.77*b,.53*b)
        a=casing(5.31,1.2)
        for z,b,c in [(6.94,1.13,cream),(9.61,1.06,red),(9.83,1.05,gold),(10,1.04,milk),(10.81,1,tar)]:
            nxt=casing(z,b)
            connect(a,nxt,c)
            a=nxt
        face(a,gray)
        for j in sides:
            tube=y-.77*s+j*.55
            post(x,tube,10.76,11.29,.41,tar,14)
            post(x,tube,11.27,11.32,.34,'060f13',14)
            plate(x+.84*j,y-s*.13,6.21,1.5,.95,gray,j)
            for i in range(6):
                plate(x+.86*j,y-s*.13,5.82+.15*i,1.5,.066,cream,j)
        for i in range(3):
            # Fleet emblem
            line((x+s*.824,y-1.14*s,7.52+.314*i),(x+s*.824,y+.08*s,7.96+.314*i),.093,milk)
    part('Evacuation • canisters and falls')
    for s in sides:
        x=6.51*s
        for i in range(4):
            y=-(11.69+1.74*i)*s
            rod((x,y-.65,5.97),(x,y+.65,5.97),.44,milk,12)
            for e in sides:
                rod((x,y+.65*e,5.97),(x,y+.73*e,5.97),.44,cream,12,.35)
                rod((x,y+.39*e,5.97),(x,y+.45*e,5.97),.452,gray,12)
                box((x,y+.4*e,5.45),(1.13,.13,.27),gray)
            rod((x,y-.12,5.97),(x,y+.12,5.97),.448,orange,12)
        y=12.2*s
        for e in sides:
            a=y+e*1.49
            post(x-s*.76,a,5.29,7.29,.106,cream)
            rod((x-s*.76,a,7.29),(x+.42*s,a,8.23),.115,milk)
            line((x+.22*s,a,8.04),(x-.76*s,a,6.33),.065,red)
            line((x,a,7.94),(x,a,6.08),.037,tar)
            box((x,a,5.68),(1.58,.13,.62),green)
        def boat(z,w,l):
            return [(x-sin(i*pi/10)*w*(.89+.19*cos(i*pi/10)),y+cos(i*pi/10)*l,z+.22*cos(i*pi/10)**2) for i in range(20)]
        a=boat(5.75,.39,1.89)
        for z,w,l,c in [(6.18,.89,2.39,orange),(6.36,.99,2.57,orange),(6.44,1,2.59,tar),(6.56,.98,2.56,orange),(6.59,.79,2.39,cream),(6.14,.62,2.29,'ad512f')]:
            b=boat(z,w,l)
            connect(a,b,c)
            a=b
        face(a,'964327')
        for i in range(-1,2):
            box((x,y+i*1.13,6.38),(1.31,.33,.11),cream)
    # Norwegian civil ensign. Piecewise curved cloth with white fimbriation.
    x,y=7.09,-19
    post(x,y,5.29,8.7,.047,milk)
    def point(t,h):
        return (x+.16*sin(t*8+.086*h)-.05*t,y-.123*t,8.57-.123*h-.019*t+.068*sin(t*.82))
    for i in range(22):
        for lo,hi in [(0,6),(6,7),(7,9),(9,10),(10,16)]:
            c='163250' if 7<=i<9 or lo==7 else milk if 6<=i<10 or lo in [6,9] else red
            q=[point(i,lo),point(i+1,lo),point(i+1,hi),point(i,hi)]
            face(q,c)
            face([(a-.012,b,h) for a,b,h in reversed(q)],c)

def shade(scene):
    # Local ambient occlusion in the finish, including wheel shadows.
    vs=[]
    fs=[]
    for o in scene.objects:
        off=len(vs)
        vs.extend(v.co for v in o.data.vertices)
        fs.extend([i+off for i in p.vertices] for p in o.data.polygons if p.area>.05)
    bvh=BVHTree.FromPolygons(vs,fs)
    rays=[]
    for i in range(14):
        t=(i+.5)/14
        rays.append(V((cos(i*2.4)*t**.5,sin(i*2.4)*t**.5,(1-t)**.5)))
    for o in scene.objects:
        mesh=o.data
        paint=mesh.color_attributes['Pigment'].data
        for p in mesh.polygons:
            if p.area<.087:continue
            q=p.normal.to_track_quat('Z','Y')
            directions=[q@r for r in rays]
            for index,vertex in zip(p.loop_indices,p.vertices):
                start=mesh.vertices[vertex].co.lerp(p.center,.08)+p.normal*.047
                total=0
                for d in directions:
                    dist=bvh.ray_cast(start,d,3.2)[3]
                    if dist is not None:total+=1-dist/3.2
                paint[index].color=tuple(v*(1-.73*total/len(rays)) for v in paint[index].color[:3])+(1,)

def export():
    scene=bpy.context.scene
    batches=defaultdict(list)
    for (name,material),items in buffers.items():
        if material=='Glazing':
            # Sky reflection catches the lower edge. Overhangs darken the crown.
            for pts,paint,_ in items:
                bottom=min(v[2] for v in pts)
                top=max(v[2] for v in pts)
                for i,p in enumerate(pts):
                    t=(p[2]-bottom)/max(.01,top-bottom)
                    paint[i]=tuple(a*(.62+.9*(1-t)) for a in paint[i][:3])+(1.,)
        batches['Scanner' if name=='Scanner' else material].extend(items)
    for name,items in batches.items():
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        p=m.node_tree.nodes['Principled BSDF']
        p.inputs['Roughness'].default_value=.22 if name=='Glazing' else .68
        p.inputs['Metallic'].default_value=.19 if name=='Glazing' else .075
        n=m.node_tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name='Pigment'
        m.node_tree.links.new(n.outputs[0],p.inputs['Base Color'])
        items=list({tuple(sorted(pts)):(pts,paint,smooth) for pts,paint,smooth in items}.values())
        mesh_object(name,items,m)
        print(name,sum(len(pts)-2 for pts,*_ in items))
    shade(scene)
    ob=bpy.data.objects['Scanner']
    ob.location.z=14.94
    for v in ob.data.vertices:v.co.z-=14.94
    scene.frame_start=0
    scene.frame_end=60
    scene.render.fps=24
    for i in (0,60):
        ob.rotation_euler.z=-2*pi*i/60
        ob.keyframe_insert('rotation_euler',frame=i)
    for f in ob.animation_data.action.fcurves:
        for pt in f.keyframe_points:pt.interpolation='LINEAR'
    scene.frame_set(0)
    for a in getattr(bpy.context.screen, 'areas', ()):
        if a.type=='VIEW_3D':
            a.spaces.active.shading.color_type='VERTEX'
            a.spaces.active.region_3d.view_distance=68
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'sundby.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/'sundby.glb'),export_format='GLB',export_yup=True,
        export_vertex_color='MATERIAL',export_animations=True,export_animation_mode='ACTIVE_ACTIONS',
        export_force_sampling=True,export_nla_strips_merged_animation_name='Harbour sweep')
    if 'preview' not in sys.argv:return
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_percentage=100
    scene.render.resolution_x,scene.render.resolution_y=1440,800
    sh=scene.display.shading
    sh.color_type='VERTEX'
    sh.show_cavity=True
    sh.cavity_type='WORLD'
    sh.show_backface_culling=True
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('North')
    scene.world.color=(.23,.31,.38)
    sh.background_type='WORLD'
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    for i,(x,y,z,size) in enumerate([(1,.39,.24,73),(-.91,-1,.69,73),(.41,1,.42,52),(-1.11,.64,-.18,72)]):
        cam.data.ortho_scale=size
        p=V((x,y,z))
        cam.location=p*65+V((0,0,5))
        cam.rotation_euler=(-p).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=f'/tmp/sundby-{i}.png'
        bpy.ops.render.render(write_still=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
hull()
ends()
cars()
house()
fittings()
export()
