"""Zwaardvis S806. Original surfaced game silhouette and cosmetic harbour loop."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('zwaardvis',66.9)
tar,slate,lip,zinc='121b20','354249','55636a','889492'
chalk,bronze='dadbca','b38954'
smooth=[]
# Broad shoulders with a long run aft, short rounded nose.
stations=[(-32.3,.43),(-32,.5),(-31,.65),(-30,.76),(-29,.87),
          (-28,1),(-26,1.33),(-24,1.76),(-22,2.21),(-20,2.67),
          (-18,3.08),(-16,3.45),(-14,3.74),(-12,3.95),(-10,4.09),
          (-8,4.16),(-6,4.19)]+[(y,4.2) for y in range(-4,17,2)]+[
          (18,4.19),(20,4.16),(22,4.1),(24,3.98),(26,3.83),
          (28,3.62),(29.5,3.4),(30.5,3.16),(31.4,2.83),(32,2.49),
          (32.5,2.08),(32.9,1.64),(33.2,1.14),(33.38,.63),(33.45,.13)]

def hull():
    # Shared vertices let highlights sweep across the individual paint panels.
    n=72
    def point(y,r,i):
        # Place two rings on the boot stripe, blending back into round
        # sections beyond the ends of the surfaced shoulders.
        k=min(i,n-i)
        shoulder=max(3.08,r)
        upper=acos(2.46/shoulder)
        lower=acos(2.24/shoulder)
        if k<=10:a=upper*k/10
        elif k<=11:a=lower
        else:a=lower+(pi-lower)*(k-11)/25
        if i>n/2:a=-a
        return (r*sin(a),y,-2.2+r*cos(a))
    prev=None
    for y,r in stations:
        loop=[point(y,r,i) for i in range(n)]
        start=len(base.v)
        base.v.extend(loop)
        if prev is None:
            add(loop[::-1],tar)
        else:
            for i in range(n):
                j=(i+1)%n
                z=(loop[i][2]+prev[j][2])/2
                color=('36434a' if z>1.2 else '2b373e' if z>.32 else '394744' if z>.04
                       else '1d2b31' if z>-1.4 else '222c32' if z>-3.6 else '1b262d')
                if y>=30.5:color='202b32' if z>.1 else '18232a'
                if i%4==0 or z>.12:
                    v=random.choice([-3,-2,0,0,0,1,2])
                    color=''.join('%02x'%(int(color[k:k+2],16)+v) for k in (0,2,4))
                smooth.append(len(base.f))
                base.f.append((last+i,last+j,start+j,start+i))
                base.colors.extend(([int(color[k:k+2],16)/255 for k in (0,2,4)]+[1.])*4)
            # Recessed scuppers and irregular washes along the shoulder.
            if -14<y<28:
                for side in sides:
                    def panel(u,v,w,h,color,d=.017):
                        corners=[]
                        for a,b in [(u,v),(u,v+h),(u+w,v+h),(u+w,v)]:
                            p=V(prev[side*8]).lerp(loop[side*8],a)
                            q=V(prev[side*9]).lerp(loop[side*9],a)
                            corners.append(p.lerp(q,b)+V((side*d,0,d)))
                        add(corners[::side],color)
                    for k in range(4):
                        if (y+k)%9==0:continue
                        u=.035+.244*k
                        panel(u,.17,.186,.59,lip)
                        panel(u+.01,.17,.166,.48,tar,.028)
                        if random.random()<.36:
                            panel(u+.018,.69,.015,random.uniform(.12,.34),'645644',.032)
        last,prev=start,loop
    add(prev,tar)

def stern():
    # Cruciform silhouette, softened by rolled edges and a swept leading corner.
    for j in range(4):
        a=j*pi/2
        def section(r,y,w,t):
            return [(r*cos(a)-t*sin(a)*sin(b),y+w*cos(b),-2.2+r*sin(a)+t*cos(a)*sin(b))
                    for b in [i*pi/10 for i in range(20)]]
        tip=4.18 if j%2==0 else 3.95
        sections=[section(*p) for p in [(.6,-27.5,3.13,.42),(1.4,-27.87,2.71,.32),
                  (tip-.32,-28.27,2.1,.18),(tip-.07,-28.39,1.92,.13),(tip,-28.39,1.78,.09)]]
        loft(sections,'27353c',slate)
        for s in sides:
            p=[section(r,y,w,t)[5*s] for r,y,w,t in
               [(1.37,-28.02,1,.336),(tip-.31,-28.41,1,.192)]]
            rod(*p,.023,lip,5)
    rod((0,-31.96,-2.2),(0,-32.42,-2.2),.42,slate,20,.8)
    with moving('Bronze screw',(0,-32.8,-2.2),'y',360,3):
        for a,b,r,t,c in [(-32.42,-33,.34,1,bronze),(-33,-33.32,.34,.69,'926c48'),
                          (-33.32,-33.45,.235,.28,bronze)]:
            rod((0,a,-2.2),(0,b,-2.2),r,c,20,t)
        for k in range(7):
            rings=[]
            for r,w,twist in [(.25,.11,0),(.64,.26,.09),(1.14,.34,.24),
                               (1.52,.33,.39),(1.75,.24,.51),(1.84,.088,.56)]:
                a=k*tau/7+twist
                def pt(b):
                    d=w*cos(b)
                    return (r*cos(a)-d*sin(a),-32.77+.57*d-.047*sin(b),-2.2+r*sin(a)+d*cos(a))
                rings.append([pt(i*pi/5) for i in range(10)])
            loft(rings,bronze,'d2a867')

def casing():
    prev=None
    for y,w,z in [(-23,.41,-.26),(-20,.84,.72),(-17,1.02,1.49),(-13,1.1,2),
                  (-9,1.16,2.21),(0,1.16,2.24),(16,1.16,2.24),(23,1.14,2.11),
                  (27,1,1.81),(29,.74,1.53),(30,.42,1.12)]:
        loop=[(w,y,z),(w+.12,y,z-.13),(w+.34,y,z-.76),
              (-w-.34,y,z-.76),(-w-.12,y,z-.13),(-w,y,z)]
        if prev:
            join(prev,loop,['283339',lip,slate,tar,slate,lip])
            x,j,h=prev[0]
            for s in sides:
                rod((s*x,j,h),(s*w,y,z),.032,'657376',6)
                count=ceil((y-j)/.62)
                for k in range(count):
                    if k%5==4:continue
                    a=V((s*(x-.18),j,h+.019))
                    b=V((s*(w-.18),y,z+.019))
                    p,q=[a.lerp(b,(k+t)/count) for t in (.1,.9)]
                    if abs(q.z-p.z)<.006:stripe(*p,q.x,q.y,.058,'858980')
                    else:rod(p,q,.025,tar,4)
        else:add(loop[::-1],tar)
        prev=loop
    add(prev,slate)
    for y,z in [(-11,2.12),(-5,2.24),(14,2.24),(21,2.16),(26,1.9)]:
        post(0,y,z-.2,.68,.257,tar,24,.92)
        post(0,y,z+.057,.55,.064,lip,24)
        post(0,y,z+.121,.467,.025,slate,24)
        for i in range(10):
            a=i*pi/5
            post(.51*cos(a),y+.51*sin(a),z+.117,.026,.024,zinc,6)
        rod((-.17,y,z+.19),(.17,y,z+.19),.036,zinc,6)
        for s in sides:
            post(s*.14,y,z+.143,.033,.049,lip)
            box(s*.568,y,z+.072,.12,.27,.082,'6d7674',.027)
        if y in (-5,14):circle(0,y,z+.021,.76,.053,chalk)
    for y in (-8,17.5):
        box(0,y,2.19,.68,1.72,.119,tar,.12,slate)
        for s in sides:
            post(0,y+s*.48,2.309,.206,.07,lip,14)
            post(0,y+s*.48,2.379,.151,.16,slate,14)
            post(0,y+s*.48,2.539,.184,.044,'737e7e',14)
    # Lashed canvas roll on a pair of runners forward of the bridge.
    for s in sides:
        x=s*.81
        box(x,11.94,2.226,.18,2.96,.105,tar,.047)
        rod((x,10.49,2.34),(x,13.39,2.34),.045,zinc,8)
        for y in (10.55,13.33):box(x,y,2.31,.19,.13,.19,lip,.031)
    with moving('Canvas roll carriage',(0,10.99,2.62),'ty',1.91,12,2):
        for s in sides:
            box(s*.81,10.99,2.362,.213,.58,.11,slate,.042)
            box(s*.81,10.99,2.47,.118,.43,.25,lip,.043,t=.6)
        def roll(a,b,r,c):
            rod((a,10.99,2.65),(b,10.99,2.65),r,c,16)
        roll(-.96,.96,.092,bronze)
        roll(-.704,.704,.274,'a6997b')
        roll(-.54,.54,.281,'b8a788')
        for s in sides:
            roll(s*.431,s*.542,.296,'57493e')
            roll(s*.704,s*.719,.217,'746754')
            roll(s*.719,s*.728,.166,'d4c3a0')
            box(s*.486,10.99,2.94,.135,.187,.027,bronze,.011)
            box(s*.486,10.99,2.967,.087,.122,.012,tar,.004)
        rod((-.43,10.76,2.8),(.43,10.76,2.8),.032,'d4c3a0',6)

def sail():
    outline=[(.11,-.46),(.29,-.17),(.69,.97),(.98,2.15),(1.11,3.39),(1.11,8.54)]
    outline+=[(1.11*cos(i*pi/16),8.54+1.35*sin(i*pi/16)) for i in range(1,16)]
    outline+=[(-x,y) for x,y in outline[5::-1]]
    def contour(z,k):
        return [(x*k,5+(y-5)*k,z) for x,y in outline]
    prev=None
    for z,k,c in [(1.65,1.22,tar),(2.44,1.08,'202b33'),(2.73,1,'303d46'),
                  (7.95,1,'38454c'),(8.13,1.023,lip),(8.23,1.023,slate),
                  (8.33,.966,'647174')]:
        loop=contour(z,k)
        if prev:join(prev,loop,c)
        else:add(loop[::-1],tar)
        prev=loop
    add(prev,tar)
    # Raised step visible on the aft edge of the fin in the harbour view.
    def step(z,k):
        profile=[(.095,-1.2),(.21,-1),(.76,.66),(.97,2.2),(.83,3.62)]
        return [(x*k,3+(y-3)*k,z) for x,y in profile+[(-x,y) for x,y in profile[::-1]]]
    loft([step(4.73,.8),step(4.94,.99),step(6.31,1),step(6.46,.96)],'303c42',lip)
    for s in sides:
        # Block stencil with a little extra space after the prefix.
        def paint(y,points):
            add([(s*1.124,6+s*(y+.01*u),3.24+.009*v) for u,v in points],chalk)
        paint(-1.45,[(0,18),(12,18),(12,12),(48,12),(48,46),(10,46),(0,56),
                     (0,102),(10,112),(50,112),(60,102),(60,94),(48,94),
                     (48,100),(12,100),(12,58),(50,58),(60,48),(60,10),(50,0),(10,0)])
        for i in range(3):
            y=-.6+i*.77
            for k in (0,1):
                def stroke(points):
                    paint(y,[(x,112-z if k else z) for x,z in points][::-1 if k else 1])
                stroke([(0,10),(10,0),(50,0),(60,10),(48,12),(12,12)])
                stroke([(0,10),(12,12),(12,56),(0,56)])
                if not (k and i==2):stroke([(48,12),(60,10),(60,56),(48,56)])
            if i!=1:paint(y,[(12,50),(48,50),(48,62),(12,62)])
            if i==2:paint(y,[(48,56),(60,56),(54,62),(48,62)])
        for i in range(14):
            z=3.04+i*.326
            x=s*1.25
            rod((x,3.51,z),(x,3.92,z),.027,zinc,6)
            for y in (3.51,3.92):rod((x,y,z),(s*1.1,y,z),.027,lip,5)
        for z in (2.99,7.58):
            rod((s*1.24,4.42,z),(s*1.24,8.46,z),.038,lip)
            for i in range(5):
                y=4.42+i*1.01
                rod((s*1.1,y,z),(s*1.24,y,z),.03,lip)
        for i in range(7):
            y=4.32+i*.62
            box(s*1.11,y,7.17,.055,.43,.164,tar,.021)
            if i%2==0:box(s*1.11,y-.13,6.91,.026,.039,.26,'61584d')
        # Broad tapered sail planes.
        def wing(x,y,w,h):
            return [(s*x,y+w*cos(b),6.21+s*h*sin(b)) for b in [i*pi/12 for i in range(24)]]
        loft([wing(*p) for p in [(1.09,6.86,1.72,.31),(1.42,6.86,1.55,.24),
              (3.92,6.62,1.23,.17),(4.15,6.56,1.14,.12),(4.2,6.55,1.08,.08)]],slate,lip)
        rod((s*1.36,6.01,6.42),(s*4,5.95,6.36),.025,lip)
    # A coaming and a dark open bridge well.
    post(0,8.05,8.3,.79,.17,slate,24)
    post(0,8.05,8.47,.81,.08,lip,24)
    post(0,8.05,8.55,.709,.037,tar,24)
    post(0,8.05,8.587,.651,.04,slate,24)
    post(0,8.05,8.627,.167,.084,lip,16)
    with moving('Bridge hatch handwheel',(0,8.05,8.71),'z',158,6,.34):
        post(0,8.05,8.71,.124,.113,bronze,12)
        post(0,8.05,8.823,.072,.037,zinc,6)
        def pt(i,r=.46):
            return (r*cos(i*pi/12),8.05+r*sin(i*pi/12),8.78)
        for i in range(24):
            rod(pt(i),pt(i+1),.047,'c8bd9b' if i<4 else zinc,6)
            if i%6==0:rod(pt(i,.098),pt(i),.033,lip,6)
        x,y,h=pt(2)
        post(x,y,h,.052,.214,bronze,8)
        post(x,y,h+.081,.066,.162,'784c37',8)
    for s in sides:
        for y in (7.61,8.49):
            post(s*.784,y,8.3,.035,.46,zinc)
        rod((s*.784,7.61,8.76),(s*.784,8.49,8.76),.041,lip)
        box(s*.992,2.92,5.82,.12,.56,.28,tar,.045,lip)
        box(s*1.064,2.92,5.86,.048,.41,.147,'467f65' if s>0 else 'ab4737',.019)
    for i in range(10):
        def window(j,z,r):return (r*1.11*cos(j*pi/10),8.54+r*1.35*sin(j*pi/10),z)
        for color,k,r in [(tar,.01,1.024),('294d5b',.09,1.045)]:
            add([window(i+u,z,r) for u,z in [(k,6.86+k),(1-k,6.86+k),(1-k,7.5-k),(k,7.5-k)]],color)
    for y,h,r in [(2.18,.7,.16),(3.67,1.27,.22),(5.21,2.28,.12),(6.44,1.31,.15)]:
        post(0,y,8.3,r*1.58,.22,slate,16)
        post(0,y,8.52,r,h,lip,12,.67)
        for j in (.15,.52,.81):
            post(0,y,8.52+h*j,r*(1.06-j*.33),.11,tar,12)
        post(0,y,8.52+h,r*.78,.165,zinc,12)
        post(0,y,8.685+h,r*.81,.066,slate,12,.76)
    post(0,1.04,8.3,.066,2.46,zinc)
    post(0,1.04,10.76,.097,.086,bronze)
    for z in (9.7,10.64):post(0,1.04,z-.056,.085,.078,bronze)
    with moving('Dutch ensign',(0,1.04,10.64),'z',39,2,.3):
        def corner(i,k):
            u=i/14
            ripple=sin(i*.81+k*.52)
            return (-.78*u+.36*u*ripple,.982-2.17*u,
                    10.64-.325*k-.25*u+.155*u*sin(i*.84+k*.32))
        for i in range(14):
            for k,c in enumerate(('b13935','eeeada','345891')):
                face=[corner(i,k),corner(i,k+1),corner(i+1,k+1),corner(i+1,k)]
                for s in sides:add(face[::s],c)

hull()
stern()
casing()
sail()
finish((0,5.68,6.42),smooth)
