"""Akula K-284, a 1987 harbour impression. Paint and visiting gull imagined."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from deck_paint import bake

begin('akula',110.3)
smooth=[]
ink,wet,slate,steel,salt='101923','1c2630','303e49','65737c','d9ddcf'
Z,D=-3.2,3.94


def fair(rows,color):
    """Share normals through paint seams."""
    n=len(rows[0])
    for j,row in enumerate(rows):
        start=len(base.v)-n
        base.v.extend(row)
        if not j:continue
        for i in range(n):
            a=start+i
            b=start+(i+1)%n
            smooth.append(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c=color(i,j)
            base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
    add(rows[0][::-1],wet)
    add(rows[-1],slate)


def body():
    frames=[(-52,.64),(-50,.94),(-47,1.56),(-44,2.27),(-41,3.06),
            (-38,3.86),(-35,4.61),(-32,5.28),(-29,5.81),(-26,6.21),
            (-23,6.49),(-20,6.66),(-17,6.76),(-14,6.796)]
    frames+=[(y,6.8) for y in range(-12,31,2)]
    frames+=[(33,6.78),(36,6.71),(39,6.58),(42,6.39),(45,6.12),
             (47,5.88),(49,5.54),(51,5.02),(52,4.6),(53,4.03),
             (54,3.18),(54.5,2.49),(54.84,1.81),(55.06,1),(55.15,.12)]
    rows=[]
    for y,r in frames:
        a=acos(3.32/max(4.3,r))
        b=acos(2.74/max(4.3,r))
        t=[a*i/14 for i in range(14)]+[a,a+.014]+[b+(pi-b)*i/26 for i in range(27)]
        half=[(r*sin(q),y,Z+r*cos(q)) for q in t]
        rows.append(half+[(-x,y,z) for x,y,z in half[-2:0:-1]])
    def shade(i,j):
        k=min(i,83-i)
        if frames[j-1][1]<4.3 or frames[j][1]<4.3:return wet
        if k<14:return random.choice(['29353f','2a3540','2b3741'])
        if k==14:return '586564'
        if k==15:return ink
        return ['26333c','222c36','1d2731'][(k-16)//9]
    fair(rows,shade)
    for y in (-29,39,49):
        j=next(j for j,p in enumerate(frames) if p[0]==y)
        for s in sides:
            for k in range(6,14):
                def p(u,v):
                    def pt(row):return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z=pt(rows[j]).lerp(pt(rows[j+1]),v)
                    return (s*(x+.018),y,z+.016)
                b=.42 if k%2 else .51
                add([p(.1,.28),p(.36,.28),p(.36,b),p(.1,b)][::s],salt)


def stern():
    for i,h in enumerate([6.74,7.32,6.74,6.4]):
        t=i*pi/2
        def foil(r,y,l,w):
            return [(r*cos(t)-sin(t)*w*cos(q),y+l*sin(q),Z+r*sin(t)+cos(t)*w*cos(q))
                    for q in [-tau*j/24 for j in range(24)]]
        fair([foil(.6,-44,6.17,.64),foil(3,-45.21,4.96,.48),
              foil(h-.19,-47.25,2.81,.24),foil(h,-47.29,2.64,.17)],
             lambda i,j:steel if j==3 else slate)
    fair([[(w*sin(t),y,4.13+w*cos(t)) for t in [i*tau/32 for i in range(32)]]
          for y,w in [(-53,.08),(-52.75,.59),(-52,.88),(-51,.97),(-49,1),
                      (-46,1),(-44,.96),(-43,.81),(-42,.48),(-41.42,.06)]],
         lambda i,j:wet if j<3 else slate)
    rod((0,-51.95,Z),(0,-55.15,Z),.681,'846044',24,.41)
    for i in range(7):
        t=i*tau/7
        def blade(r,u,w):
            return [(r*cos(t)-(u+w*cos(a))*sin(t),-53.52+.17*sin(a)+.6*w*cos(a),
                     Z+r*sin(t)+(u+w*cos(a))*cos(t)) for a in [-j*tau/16 for j in range(16)]]
        loft([blade(*p) for p in [(.43,0,.32),(1.58,.14,.65),(2.53,.73,.65),
                                  (2.92,1.33,.48),(2.98,1.74,.09)]],'a77a52')


def casing():
    prev=None
    for y,w,z in [(-33,.21,1.99),(-29,1.33,2.79),(-25,1.96,3.41),(-21,2.27,3.78),
                  (-17,2.4,3.91)]+[(y,2.42,D) for y in range(-14,33,2)]+[
                  (36,2.38,3.84),(40,2.27,3.61),(44,2.04,3.25),(47,1.77,2.86),
                  (50,1.36,2.18),(52,.98,1.56),(53,.54,1.01),(54,.21,.08)]:
        a=[(.82*w,y,z),(.95*w,y,z-.086),(w,y,z-.24),(w,y,z-.57),(.99*w,y,z-1.18)]
        row=a+[(-x,y,z) for x,y,z in reversed(a)]
        if prev:join(prev,row,[slate,slate,'3e4b53',wet,ink,ink,ink,wet,'3e4b53',slate])
        else:add(row[::-1],wet)
        prev=row
        if -14<y<=32:
            for s in sides:
                stripe(1.83*s,y-2,D+.009,1.83*s,y,.052,'bac2b8')
                for i in range(5):
                    x=s*(.18+.35*i)
                    stripe(x,y-1.986,D+.005,x,y-.014,.331,random.choice(['394651','36434d','37454f']))
                for i in range(4):
                    box(s*2.42,y-1.74+.44*i,D-.497,.021,.35,.166,ink,.008,steel)
                post(1.916*s,y-.21,D,.043,.034,steel)
    add(row,wet)


def tower():
    def section(z,y,l,w):
        return [(w*cos(t)*(1+.31*sin(t)),y+l*sin(t),z) for t in [i*tau/56 for i in range(56)]]
    rows=[section(*p) for p in [(3.22,8.9,13,3.57),(3.94,9,11.3,2.94),(4.31,9.2,10.58,2.49),
        (5.07,9.6,9.76,2.28),(6.25,10,9.1,2.17),(9.84,10.81,7.93,2.11),
        (10.54,10.9,7.71,2.04),(11,11,7.46,1.84),(11.27,11.05,7.14,1.54),
        (11.4,11.09,6.81,1.23)]]
    fair(rows,lambda i,j:['',wet,'25333d','2a3842',slate,'2e3b46',slate,'364550','42515b','516069'][j])
    # Sun-faded rails with rain streaks running down from their feet.
    for s in sides:
        def surface(i,u,v,d):
            def along(j):return V(rows[j][i%56]).lerp(V(rows[j][(i+1)%56]),u)
            x,y,z=along(4).lerp(along(5),v)
            return (s*(x+d),y,z)
        for v in (.12,.93):
            for i in range(-7,7):
                a=surface(i,0,v,.112)
                rod(a,surface(i,1,v,.112),.029,'50606a',7)
                rod(surface(i,0,v,-.019),a,.034,steel,7)
                for j in range(4):
                    u=random.uniform(.01,.17)
                    w=random.uniform(.017,.059)
                    b=v-random.uniform(.045,.112 if v<.5 else .52)
                    add([surface(i,t,h,.017) for t,h in [(u,b),(u+w,b),(u+w,v),(u,v)]][::s],
                        random.choice(['39444a','3c464a','23313b','34404a']))
        for d,c,r in [(.29,steel,.646),(.31,wet,.593),(.32,'455059',.51)]:
            rod((s*2.1,12.64,8.26),(s*(2+d),12.64,8.26),r,c,32)
    for i in range(6,22,2):
        for d,c,m in [(.013,steel,.016),(.027,ink,.097),(.034,'568592',.18)]:
            def p(a,b):
                x,y,z=V(rows[5][i]).lerp(V(rows[5][i+1]),a).lerp(
                    V(rows[6][i]).lerp(V(rows[6][i+1]),a),b)
                return x*(1+d/2),y+d,z
            add([p(m,m),p(1-m,m),p(1-m,1-m),p(m,1-m)],c)
    box(0,15.21,11.37,1.43,2.41,.136,steel,.47,ink)
    for x,y,h,r in [(0,6.21,1.44,.22),(.39,8.08,2.73,.16),(-.37,9.6,1.96,.2),(0,11.81,4.15,.14)]:
        post(x,y,11.39,r*1.6,.26,steel,12)
        post(x,y,11.65,r,h,wet,16,.8)
        post(x,y,11.65+h,r*.87,.19,steel,12)
    post(0,5.16,11.38,.046,2.86,steel)
    with moving('Harbour pennant',(0,5.16,14.21),'z',32,3):
        def point(i,j):
            u=i/20
            return u*(-.63+.245*sin(i*.61+j*.3)),5.16-u*3.1,14.21-.472*j*(1-.95*u)-.31*u+.13*u*cos(i*.63)
        for i in range(20):
            for j in range(3):
                for s in sides:add([point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)][::s],
                                   'd34337' if i<5 else [salt,salt,'3878ae'][j])


def deck():
    for y in (-12,-5,21.6,30):
        circle(0,y,D+.013,.875,.065,'c8b992')
        for i,(r,c) in enumerate([(.769,ink),(.701,steel),(.612,slate)]):
            post(0,y,D+.009+.046*i,r,.046,c,36)
        for i in range(16):
            t=i*tau/16
            post(.538*cos(t),y+.538*sin(t),D+.147,.033,.031,steel,6)
        for s in sides:post(0,y+s*.168,D+.147,.04,.1,wet)
        rod((0,y-.206,D+.247),(0,y+.206,D+.247),.036,steel)
    for y in (-9,27):
        for s in sides:
            x=s*1.21
            box(x,y,D+.011,.67,1.33,.093,wet,.06)
            for t in sides:
                post(x,y+t*.338,D+.104,.199,.37,wet,14,.74)
                post(x,y+t*.338,D+.474,.22,.072,slate,14)
    for y in (22.75,25.25):stripe(-1.79,y,D+.014,1.79,y,.063,'d7ab62')
    x,y=.3,24
    add(ring(x,y,D+.016,1.71,1.26,.14),wet)
    box(x,y,D+.018,1.46,1.02,.692,'b54c26',.081)
    box(x,y,D+.71,1.52,1.07,.103,'ee7836',.083)
    for s in sides:
        box(x+s*.494,y,D+.02,.098,1.096,.814,wet,.014)
        box(x+s*.494,y,D+.834,.125,.16,.028,steel,.012)
        box(x+s*.734,y,D+.22,.013,.51,.31,salt)
        for j in range(5):
            box(x+s*.745,y-.15+.075*j,D+.309,.015,.039,.128,wet)
        for j in range(4):
            box(x+s*.736,y-.402+.269*j,D+.58,.021,.17,.056,'76381e')
        for j in range(8):
            box(x-.318+j*.091,y+s*.511,D+.093,.045,.022,.493,'db642d')


def gull():
    def p(x,y,z):return (.3+x,24+y,D+.813+z)
    for j,c in enumerate(['e57536','e07336','dc7034','d46a32','cc6631']):
        add([p((.26-.023*j)*cos(a),(.325-.028*j)*sin(a),.001+j*.0005)
             for a in [i*tau/24 for i in range(24)]],c)
    white,gold,grey='fff6e1','efaa35','a0acb3'
    for s in sides:
        x=.068*s
        for j,c in enumerate(['bb572b','a34b28','913922']):
            add([p(x+(.065-.011*j)*cos(a),.015+(.098-.014*j)*sin(a),.004+j*.0005)
                 for a in [i*tau/16 for i in range(16)]],c)
        oval(*p(x,.017,.014),.042,.068,.014,'dd9165')
        rod(p(x,0,.016),p(x,-.036,.166),.013,'df976a',8)
        rod(p(x,-.036,.166),p(x,.014,.248),.02,'cd845f',8)
    oval(*p(0,0,.295),.152,.296,.147,white,18)
    oval(*p(0,-.056,.352),.147,.26,.11,grey,16)
    oval(*p(0,-.283,.35),.109,.177,.035,white,14)
    oval(*p(0,.178,.385),.096,.108,.127,white,16)
    with moving('Gull looking around',p(0,.178,.46),'z',-84,6,.77):
        oval(*p(0,.215,.514),.102,.119,.102,white,18)
        for s in sides:
            oval(*p(s*.088,.261,.534),.015,.02,.02,gold)
            oval(*p(s*.096,.261,.534),.012,.014,.014,ink)
        rod(p(0,.302,.504),p(0,.44,.498),.036,gold,10,.36)
        oval(*p(0,.414,.488),.016,.019,.012,'c6452a')
    for s in sides:
        with moving('Gull left wing' if s<0 else 'Gull right wing',p(s*.11,0,.373),'y',-s*58,4,.21):
            def wing(x,y,z,w,h):
                return [p(s*x,y+w*cos(t),z+h*sin(t)) for t in [s*i*tau/14 for i in range(14)]]
            # The outer primaries sweep back together to a tapered point.
            loft([wing(*a) for a in [(.109,-.039,.37,.159,.055),(.24,-.048,.407,.154,.053),
                 (.36,-.04,.434,.152,.047),(.52,.029,.439,.117,.036),
                 (.598,.024,.417,.106,.029),(.658,-.005,.39,.089,.022)]],grey)
            loft([wing(*a) for a in [(.647,0,.396,.091,.021),(.7,-.038,.368,.082,.019),
                 (.78,-.124,.337,.063,.016),(.853,-.237,.318,.027,.011),
                 (.875,-.289,.312,.005,.004)]],wet)
            for j in range(4):
                u=.744+.038*j
                v=-.193-.034*j
                rod(p(s*.628,-.071+.016*j,.405),p(s*u,v,.319-.003*j),.021,wet,8,.19)
            oval(*p(s*.796,-.132,.341),.018,.013,.008,white,8)
            oval(*p(s*.796,-.132,.321),.018,.013,.008,white,8)

body()
stern()
casing()
tower()
deck()
gull()
bake(base,1.1)
finish((.3,24,D+.98),smooth)
