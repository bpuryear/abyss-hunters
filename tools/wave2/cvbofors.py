"""Open USN 40 mm stations, local +Y, metres above deck.

NavWeaps WNUS_4cm-56_mk12 twin and quad sketches, Hornet 80-G-413915
and Alaska K-3740. Pair spacing from the US mounting notes. Platform
extent, controls, colours and silhouette details estimated for patrol LOD.
"""
from math import cos, sin, tau
from wartime_light import _turn, iron, shadow, black, bore
from subguns import grey, wash

sides=(-1,1)
h=1.55
# Apparent width of the folded top edge at game scale. The rack backs
# sit on the same inner face as the lower wall.
shield=.044


def gun(b,x):
    b.box(x,-.336,h-.139,.206,1.046,.272,shadow,.026,grey)
    b.box(x,-.494,h+.133,.166,.487,.157,iron,top=black)
    # Hinged cover strips and curved coolant return above each receiver.
    for s in sides:
        b.box(x+s*.061,-.097,h+.133,.019,.234,.018,wash)
        b.box(x+s*.072,-.628,h+.286,.028,.109,.208,grey)
    path=[(-.27,.19),(-.18,.273),(-.076,.29),(.106,.205),(.19,.072)]
    for (a,u),(d,v) in zip(path,path[1:]):
        b.rod((x,a,h+u),(x,d,h+v),.022,grey,5)
    # Brass, green and a light tip as seen in Alaska K-3740.
    for i in range(4):
        z=h+.307+.052*i
        _turn(b,x,z,[(-.71,.026,'d7b474'),(-.46,.025,'ba945d'),
              (-.317,.014,'425b4c'),(-.286,.008,'d4d6bf')],4)
    b.box(x,-.693,h+.286,.058,.022,.206,shadow)
    # Three separate sleeves sit over the continuous barrel. The small
    # ridges disappear at distance without breaking the barrel silhouette.
    for j in range(3):
        start=.136+j*.216
        rings=[(start,.086,iron)]
        for i in range(4):
            y=start+i*.054
            rings.extend([(y+.025,.104,'192228'),(y+.053,.086,'313a40')])
        _turn(b,x,h,rings,7,False)
    _turn(b,x,h,[(.131,.088,iron),(.776,.088,iron),(.823,.066,grey),
                 (2.152,.044,'566369'),(2.177,.047,shadow),(2.375,.079,iron),
                 (2.367,.064,wash),(2.192,.02,black),(2.119,.02,bore)],12)


def controls(b,x,s):
    # Pressed pan with a turned-up lip, narrow back strap and foot plates.
    b.post(x,-.541,.477,.056,.41,shadow,6)
    def pan(r,z):
        return [(x+r*cos(a*tau/12),-.541+.91*r*sin(a*tau/12),z) for a in range(12)]
    floor=pan(.136,.882)
    lip=pan(.215,.949)
    edge=pan(.201,.956)
    inside=pan(.136,.901)
    b.add(floor[::-1],iron)
    b.join(floor,lip,grey)
    b.join(lip,edge,'b9bfba')
    b.join(edge,inside,wash)
    b.add(inside,shadow)
    for j in sides:
        b.rod((x+j*.137,-.675,.935),(x+j*.166,-.756,1.128),.013,iron,4)
        b.box(x+j*.113,-.159,.537,.111,.165,.177,iron,.015,grey,dy=.071)
        b.box(x+j*.113,-.092,.714,.136,.173,.019,black)
    b.box(x,-.756,1.077,.358,.028,.081,grey,dy=-.012)
    b.box(x,.244,.477,.289,.357,.627,grey,.038,shadow,t=.71)
    b.rod((x,.135,1.036),(x,-.19,1.036),.034,iron,6)
    _turn(b,x,1.036,[(-.179,.167,black),(-.15,.167,iron),
          (-.15,.149,shadow),(-.179,.149,iron),(-.179,.167,black)],12,False)
    for i in range(3):
        a=i*tau/3
        b.rod((x,-.164,1.036),(x+s*.16*cos(a),-.164,1.036+.16*sin(a)),.014,iron,4)
    b.rod((x+s*.155,-.164,1.036),(x+s*.155,-.275,1.036),.019,black,6)


def sight(b,x,s,offset):
    # A cranked bracket, open concentric wires and an arched guard.
    z=h+.242
    a=s*(offset+.184)
    b.rod((a,.356,h),(a+s*.175,.356,z),.023,shadow,5)
    b.rod((a+s*.175,.356,z),(x,.356,z),.019,grey,5)
    for r in (.072,.142):
        _turn(b,x,z,[(.346,r,iron),(.36,r,iron),(.36,r-.009,black),
               (.346,r-.009,black),(.346,r,iron)],12,False)
    for a in (0,tau/4):
        u,v=.142*cos(a),.142*sin(a)
        b.rod((x-u,.353,z-v),(x+u,.353,z+v),.005,black,4)
    # Folded square-section guard. Horizontal end faces stay planar when
    # Blender recentres the two outlying Hornet stations for animation.
    for j in sides:
        b.loft([b.ring(x+j*.133,.353,z,.021,.021),
                b.ring(x+j*.116,.297,z+.13,.021,.021),
                b.ring(x,.297,z+.186,.021,.021)],iron)


def ready(b,x,y,z,r,angle,n=20):
    # Short banks of spare clips on the fixed splinter shield. Approximate
    # the staggered rows seen on Attu, leaving the inboard access open.
    # Use the facet apothem so the tray meets the wall between its posts.
    d=(r-shield)*cos(tau/(2*n))
    for s in sides:
        for j in (1,2,3):
            a=angle+s*(j+.5)*tau/n
            u,v=cos(a),sin(a)
            def place(t,r,h):
                return x+r*u-t*v,y+r*v+t*u,z+h
            def tray(t,r,h,w,depth,height,c,top):
                row=[place(t+k*w/2,r+l*depth/2,h) for k,l in [(-1,-1),(-1,1),(1,1),(1,-1)]]
                b.loft([row,[(X,Y,Z+height) for X,Y,Z in row]],c,top)
            top=.655 if r==2.4 else .79
            for k in (-1,1):
                h=top-(.10 if k*s>0 else 0)
                t=k*.138
                tray(t,d-.046,h-.406,.245,.132,.34,shadow,black)
                tray(t,d-.099,h-.292,.258,.048,.041,iron,grey)
                for m in range(4):
                    X,Y,Z=place(t+(m-1.5)*.053,d-.06,h-.072)
                    b.post(X,Y,Z,.024,.072,'a18352',5,1.06)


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
        controls(b,x,s)
        a=s*(w-.052)
        for y in (-.98,.343):
            b.post(a,y,.477,.023,.918,grey,4)
        b.rod((a,-.98,1.395),(a,.343,1.395),.024,wash,5)
    b.rod((.052-w,-.98,1.395),(w-.052,-.98,1.395),.024,grey,5)
    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    for c in centres:
        b.rod((c-.318,0,h),(c+.318,0,h),.107,iron,8)
        for s in sides:
            gun(b,c+s*.1215)
    for s in sides:
        sight(b,s*(w-.303),s,offset)


class pair:
    @staticmethod
    def draw(b):
        station(b,0)


class quad:
    @staticmethod
    def draw(b):
        station(b,.762)
