"""Kidd's black lattice masts, as seen returning to Norfolk in December 1987."""
from slip import *
from cg47 import director


def gallery(y,z,width,depth):
    box(0,y,z-.32,width,depth,.32,black,.29,deck)
    x=width*.5-.17
    a,b=y-depth*.5+.16,y+depth*.5-.16
    for s in sides:
        rail((s*x,a,z),(s*x,b,z),.81)
    for t in (a,b):
        rail((-x,t,z),(x,t,z),.81)


def lattice(a,b,r,tint):
    # Open-ended crossbars meet other members at both ends. Omit tiny caps.
    d=(V(b)-V(a)).normalized()
    i=d.orthogonal().normalized()*r
    j=d.cross(i)
    offsets=(i,-.5*i+.866*j,-.5*i-.866*j)
    join([V(a)+v for v in offsets],[V(b)+v for v in offsets],tint)


def sps49(y,z):
    # Open parabolic reflector with a slung feed beneath the lower lip.
    post(0,y,z,.76,2.21,black,10,.81)
    post(0,y,z+1.2,.93,.29,deck,10)
    box(0,y,z+2.13,2.15,1.59,.74,black,.18)
    u=V((.9,.436,0))
    n=V((-.436,.9,0))
    pivot=V((0,y,z+2.8))
    def point(i,j):
        return pivot+u*(.76*i)+n*(.014*i*i+.095*(j-3)**2-.18*j)+V((0,0,.51*j))
    for i in range(-5,6):
        for j in (0,2,4):
            lattice(point(i,j),point(i,j+2),.084,black)
    for j in range(7):
        for i in range(-5,5,2):
            lattice(point(i,j),point(i+2,j),.086 if j in (0,6) else .05,deck)
    feed=pivot+n*2.59+V((0,0,.36))
    rod(feed-u*1.87,feed+u*1.87,.17,black,6)
    for s in sides:
        rod(pivot,point(s*4,2),.124,black,4)
        rod(pivot,point(s*2,5),.119,black,4)
        rod(point(s*4,0),feed+s*u*1.53,.095,black,4)
        rod(point(s*3,3),feed+s*u*1.53,.067,deck,3)
        rod(feed+s*u*1.5,feed+s*u*1.5+V((0,0,.47)),.1,shade,4)


def sps48(y,z):
    # Tilted solid array with trussed back, stacked radiating rows and IFF bar.
    post(0,y,z,1.1,1.31,black,10,.8)
    post(0,y,z+1,.99,.44,deck,10)
    u=V((.68,.733,0))
    n=V((-.733,.68,0))
    def point(x,d,h):
        return V((0,y,z+1.19+h))+x*u+(d+.93-.23*h)*n
    def rim(d):
        return [point(x,d,h) for x,h in [(-2.34,0),(2.34,0),(2.34,5.43),(-2.34,5.43)]]
    loft([rim(.03),rim(-.42)],black)
    for j in range(14):
        h=.18+j*.37
        add([point(x,.045,a) for x,a in [(-2.19,h),(2.19,h),(2.19,h+.32),(-2.19,h+.32)]],'32414b')
    for x in (-2.24,0,2.24):
        rod(point(x,-.46,.03),point(x,-.46,5.36),.11,deck,4)
        rod(point(x,-1.52,0),point(x,-.46,5.36),.103,black,4)
        rod(point(x,-1.52,0),point(x,-.46,0),.116,black,4)
        for j in range(4):
            rod(point(x,-1.52+j*.265,j*1.34),point(x,-.46,(j+1)*1.34),.071,deck,3)
    for s in sides:
        rod(point(0,-.93,.08),point(s*2.24,-.94,.08),.18,deck,4)
        rod(point(s*.82,-.2,5.36),point(s*.82,-.2,5.88),.092,black,4)
    rod(point(-1.98,-.2,5.85),point(1.98,-.2,5.85),.148,deck,4)


def yard(y,z,w):
    box(0,y,z,w*2,.95,.26,black)
    for s in sides:
        rail((-w+.13,y+s*.39,z+.26),(w-.13,y+s*.39,z+.26),.81)
        rod((0,y,z-3.63),(s*w*.92,y,z),.127,black,4)
        rod((s*w*.5,y,z-1.68),(s*w*.5,y,z),.108,black,4)
        for k,h in [(.48,1.45),(.93,3.72)]:
            post(s*w*k,y,z+.25,.093,h,deck,4,.64)


def ladder(pole,sign,z,h):
    # Stand the ladder off the pole, clear of the cross-bracing on its inner side.
    y=pole-sign*.89
    for s in sides:
        post(s*.31,y,z,.057,h,deck,4)
        for i in range(1,9):
            a=z+i*h/8
            rod((s*.31,y,a),(0,pole,a),.06,black,3)
    for i in range(1,ceil(h/.38)):
        a=z+i*.38
        # Thin rungs in front of a black pole. Both sides face out.
        step=[(-.31,y,a-.048),(.31,y,a-.048),(.31,y,a+.048),(-.31,y,a+.048)]
        add(step,deck)
        add(step[::-1],deck)


def mast(forward,y,z):
    # The vertical pole and the pair of raking feet swap ends between masts.
    sign=1 if forward else -1
    pole=y-sign*2.15
    height=13 if forward else 17.2
    bays=3 if forward else 4
    post(0,pole,z,.65,26,black,9,.68)
    ladder(pole,sign,z,23 if forward else 25)
    for s in sides:
        foot=V((s*2.81,y+sign*2.21,z))
        head=V((s*1.52,y+sign*2.08,z+height))
        rod(foot,head,.251,black,6)
        rod(head,(0,pole,z+height+3),.188,black,5)
        for i in range(bays):
            a=foot.lerp(head,i/bays)
            b=foot.lerp(head,(i+1)/bays)
            rod(a,(0,pole,b.z),.134,black,4)
            rod(b,(0,pole,a.z),.13,black,4)
            rod(b,(0,pole,b.z),.162,black,4)
            rod(a,(-b.x,b.y,b.z),.115,deck,4)
            if s>0:
                rod(b,(-b.x,b.y,b.z),.144,black,4)
        for h,d in [(height,5.8),(height-4.2,6.4)]:
            rod(foot.lerp(head,(h-3.76)/height),(s*1.57,y+d*sign,z+h-.26),.155,black,4)
        rod((s*6.15,pole,z+(23 if forward else 25)),(s*2.77,y+sign*2.21,z),.039,deck,3)
    if forward:
        gallery(y+2.72,z+8.8,4.29,8.11)
        post(0,y+4.87,z+8.8,1.34,.51,deck,10)
        oval(0,y+4.87,z+9.81,1.66,1.66,1.52,white,16)
        gallery(y+1.88,z+13,4.18,8.75)
        sps49(y+4.28,z+13)
        yard(pole,z+12.85,8.31)
        yard(pole,z+23,7.62)
        for s in sides:
            for i in range(3):
                rod((s*(7.9-i*.94),pole,z+12.84),(s*(3.12-i*.3),y,z),.044,deck,3)
        # Navigation scanner forward of the stepped topmast.
        box(0,pole+1,z+25.32,1.64,2.97,.24,black)
        rod((0,pole,z+23.4),(0,pole+2.27,z+25.4),.142,black,5)
        post(0,pole+2,z+25.56,.34,1.31,deck)
        box(0,pole+2,z+26.84,3.44,.31,.26,ash)
        post(0,pole,z+26,.39,6.41,black,7,.54)
        for i in range(6):
            post(0,pole,z+26.1+i*1.13,.46-i*.035,.16,deck,7)
        post(0,pole,z+32.39,.071,.78,pale,4)
        pin=(-7.2,pole,z+23)
        tack=(-7.2,pole,z+18.3)
        rod(pin,tack,.043,ash,5)
        rod(tack,(-3.31,pole,z+13.07),.043,ash,4)
        post(*pin,.123,.38,gold,6)
        return pin

    gallery(y-2.44,z+13,4.34,8.6)
    director(0,y-4.65,z+13,.83,pi+.26)
    gallery(y-1.73,z+17.2,4.63,8.49)
    sps48(y-3.42,z+17.2)
    yard(pole,z+25,7.42)
    post(0,pole,z+26,.42,5.83,black,8,.69)
    post(0,pole,z+30.53,1.38,.24,black,10)
    for i in range(10):
        def cage(j,h):
            return (1.28*cos(j*tau/10),pole+1.28*sin(j*tau/10),z+h)
        rod(cage(i,30.76),cage(i,32.05),.063,deck,3)
        rod(cage(i,32.05),cage(i+1,32.05),.057,black,3)
    post(0,pole,z+31.75,.67,.33,black,8)
    post(0,pole,z+32.08,.088,1.17,deck,4)
