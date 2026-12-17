"""Västergötland, pre-extension study. Imagined homecoming in cold weather."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from deck_paint import bake

begin('vastergotland',48.5)
smooth=[]
keel,tar,slate,grey,rim,ivory='141e24','1c292e','303f44','465657','839591','dfdfca'
Z,D,H=-2.55,.99,5.26


def skin(rows,paint):
    # Leave the caps sharp. Paint changes on the skin share vertex normals.
    n=len(rows[0])
    start=len(base.v)
    for j,row in enumerate(rows):
        base.v.extend(row)
        if not j:continue
        for i in range(n):
            a,b=start+i,start+(i+1)%n
            smooth.append(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c=paint(i,j)
            base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
        start+=n
    add(rows[0][::-1],tar)
    add(rows[-1],slate)


def hull():
    stations=[(-22.9,.29),(-22,.43),(-21,.67),(-19,1.23),(-17,1.82),
              (-15,2.33),(-13,2.71),(-11,2.95),(-9,3.03)]
    stations.extend((y,3.05) for y in range(-7,16,2))
    stations.extend([(17,3.02),(18.5,2.96),(20,2.84),(21,2.71),(22,2.51),
                     (23,2.12),(23.6,1.64),(24,1.107),(24.18,.61),(24.25,.048)])
    rows=[]
    for y,r in stations:
        a=acos(2.61/max(r,2.71))
        b=acos(2.34/max(r,2.71))
        angles=[a*i/10 for i in range(11)]+[a+.014]+[b+(pi-b)*i/24 for i in range(25)]
        angles[min(range(12,36),key=lambda k:abs(angles[k]-pi/2))]=pi/2
        half=[(r*sin(t),y,Z+r*cos(t)) for t in angles]
        rows.append(half+[(-x,y,z) for x,y,z in half[-2:0:-1]])
    def colour(i,j):
        k=min(i,71-i)
        if min(stations[j][1],stations[j-1][1])<2.71:return tar
        if k<10:return random.choice(['2b383c','29363a','2a383d'])
        if k==10:return '667064'
        if k==11:return keel
        return ['253337','202d33','1c292f'][(k-12)//8]
    skin(rows,colour)
    # Draft ticks follow the actual bilinear patches at each end.
    for y in (-11,17):
        j=next(j for j,p in enumerate(stations) if p[0]==y)
        for s in sides:
            for k in range(5,13):
                def point(u,v):
                    def along(row):return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z=along(rows[j]).lerp(along(rows[j+1]),v)
                    return s*(x+.009),y,z+.008
                top=.44 if k%2 else .48
                add([point(.13,.37),point(.53,.37),point(.53,top),point(.13,top)][::s],ivory)


def tail():
    for i in range(4):
        a=pi/4+i*pi/2
        def section(r,y,l,w):
            return [(r*cos(a)-w*cos(t)*sin(a),y+l*sin(t),Z+r*sin(a)+w*cos(t)*cos(a))
                    for t in [-tau*j/24 for j in range(24)]]
        skin([section(*p) for p in [(.36,-20.05,2.19,.27),(1.45,-20.32,1.86,.185),
             (3.81,-20.92,1.04,.087),(3.93,-20.95,.96,.076)]],
             lambda i,j:grey if j==3 else slate)
    rod((0,-22.88,Z),(0,-24.25,Z),.32,'886441',24,.38)
    for i in range(7):
        a=tau*i/7
        def leaf(r,u,w):
            return [(r*cos(a)-(u+w*cos(t))*sin(a),-23.54+.057*sin(t)+.44*w*cos(t),
                     Z+r*sin(a)+(u+w*cos(t))*cos(a)) for t in [-tau*j/14 for j in range(14)]]
        loft([leaf(*p) for p in [(.21,0,.103),(.67,.025,.253),(1.14,.228,.301),
                                 (1.42,.54,.247),(1.43,.83,.137),(1.38,.98,.025)]],'a47951')


def walk():
    last=None
    for y,w,z in [(-17,.19,-.68),(-15,.59,.08),(-13,.87,.63),(-11,1.01,.898)]+[
                  (y,1.06,D) for y in range(-9,18,2)]+[(19,1.03,.89),(21,.95,.64),
                  (22,.81,.411),(23,.56,-.038),(23.6,.22,-.81)]:
        half=[(.84*w,y,z),(.967*w,y,z-.046),(w,y,z-.125),(w,y,z-.34),
              (1.12*w,y,z-.593),(1.34*w,y,z-.985)]
        row=half+[(-x,y,z) for x,y,z in reversed(half)]
        if last:join(last,row,[grey,grey,slate,tar,slate,slate,keel,slate,slate,tar,slate,grey])
        else:add(row[::-1],tar)
        last=row
        if not -9<y<=17:continue
        for s in sides:
            x=s*.786
            stripe(x,y-2,D+.006,x,y,.026,'aeb3a3')
            for k in range(3):
                x=s*(.126+k*.25)
                stripe(x,y-1.991,D+.004,x,y-.009,.24,random.choice(['394747','354445','39494a']))
            for k in range(5):
                v=y-.21-k*.395
                box(1.06*s,v,D-.304,.014,.293,.117,'0f191e',.005)
                box(1.06*s,v,D-.187,.023,.303,.013,grey)
    add(last,slate)
    for y in (-5.9,11.35,15.4):
        circle(0,y,D+.01,.543,.045,'dabe7d')
        for i,(r,c) in enumerate([(.499,keel),(.45,rim),(.421,slate)]):
            post(0,y,D+.012+.028*i,r,.028,c,36)
        for i in range(12):
            a=tau*i/12
            post(.37*cos(a),y+.37*sin(a),D+.096,.019,.02,rim,6)
        for s in sides:post(0,y+.085*s,D+.096,.018,.056,tar)
        rod((0,y-.119,D+.152),(0,y+.119,D+.152),.022,rim)
    for y in (-8,13.4):
        for s in sides:
            x=s*.49
            box(x,y,D+.009,.37,.712,.049,tar,.052)
            for t in sides:
                post(x,y+t*.159,D+.058,.096,.162,slate,14,.82)
                post(x,y+t*.159,D+.22,.109,.035,grey,14)


def sail():
    def section(z,y,l,w):
        return [(w*cos(t)*(1+.276*sin(t)),y+l*sin(t),z) for t in [tau*i/64 for i in range(64)]]
    rows=[section(*p) for p in [(.287,3.4,5.86,1.54),(.89,3.53,5.34,1.21),
          (1.13,3.65,4.99,1.07),(1.49,3.76,4.74,.997),(2.97,3.94,4.46,.968),
          (4.52,4.12,4.18,.939),(5.05,4.17,4.07,.935),(5.22,4.18,4.025,.92),
          (H,4.18,3.96,.854)]]
    skin(rows,lambda i,j:[None,tar,'263337','2b393e',slate,'344347','2a363b',slate,grey][j])
    for s in sides:
        def point(i,j,u,v,d):
            def curve(row):return V(row[i%64]).lerp(V(row[(i+1)%64]),u)
            x,y,z=curve(rows[j]).lerp(curve(rows[j+1]),v)
            return s*(x+d),y,z
        for j,v in [(3,.24),(5,.85)]:
            for i in range(-10,10):
                def p(u,h,d=.007):return point(i,j,u,h,d)
                rod(p(0,v,.067),p(1,v,.067),.017,'64736e',6)
                rod(p(0,v,-.008),p(0,v,.067),.019,grey,6)
                for k in range(3):
                    u=random.uniform(.01,.13)
                    w=random.uniform(.026,.11)
                    b=v*random.uniform(.08,.74)
                    add([p(u,b),p(u+w*.53,b),p(u+w,v),p(u,v)][::s],
                        random.choice(['49504b','394746','233238','434946']))
        # A narrow rubbing strip along each short swept wing.
        def plane(x,y,l,w):
            return [(s*x,y+l*cos(t),3.46+w*sin(t)) for t in [s*tau*i/24 for i in range(24)]]
        skin([plane(*p) for p in [(.67,5.46,1.21,.184),(1.18,5.405,1.12,.151),
              (2.94,5.07,.686,.084),(3.047,5.043,.628,.075)]],
             lambda i,j:grey if j==3 else slate)
    for i in range(10,22,2):
        for d,c,m in [(.009,rim,.042),(.017,keel,.092),(.023,'527782',.153)]:
            def p(u,v):
                def edge(row):return V(row[i]).lerp(V(row[i+1]),u)
                x,y,z=edge(rows[5]).lerp(edge(rows[6]),v)
                return x*(1+d),y+d,z
            add([p(m,m),p(1-m,m),p(1-m,1-m),p(m,1-m)],c)
    for x,y,r,h in [(0,1.94,.127,.96),(.213,2.71,.107,2.25),(-.202,3.45,.096,1.66),(0,4.37,.079,2.98)]:
        post(x,y,H,r*1.53,.116,grey,16)
        post(x,y,H+.116,r,h,tar,14,.83)
        post(x,y,H+.116+h,.88*r,.085,rim,14)


def colours():
    # Swallowtails with a long central tongue.
    post(0,.741,H,.023,1.78,rim)
    oval(0,.741,H+1.79,.04,.04,.043,'b69c63')
    with moving('Three-tailed ensign',(0,.741,H+1.74),'z',27,3,.41):
        def cloth(i,j):
            inset=.195*min(j%5,5-j%5)
            u=.082*i-max(0,i-12)*inset/6
            return u*(.122*sin(u*6+j*.16)-.034),.741-u,H+1.74-.078*j-.061*u+.041*u*cos(u*6)
        for i in range(18):
            for j in range(10):
                c='f3bf39' if i in (5,6) or j in (4,5) else '14629b'
                for s in sides:
                    add([cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1)][::s],c)


def watch():
    # One person scans the quay. The other waves to the people ashore.
    navy,coat,skin,glove='152436','263f55','d1a07a','242d37'
    box(0,6.21,H,1.345,2.27,.082,grey,.331,keel)
    for y in (5.65,6.76):
        circle(0,y,H+.085,.412,.033,rim)
        post(0,y,H+.082,.388,.053,tar,32,1.04)
        post(0,y,H+.135,.366,.015,keel,32)
        oval(0,y,H+.181,.223,.165,.162,navy,16)

    def torso(p,c):
        oval(*p(0,0,.373),.247,.169,.281,coat,16)
        oval(*p(0,-.013,.514),.259,.166,.145,c,16)
        rod(p(0,0,.553),p(0,0,.692),.119,navy,16,.83)
        for s in sides:
            oval(*p(s*.118,.112,.451),.084,.081,.191,c)
            rod(p(s*.118,.113,.497),p(s*.118,.113,.536),.085,ivory,12)
            oval(*p(s*.088,.016,.747),.026,.031,.041,skin)
            oval(*p(s*.041,.105,.767),.013,.012,.01,navy)
        oval(*p(0,.022,.753),.099,.103,.132,skin,16)
        oval(*p(0,.122,.749),.016,.024,.023,skin)
        oval(*p(0,.008,.842),.119,.124,.083,navy,16)
        rod(p(0,.007,.804),p(0,.007,.842),.12,coat,16)
        oval(*p(0,.121,.824),.021,.011,.017,'e9b853')

    y=6.76
    def front(x,v,z):
        a=radians(-41)
        return x*cos(a)-v*sin(a),y+v*cos(a)+x*sin(a),H+z
    with moving('Looking along the quay',front(0,0,.224),'z',74,6):
        torso(front,'d7642d')
        for s in sides:
            x=s*.059
            rod(front(x,.125,.767),front(x,.349,.767),.047,tar,12,1.28)
            rod(front(x,.342,.767),front(x,.356,.767),.062,'546671',12)
            rod(front(x,.355,.767),front(x,.36,.767),.048,'568e9e',12)
            a,b,c=front(.207*s,0,.509),front(.265*s,.222,.389),front(.131*s,.222,.741)
            rod(a,b,.082,coat,10,.916)
            oval(*b,.077,.077,.077,coat)
            rod(b,c,.077,coat,10,.72)
            oval(*c,.055,.082,.062,glove,12)
        rod(front(-.056,.205,.767),front(.056,.205,.767),.021,grey,10)

    def aft(x,v,z):return x,5.65+v,H+z
    torso(aft,'eb9b2e')
    oval(*aft(0,.1,.801),.118,.094,.013,navy,14)
    rod(aft(-.201,0,.498),aft(-.295,.043,.283),.081,coat,12,.896)
    rod(aft(-.295,.043,.283),aft(-.177,.241,.249),.081,coat,12,.76)
    oval(*aft(-.177,.241,.249),.066,.071,.055,glove)
    elbow=aft(.447,.036,.51)
    rod(aft(.194,0,.512),elbow,.083,coat,12,.93)
    oval(*elbow,.085,.084,.083,coat)
    with moving('Homecoming wave',elbow,'y',-51,2,.23):
        def hand(d):return aft(.447+d*.438,.036,.51+d*.899)
        rod(elbow,hand(.293),.077,coat,12,.723)
        rod(hand(.211),hand(.247),.064,ivory,12,.968)
        rod(hand(.286),hand(.419),.053,glove,12,.963)
        oval(*hand(.419),.052,.052,.052,glove)
        oval(*aft(.553,.047,.849),.033,.036,.05,glove)


hull()
tail()
walk()
sail()
colours()
watch()
bake(base,.69)
finish((.089,6.183,H+.492),smooth)
