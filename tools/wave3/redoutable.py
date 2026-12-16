"""Le Redoutable, 1987 impression. Proportions after the undated class
photograph in dwhiffing/fury. Paint and harbour vignette are imagined.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('redoutable',128.7)
smooth=[]
tar='111824'
wet='202831'
haze='414953'
rim='647078'
bone='e5e0ca'
ochre='c58741'
D=3.25
Z=-3.35


def fair(rows,color):
    """Weld sections so changes in paint don't interrupt the highlights."""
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
    add(rows[-1],haze)


def body():
    path=[(-62.8,.46),(-61,.59),(-59,.88),(-57,1.27),(-55,1.74),(-53,2.24),
          (-51,2.75),(-49,3.25),(-47,3.71),(-45,4.13),(-43,4.48),(-41,4.77),
          (-39,5),(-37,5.16),(-35,5.25),(-33,5.29)]
    path.extend((y,5.3) for y in range(-31,46,2))
    path.extend([(47,5.29),(49,5.26),(51,5.2),(53,5.1),(55,4.97),(57,4.8),
                 (59,4.56),(60,4.38),(61,4.13),(62,3.72),(63,3.04),(63.6,2.37),
                 (64,1.66),(64.26,.86),(64.35,.04)])
    rows=[]
    for y,r in path:
        z=Z+.45*max(0,(y-47)/17.35)**2
        t=acos(min(.99,-z/r))
        angles=[a+(b-a)*i/m for a,b,m in [(0,t-.045,10),(t-.045,t+.05,4),(t+.05,pi,24)]
                for i in range(m)]+[pi]
        half=[(r*sin(a),y,z+r*cos(a)) for a in angles]
        rows.append(half+[(-x,u,h) for x,u,h in half[-2:0:-1]])
    def paint(i,j):
        k=min(i,75-i)
        if path[j][1]<3.5:return wet
        if k<10:return random.choice(['303742','313943','323945'])
        if k<14:return ['495153','394449','1c242d','1c242d'][k-10]
        return ['2b333c','272f38','242b35','202831'][(k-14)//6]
    fair(rows,paint)
    for j in (13,58):
        for k in range(3,13):
            for s in sides:
                def p(t,u):
                    def at(row):return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z=at(rows[j]).lerp(at(rows[j+1]),t)
                    return s*(x+.014),y,z+.014
                a=.47 if k%2 else .39
                add([p(a,.2),p(a,.41),p(.54,.41),p(.54,.2)][::s],bone)


def casing():
    path=[(-50,.12,-.54),(-48,.72,.22),(-46,1.32,.97),(-44,1.88,1.72),
          (-42,2.32,2.38),(-40,2.63,2.86),(-38,2.83,3.15)]
    path.extend((y,2.91,D) for y in range(-36,31,2))
    path.extend([(32,2.85,3.2),(34,2.69,3.06),(36,2.4,2.84),(38,2.06,2.55),
                 (40,1.68,2.3),(42,1.32,2.13),(44,1,2.025),(46,.83,1.97),(49,.26,1.85)])
    rows=[]
    for y,w,h in path:
        a=[(w*x,y,h-z) for x,z in [(.86,0),(.93,.024),(.978,.11),(1,.28),
                                      (1,.38),(1,.55),(.995,.62),(.95,1.45),(.86,2.42)]]
        rows.append(a+[(-x,u,z) for x,u,z in reversed(a)])
    def paint(i,j):
        if i==17:return '343c46'
        k=min(i,16-i)
        if k==6:return random.choice(['353e47','374049','38424a','333c46'])
        return [haze,'46505a','38414b','252e37',tar,'212933',wet,'2a323c',wet][k]
    fair(rows,paint)
    for s in sides:
        for y in range(-36,30,2):
            for x in (.4,1.21,2.02):
                stripe(s*x,y+.014,D+.007,s*x,y+1.986,.79,random.choice(['38404a','39414b','373f49']))
            stripe(s*2.45,y,D+.012,s*2.45,y+2,.04,rim)
            for i in range(4):
                u=y+.5*i
                box(s*2.91,u,2.69,.029,.061,.19,haze)
                if random.random()<.45:
                    d=random.uniform(.09,.77)
                    x=s*2.922
                    add([(x,u-.046,2.63),(x-s*.175*d,u,2.63-d),(x,u+.068,2.63)][::s],
                        random.choice(['525457','635247','41494f']))
        for y in (-33,-19,-7,27):
            x=s*1.87
            box(x,y,D+.015,.62,1.5,.062,wet,.1)
            for u in (-.39,.39):
                post(x,y+u,D+.07,.16,.31,haze,10)
                post(x,y+u,D+.38,.204,.05,rim,10)
    for y in (-31,-13,2,25):
        post(0,y,D+.02,.79,.042,wet,32)
        circle(0,y,D+.068,.69,.044,ochre)
        post(0,y,D+.062,.58,.042,haze,24)
        box(0,y,D+.104,.13,.62,.06,rim)


def sail():
    rows=[]
    for z,a,b,w in [(3.2,7,22,1.93),(3.59,7.33,21.74,1.71),(4,7.45,21.6,1.58),
                    (5,7.61,21.55,1.54),(8,7.76,21.55,1.54),(11.65,7.93,21.55,1.54),
                    (11.8,7.91,21.55,1.62),(12.19,7.87,21.55,1.665),
                    (12.51,7.91,21.55,1.56),(12.72,8,21.55,1.34),(12.81,8.12,21.55,1.06)]:
        rows.append([(w*cos(i*pi/16),b+w*sin(i*pi/16),z) for i in range(17)]+
                    [(-w*cos(i*pi/16),a-w*sin(i*pi/16),z) for i in range(17)])
    fair(rows,lambda i,j:['',tar,wet,'2a323d','303844','333b47',wet,'232c39','303946',haze,rim][j])
    for s in sides:
        for y in (9.1,12.4,15.7,19,21.3):
            box(s*1.541,y,5,.015,.03,6.62,wet)
        for i in range(63):
            y=random.uniform(8,21.48)
            d=random.uniform(.23,2.75)
            x=s*1.553
            add([(x,y,11.65),(x,y-.08,11.65-d),(x,y+random.uniform(.04,.29),11.65)][::s],
                random.choice(['3e4651','39424c','434951','2b323d']))
        for j,ch in enumerate('S611'):
            glyph={'S':'473818070504344341301001','6':'473818070110304143341404','1':'062820 0040'}
            for segment in glyph[ch].split():
                pts=[(1.57*s,13.97+s*(6*j+int(a)-11)*.205,8.61+int(b)*.205)
                     for a,b in zip(segment[::2],segment[1::2])]
                for a,b in zip(pts,pts[1:]):rod(a,b,.119,bone,6)
        for i in range(22):
            z=4.57+i*.325
            rod((1.678*s,9.62,z),(1.678*s,10.14,z),.032,rim)
            for y in (9.62,10.14):rod((1.52*s,y,z),(1.71*s,y,z),.03,haze)
        fair([[(s*r,y+l*sin(q),9.17+w*cos(q)) for q in [-s*tau*i/20 for i in range(20)]]
              for r,y,l,w in [(1.38,19.39,2.09,.33),(7.84,18.89,1.34,.137),(7.96,18.89,1.29,.079)]],
              lambda i,j:'38414c' if j==1 else rim)
        rail((s*.9,8.9,12.82),(s*.9,16,12.82),.54)
    box(0,19.19,12.81,1.75,4.24,.115,wet,.54,tar)
    for x,y,r,h in [(0,11,.31,2.4),(.36,13.41,.13,5),(-.35,14.42,.11,3.22),(0,16.54,.21,8.93)]:
        post(x,y,12.81,r*1.59,.53,wet,12)
        post(x,y,13.34,r,h*.63,rim,12,.89)
        post(x,y,13.34+h*.63,r*.89,h*.37,wet,12,.73)
        post(x,y,13.34+h,r,.16,haze,12)
    post(0,8.5,12.81,.055,3.22,rim)
    with moving('Brest colours',(0,8.5,15),'z',26,3):
        for i in range(15):
            def point(j,h):
                return .148*sin(.57*j),8.5-j*.179,15.95+h-.024*j
            for s in sides:
                add([point(i,0),point(i,-1.56),point(i+1,-1.56),point(i+1,0)][::s],
                    ['23437a',bone,'c74439'][i//5])


def stern():
    rod((0,-62.65,Z),(0,-64.35,Z),.46,'81644a',18,.34)
    for i in range(6):
        def p(r,u,v):
            t=tau*i/6
            return r*cos(t)-u*sin(t),-63.53+v,Z+r*sin(t)+u*cos(t)
        loft([[p(r,u+w*cos(t),.091*sin(t)+w*.49*cos(t)) for t in [j*tau/12 for j in range(12)]]
              for r,u,w in [(.27,0,.22),(1.24,.09,.49),(2.29,.46,.53),(2.72,.87,.3),(2.81,1,.09)]],'997752')
    for i in range(4):
        t=i*pi/2
        def row(r,a,b,w):
            return [(r*cos(t)-sin(t)*w*cos(q),a+b*sin(q),Z+r*sin(t)+cos(t)*w*cos(q))
                    for q in [-tau*j/20 for j in range(20)]]
        length=[5.24,5.69,5.24,4.7][i]
        fair([row(.41,-57,3.82,.52),row(length-.18,-58.36,1.96,.24),
              row(length,-58.38,1.82,.17)],lambda i,j:'2e3742' if j==1 else haze)


def dock():
    x,y=1.66,4.41
    post(x,y,D+.009,.67,.006,tar,24)
    post(x,y,D+.01,.57,.16,wet,20)
    post(x,y,D+.17,.41,.8,haze,16,.71)
    post(x,y,D+.97,.36,.13,ochre,16)
    with moving('Quayside stores derrick',(x,y,D+1.1),'z',60,12):
        post(x,y,D+1.1,.245,2.83,rim,12,.64)
        a=(x,y,D+1.39)
        b=(x+2.71,y,D+3.44)
        rod(a,b,.14,'cd944f',8)
        rod((x,y,D+3.88),b,.043,wet)
        for s in sides:
            rod((x,y+s*.18,D+2.46),(x+1.83,y+s*.05,D+2.77),.064,ochre)
        u=x+2.71
        rod((u,y-.14,b[2]),(u,y+.14,b[2]),.19,wet,12)
        post(u,y,D+2.18,.039,1.26,'8a999a',10)
        post(u,y,D+2.14,.075,.125,ochre,10)
        box(u,y,D+.83,1.28,.97,.86,'dc6031',.09)
        box(u,y,D+1.61,1.33,1,.13,'f08a3c',.09)
        for s in sides:
            h=u+.42*s
            box(h,y,D+.8,.109,1.04,.98,wet,.022)
            rod((h,y,D+1.78),(u,y,D+2.21),.04,bone)
            box(u,y+s*.49,D+1.11,.39,.02,.28,bone)
        for s in sides:
            for h in (.99,1.49):
                box(u+s*.64,y,D+h,.025,.874,.038,'a74525')
            for j in range(6):
                box(u-.14+.056*j,y+.507*s,D+1.16,.019,.015,.14,wet)
            box(u+.655*s,y,D+1.16,.027,.42,.08,bone)
    for i in range(12):
        a=i*tau/12
        post(x+.48*cos(a),y+.48*sin(a),D+.17,.036,.044,rim,6)
    for i in range(32):
        a=i*tau/32
        if i%2:continue
        stripe(x+.83*cos(a),y+.83*sin(a),D+.022,x+.83*cos(a+.165),y+.83*sin(a+.165),.084,ochre)
    for i in range(152):
        a=random.uniform(-1,2.38)
        b=random.uniform(2.17,5.64)
        stripe(a,b,D+.024,a+.037,b+random.uniform(.032,.26),random.uniform(.008,.031),
               random.choice(['555852','232932','4e5762','434953']))
    for s in sides:
        for j in range(12):
            a=s*2.21
            b=2.2+j*.64
            add(ring(a,b,D+.009,.327,.406,.076),tar)
            box(a,b,D+.01,.24,.32,.057,wet,.04)
            box(a,b,D+.067,.149,.21,.046,rim,.037)
            post(a,b,D+.113,.052,.028,tar,6)
    x,y=.85,3.24
    for s in sides:
        u=x+s*.18
        add(ring(u,y-.052,D+.009,.288,.424,.078),tar)
        box(u,y-.052,D+.01,.17,.33,.135,tar,.04)
        rod((u,y,D+.14),(x+.11*s,y,D+.88),.115,'263858',8)
    box(x,y,D+.83,.51,.35,.56,orange,.074,t=.94)
    box(x,y,D+1,.51,.36,.081,bone,.079)
    oval(x,y,D+1.54,.142,.148,.198,'be8866')
    oval(x,y,D+1.68,.173,.174,.105,'f4bf44')
    oval(x,y-.09,D+1.65,.19,.152,.034,'f4bf44',8)
    box(x,y-.141,D+1.556,.211,.045,.057,wet,.018)
    box(x,y-.181,D+1.12,.045,.031,.48,tar)
    for s in sides:
        box(x+s*.146,y-.179,D+1.263,.051,.02,.191,bone)
    rod((x-.24,y,D+1.33),(x-.34,y,D+.84),.094,'263858',8)
    with moving('Signal from the deck',(x+.24,y,D+1.33),'y',-73,4):
        a=(x+.24,y,D+1.33)
        b=(x+.73,y,D+1.22)
        rod(a,b,.089,'263858',8)
        rod(b,(x+.88,y,D+1.21),.083,bone,8)


body()
casing()
sail()
stern()
dock()
print('vertices',len(base.v),sum(len(p[7]) for p in parts))
finish((2.1,4.65,4.99),smooth)
