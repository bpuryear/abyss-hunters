"""US cruiser silhouette studies. Metres, bow +Y, sea at z=0."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

# LOA, beam, moulded depth below sea, freeboard, transom ratio, sheer, rake, pennant
lines = {
    'ticonderoga': (173,16.8,6.1,6.18,.76,2.7,5.6,'47'),
    'longbeach': (219.8,22.3,7.8,6.72,.46,3.7,7.4,'9'),
    'belknap': (166.7,16.8,5.8,5.32,.62,3.6,5.1,'26'),
    'leahy': (162.5,16.2,5.55,5.64,.60,3.1,5.3,'16'),
    'virginia': (178,19.2,6.9,6.52,.73,2.86,5.7,'38'),
    'california': (181.7,18.6,6.7,6.05,.68,3.4,6.25,'36'),
}

def shell():
    frames=[(-1,stern),(-.987,stern+.049),(-.94,.55*stern+.434),
            (-.83,.41*stern+.58),(-.68,.19*stern+.8),(-.53,.09*stern+.91),
            (-.25,1),(.08,1),(.26,.995),(.4,.975),(.53,.921),
            (.66,.814),(.745,.705),(.85,.505),(.91,.347),(.962,.174),(1,.009)]
    last=None
    for u,w in frames:
        y=L*u
        z=Z+rise*max(0,(u-.43)/.57)**1.85
        rake0=rake*max(u,0)**3
        d=D*(1-.8*max(-u,0)**5-.78*max(u,0)**5)
        b=B*w
        m=b*(1-.23*max(-u,0)**5-.58*max(u,0)**3)
        q=[(b,y,z),(b-.016,y-rake0*.03,z-.22),
           (m,y-rake0,.72),(.996*m,y-rake0-.13,.4),(.97*m,y-rake0-.32,-.49),
           (.94*m,y-rake0-.49,-.77),(.86*m,y-rake0-.6,-d*.74),
           (.72*m,y-rake0-.7,-d*.92),(.49*m,y-rake0-.8,-d*.99),
           (.21*m,y-rake0-.85,-d)]
        q=[(x,yy+max(-u,0)**9*max(-zz,0),zz) for x,yy,zz in q]
        q+= [(-x,yy,zz) for x,yy,zz in q[::-1]]
        if last:
            palette=[pale,random.choice(['86979f','85969e','889aa2']),shade,black,'303740','a35446',red,'813e37','763937']
            join(last,q,[deck]+palette+['623233']+palette[::-1])
            for s in sides:
                a,b0=[(s*r[0][0],*r[0][1:]) for r in (last,q)]
                rail(a,b0,.83 if u>-.65 else .49)
                def mark(i,j,w,h,c,gap=.025):
                    p=[]
                    for t,r in [(i,j),(i,j+h),(i+w,j+h),(i+w,j)]:
                        x,yy,zz=V(last[1]).lerp(V(last[2]),r).lerp(V(q[1]).lerp(V(q[2]),r),t)
                        p.append((s*(x+gap),yy,zz))
                    add(p[::s],c)
                for i in range(max(1,int((y-a[1])/3.25))):
                    t=random.uniform(.03,.94)
                    ww=.29/(y-a[1])
                    mark(t,0,ww,.053,deck)
                    mark(t,.053,ww*.73,random.uniform(.06,.46),random.choice(['79898d','827f79','788993']))
                if u==.85:
                    for n,ch in enumerate(number):
                        for row,digit in enumerate({'1':[2,6,2,2,7],'2':[7,1,7,4,7],'3':[7,1,7,1,7],
                            '4':[5,5,7,1,1],'6':[7,4,7,5,7],'7':[7,1,1,2,2],'8':[7,5,7,5,7],'9':[7,5,7,1,7]}[ch]):
                            for col in range(3):
                                if digit & (4>>col):
                                    t=.47+s*((n-(len(number)-1)/2)*4+col-1)*.065
                                    mark(t-.022*s,.229+row*.094,.066,.095,ink,.075)
                                    mark(t,.202+row*.094,.066,.095,white,.11)
        else:
            add(q[::-1],steel)
            rail((-B*w,y,z),(B*w,y,z))
        last=q
    add(q,steel)
    # Blend the swept forefoot into the rising keel.
    loft([[(B*w*cos(i*tau/16),L*(u+r*sin(i*tau/16)),z) for i in range(16)]
          for w,u,r,z in [(.28,.828,.084,-D+.71),(.31,.822,.096,-D+1.67),
                          (.26,.808,.112,-1.3),(.15,.797,.114,-.59)]],red)
    oval(0,L*.831,-D+.96,B*.34,L*.097,2.39,'503f40',14)
    for s in sides:
        x=s*B*.39
        rod((x*.64,-.53*L,-D*.68),(x,-L*.87,-D*.71),.33,red,8)
        for i in range(5):
            a=tau*i/5
            rod((x,-L*.87,-D*.71),(x+cos(a)*1.86,-L*.87-.33,-D*.71+sin(a)*1.86),.46,'927d59',6,.54)
        box(x*.85,-L*.916,-D*.96,.55,4.26,D*.83,red,.21,dy=-.74)
        for u in [-.91,-.84,.67,.84]:
            y=L*u
            z=Z+rise*max(0,(u-.43)/.57)**1.85
            x=s*B*(.32 if u>.8 else .48)
            box(x,y,z-.09,1.1,2.37,.28,shade)
            for j in sides:
                post(x,y+j*.61,z+.18,.28,.54,black)
                post(x,y+j*.61,z+.71,.32,.11,steel)
    for s in sides:
        post(s*1.13,L*.794,Z+.83,.56,1.15,steel)
        for u in [-.84,-.73,.589,.702]:
            x=s*B*(.5 if u>.68 else .62)
            y=L*u
            z=Z+rise*max(0,(u-.43)/.57)**1.85
            box(x,y,z-.11,.89,1.5,.62,steel,.14,shade)
            box(x,y,z+.49,1.04,1.76,.14,ash,.15,deck)
        rod((s*B*.74,-.69*L,Z),(s*B*.74,-.69*L,Z+4.74),.071,shade,4,.41)
        rod((s*1.13,L*.794,Z+1.74),(s*.65,L*.938,Z+rise*.84),.13,black)

def wall(x,y,z,l,h,c):
    add([(x,y+i*l/2,z+j*h) for i,j in [(-1,0),(1,0),(1,1),(-1,1)]][::1 if x>0 else -1],c)

def island(a,b,z,w,h,cut=.8):
    """Deckhouse with shadow under the overhang and grouped service bays."""
    box(0,(a+b)/2,z,w,b-a,h-.16,steel,cut,shade)
    box(0,(a+b)/2,z+h-.39,w+.08,b-a+.08,.21,shade,cut)
    box(0,(a+b)/2,z+h-.19,w+.38,b-a+.38,.19,pale,cut,deck)
    for s in sides:
        x=s*w/2
        for level in range(max(1,round(h/3))):
            zz=z+level*3
            count=int((b-a-2*cut)/3.15)
            for i in range(count):
                y=a+cut+(i+.5)*(b-a-2*cut)/count
                variant=(i+level*2+int(b)+random.choice([0,0,1,3]))%6
                if variant==0:
                    wall(x+s*.035,y,zz+.18,1.07,2.04,deck)
                    wall(x+s*.064,y,zz+.27,.89,1.87,ash)
                    wall(x+s*.093,y,zz+1.38,.48,.4,glass)
                    rod((x+s*.12,y+1,zz+1.36),(x+s*.29,y+1,zz+1.36),.43,orange)
                    rod((x+s*.27,y+1,zz+1.36),(x+s*.31,y+1,zz+1.36),.24,steel)
                elif variant in (1,2):
                    wall(x+s*.033,y,zz+.62,2.82,1.72,deck)
                    for j in range(6):wall(x+s*.075,y,zz+.68+j*.278,2.74,.104,ash)
                elif variant==3:
                    for j in [-1,0,1]:wall(x+s*.066,y+j*.9,zz+1.48,.53,.48,glass)
                elif variant==4:
                    box(x,y,zz+.47,.41,1.87,1.2,ash,.1,shade)
                    rod((x+s*.1,y+1.22,zz),(x+s*.1,y+1.22,zz+2.58),.088,pale,4)
            if level:rod((x,a+cut,zz),(x,b-cut,zz),.076,pale,4)
        if b-a>10:rail((x,a+cut,z+h),(x,b-cut,z+h))

def landing(y,z,r):
    circle(0,y,z+.028,r,.19,white)
    for s in sides:
        stripe(s*1.37,y-2.7,z+.036,s*1.37,y+2.7,.29,gold)
        stripe(s*(r+.66),y-r,z+.04,s*(r+.66),y+r,.13,pale)
    stripe(-1.37,y,z+.039,1.37,y,.29,gold)

def fairing(y,z,w):
    if z<Z+2:
        z=Z+rise*max(0,(y/L-.43)/.57)**1.85
    post(0,y,z-.42,w*.62,.83,shade,12)
    if abs(y)>L*.63 or y<0 and key=='longbeach':
        box(0,y,z+.4,w,w*1.18,w*.56,ash,w*.22,steel,dy=-.28,t=.72)
    else:
        post(0,y,z+.4,w*.48,.67,steel,10)
        box(0,y,z+1.07,w*1.18,w*.72,w*.39,ash,.36,shade,t=.88)
        box(0,y,z+1.07+w*.39,w*.82,w*.49,.36,pale,.33,steel)
    if z==Z:
        for s in sides:
            stripe(s*w*.83,y-3.5,z+.028,s*w*.83,y+3.5,.11,shade)

def lookout(x,y,z,r):
    post(x,y,z,r*.79,1.95,steel,10,.78)
    post(x,y,z+1.41,r,.35,shade,10)
    (rounded if key=='ticonderoga' else oval)(x,y,z+1.95+r*.6,r,r,1.19*r,'d3d6d1')

def deckwork(y,z,w):
    box(0,y,z,w,3.31,.47,steel,.31,shade)
    for i in range(8):
        box(0,y-1.23+i*.35,z+.47,w-.44,.21,.13,ash)
    for s in sides:
        x=s*(w/2+.38)
        rod((x,y-1.82,z),(x,y-1.82,z+3.43),.086,steel,5,.53)
        rod((x,y-1.82,z+.97),(x,y+1.74,z+.97),.085,pale,4)
        post(x,y+1.74,z,.086,.97,steel,4)

def stores(y,z,x,n):
    for s in sides:
        box(s*x,y,z,1.4,n*1.21,.42,shade,.17)
        for i in range(n):
            yy=y+(i-(n-1)/2)*1.21
            rod((s*(x-.74),yy,z+.91),(s*(x+.74),yy,z+.91),.49,pale,8)
            for j in sides:
                a=s*x+j*.45
                rod((a,yy,z+.91),(a+.084,yy,z+.91),.51,shade,8)

def spar(y,z,h,style):
    c=black if style=='dark' else shade
    box(0,y,z,4.5,5.3,h*.42,steel,.79,deck,dy=-.85,t=.53)
    rod((0,y-.71,z+h*.37),(0,y-1.5,z+h),.76,c,7,.39)
    post(0,y-1.5,z+h,.144,4.74,deck,5,.46)
    for t,d in [(.42,3.47),(.63,5.43),(.89,7.62)]:
        yy=y-1.5*t
        zz=z+h*t
        box(0,yy,zz,d*2,1,.26,c)
        box(0,yy,zz,2.7,3.83,.35,steel,.33,deck)
        for s in sides:
            rod((0,yy,zz-2),(s*d,yy,zz),.12,c,4)
            post(s*(d-.2),yy,zz,.068,2.27,ash,4)
            rod((s*d,yy,zz),(0,y-1.5,z+h+1),.046,deck,3)
            if t==.63:
                oval(s*2.2,yy,zz+.98,.83,.83,1.01,white,8)
        if t==.89:
            for i in range(-5,6):
                post(i*1.23,yy,zz,.055,1.1,c,4)
            rod((-d,yy,zz+1.1),(d,yy,zz+1.1),.072,c,4)
    for s in sides:
        x=s*2.18
        rod((x,y+1.9,z),(s*.17,y-1.48,z+h*.81),.135,c,5,.64)
        rod((s*5.17,y-1,z+h*.63),(x,y+1.9,z),.042,deck,3)
        for i in range(3):
            rod((s*(3.1+i*.52),y-1.33,z+h*.89),(s*(2.1+i*.33),y+1,z),.035,black,3)
        if style=='dark':
            post(s*.87,y-.95,z+h*.4,.68,1.96,black,8)
        if style=='yard':
            post(s*2.7,y-.64,z+h*.42,.29,1.43,steel,6)
            oval(s*2.7,y-.64,z+h*.42+1.44,.5,.5,.51,pale,6)
    if style!='yard':
        box(0,y-.61,z+h,6.6,.55,3.31,c)
        for j in range(4):box(0,y-.61,z+h+j*1.08,6.73,.74,.126,steel)
        for i in range(-5,6):box(i*.61,y-.61,z+h,.123,.71,3.43,steel)

def passage(a,b,z,w):
    island(a,b,z,w,3)
    for s in sides:
        boat(s*(w/2+1.62),(a+b)/2,z)
        x=s*(w/2+1)
        rod((x,a,z),(x,a,z+4.1),.17,ash)
        rod((x,a,z+4.1),(x,b,z+4.1),.17,ash)
        rod((x,b,z),(x,b,z+4.1),.17,ash)

def ticonderoga():
    island(-41,36,Z,14,6)
    island(14,35,Z+6,13.8,6,2.9)
    bridge(29,Z+12,11.45)
    island(-40,-24,Z+6,13.5,6,2.62)
    for s in sides:
        for y in [29,-34]:
            x=s*6.91 if y>0 else s*6.79
            rod((x,y,Z+9),(x+s*.16,y,Z+9),2.48,shade,8)
            rod((x+s*.15,y,Z+9),(x+s*.2,y,Z+9),2.27,'b9bcb6',8)
        x=s*3.36
        box(x,-41,Z+.08,5.91,.16,5.45,black)
        for i in range(14):box(x,-41.11,Z+.11+i*.38,5.71,.14,.33,shade)
        boat(s*5.34,-6,Z+6)
    stack(2.46,9,Z+6,9.8,6.54)
    stack(-2.16,-18,Z+6,9.45,6.54)
    mast(17,Z+12,14.2,2.04)
    mast(-13,Z+6,16.1,2.2)
    stores(4,Z+6,5.99,4)
    deckwork(-31,Z+12,4.91)
    lookout(0,-37,Z+12,1.3)
    lookout(-3.6,22,Z+12,1.05)
    for s in sides:
        post(s*5.41,20,Z+12,.071,5.36,ash,5,.42)
        rail((s*6.48,-37,Z+12),(s*6.48,-27,Z+12))
    landing(-51,Z,5.6)
    for y in [47,61,-65,-74]:fairing(y,Z,4.15)
    return -5,-37,Z+12

def longbeach():
    island(-64,52,Z,15,3)
    island(4,29,Z+3,13.3,6)
    bridge(26,Z+9,14)
    box(0,16,Z+9,17.8,19.3,11.7,steel,1,deck)
    box(0,16,Z+11,18.2,19.72,.32,shade,.94)
    island(9,21,Z+20.7,10.36,3)
    spar(10,Z+23.7,10.2,'yard')
    mast(-44,Z+6,17.2,3.2)
    island(-57,-35,Z+3,10.18,3)
    island(30,41,Z+3,8.3,3)
    for s in sides:
        rail((s*8.54,7.5,Z+20.7),(s*8.54,24.5,Z+20.7))
        boat(s*6,-17,Z+3)
        boat(s*6,-27,Z+3)
        for y in [13,20]:oval(s*6.5,y,Z+22,1.26,1.26,1.64)
        for y in [3,-9,-32]:post(s*6.1,y,Z+3,.14,6.75,ash,5,.43)
    stores(37,Z+3,6.3,6)
    deckwork(-4,Z+3,8)
    deckwork(46,Z+3,6)
    deckwork(-37,Z+6,4)
    for s in sides:
        lookout(s*3.19,18,Z+23.7,1.28)
        lookout(s*3.13,-50,Z+6,.91)
        for j in range(4):
            wall(s*8.94,16,Z+12.6+j*1.69,16.33,.13,'758a94')
        rod((s*3.42,10,Z+24),(s*2.11,-44,Z+18),.047,deck,3)
    for y in [61,78]:fairing(y,Z,5)
    fairing(-52,Z+6,5)
    landing(-90,Z,6)
    return -6.77,8,Z+20.7

def belknap():
    island(2,36,Z,13.35,3)
    island(7,30,Z+3,11.7,3)
    bridge(26,Z+6,11.7)
    island(6,18,Z+6,8.22,3)
    spar(12,Z+9,16,'steel')
    passage(-12,2,Z,10.5)
    island(-37,-12,Z,12.76,3)
    island(-35,-15,Z+3,8.61,3)
    spar(-22,Z+6,14,'yard')
    stores(-31,Z+3,5.48,5)
    deckwork(-30,Z+6,3.72)
    lookout(-3.47,18,Z+9,1.28)
    lookout(2.55,-16.5,Z+6,.91)
    for s in sides:
        box(s*6.53,21,Z+5.9,2.43,12,.24,ash,.33,deck)
        rail((s*7.59,15.5,Z+6.14),(s*7.59,26.5,Z+6.14))
    fairing(50,Z,4.7)
    fairing(-46,Z,4.8)
    landing(-66,Z,5.34)
    return -3.45,7,Z+9

def leahy():
    island(1,33,Z,12.7,3)
    island(6,27,Z+3,10.36,3)
    island(9,19,Z+6,7.4,3)
    bridge(23,Z+6,10.68)
    spar(12,Z+9,15.2,'dark')
    island(-33,-12,Z,11.83,3)
    island(-27,-14,Z+3,8.71,3)
    spar(-18,Z+6,16,'dark')
    passage(-12,1,Z,9.7)
    stores(4,Z+3,5.29,4)
    for s in sides:
        lookout(s*2.61,17,Z+9,1.21)
        rod((s*3,11,Z+19),(s*3,-19,Z+17),.052,black,3)
    deckwork(4,Z+3,6.1)
    lookout(0,-23,Z+6,1.61)
    fairing(43,Z,5.17)
    fairing(-49,Z,5.17)
    fairing(-30,Z+3,4.6)
    landing(-67,Z,4.89)
    return -4,-25,Z+6

def virginia():
    island(2,34,Z,14.68,6)
    island(6,23,Z+6,10.4,3)
    bridge(26,Z+6,12.2)
    spar(14,Z+9,17.9,'yard')
    island(-35,-11,Z,13.76,6)
    spar(-18,Z+6,15.4,'yard')
    passage(-11,2,Z,11.9)
    stores(10,Z+6,6.4,5)
    lookout(2.88,20,Z+9,1.34)
    lookout(-3.51,-27,Z+6,1.09)
    deckwork(8,Z+9,5.24)
    deckwork(-32,Z+6,6.13)
    stores(-24,Z+6,5.79,6)
    fairing(-28,Z+6,4.21)
    for y in [43,57,-43,-58]:fairing(y,Z,4.4)
    for s in sides:
        box(s*4.44,-75,Z,3.37,9.72,2,ash,.47,steel)
    for y in [-70,-83]:stripe(-6,y,Z+.04,6,y,.22,white)
    return -4.55,7,Z+9

def california():
    island(1,31,Z,14.39,3)
    island(9,29,Z+3,11.72,3)
    bridge(24,Z+6,11.9)
    island(7,19,Z+6,8,3)
    spar(13,Z+9,18.9,'steel')
    passage(-12,1,Z,11.65)
    island(-39,-12,Z,13.23,3)
    island(-32,-14,Z+3,10.57,3)
    island(-27,-15,Z+6,7.89,3)
    spar(-20,Z+9,15.43,'yard')
    stores(-21,Z+3,5.96,6)
    lookout(2.35,-25,Z+9,1.31)
    lookout(-2.35,17,Z+9,1.22)
    deckwork(-35,Z+3,5.81)
    deckwork(5,Z+3,8.47)
    stores(15,Z+3,6.48,5)
    for y in [38,48,57,-48,-59]:fairing(y,Z,4.56)
    landing(-75,Z,5.46)
    return -3.38,8,Z+9

for draw in (ticonderoga,longbeach,belknap,leahy,virginia,california):
    key=draw.__name__
    length,beam,D,Z,stern,rise,rake,number=lines[key]
    L,B=length/2,beam/2
    begin(key,length)
    shell()
    x,y,z=draw()
    post(x,y,z,.093,5.81,ash,5,.58)
    rod((x,y,z+4.68),(x*.58,y+2.27,z),.046,shade,3)
    post(x,y,z+5.81,.136,.17,gold)
    finish(x,y,z+5.74)
