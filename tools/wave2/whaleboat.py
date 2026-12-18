"""Open 26-foot motor whaleboat. Bow +Y, origin at the keel."""
from slip import *


def whaleboat(x,y,z):
    cream='e0dac4'
    teak='c39b6a'
    # Long Beach overhead gives the outline. Interior fit is illustrative.
    # Station, half beam at the rubber guard, sheer, rise of floor.
    stations=[(-3.95,0,1.54,.17),(-3.28,.43,1.47,.09),
              (-2.1,.94,1.40,.02),(-1.12,1.12,1.35,0),
              (0,1.17,1.33,0),(1.12,1.13,1.35,0),
              (2.1,.94,1.40,.02),(3.18,.47,1.53,.09),
              (3.95,0,1.66,.19)]

    def contour(scale,height,rake=0):
        points=[]
        for a,w,h,r in stations:
            # Draw the stems in below the guard. Keep the amidships
            # sections in the same transverse plane for the chocks.
            b=a-copysign(rake*max(0,abs(a)-2.1)/1.85,a)
            points.append((w*scale,y+b,z+height(h,r)))
        return ([(x+d,b,c) for d,b,c in points]+
                [(x-d,b,c) for d,b,c in points[-2:0:-1]])

    # Continuous shell from the keel seam, over the rail and down the
    # lining. Split the sole across stations to follow the rocker.
    bottom=contour(.50,lambda h,r:.19+r,.56)
    keel=[(x,b,c-.19) for _,b,c in bottom[:len(stations)]]
    for i in range(len(stations)-1):
        for s in sides:
            p=[bottom[s*i],bottom[s*(i+1)],keel[i+1],keel[i]]
            add(p[::-s],'303c44')

    previous=bottom
    for scale,height,rake,color in [
        (.79,lambda h,r:.48+r,.31,'3a4851'),
        (.915,lambda h,r:.71+r,.18,'536671'),
        (.96,lambda h,r:h-.21,.05,ash),
        (1,lambda h,r:h-.14,0,black),
        (1,lambda h,r:h-.04,0,'33393b'),
        (.95,lambda h,r:h,.025,cream),
        (.84,lambda h,r:h,.18,cream),
        (.83,lambda h,r:h-.16,.19,steel),
        (.60,lambda h,r:.55+r,.62,shade)]:
        current=contour(scale,height,rake)
        join(previous,current,color)
        if scale==.84:
            # Triangular breasthooks flush with the inner lip.
            for tip in (0,len(stations)-1):
                a,b,c=current[tip-1],current[tip],current[tip+1]
                add([a,b,c],teak)
                add([a,c,(c[0],c[1],c[2]-.08),
                     (a[0],a[1],a[2]-.08)],'866447')
        previous=current
    for i in range(len(stations)-1):
        p=[current[i],current[i+1],current[-i-1],current[-i]]
        if not i:p.pop()
        if i==len(stations)-2:p.pop(2)
        add(p,deck)

    # Bent frames against the liner, with a longitudinal footboard
    # either side of the engine trunk.
    for s in sides:
        for a,w,h,r in stations[2:-2]:
            rod((x+s*w*.59,y+a,z+.55+r),
                (x+s*w*.834,y+a,z+h-.03),.033,ash,4)
        add(ring(x+s*.49,y,z+.562,.20,2.22),'817867')

    # Thwarts follow the narrowing bows. Dark seams divide paired planks.
    for a,w,h in [(-2.57,1.06,1.01),(-1.55,1.57,.96),
                  (1.53,1.58,.96),(2.56,1.07,1.01)]:
        box(x,y+a,z+h-.085,w,.36,.085,'866447',top=teak)
        add(ring(x,y+a,z+h+.003,w-.02,.019),'765438')

    # Vented engine cover with a raised coaming and inspection lid.
    trunk=ring(x,y-.22,z+.55,.77,1.82,.10)
    for h,w,l,c in [(1.08,.77,1.82,steel),(1.13,.81,1.86,deck),
                    (1.19,.81,1.86,cream),(1.24,.69,1.74,pale)]:
        rim=ring(x,y-.22,z+h,w,l,.10)
        join(trunk,rim,c)
        trunk=rim
    add(trunk,cream)
    for a in range(6):
        add(ring(x,y-.88+a*.085,z+1.244,.46,.041),deck)
    box(x,y+.19,z+1.24,.54,.62,.034,shade,top=ash)
    for s in sides:
        add(ring(x+s*.205,y+.19,z+1.277,.048,.19),black)

    # Raked windscreen, split lights and a padded brow on the console.
    box(x,y+.84,z+.55,.94,.30,.79,shade,top=cream,t=1.08)
    box(x,y+.84,z+1.34,1.08,.38,.073,deck,top=cream)
    box(x,y+.91,z+1.413,.97,.044,.36,glass,dy=-.115,t=.94)
    for u in (-.486,0,.486):
        rod((x+u,y+.91,z+1.41),(x+u*.94,y+.795,z+1.78),.034,pale,4)
    rod((x-.49,y+.795,z+1.78),(x+.49,y+.795,z+1.78),.036,cream,4)
