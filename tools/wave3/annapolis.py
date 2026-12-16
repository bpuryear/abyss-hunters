"""HMCS Annapolis, 265. Stylised 1987 exterior and rotor folding scene."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

mist='a4b9b5'
foam='c3d3cb'
sea='789594'
pitch='283238'
maple='ce392f'
ochre='f7ba41'
pad='495c60'

def numbers(point):
    for i,c in enumerate('265'):
        path={'2':[(0,.18),(.14,0),(.86,0),(1,.15),(1,.37),(0,.92),(0,1),(1,1)],
              '6':[(1,.15),(.85,0),(.17,0),(0,.15),(0,.87),(.17,1),(.84,1),(1,.86),(1,.62),(.85,.49),(0,.49)],
              '5':[(1,0),(0,0),(0,.46),(.84,.46),(1,.59),(1,.85),(.85,1),(.16,1),(0,.87)]}[c]
        for a,b in zip(path,path[1:]):
            u,v=V(a),V(b)
            d=(v-u).normalized()*.074
            n=V((-d.y,d.x))
            add([point(i-1+.74*(x-.5),j) for x,j in (u-d+n,v+d+n,v+d-n,u-d-n)],ink)

def shell():
    prev=None
    for y,w,m,h in [(-56.55,3.55,2.99,3.8),(-54,4.02,3.46,3.8),(-48,4.79,4.12,3.8),
                    (-42,5.26,4.8,3.8),(-34,5.83,5.49,3.8),(-26,6.21,6,3.8),
                    (-20,6.34,6.28,3.8),(-10,6.4,6.36,3.8),(0,6.4,6.36,3.8),
                    (9,6.4,6.31,3.8),(16,6.34,6.16,3.8),(23,6.19,5.82,3.8),
                    (30,5.89,5.13,3.8),(36,5.33,4.26,4.1),(43,4.13,3.16,4.86),
                    (48,2.96,2.02,5.49),(52,1.76,1.06,6.09),(55,.68,.32,6.64),(56.55,.05,.03,6.92)]:
        a=max(0,-y/56.55)**9
        b=max(0,y/56.55)**5
        z=4.1-3*a-2*b
        l=y+.8*a-4.6*b
        line=.6+.13*sin(y*.55)
        p=[(w-.14*w/6.4,y,h),(w,y,h-.19),(m,l,line),(m*.99,l,.28),
           (m*.97,l,-.41),(m*.91,l+a,-z*.66),(m*.7,l+2*a,-z*.93),(m*.32,l+3*a,-z)]
        q=p+[(-x,r,t) for x,r,t in p[::-1]]
        if prev:
            colors=[foam,mist,sea,pitch,'974b3f',red,'773735']
            join(prev,q,[deck]+colors+['622e2b']+colors[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*p[0][0],y,h))
                def skin(i,j,e=.04):
                    x,r,t=V(prev[1]).lerp(V(prev[2]),j).lerp(V(p[1]).lerp(V(p[2]),j),i)
                    return (s*(x+e),r,t)
                for k in range(4):
                    i=(k+random.uniform(.13,.76))/4
                    add([skin(i+u,j) for u,j in [(0,.02),(0,.08),(.031,.08),(.031,.02)]][::s],shade)
                    add([skin(i+u,j) for u,j in [(0,.08),(.011,random.uniform(.16,.37)),(.022,.08)]][::s],'8a9086')
                if y==43:numbers(lambda x,j:skin(.5+x*.269*s,.16+.56*j,.102))
                if y in (52,55):
                    add([skin(.54+.16*cos(i*pi/6),.28+.088*sin(i*pi/6),.089) for i in range(12)][::-s],ink)
        else:
            add(q[::-1],mist)
            numbers(lambda x,j:(1.46*x,y-.05+.8*(.18+.51*j),3.61-3*(.18+.51*j)))
        prev=q
    add(q,mist)

def hangar():
    # Elevated landing area, deep cutouts beneath the overhang.
    box(0,-10,3.8,9.2,32,2.35,sea,.61)
    for s in sides:
        for y in range(-44,-25,3):
            x=s*(4.22+.038*(y+44))
            box(x,y,3.8,.26,.43,2.32,mist)
            rod((x,y,4.62),(x,y+1.7,6.11),.117,mist,4)
        for y in (-24,-18,-12,-6,0,4):
            box(s*4.62,y,4.04,.15,1.13,1.92,shade)
            box(s*4.71,y,4.13,.09,.91,1.72,mist)
        for y in (-41,-35,-29):
            box(s*3.44,y,3.8,1.1,3,1.56,steel,.21)
    box(0,-34,6.05,11.62,23.8,.38,mist,.8,pad)
    for s in sides:
        stripe(s*5.2,-44.83,6.45,s*5.2,-23,.135,white)
        for y in range(-45,-23,2):
            box(s*5.66,y,6.43,.18,.41,.105,ochre if y<-41 else white)
            rod((s*5.66,y,6.3),(s*6.36,y,6.57),.055,ash,4)
        rod((s*6.36,-45,6.57),(s*6.36,-23,6.57),.072,pale)
        stripe(s*.54,-45.4,6.45,s*.54,-23,.096,pitch)
        stripe(-5.2,-34+s*6,6.45,5.2,-34+s*6,.159,white)
    circle(0,-34,6.46,4.36,.175,white)
    circle(0,-34,6.46,1.08,.15,ochre)
    box(0,-15,6.13,9.6,16.6,6.29,mist,.92)
    box(0,-15,12.42,9.92,16.9,.21,foam,.91,deck)
    box(0,-23.34,6.44,7.37,.15,5.75,pitch)
    box(0,-23.45,6.47,6.98,.13,5.59,sea)
    for i in range(12):box(0,-23.55,6.61+i*.46,6.87,.1,.079,mist)
    for s in sides:
        box(s*3.57,-23.54,6.44,.21,.32,5.63,foam)
        for j in range(6):box(s*3.57,-23.72,6.6+j*.92,.22,.08,.44,orange)
        rail((s*4.75,-22.4,12.63),(s*4.75,-7.6,12.63))
        for y in (-20,-16,-12,-9):
            box(s*4.83,y,8.1,.18,2.41,2.8,sea)
            for j in range(5):box(s*4.94,y,8.37+j*.47,.12,2.28,.18,pale)
        box(s*4,-20,12.63,1.34,3.4,1.56,ash,.22,shade)
        for i in (-1,0,1):box(s*(4+i*.42),-21.72,13.3,.29,.09,.51,glass)
    for i in range(-2,3):box(i*1.23,-23.63,12.15,.66,.14,.15,ochre)

def aircraft():
    blue='526977'
    y=-34
    prev=None
    for l,w,z,h in [(-9.65,.19,9.38,.22),(-8,.28,9.14,.32),(-7.6,.32,9.1,.36),
                   (-4,.63,8.81,.67),(-3,.96,8.53,.96),(-2.3,1.12,8.39,1.23),
                   (1.8,1.12,8.39,1.23),(2.11,1.12,8.39,1.23),(3.46,1.05,8.31,1.11),
                   (4.46,.76,8.04,.74),(4.82,.39,7.96,.49),(4.91,.14,7.96,.3)]:
        a=[(w*i,y+l,z+h*j) for i,j in [(.48,1),(.87,.88),(1,.48),(1,-.11),(.91,-.62),(.49,-1)]]
        q=a+[(-x,r,t) for x,r,t in a[::-1]]
        if prev:
            color=orange if l in (-7.6,2.11,4.91) else blue
            cs=([glass,'346379',ink] if l in (3.46,4.46) else [color]*3)+[color,ash]
            join(prev,q,[color]+cs+[foam]+cs[::-1])
            if l in (2.11,3.46,4.46):
                for s in sides:
                    for u,v in zip(a[:3],a[1:4]):rod((s*u[0],*u[1:]),(s*v[0],*v[1:]),.044,ash)
        else:add(q[::-1],blue)
        prev=q
    add(q,blue)
    box(0,y-9.23,9.19,.38,1.09,1.88,blue,.1,dy=-.64,t=.73)
    box(0,y-9.87,11.07,.31,.8,.19,ochre)
    rod((0,y-9.8,10.8),(.48,y-9.8,10.8),.126,pitch)
    for i in range(5):
        a=tau*i/5
        def blade(t):return (.48,y-9.8+t*cos(a),10.8+t*sin(a))
        rod(blade(0),blade(1.2),.09,pitch,4)
        rod(blade(1.2),blade(1.39),.09,ochre,4)
    for s in sides:
        oval(.51*s,y+.21,9.63,.47,2.64,.55,steel)
        rod((s*.53,y+2,9.79),(s*.53,y+2.54,9.79),.35,blue,10)
        rod((s*.53,y+2.54,9.79),(s*.53,y+2.58,9.79),.28,pitch,10)
        oval(1.62*s,y+1.5,7.52,.43,1.69,.43,blue)
        box(1.31*s,y+1.37,7.57,.69,1.61,.17,steel)
        post(s*1.59,y+1.55,6.91,.121,.57,steel)
        for r,c,width in [(.39,pitch,.19),(.2,ash,.22),(.095,black,.24)]:
            rod((s*(1.59-width),y+1.55,6.84),(s*(1.59+width),y+1.55,6.84),r,c,12)
        for j in sides:box(1.59*s,y+1.55+j*.36,6.44,.49,.19,.17,ochre)
        for l in (-1.63,-.58,.47,1.52):
            box(s*1.124,y+l,8.42,.067,.71,.61,ink)
            box(s*1.161,y+l,8.83,.035,.74,.08,foam)
        for r,c,d in [(.34,ink,.03),(.26,white,.06),(.14,maple,.09)]:
            rod((1.12*s,y-1.38,7.95),((1.12+d)*s,y-1.38,7.95),r,c,12)
    post(0,y-4,6.75,.089,1.62,steel)
    rod((-.12,y-4,6.72),(.12,y-4,6.72),.27,black,12)
    post(0,y,10,.18,.91,pitch)
    post(0,y,10.79,.45,.22,ash,12)
    for i in range(-2,3):
        a=i*tau/5
        u=V((sin(a),-cos(a),0))
        v=V((cos(a),sin(a),0))
        p=V((0,y,11.26 if abs(i)==2 else 10.91))+u*.89
        rod((0,y,10.91),p,.132,steel)
        post(p.x,p.y,p.z-.13,.14,.26,ochre)
        def foil():
            for lo,hi,c in [(.01,.49,ash),(.49,6.94,pitch),(6.94,7.18,white),(7.18,7.56,ochre)]:
                loft([[p+u*r+v*b+V((0,0,z)) for r,b in [(lo,-.165),(hi,-.165),(hi,.165),(lo,.165)]] for z in (-.047,.047)],c)
        if i:
            with moving(('Port' if i<0 else 'Starboard')+(' forward fold' if abs(i)==2 else ' aft fold'),
                        p,'z',-(1 if i>0 else -1)*(132 if abs(i)==2 else 67),12):
                foil()
        else:foil()

def profile():
    box(0,16,3.8,9.58,24,2.6,mist,1.4,deck)
    box(0,15,6.4,8.21,15,2.47,ash,1.07,deck)
    box(0,17,8.87,7.01,9.57,2.22,mist,1,deck)
    box(0,18,11.09,11.04,7.9,.32,foam,1.41,deck)
    box(0,18.5,11.41,7.99,6.64,1.26,ash,1)
    box(0,18.5,12.67,7.99,6.64,1.15,glass,1,dy=.21,t=1.06)
    box(0,18.71,13.82,8.88,7.4,.25,foam,1.24,deck)
    for j in range(-4,5):rod((.74*j,21.82,12.67),(.78*j,22.23,13.82),.067,foam,4)
    for s in sides:
        for i in range(6):
            rod((4*s,16.19+i*.92,12.67),(4.24*s,16.26+i*.98,13.82),.069,foam,4)
        box(5.34*s,18,11.41,.31,5.18,1.23,mist)
        rod((s*4,15.2,8.67),(s*5.28,17,11.13),.164,steel)
        rail((s*4.41,5.4,6.4),(s*4.41,14,6.4))
        for i in range(12):
            r=6+i*1.78
            rod((4.76*s,r,5.57),(4.88*s,r,5.57),.21,ink,8)
            if i%3==0:box(s*4.82,r+.77,4,.18,1,2,mist,.073)
        for r in (10,13,16,19,21):
            box(4.12*s,r,6.98,.21,1.76,1.31,shade)
            for j in range(4):box(4.23*s,r,7+j*.34,.12,1.72,.114,pale)
        for r in (-4,2):
            rod((s*4,r,6.12),(s*5.28,r,9.12),.152,mist)
            rod((s*5.28,r,9.12),(s*5.28,r,8.25),.057,pitch)
        loft([ring(s*5,-1,7.01,1.13,5.46,.5),ring(s*5,-1,7.83,2.12,7.24,.89)],foam,orange)
        box(s*5,-1,7.83,1.56,4.9,.51,orange,.65,top='e88041',t=.8)
        for r in (32,42,48,-49,-53):
            z=3.8+max(0,r-32)*.098
            x=s*(2 if r>45 else 3.16)
            box(x,r,z-.23,1.17,2.18,.46,sea)
            for j in sides:post(x,r+j*.59,z+.23,.24,.51,pitch)
    for r,z in [(34,3.89),(43,4.8),(-51,3.8)]:
        box(0,r,z-.36,3.21,3.74,1.41,mist,.67,deck)
        for j in range(-3,4):box(j*.36,r,z+1.05,.13,3.26,.089,pale)
    for s in sides:
        loft([ring(s*1.46,-3,6.15,2.32,5.1,.81),ring(s*2,-4.22,15.56,2,4.45,.76)],mist)
        box(s*2,-4.22,15.56,2.14,4.57,1.19,pitch,.79,ink,dy=-.26)
        box(s*2,-4.22,15.48,2.11,4.61,.18,foam,.78)
        for j in range(4):box(s*2.91,-4,13.94+j*.32,.21,2.86,.13,shade)
    # Four tapering lattice legs with staggered galleries.
    def leg(i,j,k):return (i*(2.12-.21*k),10+j*(1.91-.196*k)-.14*k,8.87+k*2.66)
    for i in sides:
        for j in sides:
            rod(leg(i,j,0),leg(i,j,8),.185,ash,6,.47)
            for k in range(8):
                rod(leg(i,j,k),leg(-i,j,k+1),.069,steel,4)
                rod(leg(i,j,k),leg(i,-j,k+1),.069,steel,4)
    for k in range(1,9):
        x,y,z=leg(1,1,k)
        w=2*x+(.53 if k%2 else 1.16)
        box(0,10-.14*k,z,w,w,.19,foam,.3,deck)
        if k in (4,6):
            rod((-5,y,z+.25),(5,y,z+.25),.119,ash)
            for i in sides:
                rod((0,y,z+2),(5*i,y,z+.25),.049,steel)
                post(i*5,y,z+.25,.059,2.17,black)
    post(0,8.88,30.2,.28,1.31,ash)
    with moving('Harbour scanner',(0,8.88,31.51),'z',360,6):
        box(0,8.88,31.51,5.4,.54,1.27,shade,.18)
        for i in range(-6,7):box(i*.4,8.88,31.5,.074,.69,1.32,foam)
    post(0,17,14.07,.45,1.17,mist)
    oval(0,17,15.85,1.24,1.24,1.39,white,12)
    post(0,-11,12.63,.201,7,steel)
    rod((0,-11,18),(0,-13,17.22),.08,ash)
    with moving('Maple colours',(0,-13,17.22),'z',28,3):
        for i in range(12):
            def pt(j,z):return (.19*sin(.79*j),-13-j*.26,17.22-.03*j-z)
            q=[pt(i,0),pt(i,1.56),pt(i+1,1.56),pt(i+1,0)]
            for s in sides:add(q[::s],maple if i<3 or i>=9 else white)
        for s in sides:
            def leaf(x,z):
                y=6+x
                return (.19*sin(.79*y)+.065*s,-13-y*.26,16.26-.03*x+z)
            outline=[(0,.65),(.53,.32),(.9,.41),(.73,.04),(1.56,.29),(1.61,.12),
                     (2.24,.16),(1.98,-.08),(2.26,-.13),(1.29,-.37),(1.39,-.46),
                     (.12,-.4),(.12,-.61),(0,-.61)]
            for d in sides:
                for (x,z),(u,w) in zip(outline,outline[1:]):
                    add([leaf(0,0),leaf(d*x,z),leaf(d*u,w)][::s*d],maple)

if __name__=='__main__':
    begin('annapolis',113.1)
    shell()
    hangar()
    aircraft()
    profile()
    bake(base)
    soft_patch(base,0,-34,6.441,2.86,5.1,'192f37',pad)
    print('Corners',len(base.v))
    finish((0,-34,9))
