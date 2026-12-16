"""Flore S645. A hand-painted harbour portrait with swaying quay fenders.
Decorative geometry, colours and rigging are artistic estimates. Bow +Y.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('daphne',57.8)
smooth=[]
tar,wet,slate,edge,zinc='111b21','212e32','38474a','58676a','929e99'
bone,brass,rope='e0e0cf','b78a50','cab387'
D=2.04


def skin(rows,paint):
    # Preserve continuous highlights along the curves through plate boundaries.
    n=len(rows[0])
    for j,row in enumerate(rows):
        start=len(base.v)
        base.v.extend(row)
        if not j:continue
        for i in range(n):
            a,b=start+i,start+(i+1)%n
            smooth.append(len(base.f))
            base.f.append((a-n,b-n,b,a))
            c=paint(i,j)
            base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
    add(rows[0][::-1],wet)
    add(rows[-1],slate)


def hull():
    stations=[(-28.9,.055),(-28.74,.27),(-28,.5),(-27,.72),(-26,.89),(-25,1.07),
              (-24,1.27),(-23,1.48),(-22,1.7),(-21,1.93),(-20,2.16),(-19,2.38),
              (-18,2.58),(-17,2.77),(-16,2.94),(-15,3.08),(-14,3.19),(-13,3.27),
              (-12,3.32),(-11,3.35)]+[(i,3.37) for i in range(-10,15)]+[
              (15,3.36),(16,3.34),(17,3.31),(18,3.27),(19,3.22),(20,3.16),
              (21,3.09),(22,3),(23,2.88),(24,2.73),(25,2.54),(26,2.31),
              (27,2.01),(27.7,1.72),(28.2,1.4),(28.6,1.01),(28.82,.56),(28.9,.05)]
    rows=[]
    for y,r in stations:
        z=-1.94+.88*max(0,(y-18)/10.9)**2
        a=acos(min(.96,(.14-z)/r))
        b=max(a+.056,acos(min(1,(-.14-z)/r)))
        ts=[a*i/12 for i in range(12)]+[a,b]+[b+(pi-b)*j/22 for j in range(1,23)]
        half=[(r*sin(t),y,z+r*cos(t)) for t in ts]
        rows.append(half+[(-x,u,h) for x,u,h in half[-2:0:-1]])
    def paint(i,j):
        k=min(i,69-i)
        if stations[j][0]>26:return '202d32'
        if k<5:return '293638'
        if k<11:return random.choice(['344344','354345','324142','364445'])
        if k==11:return '51605a'
        if k==12:return '1a292a'
        return ['2b383a','263337','222f33','1d292d'][(k-13)//6]
    skin(rows,paint)
    # Short staggered brush strokes at the tideline and painted draught ticks.
    for s in sides:
        for j in range(12,57):
            for k in range(6,12):
                def point(t,u):
                    def at(row):
                        return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z=at(rows[j]).lerp(at(rows[j+1]),t)
                    return (s*(x+.013),y,z+.01)
                if j in (14,54):
                    add([point(.2,.1),point(.2,.42),point(.47,.42),point(.47,.1)][::s],bone)
                elif random.random()<.34:
                    t=random.uniform(.1,.72)
                    add([point(t,.14),point(t+.006,.86),point(t+.041,.39),point(t+.062,.12)][::s],
                        random.choice(['534d40','495651','283839']))


def casing():
    prev=None
    path=[(-22,.15,-.18),(-20,.59,.51),(-18,.9,1.21),(-16,1.12,1.73),
          (-14,1.21,1.97)]+[(i,1.24,D) for i in range(-12,21,2)]+[
          (22,1.21,2.02),(24,1.09,1.91),(26,.89,1.62),(27,.7,1.28),
          (28,.39,.72),(28.6,.06,-.05)]
    for y,w,z in path:
        half=[(.92*w,y,z),(.98*w,y,z-.036),(w,y,z-.12),(w,y,z-.53),(1.15*w,y,z-1.24)]
        row=half+[(-x,u,h) for x,u,h in half[::-1]]
        if prev:
            palette=[edge,slate,'2c393c',wet]
            join(prev,row,[wet]+palette+[wet]+palette[::-1])
            a,b,h=prev[2]
            for s in sides:
                if -18<y<28:
                    count=round((y-b)*2.5)
                    for i in range(count):
                        def patch(t,v,l,d,c,e):
                            def p(u,r):
                                return (s*(a+(w-a)*u+e),b+(y-b)*u,h+(z-.12-h)*u-r)
                            add([p(t,v),p(t,v+d),p(t+l,v+d),p(t+l,v)][::s],c)
                        t=(i+.12)/count
                        patch(t,.1,.73/count,.18,edge,.006)
                        patch(t+.025/count,.09,.68/count,.16,tar,.012)
                        if random.random()<.38:patch(t,.28,.11/count,.122,'645241',.012)
                if -12<y<=20:
                    for i in range(6):
                        x=s*(.1+.182*i)
                        stripe(x,b+.015,D+.006,x,y-.015,.168,random.choice(['384547','354345','364546']))
                    stripe(s*1.065,b,D+.009,s*1.065,y,.025,zinc)
        else:add(row[::-1],wet)
        prev=row
    add(row,wet)


def sail():
    rows=[]
    for z,a,b,w in [(1.99,-4.1,6.21,1.1),(2.35,-3.98,6,1),(3,-3.74,5.78,.93),
                    (4,-3.55,5.72,.91),(6.74,-3.42,5.72,.91),(6.97,-3.39,5.71,.9),
                    (7.08,-3.36,5.69,.87),(7.13,-3.31,5.65,.79)]:
        rows.append([(w*cos(t),b+w*sin(t),z) for t in [j*pi/16 for j in range(17)]]+
                    [(-w*cos(t),a-2*w*sin(t),z) for t in [j*pi/16 for j in range(17)]])
    skin(rows,lambda i,j:['',wet,'2b383b','303e41','344246','2a3739',slate,edge][j])
    glyph={'S':'473818070504344341301001','6':'4738180701103041433404',
           '4':'3038 280242','5':'480804344341301001','F':'000848 0434',
           'L':'080040','O':'103041473818070110','R':'00083847353404 2440','E':'48080040 0434'}
    for s in sides:
        for name,y,z,k,c in [('S645',2.84,5.18,.109,bone),('FLORE',-.04,5.49,.031,brass)]:
            for j,ch in enumerate(name):
                for segment in glyph[ch].split():
                    pts=[(s*.924,y+s*((j-(len(name)-1)*.5)*6+int(a)-2)*k,z+int(b)*k)
                         for a,b in zip(segment[::2],segment[1::2])]
                    for a,b in zip(pts,pts[1:]):rod(a,b,k*.599,c,6)
        for j in range(13):
            z=3.15+.287*j
            rod((s*.996,-2.66,z),(s*.996,-2.21,z),.029,zinc)
            for y in (-2.66,-2.21):rod((s*.9,y,z),(s*.997,y,z),.025,edge)
        rod((s*.942,-2.94,6.72),(s*.942,5.32,6.72),.03,edge)
        for j in range(14):
            y=-2.92+j*.63
            rod((s*.9,y,6.72),(s*.968,y,6.72),.033,zinc)
            h=random.uniform(.09,.56)
            box(s*.912,y,6.7-h,.01,.031,h,'495050')
        for j in range(18):
            box(s*.944,-3+j*.47,2.99,.024,.3,.095,tar)
    for w,z,c in [(1.32,7.125,edge),(1.2,7.162,tar)]:
        box(0,4.96,z,w,2.18,.04,c,.45)
    for x,y,r,h in [(0,3.13,.13,3.31),(-.29,2,.116,1.84),(.28,.95,.14,2.66),(0,-.78,.218,1.48)]:
        post(x,y,7.12,r*1.53,.28,edge,12)
        post(x,y,7.4,r,h,wet,12,.85)
        post(x,y,7.4+h,r*.86,.23,zinc,12)
        post(x,y,7.63+h,r*.9,.11,tar,12)
    post(0,-3.97,7.12,.038,2.19,zinc)
    with moving('Tricolore',(0,-3.97,9.21),'z',18,4):
        for j in range(15):
            def p(t,h):
                return (.128*sin(t*7)-.16*t,-3.97-t,8.24+h-.2*t+.033*sin(5*t+h))
            for s in sides:
                a,b=j*.1,(j+1)*.1
                add([p(a,0),p(a,1),p(b,1),p(b,0)][::s],['234884',bone,'c83831'][j//5])


def stern():
    for j in range(4):
        a=j*pi/2
        def section(r,y,w,h):
            return [(r*cos(a)-h*sin(a)*sin(b),y+w*cos(b),-1.94+r*sin(a)+h*cos(a)*sin(b))
                    for b in [i*pi/10 for i in range(20)]]
        tip=3.12 if j%2==0 else 3.44
        loft([section(.43,-25.2,2.79,.25),section(tip-.15,-26.1,1.62,.14),
              section(tip,-26.14,1.49,.069)],'263338',slate)
    for s in sides:
        x=s*1.36
        rod((s*.83,-22,-2.32),(x,-27.85,-2.32),.198,wet,12,.84)
        rod((x,-27.8,-2.32),(x,-28.53,-2.32),.215,brass,12,.49)
        for j in range(5):
            a=j*tau/5
            def point(r,u,v):return (x+r*cos(a)-u*sin(a),-28.16+v,-2.32+r*sin(a)+u*cos(a))
            loft([[point(r,u+w*cos(t),.05*sin(t)+s*w*.48*cos(t)) for t in [k*tau/10 for k in range(10)]]
                  for r,u,w in [(.13,0,.09),(.65,.09,.26),(1.04,.24,.17),(1.11,.33,.056)]],brass)


def quay():
    for y in (-10,9,18.46):
        for z,r,c in [(0,.658,tar),(.046,.59,edge),(.081,.49,slate)]:
            post(0,y,D+z,r,.052,c,24)
        for j in range(12):
            a=tau*j/12
            post(.435*cos(a),y+.435*sin(a),D+.13,.025,.025,zinc,6)
        box(0,y,D+.13,.105,.54,.045,wet)
        box(0,y,D+.175,.33,.057,.04,zinc)
    # Tapering spirals with a painted occlusion line directly under each turn.
    for cx,cy in [(-.36,12.13),(.22,14.69),(-.17,-7.86)]:
        rows=[]
        for j in range(89):
            t=tau*j/22
            r=.074+.063*j/22
            x,y=cx+1.48*r*cos(t),cy+r*sin(t)
            if rows:stripe(px,py,D+.013,x,y,.083,tar)
            px,py=x,y
            rows.append([(x+.03*cos(u)*cos(t),y+.03*cos(u)*sin(t),D+.048-.03*sin(u))
                         for u in [k*tau/6 for k in range(6)]])
        skin(rows,lambda i,j:['a79273','bea882','cbb692','d5bf95'][(i+j)%4])
    for y in (-11.48,-6.56,10.04,16.88,19.6):
        for s in sides:
            x=.72*s
            box(x,y,D+.01,.45,.74,.024,tar,.1)
            box(x,y,D+.032,.32,.59,.064,slate,.05,edge)
            for a in sides:
                post(x,y+.15*a,D+.095,.072,.15,wet,8)
            rod((x,y-.39,D+.26),(x,y+.39,D+.26),.067,zinc,8)
    for i in range(144):
        x=random.uniform(-1,1)
        y=random.uniform(8,19)
        stripe(x,y,D+.012,x+random.uniform(-.03,.03),y+random.uniform(.03,.32),
               random.uniform(.005,.018),random.choice(['536261','625749','233337','3e4d4f']))
    for j in range(3):
        y=11+j*2.41
        box(.79,y,D+.01,.55,.68,.03,tar,.09)
        box(.79,y,D+.04,.44,.54,.13,slate,.07,edge)
        for s in sides:
            for a in sides:
                post(.79+.158*s,y+.197*a,D+.17,.032,.035,zinc,6)
            stripe(.4,y+s*.24,D+.019,.4,y+s*.38,.04,'c59b53')
            stripe(.4,y+s*.38,D+.019,.65,y+s*.38,.04,'c59b53')
        rod((.79,y,D+.18),(2.96,y,D+.18),.075,edge,10)
        rod((1.2,y,D-.43),(2.67,y,D+.18),.053,slate,8)
        rod((2.79,y,D+.18),(3.04,y,D+.18),.096,brass,10)
        for i in range(9):
            x=1.36+.059*i
            rod((x,y,D+.18),(x+.052,y,D+.18),.092,rope if i%3 else '9f8861',10)
        for i in range(3):
            x=2.84+.042*i
            rod((x,y,D+.18),(x+.037,y,D+.18),.121,rope,10)
        with moving(['After fender','Waist fender','Bow fender'][j],(2.93,y,D+.18),'x',
                    [24,19,26][j],[4,3,4][j],j*.68):
            def p(u):return (2.93,y-.19*u,D+.18-u)
            rod(p(0),p(.8),.029,rope,7)
            for h in (.09,.62,.66,.7):rod(p(h),p(h+.04),.048,'ab8858',8)
            for u in (1.06,1.12,1.43,1.49):
                rod(p(u),p(u+.033),.264,'b9572f',16)
            for a,b,r,t,c in [(.7,.81,.082,2.4,wet),(.81,.93,.196,1.3,'b45e34'),
                              (.93,1,.255,1,bone),(1,1.55,.255,1,'ce6536'),
                              (1.55,1.62,.255,1,bone),(1.62,1.74,.255,.77,'ad4a2b'),
                              (1.74,1.83,.196,.42,wet)]:
                rod(p(a),p(b),r,c,16,t)


hull()
casing()
sail()
stern()
quay()
finish((1.98,13.4,1.29),smooth)
