"""Two hand-shaped fleet miniatures. Run blender -b -t 1 -P east_escorts.py"""
import bpy, bmesh, json, os, random, sys
from pathlib import Path
from mathutils import Vector as V
from math import sin,cos,pi,tau,radians
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from batteries import ak100, ak130, ak630
OUT=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path(__file__).resolve().parent.parent/'models'
OUT.mkdir(exist_ok=True)
steel='818e97'
pale='a6b1b6'
edge='bac3c4'
shadow='4a5661'
deck='a34f36'
rubber='242d32'
glass='183040'
white='e0e1d4'
oxide='793531'
brass='b68853'
red='cf3229'
sides=(-1,1)

def face(points,c):
    i=len(vs)
    vs.extend(points)
    fs.append(list(range(i,len(vs))))
    cs.append(c)

def curved(points,c):
    smooth.add(len(fs))
    face(points,c)


def loft(rings,c,top=None,caps=True,rounded=False):
    if caps: face(rings[0][::-1],c if isinstance(c,str) else c[0])
    for k,(a,b) in enumerate(zip(rings,rings[1:])):
        for i in range(len(a)):
            wall=curved if rounded else face
            wall([a[i-1],a[i],b[i],b[i-1]],c if isinstance(c,str) else c[k])
    if caps: face(rings[-1],top or (c if isinstance(c,str) else c[-1]))

def box(x,y,z,w,l,h,c=steel,cut=0,t=1,dy=0,top=None):
    a,b=w/2,l/2
    xy=[(-a,-b),(a,-b),(a,b),(-a,b)] if not cut else [(-a+cut,-b),(a-cut,-b),(a,-b+cut),(a,b-cut),(a-cut,b),(-a+cut,b),(-a,b-cut),(-a,-b+cut)]
    loft([[(x+u*s,y+v*s+d,z+r) for u,v in xy] for s,d,r in [(1,0,0),(t,dy,h)]],c,top)

def rod(a,b,r,c=pale,n=5,r2=None,cap=True):
    a,b=V(a),V(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    loft([[p+q*s for q in ring] for p,s in [(a,r),(b,r if r2 is None else r2)]],c,caps=cap)

def line(a,b,r=.06,c=pale):
    rod(a,b,r,c,3,cap=False)

def post(x,y,z,r,h,c=steel,n=10,t=1):
    rod((x,y,z),(x,y,z+h),r,c,n,r*t)

def oval(x,y,z,w,l,h,c=white,n=10):
    loft([[(x+w*cos(i*tau/n)*cos(j),y+l*sin(i*tau/n)*cos(j),z+h*sin(j)) for i in range(n)] for j in [-1.32,-.71,0,.71,1.32]],c)

def rail(points,h=1):
    for x,y,z in points: line((x,y,z),(x,y,z+h),.054)
    for a,b in zip(points,points[1:]):
        for dz in [h*.52,h]: line(V(a)+V((0,0,dz)),V(b)+V((0,0,dz)),.048,edge)

def hull():
    # Stations from the flat transom to a raked stem
    sections=[(-L,6.25,5,1.7),(-72,7,5,2.2),(-62,7.95,5,3.45),(-50,8.65,5,4.6),(-34,9.12,5,5.35),(-16,9.32,5,5.7),(-6,9.36,5,5.8),(0,9.36,7,5.8),(16,9.28,7,5.68),(30,8.95,7,5.5),(43,8.3,7,5.22),(54,7.1,7.12,4.8),(63,5.46,7.45,4.38),(70,3.66,7.94,4),(75,2.02,8.43,3.7),(L,.16,9,3.55)]
    for s in sides:
        prev=None
        path=[]
        for y,w,z,d in sections:
            rake= max(0,(y-43)/(L-43))**2
            aft=max(0,(-y-37)/(L-37))**2
            station=[(s*w*i,y-rake*j+aft*k,b) for i,j,k,b in [(.12,6,3,-d),(.59,5.8,2,-d*.9),(.83,5.4,1,-d*.63),(.92,5,.5,-.58),(.94,4,0,.29),(.945,3.97,0,.45),(.98,1.4,0,z*.67),(1,0,0,z-.24),(1,0,0,z)]]
            if prev:
                for i,c in enumerate([oxide,oxide,'8d3934',rubber,'d2cbbc','74838d','829099',shadow]):
                    face([prev[i],station[i],station[i+1],prev[i+1]][::s],c)
                if s==1:
                    for i,c,flip in [(0,oxide,-1),(-1,deck,1)]:
                        a,b=prev[i],station[i]
                        face([(-a[0],*a[1:]),a,b,(-b[0],*b[1:])][::flip],c)
                count=round((y-prev[-1][1])/3.1)
                path.extend([V(prev[-1]).lerp(V(station[-1]),i/count) for i in range(count)])
            if abs(y)==L and s==1:
                for i,c in enumerate([oxide,oxide,oxide,rubber,white,steel,steel,shadow]):
                    a,b=station[i:i+2]
                    face([(-a[0],*a[1:]),a,b,(-b[0],*b[1:])][::(1 if y<0 else -1)],c)
            prev=station
        if U:
            rail([q for q in path if q.y < -26.7])
            rail([q for q in path if q.y > -14.3]+[prev[-1]])
        else:
            rail(path+[prev[-1]])
        x=s*3.84
        box(x,-66,-5.25,.49,4.5,3.35,oxide,.21,.81,-1)
        rod((x,-62,-3.85),(x,-37,-2.95),.34,oxide,8)
        oval(x,-62,-3.85,.52,1.12,.52,brass,7)
        for k in range(5):
            u,v=sin(tau*k/5),cos(tau*k/5)
            rod((x,-62,-3.85),(x+1.74*u,-62.24,-3.85+1.74*v),.23,brass,5,.4)
        line((s*8.1,-30,-3.2),(s*8.1,30,-3.2),.32,oxide)
        # Pennant numbers laid along the flared bow
        pattern={'4':'bfge','6':'abcdef','8':'abcdefg','0':'abcdeg','9':'abdefg','3':'abdfg','7':'adg','5':'abdfg'}
        number='480' if U else '680'
        for j,digit in enumerate(number):
            for ch,(a,b,w,h) in zip('abcdefg',[(0,1.29,1.45,.28),(-.59,.65,.28,1.2),(-.59,-.65,.28,1.2),(0,-1.29,1.45,.28),(.59,-.65,.28,1.2),(0,0,1.45,.28),(.59,.65,.28,1.2)]):
                if ch in pattern[digit]:
                    pts=[]
                    for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                        z=4.45+b+h*k/2
                        y=48+s*((j-1)*1.88+a+w*i/2)
                        pts.append((s*(8.36-.11*(y-43)-.073*(6.8-z)),y,z))
                    face(pts[::s],white)
        for y in [12,15,18,21,24,27,30,33,36,39]:
            x=s*(9.31-max(y-16,0)*.024-max(y-30,0)*.03-.11)
            rod((x-.23*s,y,5.5),(x+.1*s,y,5.5),.22,rubber,7)
        for y,z,x in [(-71,5,5),(-59,5,6),(-17,5,7),(38,7,6),(59,7.37,4),(68,7.88,2)]:
            if U and y==-17: continue
            box(s*x,y,z-.14,1.25,2,.25,shadow)
            for d in [-.5,.5]: post(s*x,y+d,z,.23,.58,rubber,6,1.23)
        # Irregular iron runoff below scuppers
        for y in [-56,-46,-37,-28,-23,-12,1,8,13,23,31,37,42,54,58,64,70]:
            (a,w0,h0,_),(b,w1,h1,_)=next((a,b) for a,b in zip(sections,sections[1:]) if a[0]<=y<b[0])
            q=(y-a)/(b-a)
            w=w0+(w1-w0)*q
            z=h0+(h1-h0)*q
            slope=(w1-w0)/(b-a)
            def spot(i,k):
                return (s*(w+.025+slope*i-w*.02*k/(z*.33-.24)),y+i,z-.24-k)
            for i in range(4):
                offset=random.uniform(-.44,.44)
                face([spot(offset-.12,0),spot(offset,random.uniform(.27,1.22)),spot(offset+.09,0)][::s],random.choice(['786864','847a77','74797c']))
            rod((s*(w-.13),y,z-.44),(s*(w+.04),y,z-.44),.16,shadow,7)
    oval(0,62,-4.35,3.26,12,2.96,shadow,16)
    rail([(i*3,-L,5) for i in range(-2,3)])
    for y in ([57,60,63] if U else [63]):
        # Two leaves on a common coaming. Follow the rise of the forecastle.
        start=len(vs)
        z=7+(y-54)*.036
        w=2.65-(y-54)*.1
        box(0,y,z,w*2,2.65,.18,shadow,.24)
        for s in sides:
            box(s*w*.49,y,z+.175,w*.94,2.51,.07,steel,.14,top='939fa4')
            for k in (-.77,.77):
                box(s*(w-.17),y+k,z+.18,.31,.22,.124,pale)
                box(s*.24,y+k,z+.24,.25,.092,.07,shadow)
        for i in range(start,len(vs)):
            a,b,c=vs[i]
            vs[i]=(a,b,c+.036*(b-y))
    for s in sides:
        line((s,65,7.73),(s*2.1,73,8.37),.22,rubber)
        post(s,65,7.55,.54,.84,shadow)
    post(0,L-.52,8.87,.095,3.72,white,6)

def tier(x,y,z,w,l,h,c=steel,k=.75):
    box(x,y,z,w,l,h,c,k)
    box(x,y,z+h-.16,w+.46,l+.46,.22,pale,k,top=deck)
    return z+h+.06

def bridge(y,z):
    tier(0,y,z,12.6,12,2.6,pale,1.6)
    z+=2.55
    box(0,y,z,11.6,9,1.45,glass,1.22,1.07)
    for i in range(-4,5): line((i*1.08,y+4.5,z),(i*1.16,y+4.83,z+1.5),.11,edge)
    for s in sides:
        for i in range(-3,4): line((s*5.8,y+i,z),(s*6.24,y+i*1.08,z+1.5),.112,pale)
        box(s*6.68,y,z-1.35,3.82,6.4,.37,pale,.6,top=deck)
        box(s*8.4,y,z-1, .22,5.4,1.19,pale)
        box(s*6.9,y+2.76,z-1,3,.24,1.19,pale)
        post(s*7.78,y+1.7,z-.99,.35,1.45,steel,7)
        post(s*7.78,y+1.7,z+.44,.24,.39,red if s<0 else '407e6b')
        line((s*5.5,y,z-3.4),(s*8.2,y,z-1.36),.18,shadow)
    box(0,y,z+1.42,13.2,10.42,.33,edge,1.5,top=shadow)
    box(0,y,z+1.75,6,4,1,pale,.65)
    for s in sides:
        post(s*4.63,y+1,z+1.74,.52,.94,pale)
        oval(s*4.63,y+1,z+2.74,.75,.75,.8)
        post(s*5.1,y-2,z+1.74,.055,5.6,rubber,4,.4)
    rail([(i*2.43,y+5,z+1.75) for i in range(-2,3)])

def vents(x,y,z,w,h):
    s=1 if x>0 else -1
    box(x,y,z,.18,w,h,shadow)
    for i in range(5): box(x+.12*s,y,z+.2*h*i,.16,w,.1,pale)

def stack(y,z,h,w,l):
    box(0,y,z,w,l,h,steel,.9,.79,-1.45)
    box(0,y-1.44,z+h-.23,w*.84,l*.84,.45,pale,.76,top=rubber)
    box(0,y-1.44,z+h+.19,w*.8,l*.79,1.58,rubber,.78,.94,-.22,shadow)
    for s in sides:
        post(s*w*.174,y-1.64,z+h+1.75,w*.14,.5,shadow,10)
        post(s*w*.174,y-1.64,z+h+2.23,w*.12,.04,rubber,10)
        if U and y==-20:
            # Tributs has grouped rectangular louvres rising behind both guns.
            # Tilt the frames with the funnel instead of floating vertical cards.
            def grille(dy,dz,span,height,rows):
                def pt(u,v,off):
                    k=(dz+v)/h
                    return (s*(w*.5*(1-.21*k)+off),y+dy+u-1.45*k,z+dz+v)
                face([pt(u,v,.023) for u,v in
                      [(-span/2,0),(span/2,0),(span/2,height),(-span/2,height)]][::s],rubber)
                for j in range(rows):
                    t=(j+.5)*height/rows
                    face([pt(u,v,.045) for u,v in
                          [(-span/2,t-.044),(span/2,t-.044),(span/2,t+.044),(-span/2,t+.044)]][::s],steel)
            for dy in (-1.26,1.26):
                grille(dy,.28,2.12,2.41,10)
                grille(dy,3.12,1.97,1.42,6)
            for dy in (-1.92,-.64,.64,1.92):
                grille(dy,5.04,1.04,.86,4)
        else:
            vents(s*w*.472,y-.3,z+1.25,l*.64,2.4)
        line((s*w*.5,y-2,z),(s*w*.4,y-3.5,z+h+.6),.18,pale)

def tower(y,z,h,w):
    for s in sides:
        for t in sides:
            def p(q,j=s,k=t): return (j*w*(.5-.39*q),y+k*w*(.44-.36*q)-q*1.7,z+h*q)
            rod(p(0),p(1),.36,steel,6,.17)
            for i in range(5):
                a,b=i/5,(i+1)/5
                line(p(a),p(b,-s,t),.111,shadow)
                line(p(a),p(b,s,-t),.111,steel)
    post(0,y-.6,z,.77,h,shadow,7,.5)
    for i in range(1,6):
        q=i/5
        d=w*(1.1-.68*q)
        box(0,y-1.7*q,z+h*q,d,d*.94,.24,pale,.31,top=shadow)
        if i in [2,4]:
            b=z+h*q
            for s in sides:
                line((0,y-q,b),(s*(d+1.64),y-q,b),.23,steel)
                line((s*d*.29,y-q,b-2),(s*(d+1.6),y-q,b),.13,steel)
                post(s*(d+1.46),y-q,b,.072,2.5,shadow,4)
                post(s*d,y-q,b,.27,.61,white,6)
    y-=1.7
    z+=h
    post(0,y,z,.85,1.6,pale,8)
    if (U and y>0) or (not U and y<0):
        post(0,y,z+1.18,.33,3.47,pale,8)
        for i in [1.67,3.38]:
            box(0,y,z+i,5.14 if U else 4.1,1,.52,shadow,.15)
            box(0,y,z+i+.52,5.32 if U else 4.28,1.06,.13,pale,.15)
        for s in sides:
            line((0,y,z+1.6),(s*2,y,z+3.48),.1,steel)
    elif U:
        for s in sides:
            box(0,y+s*.7,z+1.42,8.5,1,3.3,shadow,.26,.84,s*.65)
            for i in range(7):
                line((i-3,y+s*1.25,z+1.54),((i-3)*.84,y+s*1.81,z+4.74),.086,pale)
    else:
        for i in range(-5,6):
            box(i*.98,y+i*i*.047,z+1.39+abs(i)*.14,.94,.52,4.5-abs(i)*.32,shadow)
        for i in range(-5,5):
            for dz in [1.74,3.62,5.31]:
                line((i*.98,y+i*i*.047+.31,z+dz),((i+1)*.98,y+(i+1)**2*.047+.31,z+dz),.095,pale)
    post(0,y,z+1,.088,5.77,rubber,4)
    post(0,y,z+6.77,.175,.26,red,6)

def boats(y,z):
    for s in sides:
        x=s*7.1
        for a in [-2.5,2.5]:
            line((s*5,y+a,z-1),(x,y+a,z+2.94),.21)
            line((x,y+a,z+2.94),(x,y+a,z+1.2),.074,rubber)
        box(x,y,z,1.55,6.8,1.2,shadow,.54,1.45,.26)
        box(x,y+.26,z+1.2,2.32,9.89,.27,white,.89,top=deck)
        box(x,y+.44,z+1.47,1.54,4,.64,glass)
        box(x,y+.44,z+2.1,1.67,4.22,.18,white)
        for i in [-1,0,1]:
            box(x+s*.78,y+i+.44,z+1.46,.095,.11,.65,white)
        for i in range(4):
            a=y-4+i*2.45
            rod((x,a,z-1.58),(x,a+2.1,z-1.58),.52,white,8)
            for k in [.44,1.66]: rod((x,a+k,z-1.58),(x,a+k+.13,z-1.58),.54,shadow,8)

def flight(y,z):
    for i in range(40):
        face([(r*cos(tau*j/40),y+r*sin(tau*j/40),z+.032) for j,r in [(i,5.76),(i,6),(i+1,6),(i+1,5.76)]],white)
    for s in sides:
        box(1.45*s,y,z+.012,.44,4.25,.04,white)
        span=13 if U else 11.5
        box(6.7*s,y+(span-13)/2,z+.012,.19,span,.04,white)
    box(0,y,z+.012,2.75,.44,.04,white)
    for i in [-4,-3,3,4]: box(0,y+i*1.78,z+.011,.24,1,.04,white)

def fittings():
    for s in sides:
        for y in [-39,-31,-23,-15]:
            if U and y in (-23,-15): continue
            box(s*6.85,y,5,1.18,3.4,1.38,steel,.2,top=pale)
        for y in [4,10,16,22,28]:
            box(s*7.18,y,7,.45,2,1.2,pale)
        for y in [7,15,21]:
            box(s*6.94,y,8,.14,1.13,2.05,shadow)
            box(s*7.02,y,8.12,.14,.9,1.84,pale)
        for y in [2,9,16]:
            vents(s*6.95,y,10,4,1.51)
        for y in [11,15,19,23]:
            rod((s*5.2,y,12.47),(s*7.6,y,12.47),.59,white,8)
        for i in range(4):
            x=s*(5.73+(i%2)*1.65)
            z=8.46+(i//2)*1.52
            a,b=29,41
            if U:
                box(x,(a+b)/2,z-.68,1.58,b-a,1.57,steel,.12)
                box(x,b,z-.58,1.4,.16,1.37,shadow)
                box(x,b+.1,z-.519,1.29,.064,1.25,steel)
                for k in (-.41,.41):
                    box(x+k,b+.136,z+.03,.19,.11,.22,edge)
                box(x,b+.14,z-.27,.39,.08,.115,shadow)
            else:
                rod((x,a,z),(x,b,z+1.7),.84,pale,9)
                # Round protective covers, distinct from the rectangular 1155 boxes.
                for offset,colour in ((.14,shadow),(.195,steel)):
                    r=.755 if colour==shadow else .68
                    rod((x,b+offset-.09,z+1.72),(x,b+offset,z+1.73),r,colour,12)
                box(x,b+.2,z+2.29,.31,.16,.19,pale)
                box(x,b+.2,z+1.23,.22,.12,.15,shadow)
        for y in [30,37]: box(s*6.5,y,7,3.46,1,1.32,shadow)
        for y in [-37,-21,-10,5,12,26]:
            if U and y==-21: continue
            z=5 if y<0 else 7
            post(s*8.15,y,z,.29,.78,shadow,7)
            post(s*8.15,y,z+.78,.41,.12,pale,7)
    post(0,-L,5,.084,4.98,pale,5)
    box(.03,-L-1.35,8.21,.062,2.7,1.58,white)
    box(.03,-L-1.35,8.21,.07,2.7,.37,'37617a')
    for s in sides:
        for k in range(5):
            a=tau*k/5
            face([(.075*s,-L-.72+.43*sin(j),9.04+.43*cos(j)) for j in [a,a+2*tau/5,a+4*tau/5]][::s],red)

SOV_BRIDGE=21


def ship():
    hull()
    tier(0,15.8,7,13.85,31.6,4.8,steel,1.35)
    tier(0,16,11.8,10.72,21,1.91,steel)
    fittings()
    if U:
        tier(0,40,7,8.96,14,2.34,steel,1.66)
        bridge(24,13.7)
        tier(0,14,13.7,8.9,8,5.15,steel)
        tower(14,18.85,10.86,6.43)
        tier(0,-16,5,12.4,33,5,steel)
        stack(1,11.8,8.64,8.55,7)
        stack(-20,10,9.5,8.35,8)
        boats(-9,8.7)
        tower(-10,10,16.5,6.5)
        tier(0,-42,5,12.9,22,6.38,steel)
        tier(0,-32,11.38,9.8,12,3.3,steel)
        for s in sides:
            box(s*3.14,-53.1,5,5.52,.26,5.62,shadow)
            for i in range(12): box(s*3.14,-53.28,5.27+i*.43,5.27,.14,.36,pale)
            vents(s*6.53,-38,7.74,5,1.8)
            post(s*4.1,-45,11.41,1.3,.85,pale)
            oval(s*4.1,-45,12.63,1.41,1.41,1.6)
            rail([(s*6.45,i,11.43) for i in range(-52,-31,3)])
        flight(-65,5)
        for y,z,r in [(32,9.34,2.3),(-33,14.7,2.4),(7,13.7,1.7)]:
            post(0,y,z,r,2.37,pale)
            oval(0,y,z+2.45,r,r,r)
        for s in sides:
            line((s*1.5,13,27),(s*1.5,-11,23),.048,rubber)
    else:
        tier(0,36,7,8.06,19.5,2.6,steel)
        bridge(SOV_BRIDGE,13.7)
        tier(0,11.3,13.7,8,8,4.4)
        tower(11,18.1,15.54,7)
        tier(0,-9,5,12.9,19,6.86)
        stack(-4.6,11.86,10.5,10.3,10.7)
        boats(-10.5,9.67)
        tier(0,-24.94,5,12.55,13,4.46)
        box(0,-25,9.45,16.33,17.5,.39,pale,.88,top=deck)
        flight(-25,9.84)
        tier(0,-44,5,11.56,19.9,4.28)
        tier(0,-40,9.28,8.1,11,3.31)
        tower(-39,12.59,11.07,5.74)
        for s in sides:
            vents(s*5.86,-41,6.57,5,1.92)
            rail([(s*7.85,i,9.84) for i in range(-32,-19,3)])
            line((s*2,10,31),(s*2,-40,22),.048,rubber)
        for y,z,r in [(31,9.6,2.52),(-48,9.28,2.15)]:
            post(0,y,z,r,2.56,steel)
            oval(0,y,z+2.75,r,r,r)
        for y,z in [(42,9.6),(-58,5)]:
            post(0,y,z,2.42,1.47,shadow)
            box(0,y,z+1.38,4,1.34,1.44,pale,.31)

    for side in sides:
        galleries(side)


def galleries(s):
    # Kulakov and Spiridonov have both mounts on a common after gallery.
    if U:
        x,y=s*7.42,-20.5
        box(x,y,5,3.29,12.02,4.99,steel,.58)
        box(x,y,9.82,3.64,12.22,.26,pale,.61,top=deck)
        vents(s*9.08,-20.5,6.6,3.75,1.24)
        # Raised central director and the access ladder on the outer bulkhead.
        box(s*7.2,y,10.07,3.62,3.21,1.48,steel,.32,.86,top=deck)
        post(s*7.2,y,11.52,.94,.33,shadow,12)
        box(s*7.2,y,11.82,1.42,1.65,1.28,pale,.22,.68)
        rod((s*7.25,y,12.76),(s*7.94,y,13.17),.91,pale,14,1.05)
        rod((s*7.92,y,13.16),(s*8.45,y,13.47),1.04,white,14,.61)
        for k in sides:
            line((s*9.19,-18.1+k*.31,5.23),(s*9.19,-18.1+k*.31,10.32),.045)
            rail([(s*a,y+k*1.38,11.55) for a in (5.85,7.12,8.48)],.76)
        for i in range(14):
            h=5.49+i*.34
            line((s*9.19,-18.41,h),(s*9.19,-17.79,h),.042)
    else:
        # Otlichnyy has small projecting bridge shelves and a separate
        # reinforced gallery forward of the flight circle on each side.
        box(s*5.22,28.37,11.8,3.24,4.36,1.78,steel,.43)
        box(s*6.06,28.42,13.46,4.94,5.41,.31,pale,.88,top=deck)
        box(s*7.54,-17.94,9.54,3.53,4.04,.32,pale,.62,top=deck)
        for y,z,x in [(28.12,13.46,8.19),(29.95,13.46,8.19),
                      (-18.92,9.51,9.06),(-17.13,9.51,9.06)]:
            # Folded triangular support webs beneath the cantilever.
            loft([[(s*a,y+t,h) for a,h in ((x-2.9,z),(x-2.9,z-1.62),(x,z))][::s]
                  for t in (.085,-.085)],steel)
        # Light rail and deck access on the bridge face behind the shelf.
        rail([(s*6.34,y,13.77) for y in (25.87,26.61,27.35)],.86)
        front=SOV_BRIDGE+6
        box(s*4.15,front+.01,13.82,1.07,.12,1.91,shadow,.048)
        box(s*4.15,front+.09,13.88,.97,.09,1.79,pale,.04)
        box(s*4.38,front+.16,14.74,.29,.1,.074,shadow)
        rail([(s*x,30.91,13.77) for x in (4.68,6.08,7.75)],.72)
        rail([(s*x,-16.15,9.86) for x in (6.8,7.87,8.76)],.67)


def train():
    limits.append(len(vs))


def elevate(pivot):
    limits.append(len(vs))
    pivots.append(pivot)


def battery(y,z,sign,keys):
    first=len(vs)
    count=len(limits)
    (ak100 if U else ak130).draw(sys.modules[__name__])
    assert len(limits)==count+2 and first<limits[-2]<limits[-1]<len(vs)
    for i in range(first,len(vs)):
        a,b,c=vs[i]
        vs[i]=(sign*a,y+sign*b,z+c)
    limits.append(len(vs))
    x,v,h=pivots[-1]
    # glTF is Y-up. Positive Blender X lifts a tube pointing toward the bow.
    mounts.append(dict(base=[0,z,-y],joint=[sign*x,h,-sign*v],
                       keys=[[t,a,sign*e] for t,a,e in keys]))


def side_mount(s,x,y,z,keys):
    first=len(vs)
    ak630.draw(sys.modules[__name__])
    for i in range(first,len(vs)):
        a,b,c=vs[i]
        vs[i]=(s*(x+b),y-s*a,z+c)
    limits.append(len(vs))
    a,b,h=pivots[-1]
    mounts.append(dict(base=[s*x,z,-y],joint=[s*b,h,s*a],side=s,
                       keys=[[t,s*turn,s*lift] for t,turn,lift in keys]))


def batteries():
    # Stagger two visual inspection sweeps. Times in seconds, angles in
    # degrees. These poses have no connection to combat or hidden contacts.
    if U:
        battery(52,7.04,1,[[0,0,0],[2,-13,5],[4,-13,5],[8,17,9],[9,17,9],[12,0,0]])
        battery(43,9.395,1,[[0,0,0],[1,0,0],[3,-11,7],[5,-11,7],[9,14,10],[12,0,0]])
    else:
        battery(56,7.08,1,[[0,0,0],[3,18,8],[5,18,8],[9,-13,4],[12,0,0]])
        battery(-67,4.995,-1,[[0,0,0],[2,0,0],[5,-16,5],[6,-16,5],[10,10,8],[12,0,0]])

    stations=((7.65,-16.45,10.08),(7.65,-24.55,10.08)) if U else (
              (6.65,29.1,13.77),(7.55,-17.9,9.86))
    for s in (1,-1):
        wait=.75 if s==1 else 1.25
        side_mount(s,*stations[0],[[0,0,0],[wait,0,0],[2.5,26,17],[4,26,17],
                                   [6.5,-9,4],[9,-9,4],[12,0,0]])
        side_mount(s,*stations[1],[[0,0,0],[wait+1,0,0],[4,-24,11],[6,-24,11],
                                   [8,13,21],[9,13,21],[11,0,0],[12,0,0]])


def separate(ob,part,name,pivot):
    # Copy the finished paint, UVs and split normals into a rigid part.
    data=ob.data.copy()
    bm=bmesh.new()
    bm.from_mesh(data)
    group=bm.verts.layers.float['_BATTERY']
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v[group]!=part],context='VERTS')
    for v in bm.verts:
        v.co-=pivot
    bm.verts.layers.float.remove(group)
    bm.to_mesh(data)
    bm.free()
    node=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(node)
    node.location=pivot
    node.select_set(True)
    return node


def animate(ob,name):
    scene=bpy.context.scene
    scene.frame_start=0
    scene.frame_end=288
    scene.render.fps=24
    ob.select_set(False)
    hull=separate(ob,0,ob.name+'Hull',V())
    for i,mount in enumerate(mounts):
        x,h,v=mount['base']
        base=V((x,-v,h))
        x,h,v=mount['joint']
        joint=V((x,-v,h))
        house=separate(ob,1+2*i,'House'+str(i+1),base)
        house.parent=hull
        barrel=separate(ob,2+2*i,'Barrel'+str(i+1),base+joint)
        barrel.parent=house
        barrel.location=joint
        for t,a,e in mount['keys']:
            # Outboard tubes pitch about Blender Y (negative glTF Z).
            pitch=(barrel,1,-e) if 'side' in mount else (barrel,0,e)
            for part,index,angle in [(house,2,a),pitch]:
                part.rotation_euler[index]=radians(angle)
                part.keyframe_insert(data_path='rotation_euler',index=index,frame=t*24)
        # Horizontal handles at one third give the same smoothstep as patrol.
        for part in (house,barrel):
            for f in part.animation_data.action.fcurves:
                points=f.keyframe_points
                for j,q in enumerate(points):
                    q.handle_left_type=q.handle_right_type='FREE'
                    t,angle=q.co
                    if j:q.handle_left=((2*t+points[j-1].co.x)/3,angle)
                    if j+1<len(points):q.handle_right=((2*t+points[j+1].co.x)/3,angle)
    bpy.context.view_layer.objects.active=hull
    bpy.data.objects.remove(ob,do_unlink=True)
    scene.frame_set(0)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'-rig.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'-rig.glb')),use_selection=True,
                             export_vertex_color='ACTIVE',export_animation_mode='SCENE',
                             export_anim_scene_split_object=False,export_negative_frame='SLIDE')


def export(name):
    m=bpy.data.meshes.new(name)
    m.from_pydata(vs,[],fs)
    m.update()
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    paint=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    uv=m.uv_layers.new(name='UVMap')
    for p,c in zip(m.polygons,cs):
        p.use_smooth=p.index in smooth
        tint=random.uniform(.996,1.004) if p.use_smooth else random.uniform(.963,1.026)
        col=[min(1,int(c[i:i+2],16)*tint/255) for i in (0,2,4)]+[1]
        nx,ny,nz=map(abs,p.normal)
        for j in p.loop_indices:
            x,y,z=m.vertices[m.loops[j].vertex_index].co
            paint.data[j].color_srgb=col
            uv.data[j].uv=((y+82)/164,(x+11)/22) if nz>=max(nx,ny) else ((y+82)/164 if nx>ny else (x+11)/22,(z+9)/54)
    mat=bpy.data.materials.new('Baltic enamel')
    mat.use_nodes=True
    tree=mat.node_tree
    attr=tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Paint'
    attr.location=(-530,180)
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.74
    tree.links.new(attr.outputs['Color'],bs.inputs['Base Color'])
    m.materials.append(mat)
    group=m.attributes.new('_BATTERY','FLOAT','POINT')
    # One drawing mesh for the fleet atlas. Each moving component starts
    # with a fresh set of vertices, including the two bearing surfaces.
    for i,(a,b,c) in enumerate(zip(limits[0::3],limits[1::3],limits[2::3])):
        for j in range(a,c):
            group.data[j].value=1+2*i+(j>=b)
    bm=bmesh.new()
    bm.from_mesh(m)
    layer=bm.verts.layers.float['_BATTERY']
    for part in range(1+2*len(mounts)):
        bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if v[layer]==part],dist=.00001)
    for edge in bm.edges:
        if edge.is_manifold and edge.calc_face_angle()>radians(44):
            edge.smooth=False
    bm.to_mesh(m)
    bm.free()
    ob['batteries']=json.dumps(mounts,separators=(',',':'))
    print(name,len(m.loop_triangles))
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',
                             export_attributes=True,export_extras=True)
    animate(ob,name)
    if os.getenv('CHECK_ESCORTS'):
        scene=bpy.context.scene
        scene.render.engine='CYCLES'
        scene.cycles.use_denoising=False
        scene.cycles.samples=2
        scene.cycles.max_bounces=1
        scene.world=bpy.data.worlds.new('Daylight')
        scene.world.color=(.42,.53,.68)
        bpy.ops.object.light_add(type='SUN')
        bpy.context.object.rotation_euler=(-.54,.6,0)
        bpy.context.object.data.energy=2.9
        bpy.ops.object.camera_add(location=(167,90,87))
        camera=scene.camera=bpy.context.object
        camera.rotation_euler=(V((0,0,9))-camera.location).to_track_quat('-Z','Y').to_euler()
        camera.data.type='ORTHO'
        camera.data.ortho_scale=156
        scene.render.resolution_x=1270
        scene.render.resolution_y=534
        scene.render.filepath=str(OUT/(name+'.png'))
        bpy.ops.render.render(write_still=True)

for name in ['udaloy','sovremenny']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    U=name=='udaloy'
    L=81.5 if U else 78
    random.seed(87)
    vs,fs,cs=[],[],[]
    limits,pivots,mounts=[],[],[]
    smooth=set()
    ship()
    batteries()
    export(name)
