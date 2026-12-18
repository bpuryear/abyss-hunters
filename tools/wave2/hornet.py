"""CV-12, early Pacific fit. HAER WA-34 view 123 and 80-G-284087
inform the galleries, mast and disruptive paint. Heights, fittings and
distribution of light weapons are reconstructions.
"""
from slip import *
from cvbofors import ready, shield

navy, haze, wash, shadow, soot = '364453','96a7b1','bbc6c9','536878','1e2a34'


def tub(x,y,z,r,h,c,n=18):
    # Open shields with a turned lip. Share the segments around the well.
    def rim(d,a):
        return [(x+d*cos(i*tau/n),y+d*sin(i*tau/n),a) for i in range(n)]
    join(rim(r,z),rim(r,z+h),c)
    join(rim(r,z+h),rim(r-shield,z+h),haze)
    join(rim(r-shield,z+h),rim(r-shield,z),shadow)


def batteries():
    points=[]
    for s in sides:
        for j,z in enumerate((17.8,22.4)):
            y=5+s*(31-9*j)
            points.append(('twin',15,y,z,0,s))
            box(15,y-s*2,15.5,7.6,10.6,z-15.87,navy if s<0 else haze,1.6)
            post(15,y,z-.46,4.15,.45,shadow,24)
            post(15,y,z-.18,4.15,.18,deck,24)
            for i in sides:
                rod((11.93,y+i*2,9.24),(18.4,y+i*2,15.68),.28,shadow,5)
                box(11.18,y+i*1.8,15.64,.14,.24,z-16.08,steel)
        for x,y,r,kind in [(-20,61*s,2.6,'five'),(-20,69*s,2.6,'five'),
                           (-20,35*s,2.4,'quad'),(20,88*s,2.4,'quad')]:
            points.append((kind,x,y,16,x/20,0))
            d=x/20
            box(17*d,y,15.01,6.4,2*r+.38,.84,shadow,.53,deck)
            post(x,y,15.27,r,.73,haze,20)
            tub(x,y,15.97,r,.77,haze,20)
            if kind=='quad':ready(base,x,y,16,r,pi if x<0 else 0)
            for i in sides:
                rod((11.9*d,y+1.6*i,9.15),(21*d,y+1.6*i,15.56),.29,shadow,4)
                rod((17*d,y+1.6*i,12.36),(17*d,y+1.6*i,15.42),.17,steel,4)
                box(18*d,y+i*(r-.17),15.75,1.12,.38,1.02,steel,top=shadow)
        box(-19,65*s,15.28,4,3.6,.53,steel,top=deck)
        rail((-20.9,63.3*s,15.8),(-20.9,66.7*s,15.8))
    for y in (-10,-3,7,18):
        points.append(('quad',19.8,y,22.8,1,0))
        box(18.2,y,22.03,3.6,4.72,.6,shadow,top=deck)
        post(19.8,y,22.15,2.4,.65,haze,20)
        tub(19.8,y,22.77,2.4,.77,haze,20)
        ready(base,19.8,y,22.8,2.4,0)
        for i in sides:
            rod((17.7,y+i*1.21,18.93),(21.45,y+i*1.21,22.3),.21,shadow,4)
    return sorted(points, key=lambda p: (('twin','five','quad').index(p[0]), p[2] if p[0]=='twin' else 0))


def windows(x,y,z,w,l):
    box(x,y,z,w,l,1.34,haze,.88)
    box(x,y,z+1.31,w+.08,l+.08,1,ink,.87,dy=.16)
    box(x,y+.12,z+2.29,w+.54,l+.53,.23,wash,1,deck)
    for s in sides:
        for i in range(-3,4):
            box(x+i*(w-1.7)/6,y+s*(l/2+.04),z+1.29,.11,.13,1.04,haze,dy=.16)
        for i in range(-4,5):
            box(x+s*(w/2+.04),y+i*(l-1.68)/8,z+1.29,.13,.11,1.04,haze,dy=.16)
        box(x+s*(w/2+.21),y,z-.14,.63,l-.66,.26,shadow,top=deck)
        rail((x+s*(w/2+.5),y-l/2+.47,z+.1),(x+s*(w/2+.5),y+l/2-.47,z+.1))


def housework():
    for y in range(-11,23,3):
        rod((11.93,y,9.22),(18.12,y,15.77),.237,shadow,4)
        rod((15.74,y,13.14),(15.74,y,15.74),.152,steel,4)
    box(15,5,15.49,6.8,36,6.67,haze,.78)
    box(15,5,22.1,7.08,35.44,.31,shadow,.79,deck)
    for s in sides:
        x=15+s*3.4
        for a,b,t,u,c in [(-12,-2,-12,-7,navy),(-2,4,-7,4,shadow),
                          (10,14,4,10,navy),(14,22,10,22,wash)]:
            add([(x+s*.013,y,z) for y,z in [(a,15.5),(b,15.5),(u,22.1),(t,22.1)]][::s],c)
        for i in range(-10,22,4):
            box(x,i,17.56,.12,.97,1.98,shadow)
            box(x+s*.062,i,17.66,.093,.83,1.78,haze)
            rod((x,i,18.96),(x+s*.15,i,18.96),.19,ink,8)
            box(x+s*.135,i+.25,18.38,.06,.28,.055,deck)
            box(x,i+1.56,18.48,.15,1.44,1.48,navy)
            for j in range(5):
                box(x+s*.09,i+1.56,18.59+.27*j,.15,1.45,.07,steel)
            for j in (0,1,2):
                rod((x,i+j*1.21,21.26),(x+s*.087,i+j*1.21,21.26),.21,ink,8)
    # Forward navigation bridge and flag bridge, aft aircraft control.
    box(14.33,5,22.34,5.63,29.9,3.37,shadow,.83)
    for y,l in [(13.65,12.42),(-6.41,7.7)]:
        box(14.1,y,25.49,8.81,l,.41,haze,1.2,deck)
        windows(14.13,y,25.86,7.15,l-1.41)
        for s in sides:
            for j in range(-3,4):
                a=y+j*(l-2.52)/6
                rod((14.3+2.38*s,a,23.82),(14.1+4.17*s,a,25.66),.126,steel,4)
    windows(14.37,13,28.33,6,9.14)
    box(14.36,12.57,30.8,5.6,6.7,1.08,haze,.73,deck)
    for s in sides:
        for y,z in [(17.76,28.28),(10.16,30.73),(-7.5,28.24)]:
            x=14.23+s*3.08
            post(x,y,z-.24,1.28,.41,shadow,14)
            tub(x,y,z+.15,1.28,.91,haze,14)
            post(x,y,z+.14,.26,1.31,shadow)
            rod((x,y,z+1.46),(x+s*.58,y,z+1.46),.33,haze,10)
            rod((x+s*.56,y,z+1.46),(x+s*.61,y,z+1.46),.25,wash,10)
        for j in range(2):
            x=14.36+s*2.78
            box(x,12.35+j*1.41,30.85,.16,1.17,.83,navy)
            for i in range(3):
                box(x+s*.093,11.97+i*.38+j*1.41,30.91,.08,.055,.74,haze)


def screen(x,y,z,w,h,cols,rows):
    for j in range(cols+1):
        a=x+w*(j/cols-.5)
        rod((a,y,z),(a,y,z+h),.046 if j%4==0 else .025,soot,4)
    for j in range(rows+1):
        a=z+h*j/rows
        rod((x-w/2,y,a),(x+w/2,y,a),.042,soot,4)
    for s in sides:
        rod((x,y-.36,z),(x+s*w/2,y,z+h),.062,navy,4)


def director(y,z,d):
    x=14.35
    post(x,y,z-.15,1.55,1.46,steel,12,.81)
    post(x,y,z+1.26,1.47,.35,navy,16)
    box(x,y,z+1.59,3,2.67,2.07,haze,.39,deck)
    rod((x-2.37,y,z+2.83),(x+2.37,y,z+2.83),.4,steel,8)
    for s in sides:
        box(x+s*2.16,y,z+2.48,.73,1.2,.8,haze,.14,shadow)
        box(x+s*2.16,y+d*.6,z+2.79,.46,.09,.22,ink)
        rod((x+s*.64,y,z+3.53),(x+s*.64,y+.68,z+4.86),.111,shadow)
    screen(x,y+.48,z+4.05,3.4,1.55,8,4)


def uptake():
    x=14.51
    box(x,2.04,25.45,5.25,9.62,9.56,shadow,1.35,dy=-1.13)
    box(x,.96,34.64,5.65,9.98,.48,navy,1.66,deck)
    box(x,.82,35.07,5.24,9.58,1.19,soot,1.55,'11191e',dy=-.22,t=.95)
    for i in range(-3,4):
        rod((12.3,.61+i,36.29),(16.72,.61+i,36.29),.067,shadow,4)
    for s in sides:
        a=x+s*2.64
        add([(a,y,z) for y,z in [(-1.12,25.71),(4.53,25.71),(.08,34.64),(-2.3,34.64)]][::s],navy)
        for y in (-1.5,-.95,4.25):
            rod((a,y+1,25.5),(a,y,35.6),.173,haze,7)
        box(a,1.17,31,1.88,7.82,.22,steel,.31,deck)
        rail((a+s*.9,-2.3,31.2),(a+s*.9,4.57,31.2))
        for i in range(5):
            y=-1.47+i*1.37
            rod((a,y,29.95),(a+s*.79,y,31.08),.087,steel,4)
            box(a+s*.37,y,31.22,.77,1.16,.8,shadow,top=haze)


def tripod():
    top=(14.5,8.42,39.9)
    rod((14.5,11.7,31.17),top,.53,shadow,10,.6)
    for s in sides:
        rod((14.5+s*2.38,5,25.56),top,.42,steel,8,.58)
        rod((14.5+s*2,5.62,28.8),(14.5-s*1.03,6.94,33.97),.129,shadow)
        rod((14.5+s*1.1,6.82,33.53),(14.5,10.51,34.19),.14,steel)
    box(14.5,8.45,37.04,5,4.21,.39,shadow,.88,deck)
    box(14.5,8.45,37.39,4.17,3.53,1.31,navy,.62,deck)
    post(14.5,8.43,38.62,.37,6.95,shadow,10,.26)
    post(14.5,8.43,40.13,1.45,.31,steel,12)
    post(14.5,8.43,40.44,.66,.91,navy,8)
    screen(14.5,8.64,41.18,3.42,1.38,8,3)
    rod((6,8.39,36.64),(23,8.39,36.64),.14,steel,6)
    for s in sides:
        x=14.5+8.5*s
        rod((x,8.39,36.64),(14.5,8.39,39.81),.041,navy,4)
        rod((14.5,9,35.1),(x-s*1.8,8.39,36.64),.093,shadow,4)
        post(x,8.39,36.62,.053,1.34,soot,4)
        for i in range(4):
            rod((x-s*(.84+i*.59),8.39,36.64),(14.22+s*(3.65-.21*i),10.13,31.56),.022,soot,3)
    rod((10,14,39),(14.5,8.43,39.8),.063,steel)
    rod((10,14,39),(11.93,13.6,31.65),.081,haze)
    # Large rectangular SK bedstead aft of the funnel.
    box(14.5,-3.98,28.26,3.2,2.86,5.19,shadow,.43)
    for s in sides:
        for j in sides:
            rod((14.5+s*1.35,-4.22+j,33.26),(14.5+s*.7,-4.22+j*.65,37.57),.134,navy)
            rod((14.5+s*1.35,-4.22+j,33.26),(14.5-s*.7,-4.22+j*.65,37.57),.081,shadow,4)
    post(14.5,-4.22,37.42,1.78,.35,navy,12)
    post(14.5,-4.22,37.73,.67,.88,steel)
    screen(14.5,-4.02,38.41,5.65,4.22,16,11)


def draw():
    points=batteries()
    light_galleries()
    housework()
    uptake()
    director(14.09,31.87,1)
    director(-8.05,28.36,-1)
    tripod()
    return (10,14,39),points


def light_galleries():
    # Representative ready-use lockers and shielded single Oerlikons.
    for s in sides:
        for d,y in ((1,s*76),(1,s*103),(-1,s*85)):
            box(d*18.36,y,15.07,4.62,10.32,.56,steel,.84,deck)
            box(d*20.59,y,15.6,.14,8.64,.83,haze,top=wash)
            for a in sides:
                box(d*18.63,y+a*5.05,15.6,2.46,.15,.83,haze)
                rod((d*19.84,y+a*5.05,16.39),(d*20.59,y+a*4.29,16.39),.1,haze,5)
                for i in range(2):
                    box(d*18.57,y+a*(1.54+i*2.72),15.59,.92,.77,.8,shadow,top=steel)
                    box(d*18.57,y+a*(1.54+i*2.72),16.35,1.05,.89,.12,haze)
            for j in (-1,0,1):
                b=y+3*j
                foot=(d*15.93,b,13.77)
                rod(foot,(d*20.28,b,15.27),.19,shadow,4)
                rod(foot,(d*15.93,b,16.56),.21,steel,4)
                rod(foot,(d*13.91,b,16.56),.14,shadow,4)
                x=d*19.43
                post(x,b,15.6,.46,.15,navy,8)
                post(x,b,15.74,.26,1.02,steel,8,.66)
                box(x,b,16.69,.49,.42,.46,shadow)
                for a in sides:
                    box(x+d*.14,b+a*.334,16.51,.078,.46,.83,haze,dy=a*.08)
                    rod((x,b+a*.173,17.09),(x-d*.65,b+a*.23,16.93),.037,soot,4)
                rod((x-d*.45,b,17.04),(x+d*.31,b,17.2),.12,navy,6)
                rod((x-d*.17,b-.12,17.28),(x-d*.17,b+.12,17.28),.206,soot,8)
                rod((x+d*.28,b,17.19),(x+d*1.94,b,17.55),.061,soot,6,.72)
