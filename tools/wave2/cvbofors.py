"""Open USN 40 mm stations, local +Y, metres above deck.

NavWeaps WNUS_4cm-56_mk12 twin and quad sketches, Hornet 80-G-413915
and Alaska K-3740. Pair spacing from the US mounting notes. Platform
extent, controls, colours and silhouette details estimated for patrol LOD.
"""
from wartime_light import _turn, iron, shadow, black, bore
from subguns import grey, wash

sides=(-1,1)
h=1.55


def gun(b,x):
    b.box(x,-.336,h-.139,.206,1.046,.272,shadow,.026,grey)
    b.box(x,-.494,h+.133,.166,.487,.157,iron,top=black)
    # Feed guides and a four-round clip with dark green noses.
    for s in sides:
        b.box(x+s*.072,-.628,h+.286,.028,.109,.208,grey)
    for i in range(4):
        z=h+.307+.052*i
        _turn(b,x,z,[(-.71,.026,'d7b474'),(-.423,.025,'ba945d'),
              (-.286,.008,'425b4c')],4)
    b.box(x,-.693,h+.286,.058,.022,.206,shadow)
    # Ribbed jacket, long chase, bell and recessed mouth.
    rings=[(.135,.103,iron)]
    for i in range(4):
        y=.213+i*.149
        rings.extend([(y,.112,shadow),(y+.034,.098,black)])
    rings.extend([(.799,.094,iron),(.823,.066,grey),(2.152,.044,iron),
                  (2.177,.051,shadow),(2.38,.079,iron),(2.38,.066,wash),
                  (2.192,.02,black),(2.119,.02,bore)])
    _turn(b,x,h,rings,6)


def station(b,offset):
    centres=(-offset,offset) if offset else (0,)
    r=.84 if offset else .64
    b.post(0,0,0,r,.071,shadow,12,.93)
    b.post(0,0,.071,r*.89,.205,iron,12)
    b.limits.append(len(b.v))
    b.post(0,0,.276,r*.96,.098,grey,12)
    w=offset+1.055
    b.box(0,-.31,.374,2*w,1.918,.103,shadow,.25,iron)
    for c in centres:
        for s in sides:
            x=c+s*.318
            b.box(x,.015,.477,.159,.998,h-.477,shadow,t=.53)
            b.rod((c+s*.23,0,h),(c+s*.424,0,h),.163,grey,8)
            b.rod((c+s*.424,0,h),(c+s*.448,0,h),.089,iron,6)
            # Twin case chutes pointing out over the carriage.
            b.box(c+s*.106,.363,.477,.184,.816,.157,grey,top=shadow)
            b.box(c+s*.106,.772,.507,.143,.013,.096,black)
    for s in sides:
        x=s*(w-.303)
        # Seats, controls and outer rail.
        b.post(x,-.541,.477,.056,.41,shadow,6)
        b.post(x,-.541,.887,.193,.057,grey,9)
        b.box(x,-.739,.899,.332,.042,.271,shadow)
        b.box(x,.191,.477,.35,.457,.649,grey,0,shadow,t=.8)
        b.rod((x,.038,1.036),(x,-.191,1.036),.039,iron,6)
        _turn(b,x,1.036,[(-.179,.154,black),(-.15,.154,iron),
              (-.15,.128,shadow),(-.179,.128,iron),(-.179,.154,black)],8,False)
        b.box(x,-.164,1.025,.292,.021,.022,iron)
        b.box(x,-.164,.889,.021,.02,.294,shadow)
        a=s*(w-.052)
        for y in (-.98,.343):
            b.post(a,y,.477,.023,.918,grey,4)
        b.rod((a,-.98,1.395),(a,.343,1.395),.024,wash,5)
        b.rod((a,-.98,1.395),(s*(w-.504),-.98,1.395),.024,grey,5)
    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    for c in centres:
        b.rod((c-.318,0,h),(c+.318,0,h),.107,iron,8)
        for s in sides:
            gun(b,c+s*.1215)
    for s in sides:
        x=s*(w-.303)
        z=h+.209
        b.rod((s*(offset+.184),.356,h),(x,.356,z),.032,shadow,6)
        _turn(b,x,z,[(.342,.138,iron),(.37,.138,grey),(.37,.123,iron),
              (.342,.123,iron),(.342,.138,black)],8,False)
        b.box(x,.355,z-.007,.26,.014,.014,black)
        b.box(x,.355,z-.13,.014,.014,.26,black)


class pair:
    @staticmethod
    def draw(b):
        station(b,0)


class quad:
    @staticmethod
    def draw(b):
        station(b,.762)
