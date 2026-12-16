"""K-239, 1987 impression. Imagined harbour farewell from the bridge."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *
from deck_paint import bake

begin('sierra',107)
smooth=[]
tar,wet,char,slate,trim,bone='0e161c','1b2228','28313a','39444c','62727b','e8e3cd'
Z,D,H=-3.51,2.92,10.35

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
    add(rows[-1],slate)


def body():
    path=[(-51.6,.54),(-50,.69),(-48,1.1),(-46,1.67),(-44,2.32),(-42,3),
          (-40,3.66),(-38,4.26),(-36,4.78),(-34,5.22),(-32,5.55),(-30,5.81),
          (-28,5.99),(-26,6.09),(-24,6.14)]
    path.extend((y,6.15) for y in range(-22,35,2))
    path.extend([(36,6.14),(38,6.11),(40,6.04),(42,5.92),(44,5.74),(46,5.48),
                 (48,5.08),(50,4.42),(51,3.91),(52,3.2),(52.7,2.42),
                 (53.17,1.6),(53.43,.78),(53.5,.06)])
    rows=[]
    for y,r in path:
        a=acos(3.38/max(3.7,r))
        b=acos(3.29/max(3.7,r))
        half=[(r*sin(t),y,Z+r*cos(t)) for t in
              [a*i/14 for i in range(14)]+[a,b,b+.068]+[b+.104+(pi-b-.104)*i/26 for i in range(27)]]
        rows.append(half+[(-x,u,z) for x,u,z in half[-2:0:-1]])
    def paint(i,j):
        k=min(i,85-i)
        if k<14:return random.choice([char,'29323a','29313a'])
        if k==14 and path[j-1][1]>3.7:return 'c6c5b6'
        if k<=16:return wet
        return ['623330','663430','5f302e','572d2a'][(k-17)//7]
    fair(rows,paint)
    for j in (9,25,48):
        for s in sides:
            for k in range(6,14):
                def at(t,v):
                    def p(r):return V(r[k]).lerp(V(r[k+1]),v)
                    x,y,z=p(rows[j]).lerp(p(rows[j+1]),t)
                    return s*(x+.012),y,z+.012
                u=.36 if k%2 else .43
                add([at(u,.1),at(u,.31),at(.51,.31),at(.51,.1)][::s],bone)
    # Narrow walk above the curved casing.
    rows=[]
    for y,w,z in [(-40,.23,.22),(-36,1.25,1.43),(-32,1.91,2.35),(-28,2.18,2.81)]+[
            (y,2.24,D) for y in range(-24,35,2)]+[(38,2.21,2.86),(42,2,2.59),
            (46,1.68,2.09),(49,1.19,1.37),(51,.31,.32)]:
        a=[(w*t,y,z-d) for t,d in [(.84,0),(.935,.04),(.99,.145),(1,.23),(1,.48),(.97,1.04)]]
        rows.append(a+[(-x,u,h) for x,u,h in reversed(a)])
    fair(rows,lambda i,j:slate if i==11 else [slate,char,wet,tar,char,wet][min(i,10-i)])
    for s in sides:
        for y in range(-24,34,2):
            for i in range(5):
                u=y+.4*i
                box(2.24*s,u,D-.48,.016,.052,.25,char)
                if random.random()<.4:
                    h=random.uniform(.08,.29)
                    add([(2.251*s,u-.05,D-.48),(s*(2.25-.12*h),u,D-.48-h),
                         (2.251*s,u+.046,D-.48)][::s],'5c5047')
            for i in range(3):
                x=s*(.28+.55*i)
                stripe(x,y+.013,D+.009,x,y+1.987,.525,random.choice(['343d43','303b42','333d46']))
            stripe(s*1.76,y,D+.01,s*1.76,y+2,.042,'b6b39e')
        for y in (-19,-7,25,32):
            x=s*1.26
            box(x,y,D+.01,.57,1.28,.066,wet,.08)
            for u in sides:
                post(x,y+u*.31,D+.076,.152,.28,char,12,.82)
                post(x,y+u*.31,D+.356,.176,.054,slate,12)
    for y in (-21,-12,23,30):
        post(0,y,D+.01,.695,.023,tar,32)
        post(0,y,D+.033,.614,.047,slate,32)
        circle(0,y,D+.085,.538,.029,trim)
        for i in range(12):
            a=i*pi/6
            post(.47*cos(a),y+.47*sin(a),D+.08,.033,.021,'958673',6)


def stern():
    rod((0,-51.5,Z),(0,-53.5,Z),.56,'97734f',24,.44)
    for i in range(7):
        t=tau*i/7
        def blade(r,l,w):
            return [(r*cos(t)-(l+w*cos(q))*sin(t),-52.35+.175*sin(q)+.51*w*cos(q),
                     Z+r*sin(t)+(l+w*cos(q))*cos(t)) for q in [j*pi/8 for j in range(16)]]
        loft([blade(*a) for a in [(.35,0,.31),(1,.18,.52),(1.94,.47,.65),
                                  (2.44,.91,.54),(2.64,1.37,.29),(2.67,1.59,.07)]],'ab8055')
    for i,h in enumerate([7.1,8.27,7.1,5.74]):
        t=i*pi/2
        def fin(r,y,l,w):
            return [(r*cos(t)-w*sin(t)*cos(q),y-l*sin(q),Z+r*sin(t)+w*cos(t)*cos(q))
                    for q in [j*pi/16 for j in range(32)]]
        fair([fin(.86,-42.3,6.64,.69),fin(.47*h,-43.22,5.15,.46),
              fin(h-.18,-45.37,2.85,.22),fin(h,-45.4,2.69,.15)],
             lambda k,j:slate if j==3 else char)


def house():
    def section(z,a,b,w):
        return [(w*cos(q),b+w*sin(q),z) for q in [i*pi/24 for i in range(25)]]+[
                (-w*cos(q),a-1.55*w*sin(q),z) for q in [i*pi/24 for i in range(25)]]
    rows=[section(*p) for p in [(2.2,-.88,17.9,3.27),(2.94,.19,17.66,2.54),
            (3.26,1.49,17.45,2.13),(3.82,2.79,17.32,1.94),(4.76,4.06,17.2,1.84),
            (6.04,5,17.1,1.81),(8.42,5.9,17,1.81),(9.31,6.19,16.97,1.81),
            (9.78,6.36,16.94,1.81),(10.06,6.48,16.85,1.78),(10.25,6.62,16.73,1.67),
            (H,6.78,16.62,1.49)]]
    fair(rows,lambda i,j:['',wet,char,'2c353d','2f3840','303a42','313b43','323c44',
                          '2b343b',char,slate,trim][j])
    for i in range(2,22,2):
        def panel(u,v,d):
            def p(r):return V(r[i]).lerp(V(r[i+2]),u)
            x,y,z=p(rows[7]).lerp(p(rows[8]),v)
            return x*(1+d),y+(y-17)*d,z
        for c,k,d in [(trim,.015,.012),(tar,.085,.017),('26434d',.146,.021)]:
            add([panel(k,k,d),panel(1-k,k,d),panel(1-k,1-k,d),panel(k,1-k,d)],c)
    for s in sides:
        for i in range(14):
            z=5.2+i*.349
            rod((1.936*s,7.13,z),(1.936*s,7.59,z),.026,trim)
            for y in (7.13,7.59):rod((1.8*s,y,z),(1.94*s,y,z),.023,slate)
        for z in (6.1,9.83):
            rod((1.894*s,7.77,z),(1.894*s,16.93,z),.028,trim)
            for i in range(14):
                y=7.77+i*.704
                rod((1.78*s,y,z),(1.92*s,y,z),.029,slate)
                for j in range(3):
                    x=1.822*s
                    u=y+random.uniform(-.06,.06)
                    add([(x,u-.031,z-.04),(x,u,z-random.uniform(.18,1.15)),(x,u+.039,z-.04)][::s],
                        random.choice(['424649','554947','3a4247']))
    for x,y,r,h in [(0,8,.29,1.03),(.47,9,.18,2.02),(-.49,9.4,.18,1.46),
                    (0,10.55,.23,3.71),(0,11.8,.156,2.71)]:
        post(x,y,H,1.5*r,.33,char,16)
        post(x,y,H+.33,r,h,wet,16,.79)
        post(x,y,H+.33+h,.84*r,.22,trim,16)
        post(x,y,H+.55+h,.84*r,.12,tar,16)
    box(0,15.43,H,2.44,2.64,.086,trim,.48)
    box(0,15.43,H+.086,2.25,2.51,.022,tar,.44)
    for s in sides:
        for y in (14.34,15.43,16.52):
            post(1.11*s,y,H+.06,.031,.8,trim)
        for z in (.49,.86):
            rod((1.11*s,14.34,H+z),(1.11*s,16.52,H+z),.028,'929990',8)
            rod((-1.11,15.43+s*1.09,H+z),(1.11,15.43+s*1.09,H+z),.028,'929990',8)


def farewell():
    coat,vest,skin='20354a','e15a2f','d29470'
    def p(x,y,z):return V((.56+x,15.43+y,H+.108+z))
    for s in sides:
        # Stagger the stance and plant each sole in a painted contact shadow.
        x,y=-.081*s,s*.185
        for i,c in enumerate(('0b1217','090d12','05080b')):
            add(ring(*p(x+.046,y,.003+i*.002),.52-.063*i,.337-.061*i,.093),c)
        box(*p(x+.046,y,0),.338,.175,.04,'05080b',.05)
        loft([ring(*p(x+u,y,z),w,d,.044) for u,z,w,d in
              [(.046,.04,.336,.17),(.05,.098,.317,.16),(0,.16,.193,.162),(0,.245,.197,.177)]],wet)
        for j in range(3):
            rod(p(x+.142-.017*j,y-.052,.122+j*.018),p(x+.142-.017*j,y+.052,.122+j*.018),.008,trim,4)
        knee=p(.097-.037*s,y,.5)
        ankle=p(x,y,.208)
        hip=p(0,.102*s,.916)
        rod(ankle,knee,.094,coat,10,1.14)
        rod(knee,hip,.108,coat,10,1.1)
        rod(ankle,ankle.lerp(knee,.22),.103,'182939',10)
        oval(*knee,.117,.11,.104,'263e53',8)
    loft([ring(*p(u,0,z),w,d,.078) for u,z,w,d in
          [(0,.828,.31,.393),(.007,1.01,.279,.382),(.012,1.312,.32,.457),(0,1.408,.266,.371)]],coat)
    loft([ring(*p(0,0,z),w,d,.084) for z,w,d in
          [(1.033,.313,.409),(1.245,.354,.468),(1.376,.344,.45),(1.432,.288,.354)]],'ae3920')
    box(*p(0,0,1.079),.365,.455,.058,tar,.08)
    box(*p(.188,0,1.089),.018,.073,.038,trim,.006)
    box(*p(.2,0,1.096),.014,.043,.023,wet)
    box(*p(.18,0,1.15),.019,.028,.245,wet)
    for s in sides:
        loft([ring(*p(u,s*y,z),w,d,.021) for u,y,z,w,d in
              [(.144,.092,1.146,.068,.142),(.165,.108,1.26,.082,.171),
               (.14,.098,1.376,.092,.154),(.076,.102,1.438,.106,.119)]],vest,'f7803a')
        box(*p(.203,.108*s,1.255),.013,.139,.046,bone)
        box(*p(.196,.108*s,1.195),.015,.124,.029,'912f19')
        box(*p(.204,.108*s,1.193),.011,.039,.031,tar)
        box(*p(.21,.108*s,1.2),.011,.021,.014,'c2b491')
        a=p(0,.219*s,1.338)
        b=p(.131,-.475,1.272) if s<0 else p(.081,.483,1.425)
        c=p(.23,-.677,1.481) if s<0 else p(.172,.674,1.67)
        def sleeve():
            oval(*a,.105,.107,.107,coat)
            rod(a,b,.101,coat,10,.86)
            oval(*b,.092,.091,.091,'294156')
        if s>0:sleeve()
        with moving('Waving cap' if s<0 else 'Open hand',a if s<0 else b,
                    'x',-62 if s<0 else 50,4 if s<0 else 2,.13):
            if s<0:sleeve()
            rod(b,c,.086,coat,12,.74)
            rod(b.lerp(c,.69),b.lerp(c,.82),.076,bone,12,.93)
            oval(*c,.068,.099,.066,'9d683b')
            oval(*(c+V((.054,-s*.026,.039))),.031,.057,.034,'b58248')
            if s<0:
                post(*p(.23,-.819,1.455),.168,.044,tar,20)
                post(*p(.23,-.819,1.499),.144,.087,bone,20,1.19)
                post(*p(.23,-.819,1.586),.172,.028,bone,20,.82)
                box(*p(.379,-.819,1.514),.019,.042,.049,gold)
    post(*p(0,0,1.395),.117,.102,coat,14)
    post(*p(0,0,1.421),.135,.039,'2d4359',14,.92)
    post(*p(0,0,1.474),.105,.05,skin,14)
    with moving('Turning to the pier',p(0,0,1.47),'z',-64,6,.39):
        oval(*p(.005,0,1.59),.121,.115,.157,skin,16)
        oval(*p(-.027,0,1.661),.129,.125,.104,'432b22',14)
        oval(*p(.044,0,1.707),.091,.097,.051,'543626',10)
        oval(*p(.037,0,1.511),.097,.104,.079,'563423',12)
        oval(*p(.121,0,1.587),.028,.023,.033,skin)
        for s in sides:
            oval(*p(.001,.111*s,1.591),.025,.021,.039,skin)
            rod(p(.12,.03*s,1.631),p(.101,.076*s,1.633),.009,'442b21',5)
            oval(*p(.114,.046*s,1.611),.009,.014,.009,tar,8)
            rod(p(.132,0,1.554),p(.118,s*.045,1.548),.013,'422919',6)
        oval(*p(.13,0,1.534),.009,.032,.008,'c88161',8)

body()
stern()
house()
farewell()
bake(base,1.1)
finish((.56,15.43,11.59),smooth)
