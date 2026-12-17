"""Norrköping, 1987 study. A watch change on the after deck."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

D=1.69
birch='afc2bb'
spruce='486057'
mist='83999a'
rock='586971'
tar='32454b'
pine='455552'
hemp='c9ac77'
amber='ffb735'
safety='f55a26'
blue='1c354d'

def skin():
    prev=None
    for y,w,m,z in [
        (-21.8,2.84,2.56,D),(-20,3.07,2.9,D),(-16,3.27,3.1,D),
        (-12,3.42,3.28,D),(-8,3.53,3.43,D),(-4,3.55,3.49,D),
        (0,3.55,3.5,D),(4,3.52,3.39,D),(8,3.41,3.13,D),
        (12,3.12,2.73,1.88),(15,2.64,2.17,2.12),(18,1.84,1.31,2.55),
        (20,.98,.58,2.96),(21.8,.035,.017,3.35)]:
        a=max(0,y/21.8)**4
        b=max(0,-y/21.8)**4
        u=y-2.29*a
        d=1.56-.51*b-.48*a
        half=[(w,y,z),(.999*w,y,z-.105),(m,u,.41),(m,u,.267),
              (m*.978,u,-.18),(m*.918,u,-.53*d),(m*.59,u-a,-.79*d),(.17*m,u-1.1*a,-d)]
        row=half+[(-x,l,h) for x,l,h in reversed(half)]
        if prev:
            c=[birch,mist,rock,black,'a34c3d','873c31','753831']
            join(prev,row,[pine]+c+['652a2c']+c[::-1])
            for s in sides:
                def point(t,k,offset=.021):
                    p=V(prev[1]).lerp(V(prev[2]),k)
                    q=V(row[1]).lerp(V(row[2]),k)
                    x,l,h=p.lerp(q,t)
                    return s*(x+offset),l,h
                def paint(path,color,offset):
                    add([point(t,k,offset) for t,k in path][::s],color)
                # Jagged bands of skerry colours, interrupted by scuppers and rust.
                if y<=15:
                    if y in (-16,-8,4,12):
                        paint([(0,0),(.28,1),(.97,1),(.63,0)],spruce,.035)
                        paint([(.27,0),(.59,.57),(.8,.56),(.64,0)],tar,.053)
                    else:
                        paint([(.13,0),(.47,.76),(.92,0)],rock,.038)
                        paint([(.71,1),(1,1),(1,.21)],pine,.042)
                    for t in (.18,.71):
                        paint([(t,.044),(t,.151),(t+.101,.151),(t+.101,.044)],black,.067)
                        for j in range(4):
                            i=t+random.random()*.085
                            paint([(i,.151),(i,random.uniform(.23,.91)),(i+.016,.151)],
                                  random.choice(('926a54','716a5a','736863')),.08)
                if y==20:
                    for r,c,e in [(.162,birch,.057),(.115,ink,.074)]:
                        paint([(.37+r*cos(i*pi/6),.33-r*.77*sin(i*pi/6)) for i in range(12)],c,e)
                p=(s*prev[0][0],*prev[0][1:])
                sheer_rail(p,(s*w,y,z),.42 if y<=-12 else .73)
                rod(point(0,.005),point(1,.005),.052,tar,5)
                rod(point(0,1),point(1,1),.04,ash,4)
        else:
            add(row[::-1],rock)
            rail((-w,y,z),(w,y,z),.45)
        prev=row
    add(row,mist)

def cabin():
    box(0,-.84,D,4.68,17.62,1.54,mist,.94,pine)
    box(0,3.91,3.23,4.56,7.93,1.14,spruce,.83)
    box(0,3.91,4.37,4.68,8.07,.18,birch,.88)
    box(0,3.91,4.55,4.53,7.91,.89,glass,.83,dy=.31)
    box(0,4.22,5.44,4.92,8.39,.19,birch,.94,pine)
    for i in range(-3,4):
        x=.483*i
        box(x,7.87,4.55,.066,.1,.89,birch,dy=.31)
        if i<3:
            box(x+.241,8.114,5.18,.417,.056,.26,'416477',dy=.09)
            rod((x+.13,7.946,4.62),(x+.35,8.226,5.4),.019,ink,4)
    for s in sides:
        for j in range(8):
            box(s*2.272,.79+.89*j,4.55,.094,.076,.89,birch,dy=.31)
        box(s*1.865,7.46,4.55,.089,.11,.89,birch,dy=.31)
        box(s*2.49,2.14,3.18,1.36,4.06,.16,steel,.21,pine)
        box(s*2.71,4.05,3.34,.87,.2,1.15,rock,dy=.18)
        box(s*3.08,3.16,3.34,.146,1.99,1.15,rock,dy=.18)
        box(s*3.2,3.86,3.98,.12,.52,.32,red if s<0 else '268f76')
        rail((s*3.1,.24,3.34),(s*3.1,2.22,3.34),.87)
        for y in (-6.61,-.87,5.56):
            box(2.369*s,y,D+.08,.11,.84,1.38,tar)
            box(2.422*s,y,D+.135,.082,.706,1.28,birch)
            box(2.465*s,y,D+1.01,.061,.36,.281,ink)
            box(2.51*s,y+.19,D+.68,.083,.19,.061,black)
        for y in (-4.13,1.41):
            box(s*2.367,y,D+.39,.11,2.61,.9,tar)
            for j in range(6):
                box(s*2.44,y,D+.44+j*.151,.12,2.55,.046,steel)
        for j in range(4):
            y=4.56+.71*j
            rod((s*2.27,y,3.88),(s*2.325,y,3.88),.166,birch,10)
            rod((s*2.325,y,3.88),(s*2.34,y,3.88),.117,ink,10)
        for y in (-8,-1.92):
            def rim(i):return (s*2.49,y+.274*cos(i*pi/8),2.61+.274*sin(i*pi/8))
            box(s*2.404,y,2.81,.16,.38,.12,shade)
            for i in range(16):
                rod(rim(i),rim(i+1),.072,white if i%4==0 else safety)
        rod((2*s,.71,5.63),(2.84*s,-2.82,11.53),.041,ink,5,.35)
        post(s*1.67,6.4,5.63,.045,1.51,steel)
    box(0,-4.78,3.23,2.82,4.94,1.87,rock,.41,dy=-.65,t=.84)
    box(0,-5.43,5.1,2.49,4.26,.46,tar,.39,ink,dy=-.163)
    for s in sides:
        for j in range(3):
            post(s*.56,-6.79+j*1.15,5.56,.482,.116,black,10)
            post(s*.56,-6.79+j*1.15,5.676,.393,.012,'111821',10)
        for j in range(8):
            box(1.38*s,-4.69-j*.052,3.47+j*.166,.166,3.34,.063,shade)
        for y in (-3.69,-5.96):
            x=s*1.929
            box(x,y,3.23,.72,1.9,.23,deck)
            rod((x,y-.91,3.8),(x,y+.91,3.8),.391,white,10)
            for j in sides:
                rod((x,y+j*.49,3.8),(x,y+j*.58,3.8),.417,shade,10)

def rigging():
    # Tapered diamond framing carries a rounded white cap.
    def corner(s,j,k):
        f=k/6
        return s*(1.25-.91*f),-1.16-1.38*f+j*(1.12-.75*f),3.23+8.84*f
    for s in sides:
        for j in sides:
            rod(corner(s,j,0),corner(s,j,6),.094,rock,6,.67)
            for k in range(6):
                rod(corner(s,j,k),corner(-s,j,k+1),.041,mist,4)
                rod(corner(s,j,k),corner(s,-j,k+1),.046,steel,4)
                rod(corner(s,j,k+1),corner(-s,j,k+1),.052,birch,4)
        for w,y,z in ((3.06,-2.04,8.86),(2.04,-2.34,10.55)):
            rod((0,y,z),(s*w,y,z),.077,rock)
            rod((s*.52,y,z-.87),(s*w*.86,y,z),.055,birch,4)
            post(s*w,y,z,.049,.52,shade)
            post(s*w,y,z+.52,.092,.177,white)
        rod((s*3.06,-2.04,8.86),(s*2.15,-7.45,3.23),.021,hemp,3)
        rod((s*3.06,-2.04,8.86),(s*2.06,2.41,5.63),.021,hemp,3)
    post(0,-1.98,3.23,.157,8.84,rock,8)
    box(0,-2.54,12.01,1.68,1.65,.163,birch,.35)
    post(0,-2.54,12.173,.671,.34,tar,12)
    oval(0,-2.54,12.98,.964,.964,.883,'d4dcd2',14)
    post(0,-2.54,12.881,.966,.088,steel,16)
    box(0,-.41,7.41,1.7,3.58,.16,birch,.38)
    post(0,.71,7.57,.271,.37,mist)
    with moving('Harbour sweep',(0,.71,7.89),'z',360,4):
        post(0,.71,7.886,.176,.22,tar)
        box(0,.71,8.106,2.79,.28,.226,white,.094)

def stores():
    for s in sides:
        # Loose folds at the feet of two raked sailcloth covers.
        x=s*1.46
        box(x,-12.26,D,2.23,5.44,.86,rock,.25,tar)
        def fold(y,z,r):
            return [(x+i*r,y,h) for i,h in [(1,2.52),(.95,z-.29),(.7,z),(-.7,z),(-.95,z-.29),(-1,2.52)]]
        rows=[fold(-14.96+j*.89,2.98+j*.239,1.066+.044*(j%2)) for j in range(7)]
        add(rows[0],spruce)
        add(rows[-1][::-1],spruce)
        for a,b in zip(rows,rows[1:]):
            join(a,b,[tar,spruce,'62766b','768779','596e63',spruce])
        for i in (1,3,5):
            r=rows[i]
            for a,b in zip(r,r[1:]):
                rod(a,b,.05,hemp,4)
        for x,y,z in [(2.3,-20.33,D),(2.63,-15.63,D),(2.75,8.84,1.74),(1.3,17.61,2.5)]:
            box(x*s,y,z-.12,.45,.97,.24,rock)
            for j in sides:
                post(x*s,y+j*.231,z+.12,.102,.244,black)
                post(x*s,y+j*.231,z+.364,.139,.056,steel)
        for j in sides:
            x=-1.47+j*.556
            box(x,-17.34,D,.18,1.44,.87,steel,t=.38)
            rod((x,-17.34,2.46),(x+j*.11,-17.34,2.46),.69,rock,14)
            rod((x,-17.34,2.46),(x+j*.15,-17.34,2.46),.126,black,8)
    rod((-2.03,-17.34,2.46),(-.91,-17.34,2.46),.506,hemp,14)
    for j in range(10):
        x=-1.97+.105*j
        rod((x,-17.34,2.46),(x+.057,-17.34,2.46),.519,'9e764d',12)
    for j in range(5):
        circle(-1.44,-19.47,D+.013,.26+j*.065,.06,hemp)
    box(0,12.13,1.74,3.41,4.68,.74,rock,.86,tar)
    box(0,12.13,2.48,3.23,4.52,1.48,'697e70',.76,'839483',dy=.33,t=.69)
    for s in sides:
        y=12.46+s*.76
        box(0,y,3.96,2.23,.097,.029,hemp)
        for j in sides:
            rod((j*1.11,y,3.96),(j*1.64,y,2.46),.045,hemp,4)
    post(0,16.55,2.21,.476,.45,rock,10)
    post(0,16.55,2.66,.323,.36,black,10)
    post(0,16.55,3.02,.406,.062,birch,10)
    post(0,21.23,3.12,.037,1.41,ash)

def watch():
    x,y,z=.84,-17.45,2.39
    box(x,y,D,1.61,1.61,.57,rock,.117,ink)
    for s in sides:
        box(x+s*.729,y,2.26,.12,1.45,.102,birch)
        box(x,y+s*.701,2.26,3.32,.16,.139,tar)
        box(x,y+s*.701,2.399,3.32,.093,.026,steel)
        for j in sides:
            box(x+j*1.614,y+s*.701,2.425,.097,.17,.132,amber)
        for i in range(12):
            v=y-1.19+.204*i
            stripe(x+s*1.721,v,D+.016,x+s*1.88,v+.119,.078,amber)
        for i in range(55):
            v=y+random.uniform(-1.47,1.43)
            u=x+s*random.uniform(.41,1.76)
            stripe(u,v,D+.009,u+.04,v+.129,.028,random.choice(('706950','68796c','2e4144')))
        with moving('Port slider' if s<0 else 'Starboard slider',(x,y,z),'tx',s*.84,12):
            u=x+s*.359
            box(u,y,z,.702,1.59,.119,'24635f',.039,'44827a')
            for j in range(5):
                v=y-.54+.27*j
                box(u,v,z+.119,.533,.041,.028,birch)
            box(x+s*.064,y,z+.119,.073,1.46,.022,amber)
            for j in sides:
                post(u+s*.224,y+j*.164,z+.119,.031,.12,tar)
            rod((u+s*.224,y-.164,z+.239),(u+s*.224,y+.164,z+.239),.037,white)
    # Head reaches the lip once the two runners are clear. The lower body
    # stays inside the trunk throughout the climb.
    def p(a,b,h):
        return x+.8*a+.6*b,y+.6*a-.8*b,h-.19
    with moving('Morning watch',(x,y,1.61),'tz',1.35,12):
        post(*p(0,0,.64),.176,.718,blue,10,1.08)
        post(*p(0,0,1.31),.188,.42,safety,10,1.31)
        post(*p(0,0,1.45),.215,.061,white,10,1.05)
        post(*p(0,0,1.724),.238,.113,safety,10,.69)
        post(*p(0,0,1.799),.157,.103,blue,10)
        oval(*p(0,.033,1.999),.158,.151,.197,'d79369',12)
        oval(*p(0,.145,1.932),.117,.062,.078,'7b4b36',10)
        oval(*p(0,.183,1.989),.041,.04,.038,'eaa078',7)
        post(*p(0,.035,2.056),.177,.105,amber,12)
        oval(*p(0,.035,2.152),.167,.167,.116,amber,12)
        oval(*p(0,.035,2.27),.058,.058,.052,safety,8)
        for s in sides:
            oval(*p(s*.071,.153,2.032),.078,.051,.042,ink,9)
            rod(p(s*.19,0,1.696),p(s*.271,.13,1.444),.092,blue,8)
            rod(p(s*.271,.13,1.444),p(s*.162,.327,1.641),.087,blue,8)
            rod(p(s*.208,.246,1.56),p(s*.187,.28,1.59),.092,amber,8)
            oval(*p(s*.124,.331,1.653),.084,.082,.082,hemp,8)
        post(*p(0,.343,1.573),.089,.19,white,10)
        post(*p(0,.343,1.763),.091,.019,blue,10)
        post(*p(0,.343,1.782),.078,.004,'592e1f',10)


begin('norrkoping',43.6)
for build in (skin,cabin,rigging,stores,watch):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f),sum(len(f)-2 for part in parts for f in part[-2]))
bake(base,1.43)
finish((.84,-17.45,2.81))
