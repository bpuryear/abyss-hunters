"""Transit, 1987. Painted flight decks, stowed gear and rubber deposits.

Forrestal bow stencil, bridle lanes and spotting boxes
https://www.navysite.de/cruisebooks/cv59-86/515.jpg
Kitty Hawk interrupted stripes, panel positions and centre stripe colours
https://commons.wikimedia.org/wiki/File:USS_Kawishiwi_%28AO-146%29_refuels_USS_Kitty_Hawk_%28CV-63%29_and_USS_Missouri_%28BB-63%29_in_25_July_1986.jpg
Dimensions and wear are inferred from the oblique views.
"""
from slip import *
from cv87_gallery import lifts, limits


def markings(key,H,L,flight):
    f59=key=='forrestal'
    rng=random.Random(key+' deck')
    def clear(x,y):
        if not flight(y/L,-1)+.52 < x < flight(y/L,1)-.52:
            return False
        for s,cy in lifts[key]:
            limit=limits(key,s)[0]
            if s*x>limit-.45 and abs(y-cy)<11.6:
                return False
        return True

    def paint(a,b,width,col,dz):
        stripe(*a,H+dz,*b,width,col)

    # Recesses with one lit lip, on a staggered grid.
    for row in range(-52,53):
        y=row*3.05
        for i in range(-15,11):
            x=(i+.5*(row%2))*3.05
            if clear(x,y):
                paint((x-.12,y),(x+.12,y),.23,'222d36',.021)
                paint((x-.12,y-.144),(x+.12,y-.144),.06,'74818a',.021)

    # Angled deck. Twin mains leave offset streaks, concentrated just before
    # the wires. Use slightly different heights where the streaks cross.
    slope=.146 if f59 else .155
    def lane(u,y):
        return u-1.3-slope*(y+L),y
    for i in range(350):
        y=rng.triangular(-141,-47,-105)
        u=rng.gauss(rng.choice(sides)*2.72,1.28)
        length=rng.uniform(2,16)
        tip=lane(u+rng.uniform(-.48,.48),y+length)
        if not clear(*tip):continue
        paint(lane(u,y),tip,
              rng.uniform(.09,.54),rng.choice(['2d363d','303a41','354049','262f37']),.026+i*.00003)

    # Interrupt at the lift and at changes in the port deck outline.
    end=52 if f59 else 58
    def band(u,a,b,w,c):
        n=ceil((b-a)*2)
        start=None
        for j in range(n+1):
            y=a+(b-a)*j/n
            if all(clear(*lane(u+s*w/2,y)) for s in sides):
                if start is None:start=y
            elif start is not None:
                if prev>start:paint(lane(u,start),lane(u,prev),w,c,.041)
                start=None
            prev=y
        if start is not None and b>start:
            paint(lane(u,start),lane(u,b),w,c,.041)

    for s in sides:
        for u,w in [(10.1,.68),(12.8,.59)]:
            band(u*s,-L+2,end,w,'e0e1d8')
        for y in range(-143,end-2,26 if f59 else 25):
            band(s*11.45,y,y+3.55,2.28,'d6d7ce')
    for i,y in enumerate(range(-159,end,12)):
        col=('edbc53','e4e2cd')[i%2]
        if -122<y<-57:col=('a08651','8c9090')[i%2]
        paint(lane(0,y),lane(0,min(y+11.94,end)),.93,col,.042)
    paint((-11,-L+1.64),(9,-L+1.64),.91,white,.046)

    # Four arresting pendants, low guide plates and end sockets.
    for j in range(4):
        y=(-110 if f59 else -109)+12.15*j
        x=lane(0,y)[0]
        def cross(t):
            return x+t,y+t*slope
        a,b=-12.9,13.2
        while not clear(*cross(a-.5)):a+=.25
        for t in (a,b):
            paint(cross(t-.52),cross(t+.52),1.54,black,.073)
            paint(cross(t-.36),cross(t+.36),1.31,shade,.081)
            paint(cross(t-.29),cross(t+.29),.45,ink,.088)
        paint(cross(a),cross(b),.26,'242931',.092)
        rod((*cross(a),H+.089),(*cross(b),H+.089),.026,'858c8d',5)

    # Stowed jet blast deflectors have six separately hinged panels.
    def cat(x,y,tx,ty):
        dist=hypot(tx-x,ty-y)
        dx,dy=(tx-x)/dist,(ty-y)/dist
        def pt(u,v):
            return x+dy*u+dx*v,y-dx*u+dy*v
        paint(pt(0,-.6),pt(0,dist),1.06,'202932',.061)
        for s in sides:
            paint(pt(.29*s,0),pt(.29*s,dist-.12),.28,'828783',.068)
            paint(pt(.65*s,0),pt(4.6*s,0),.21,'c9c8b7',.066)
            paint(pt(3.35*s,.3),pt(3.35*s,3.4),.18,'dbd7c7',.066)
            for v in range(6,int(dist)-2,6):
                paint(pt(.45*s,v),pt(.8*s,v),.13,ash,.069)
        paint(pt(0,.19),pt(0,1.66),.74,'101c28',.078)
        paint(pt(0,.38),pt(0,1.41),.52,'b3b7ae',.088)
        paint(pt(0,1.07),pt(0,1.32),.36,'525f64',.098)
        paint(pt(0,-13),pt(0,-8.2),11.7,'1e2730',.052)
        for k in range(6):
            u=1.92*(k-2.5)
            paint(pt(u,-12.82),pt(u,-8.38),1.79,
                  ('515c64','57606a','4e5963')[k%3],.056)
            paint(pt(u,-8.83),pt(u,-8.62),1.35,steel,.059)
            for v in (-12.36,-11.92):
                paint(pt(u-.71,v),pt(u+.71,v),.14,'333d47',.059)

    if f59:
        cat(-19.8,-32,-32,52)
        cat(-9,-48,-22.1,53)
        cat(-10.4,59,-9.1,L-1)
        cat(12.5,55,9.7,L-1)
    else:
        cat(-23.4,-39,-37.1,54)
        cat(-11,-51,-23.6,57)
        cat(-10.2,64,-11.8,L-1)
        cat(10.9,59,9.8,L-1)

    for y in ([45,67,88] if f59 else [50,81,99]):
        for s in sides:
            paint((s*1.1,y),(s*1.1,y+6),.18,'bfa774',.045)
            v=y+3+3*s
            paint((-1.1,v),(1.1,v),.18,'bfa774',.045)
        paint((0,y+7.5),(0,y+10),.24,'bab7a8',.045)
    for y in range(110,143,4):
        paint((0,y),(0,y+2.8),.18,'959993',.045)

    # Hollow chamfered numbers. Rotate the 6 to give the closed upper
    # counter of the 9. Both read from the island towards the bow.
    six=[(3,3.4),(3,6),(2,7),(-2,7),(-3,6),(-3,-6),(-2,-7),
         (2,-7),(3,-6),(3,0),(2,1),(-1,1),(-1,4.3),(-.5,5),
         (.5,5),(1,4.3),(1,3.4)]
    loop=[(-1,-1),(1,-1),(1,-4.4),(.5,-5),(-.5,-5),(-1,-4.4)]
    five=[(3,7),(-3,7),(-3,-1),(1,-1),(1,-4.4),(.5,-5),(-.5,-5),
          (-1,-4.4),(-1,-3.1),(-3,-3.1),(-3,-6),(-2,-7),(2,-7),
          (3,-6),(3,0),(2,1),(-1,1),(-1,5),(3,5)]
    three=[(-3,3.3),(-3,6),(-2,7),(2,7),(3,6),(3,1),(2,0),(3,-1),
           (3,-6),(2,-7),(-2,-7),(-3,-6),(-3,-3.3),(-1,-3.3),(-1,-4.5),
           (-.5,-5),(.5,-5),(1,-4.5),(1,-1.6),(.4,-1),(-1.5,-1),
           (-1.5,1),(.4,1),(1,1.6),(1,4.5),(.5,5),(-.5,5),(-1,4.5),(-1,3.3)]
    for s,paths in zip(sides,[[five],[six,loop]] if f59 else [[six,loop],[three]]):
        d=-1 if f59 and s>0 else 1
        for path in paths:
            pts=[V((s*4.2+d*u,L-10+d*v)) for u,v in path]
            for a,b in zip(pts,pts[1:]+pts[:1]):
                ext=(b-a).normalized()*.26
                paint(a-ext,b+ext,.67,'e0e1d7' if f59 else 'd8d9cd',.072)
