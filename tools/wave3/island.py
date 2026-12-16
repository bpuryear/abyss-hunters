"""Island class, HMS Jersey P295. Approximate 1987 exterior in metres.
The boat drill and deck arrangement are artistic interpretations.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

sea='39585b'
mist='aab6bc'
rope='ceb48a'
fire='ef5423'
glyphs={
    'P':['00 08 38 47 45 34 04'],
    '2':['07 18 38 47 45 00 40'],
    '9':['01 10 30 41 47 38 18 07 05 14 44'],
    '5':['48 08 04 15 35 44 41 30 10 01'],
    'J':['08 48','38 31 20 10 01'],
    'E':['48 08 00 40','04 34'],
    'R':['00 08 38 47 45 34 04','14 40'],
    'S':['47 38 18 07 05 14 34 43 41 30 10 01'],
    'Y':['08 24 48','24 20']
}

def legend(word,scale,project,c):
    for k,ch in enumerate(word):
        for path in glyphs[ch]:
            pts=[V(((k-(len(word)-1)/2)*6+int(x)-2,int(y)-4)) for x,y in path.split()]
            for p,q in zip(pts,pts[1:]):
                d=(q-p).normalized()*.415
                n=V((-d.y,d.x))
                add([project(*(a*scale)) for a in (p-d-n,q+d-n,q+d+n,p-d+n)],c)

def hull_lines():
    prev=None
    for y,w,m,h in [
        (-29.775,2.45,1.47,3),(-29.4,3.34,2.19,3),(-28,4.28,3.12,3),
        (-25,4.97,4.17,3),(-20,5.49,5.13,3),(-15,5.675,5.61,3),
        (-10,5.675,5.675,3),(-5,5.675,5.675,3),(0,5.675,5.675,3),
        (5,5.675,5.675,3),(10,5.65,5.53,3),(14,5.52,5.09,3.1),
        (17,5.25,4.49,3.31),(22,4.21,3.02,3.92),(25,3.09,1.96,4.45),
        (27,2.04,1.18,4.88),(28.5,1,.53,5.25),(29.775,.07,.04,5.6)]:
        bow=max(0,y/29.775)**4
        stern=max(0,-y/29.775)**9
        l=y-3*bow+1.3*stern
        d=3.45-2.68*stern-1.7*bow
        side=[(w,y,h),(w,y,h-.16),(m,l,.42),(m,l,-.3),
              (.94*m,l+stern,-.6*d),(.77*m,l+2*stern,-.89*d),(.41*m,l+3*stern,-d)]
        frame=side+[(-x,a,z) for x,a,z in side[::-1]]
        if prev:
            tones=[pale,mist,black,'a54e40',red,'723533']
            join(prev,frame,[sea]+tones+['602e33']+tones[::-1])
            for s in sides:
                def point(u,v,e=.04):
                    a=V(prev[1]).lerp(V(frame[1]),u)
                    b=V(prev[2]).lerp(V(frame[2]),u)
                    x,t,z=a.lerp(b,v)
                    return (s*(x+e),t,z)
                if y==22:
                    legend('P295',.178,lambda u,v: point(.51+s*u/5.05,.47-v/3.1,.106),ink)
                if y==27:
                    for i in range(5):
                        u=.33+i*.06
                        add([point(u+a,b,.049) for a,b in [(0,.34),(.025,random.uniform(.52,.81)),(.068,.34)]][::s],random.choice(['998277','ab8a71','a29381']))
                    for r,c in [(.25,shade),(.177,ink)]:
                        add([point(.46+r*cos(i*pi/6),.26+.53*r*sin(i*pi/6),.14-r*.33) for i in range(12)][::s],c)
                if -28<y<=17:
                    u=.025
                    add([point(u+a,b) for a,b in [(0,.002),(0,.09),(.95,.09),(.95,.002)]][::s],deck)
                    add([point(u+a,b) for a,b in [(0,.11),(.014,random.uniform(.19,.42)),(.03,.11)]][::s],random.choice(['938578','a58672','968678']))
                x,t,z=prev[0]
                a=(s*x,t,z)
                b=(s*w,y,h)
                if y not in (-20,-15):
                    height=.8 if y<0 else 1.03
                    A=(s*x,t,z+height)
                    B=(s*w,y,h+height)
                    wall=[a,b,B,A][::s]
                    add(wall,mist)
                    add([(u-.065*s,v,r) for u,v,r in wall[::-1]],steel)
                    rod(A,B,.065,pale,4)
                    rod((s*(x-.27),t,z),A,.065,shade,4)
                else:
                    rail(a,b)
        else:add(frame[::-1],steel)
        prev=frame
    add(frame,steel)
    rail((-2.45,-29.775,3),(2.45,-29.775,3))
    legend('JERSEY',.077,lambda u,v:(u,-29.799,2.16+v),white)

def bridge():
    for y,l,w,z in [(-1,22,8.6,3),(3.5,12,7.65,5.53)]:
        box(0,y,z,w,l,2.34,mist,.56)
        box(0,y,z+2.34,w+.72,l+.54,.19,pale,.63,sea)
        for s in sides:
            x=w*s/2
            for j in range(1,int(l)-1,2):
                a=y+l/2-j-.46
                if j in (5,15):
                    box(x,a,z+.11,.12,.98,2.03,shade)
                    box(x+.07*s,a,z+.21,.11,.81,1.82,pale)
                    box(x+.14*s,a+.15,z+1,.06,.28,.07,black)
                rod((x,a,z+1.54),(x+.16*s,a,z+1.54),.255,steel,6)
                rod((x+.16*s,a,z+1.54),(x+.18*s,a,z+1.54),.194,ink,6)
        for j in range(-3,4):
            box(j*.94,y+l/2,z+1.24,.63,.09,.58,glass)
    box(0,6.3,8.06,10.78,5.8,.19,mist,.47,sea)
    box(0,6.3,8.25,7.51,5.64,1.08,mist,.98)
    box(0,6.3,9.33,7.51,5.64,1.12,'173649',.98,dy=.24,t=1.05)
    box(0,6.54,10.45,8.45,6.34,.21,pale,1.12,sea)
    for i in range(-3,4):
        x=i*.93
        rod((x,9.12,9.31),(x*1.05,9.51,10.48),.065,pale,4)
        if i<3:box(x+.46,9.454,10.09,.77,.075,.19,'588395',dy=.066)
    rail((-3,9.57,10.66),(3,9.57,10.66))
    for s in sides:
        rail((4.13*s,4.58,10.66),(4.13*s,8.35,10.66))
        for a in (4.47,5.39,6.3,7.21,8.14):
            rod((s*3.77,a,9.31),(s*3.96,a+.24,10.49),.072,pale,4)
        rod((s*3.28,8.65,9.31),(s*3.43,9,10.49),.071,pale,4)
        box(s*5.24,6.28,8.25,.23,4.93,1.02,mist)
        box(s*4.19,8.74,8.25,2.25,.19,1.02,mist)
        box(s*5.3,7.2,9.27,.3,.64,.26,fire if s<0 else '39b98e')
        rod((s*3.61,7,5.54),(s*5.24,7,8.1),.16,steel,4)
        rail((s*4.49,-4,5.53),(s*4.49,9.4,5.53))
        for y in (-2.94,-1.52):
            rod((s*3.44,y,6.12),(s*4.82,y,6.12),.44,white,8)
            for a in (3.66,4.56):
                rod((s*a,y,6.12),(s*(a+.08),y,6.12),.46,shade,8)

def skyline():
    box(0,-5.45,5.53,3.46,4.12,4.64,mist,.62,dy=-.54,t=.89)
    box(0,-5.99,10.17,3.09,3.68,1.24,pale,.56,ink,dy=-.14,t=.97)
    for s in sides:
        post(s*.67,-6.21,11.41,.54,.31,black,10)
        post(s*.67,-6.21,11.72,.46,.02,'0d171e',10)
        box(s*1.7,-5.53,6.33,.15,2.31,1.69,black)
        for j in range(6):box(s*1.81,-5.53,6.41+j*.26,.18,2.37,.09,steel)
    # Raked open mast, paired yards and stays.
    def joint(i,j,k):
        r=1.31-.236*k
        return (i*r,1.71+j*r-k*.25,8.06+k*1.86)
    for s in sides:
        for t in sides:
            rod(joint(s,t,0),joint(s,t,5),.125,steel,5,.6)
            for k in range(5):
                rod(joint(s,t,k),joint(t,-s,k+1),.062,ash,4)
                rod(joint(s,t,k),joint(t,-s,k),.052,steel,4)
        rod(joint(s,-1,4),(s*4.45,-11.7,5.54),.026,deck,3)
    for k,w in [(2,4.16),(4,3.14),(5,1.13)]:
        _,a,z=joint(0,0,k)
        box(0,a,z,w*2,.71,.17,steel)
        for s in sides:
            rod((0,a,z-1.27),(w*s,a,z),.068,steel)
            post(w*s,a,z,.047,1.51,black,4)
    post(0,a,z,.129,3.3,black,6,.49)
    post(0,a,z+3.3,.145,.18,white)

def outfit():
    for s in sides:
        for x,y,z in [(3.56,16,3.19),(2.21,24,4.12),(3,-26,3)]:
            box(s*x,y,z-.13,1,1.69,.33,steel)
            for a in (-.42,.42):
                post(s*x,y+a,z+.2,.19,.56,black,5)
                post(s*x,y+a,z+.76,.25,.1,steel,6)
        x=s*1.2
        post(x,20,3.45,.52,.36,steel)
        post(x,20,3.81,.38,.49,black)
        post(x,20,4.3,.45,.14,pale)
        rod((x,20,3.83),(s*1.55,26,4.7),.089,black)
        for a in (2.96,3.78):
            rod((a*s,-17.44,3),(a*s,-17.44,6.23),.059,pale,4)
        for j in range(9):box(s*3.37,-17.44,3.26+j*.262,.84,.16,.079,steel)
        for x,y,z in [(5.54,2.45,8.77),(4.53,-14.41,6.12)]:
            def pt(i):return (x*s,y+.39*cos(i*pi/6),z+.39*sin(i*pi/6))
            for j in range(12):rod(pt(j),pt(j+1),.089,white if j%3==0 else fire,4)
        box(s*5.39,2.47,8.25,.051,1.26,1.02,fire)
        box(s*4.27,-15.49,5.53,.21,3.46,.83,mist)
        for a in (-15.74,-14.37):
            post(s*3.57,a,5.53,.38,1.23,white)
            post(s*3.57,a,6.13,.395,.097,shade)
        stripe(s*2.69,5.1,3.02,s*2.69,9.81,.086,white)
    box(0,7.45,3,5.01,4.7,1.53,steel,.39)
    box(0,7.45,4.53,6.22,5.17,.18,pale,.57,sea)
    for s in sides:rail((s*3,5.02,4.71),(s*3,9.72,4.71))
    rail((-2.51,9.96,4.71),(2.51,9.96,4.71))
    box(0,7.45,4.71,2.57,2.73,.71,'737f79',.56,t=.74)
    for j in (-1,1):box(0,7.45+j*.58,4.71,2.58,.096,.72,rope,t=.74)
    post(0,28.7,5.25,.056,4.21,pale,5)
    post(0,-28.81,3,.071,4.71,steel)
    for s in sides:
        for j,(x,y,w,h,c) in enumerate([(0,0,1,1,white),(.44,0,.1,1,'bd2925'),(0,.44,1,.12,'bd2925'),
                                         (0,.56,.44,.44,'1c395b'),(.19,.56,.06,.44,white),(0,.73,.44,.09,white)]):
            add([(s*j*.008,-28.81-1.92*u,6.55+v-.21*u) for u,v in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]][::s],c)

def drill():
    # Paired sliding arms carry the tender abeam. A second winch
    # handles the line on the other side of the working deck.
    y=-21.26
    for a in (y-1.83,y+1.83):
        box(.18,a,3,.44,.5,4.22,steel)
        box(2.62,a,7.12,5.36,.46,.41,mist)
        for t in sides:
            rod((.18,a+.2*t,5.43),(1.74,a+.28*t,7.27),.084,ash,4)
            box(4.95,a+t*.19,6.84,.53,.083,.42,steel)
        box(5.1,a,7.11,.29,.51,.44,black)
        box(3.16,a,3,2.27,.36,.44,shade)
        box(3.16,a,3.44,1.72,.31,.12,rope)
    for a in (y-3.14,y+3.14):
        stripe(1.26,a,3.015,4.91,a,.113,gold)
    x=3.16
    with moving('Sliding davits and tender',(x,y,5),'tx',3.45,12):
        for a in (y-1.83,y+1.83):
            box(x-1.19,a,6.85,2.91,.29,.31,gold)
            box(x,a,6.59,.31,.23,.27,shade)
            for s in sides:
                rod((x,a,6.64),(x+.95*s,a,4.99),.036,rope,4)
        first=len(base.v)
        loft([ring(x,y,3.71,.91,4.41,.36),ring(x,y,4.36,1.88,5.32,.71)],ink,deck)
        rim=ring(x,y,4.56,1.91,5.4,.64)
        for i,p in enumerate(rim):
            rod(rim[i-1],p,.25,fire,8)
            a,b=V(rim[i-1]),V(p)
            rod(a.lerp(b,.44),a.lerp(b,.56),.26,black,8)
            rod(a+V((0,0,.25)),b+V((0,0,.25)),.032,rope,4)
        for a in (-1.38,-.5,1.29):
            box(x,y+a,4.39,1.63,.35,.19,steel)
        box(x,y+.49,4.36,.77,.66,.73,mist,.11)
        box(x,y+.6,5.09,.73,.31,.32,glass,dy=-.12)
        box(x,y-2.68,4.28,.63,.56,.86,black,.11)
        box(x,y-2.68,5.14,.67,.61,.092,ash,.13)
        for i in range(first,len(base.v)):
            u,v,z=base.v[i]
            base.v[i]=(u,v,z+.43)
        bake(base,.68)
    for a in (-3.98,-1.9):
        box(a,y,3,.31,1.82,1.13,steel,t=.62)
        rod((a-.31,y,4.1),(a+.31,y,4.1),.18,shade,8)
    with moving('Hawser reel',(-2.94,y,4.1),'x',360,6):
        rod((-3.73,y,4.1),(-2.15,y,4.1),.58,rope,12)
        for a in (-3.73,-2.23):
            rod((a,y,4.1),(a+.08,y,4.1),.82,deck,12)
            for j in range(5):
                u=j*tau/5
                rod((a+.04,y,4.1),(a+.04,y+.72*cos(u),4.1+.72*sin(u)),.071,gold,4)
        for i in range(8):
            a=-3.6+i*.184
            rod((a,y,4.1),(a+.045,y,4.1),.595,'977854',10)
        bake(base,.53)

begin('island',59.55)
bridge()
skyline()
for i,(x,y,z) in enumerate(base.v):
    base.v[i]=(x,y-5,z)
hull_lines()
outfit()
drill()
bake(base,1.69)
finish((4.78,-21.26,5.23))
