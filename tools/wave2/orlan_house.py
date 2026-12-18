"""Kirov 092. Project 1144 deckhouses, boats and fixed fire-control gear."""
from slip import *
from frigate_pair import door, vents
from cg47 import lifering
from kashin import oxide


def top_dome(y,z,d):
    # The two inclined 3R41 housings stand in tall, forked cradles.
    post(0,y,z,3.65,.31,shade,16)
    post(0,y,z+.31,2.75,1.23,steel,16,.85)
    post(0,y,z+1.54,2.88,.33,black,16)
    box(0,y,z+1.87,6.17,5.28,1.43,ash,.66,shade)
    center=V((0,y,z+5.94))
    axis=V((0,d*.82,.572))
    for a,b,r,t,c in [(-2.58,-1.86,1.86,1.42,shade),(-1.86,1.33,2.65,1,'657781'),
                      (1.33,1.54,2.72,1,ash),(1.54,1.96,2.63,.89,'495962'),
                      (1.96,2.27,2.34,.69,'51646b'),(2.27,2.41,1.62,.31,'596c74')]:
        rod(center+a*axis,center+b*axis,r,c,20,t)
    for s in sides:
        x=2.86*s
        box(x,y,z+3.3,.57,3.97,2.91,pale,.14,steel,0,.65)
        rod((s*2.49,y,z+5.94),(s*3.18,y,z+5.94),.82,steel,12)
        box(x,y-d*1.67,z+2.19,.88,1.94,2.22,steel,.15)
        for j in range(3):
            box(s*3.11,y+d*(.43+j*.46),z+2.16,.15,.2,1.04,shade)


def arcade(s):
    # Walk-through opening behind the chamfered reveals on the launch deck.
    box(7*s,-6,8.28,.12,80,3.44,black)
    for i in range(20):
        y=-44+4*i
        if i in (0,3,4,5,9,10,11,14,15,18):
            box(8.52*s,y,8.25,2.96,4,3.49,steel)
            if i in (3,9,15):
                door(s*10,y,8.25,s)
            elif i in (4,5,10,18):
                vents(s*10,y,9.53,s,2.57)
            else:
                lifering(s*10,y,9.89,s)
            continue
        def frame(x,w,h,k):
            return [V((s*x,y+a,10+b)) for a,b,_ in ring(0,0,0,w,h,k)][::s]
        outer=[V((10*s,y+a,10+b)) for a,b in
               [(2,-1.75),(2,1.75),(1,1.75),(-1,1.75),(-2,1.75),(-2,-1.75),
                (-1,-1.75),(1,-1.75)]][::s]
        inner=frame(10,3.11 if i%4 else 2.11,2.24,.47)
        join(outer,inner,steel)
        join(inner,frame(9.64,3.11 if i%4 else 2.11,2.24,.47),shade)
        if i%3==1:
            post(s*8.13,y,8.25,.19,3.49,shade)
        if i%4==0:
            box(8*s,y,8.25,1.39,2.03,1.28,steel,.13,shade)
    rail((9.43*s,-46,8.25),(9.43*s,34,8.25),1.15)


def rafts(s,x,y,z,n):
    box(x*s,y,z,1.76,n*.94,.18,shade)
    for i in range(n):
        u=y+(i-(n-1)/2)*.94
        for a,b,r,t,c in [(-.88,-.69,.26,1.55,pale),(-.69,.69,.405,1,white),
                          (.69,.88,.405,.65,pale)]:
            rod((s*(x+a),u,z+.59),(s*(x+b),u,z+.59),r,c,8,t)
        for a in (-.47,.47):
            rod((s*(x+a),u,z+.59),(s*(x+a+.083),u,z+.59),.425,deck,8)


def launch(s,y):
    x=s*9.61
    for j in (-3.27,3.27):
        box(x,y+j,12,3.67,.42,.67,shade)
    def hull_row(z,k,l):
        return [(x+a*k,y+b*l,z) for a,b in
                [(1.36,-5.72),(1.76,-2),(1.71,2.7),(1.17,4.81),(.14,6.28),
                 (-.14,6.28),(-1.17,4.81),(-1.71,2.7),(-1.76,-2),(-1.36,-5.72)]]
    rows=[hull_row(*p) for p in [(12.27,.49,.78),(12.88,.82,.93),(13.72,1,1),
                                 (13.92,1.02,1.01),(14.03,.99,1)]]
    for a,b,c in zip(rows,rows[1:],(rust,steel,black,pale)):
        join(a,b,c)
    add(rows[0][::-1],shade)
    add(rows[-1],deck)
    box(x,y-.7,14.03,2.65,7.62,.68,ash,.3)
    box(x,y+1.4,14.71,2.56,3.28,.87,glass,.43,dy=-.29)
    box(x,y+1.11,15.58,2.78,3.57,.16,white,.43)
    box(x,y-2.42,14.71,2.45,4.07,.44,pale,.24,ash)
    for d in sides:
        for j in (-.77,.16,1.09):
            box(x+d*1.28,y+1.4+j,14.71,.11,.107,.87,pale,dy=-.29)
        for j in (-3,-2,-1):
            box(x+d*1.33,y+j,14.24,.063,.57,.28,ink)
        box(x+d*1.32,y-.9,11.73,.22,11,.27,steel)
        rod((7*s,y+d*3.27,9.55),(s*11.28,y+d*3.27,11.82),.25,shade,4)
    box(x,y+2.99,14.71,.12,.17,.87,ash,dy=-.29)


def crane(s):
    x=s*10.27
    post(x,-29,12,1.64,.34,deck,12)
    post(x,-29,12.34,1.29,2.69,steel,12,.76)
    post(x,-29,15.03,1.53,.27,black,12)
    box(x,-29,15.3,2.57,3.8,1.48,ash,.42,shade)
    box(x,-30,16.78,2.25,1.65,.85,glass,.29)
    box(x,-30,17.63,2.52,1.9,.16,pale,.22)
    rod((x-.62,-28.85,21.25),(x+.62,-28.85,21.25),.14,ash,5)
    for d in sides:
        a=(x+d*.91,-28,16.31)
        b=(x+d*.42,-42,20.65)
        rod(a,b,.47,ash,4,.56)
        rod((x+d*.96,-30,17.74),(x+d*.5,-28.85,21.25),.143,steel,5)
        rod((x+d*.5,-28.85,21.25),b,.065,black,4)
        rod((x+d*.5,-28.85,21.25),a,.148,steel,4)
        rod(b,(x,-42,16.42),.062,ink,4)
    rod((x-.66,-42,20.65),(x+.66,-42,20.65),.4,shade,8)
    post(x,-42,16,.39,.58,steel)
    for j in range(7):
        def brace(i):
            return (x+(-1)**i*(.91-i*.07),-28-2*i,16.31+i*.62)
        rod(brace(j),brace(j+1),.171,shade,4)


def command():
    box(0,29.43,12,15.76,17.44,3.69,steel,2.37)
    box(0,29.43,15.69,16.12,17.68,.31,pale,2.41,oxide)
    box(0,28.04,16,13.45,14.22,4.52,ash,1.48)
    box(0,28.29,20.52,20.62,14.51,.37,pale,2.71,oxide)
    box(0,28.47,20.89,15.64,14.12,1.39,steel,1.75)
    # Faceted windscreen, alternating panes with light mullions.
    a=ring(0,28.47,22.28,15.64,14.12,1.75)
    b=ring(0,28.67,23.56,16.18,14.51,1.84)
    for i,n in enumerate((2,9,2,11,2,9,2,10)):
        for j in range(n):
            for u,v,c in [(j,j+.21,pale),(j+.21,j+1,ink if j%3 else glass)]:
                add([V(r[i-1]).lerp(V(r[i]),t/n) for r,t in
                     [(a,u),(a,v),(b,v),(b,u)]],c)
    box(0,28.67,23.56,16.76,15,.16,shade,1.92)
    box(0,28.67,23.72,17.11,15.38,.28,pale,2,oxide)
    for s in sides:
        for i in range(5):
            box(s*(1.01+i*1.03),35.16,18.85,.57,.12,.56,glass)
        for i in range(7):
            for z,x in [(14,7.88),(19,6.73)]:
                box(s*x,23.72+i*1.38,z,.14,.59,.55,glass)
        for y in (24,28,32):
            rod((s*6.69,y,17.21),(s*10.21,y,20.58),.21,shade,4)
        door(s*6.73,22.91,16,s)
        lifering(s*7.9,29,13.44,s)
        box(s*10.19,28.23,20.89,.21,9.11,1.23,ash)
        rod((s*10.19,32.78,21.43),(s*7.68,35.38,21.43),.79,ash,4)
        post(9.38*s,31,20.89,.3,1.39,shade)
        post(9.38*s,31,22.28,.38,.41,'459884' if s>0 else orange)
        rail((8.33*s,23.65,24),(8.33*s,34.31,24))
        box(s*8.49,27,15.66,3.19,7,.37,pale,.51,oxide)
        rail((s*9.91,24,16),(s*9.91,30,16))
        rafts(s,8.65,27.42,16,5)
        post(s*5.59,31.7,24,.12,3.63,ash,6,.23)
        post(s*5.67,25.36,24,.69,1.02,steel)
        oval(s*5.67,25.36,25.71,.84,.84,.93,pale)
    rail((-6.54,36.2,24),(6.54,36.2,24))
    top_dome(27.27,24,1)


def stern():
    box(0,-56.83,11.97,14.22,12.27,3.65,steel,2.48)
    box(0,-56.83,15.62,14.51,12.54,.38,ash,2.59,oxide)
    box(0,-56.89,16,10.24,10.94,4.81,ash,1.72,shade,1,.76)
    box(0,-56.1,20.81,10.24,10.18,.37,pale,1.72,oxide)
    top_dome(-56.25,21.18,-1)
    post(0,-62.54,16,2.04,.36,deck,12)
    box(0,-62.53,16.36,3.58,3.17,1.65,steel,.48,shade)
    rod((0,-62.16,18.67),(0,-64.22,19.38),1.32,ash,12,1.24)
    rod((0,-64.22,19.38),(0,-64.41,19.45),1.66,shade,12)
    for s in sides:
        rail((s*7.1,-60.52,16),(s*7.1,-59.05,16),.73)
        rail((s*5,-59.5,21.18),(s*5,-52.83,21.18))
        door(7.11*s,-54,12,s)
        vents(7.11*s,-58.45,13.31,s,3.68)
        post(5.99*s,-54.38,16,.96,1.27,steel,18,.77)
        post(5.99*s,-54.38,17.27,.74,.14,deck,18)
        post(5.99*s,-54.38,17.41,.86,.12,ash,18)
        rounded(5.99*s,-54.38,18.36,1.04,1.04,1.35,pale,20,10)
        # Open shoulder galleries wrap the after director house.
        x=s*5.56
        box(x,-58.3,18.84,3.34,5.27,.25,steel,.45,oxide)
        rail((s*7.1,-60.47,19.09),(s*7.1,-56.1,19.09))
        rail((s*6.83,-60.78,19.09),(s*4.07,-60.78,19.09))
        for y in (-60.01,-56.46):
            rod((s*4.82,y,16),(s*6.88,y,18.85),.15,shade,4)
        post(x,-58.6,19.09,.74,.62,shade)
        post(x,-58.6,19.71,.86,1.03,pale,12,.76)
        rod((s*6.92,-56.4,19),(s*6.92,-56.4,23.72),.068,shade)
        rod((s*6.92,-56.4,23.72),(s*3.84,-43.7,25.74),.047,deck)
        for j in range(3):
            box(s*(2.12+j),-62.99,13.66,.52,.09,.74,glass)


def draw():
    box(0,-55.45,8.25,17.52,19.27,3.49,steel,1.07)
    box(0,-6,8.25,13.91,81,3.49,shade)
    box(0,35.7,8.25,17.53,4.71,3.49,steel,.86)
    box(0,-56.06,11.74,17.94,17.94,.23,pale,1.22,oxide)
    box(0,-6.435,11.74,20.39,81.69,.26,pale,.35,oxide)
    box(0,36.07,11.74,17.99,3.86,.26,pale,.21,oxide)
    box(0,-15,12,14,72,3.68,steel,.66)
    box(0,-15,15.68,14.23,72,.32,pale,.75,oxide)
    for s in sides:
        arcade(s)
        for y in (-42,-32,-6,2):
            door(7*s,y,12,s)
            vents(7*s,y+2.09,13.26,s,2.56)
        for y in (-57,-52):
            vents(8.76*s,y,9.56,s,3.85)
        door(8.76*s,-60.33,8.25,s)
        for y in (-18,13.36):
            launch(s,y)
        box(s*9.83,-29,11.67,4.81,5.36,.36,ash,.76,oxide)
        crane(s)
        for y in (-38,-1,31):
            rafts(s,8.87,y,12,5)
        for a,b in [(-46,-31),(-10,6),(21,33)]:
            rail((s*10.11,a,12),(s*10.11,b,12))
        for y in (-39,-36,-33,-8,-5,-2,1,4):
            box(7.19*s,y,12,.38,.22,3.77,ash)
        lifering(7*s,-43.57,13.44,s)
    command()
    stern()
