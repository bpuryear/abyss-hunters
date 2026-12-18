"""Admiral Yumashev 688, fittings on the rising forecastle.

DN-SN-86-01477 shows the low profile ahead of the RBU pair and the
long staff. Small fittings and their spacing are estimates, following
the two existing chain runs in northern.forecastle.
"""
from slip import *


def draw(z):
    # Use the actual planar strips of northern.shell between frames.
    length=79.25
    def rise(u):
        return z+3.4*((u-.42)/.58)**1.65
    frames=(.56,.67,.76,.84,.91,.964,1)
    def surface(y):
        u=y/length
        for a,b in zip(frames,frames[1:]):
            if u<=b:
                return rise(a)+(rise(b)-rise(a))*(u-a)/(b-a)

    def bed(x,y,w,l,h,c=shade,top=deck):
        loft([[(a,b,surface(b)+t) for a,b,_ in ring(x,y,0,w,l)]
              for t in (-.04,h)],c,top)

    # Access up the front face of the missile deck.
    for s in sides:
        x=s*.36
        post(x,52.26,surface(52.26)-.03,.053,2.57,ash,5)
        for h in (1.1,3.28):
            rod((x,52.26,z+h),(x,52,z+h),.05,steel,4)
    for i in range(7):
        h=z+1.02+.3*i
        rod((-.36,52.26,h),(.36,52.26,h),.043,pale,4)

    for s in sides:
        # The after edges of the original level plinths clear the sheer.
        # Flare the foot out to the deck and pick out the upper flange.
        x=3.74*s
        post(x,56,z+.83,1.68,.42,steel,12,.89)
        post(x,56,z+1.44,1.54,.09,ash,12)
        for i in range(8):
            a=i*pi/4
            post(x+1.34*cos(a),56+1.34*sin(a),z+1.56,.067,.07,deck,4)

        # Low covered coaming ahead of the launcher.
        x=3.62*s
        h=surface(59.43)
        box(x,59.43,h-.09,1.13,1.29,.63,steel,.1)
        box(x,59.43,h+.54,1.21,1.37,.11,ash,.13,deck)
        for d in sides:
            box(x+d*.36,58.76,h+.41,.12,.12,.2,pale)

        # Existing bitts abreast of the capstans. Open roller fairleads
        # just inside the lifelines, parallel to the local deck edge.
        bed(s*3.99,.795*length+.405,.83,1.68,.13)
        for x,y in ((4.81,63.42),(2.61,71.2)):
            bed(s*x,y,.59,1.18,.115)
            for d in sides:
                b=y+d*.35
                a=s*(x-d*.079)
                h=surface(b)
                post(a,b,h+.08,.144,.42,deck,7)
                post(a,b,h+.5,.186,.075,ash,7)

        # Wear strips under each chain, with raised cheeks either side
        # of a transverse stopper pin. Follow northern's lead exactly.
        def lead(y):
            return s*(2.03-.77*(y/length-.795)/.127)
        for a,b in ((63.87,.84*length),(.84*length,.91*length),
                    (.91*length,.922*length)):
            loft([[(lead(y)+d,y,surface(y)+t)
                   for y,d in ((a,.33),(b,.33),(b,-.33),(a,-.33))]
                  for t in (-.02,.038)],shade,deck)
        y=67.46
        x=lead(y)
        bed(x,y,1.13,1.34,.085,shade,steel)
        for d in sides:
            box(x+d*.34,y,surface(y)+.06,.19,1.18,.52,ash,t=.72)
        rod((x-.52,y,surface(y)+.48),(x+.52,y,surface(y)+.48),.082,deck,6)

        # A second low pair of bitts inboard of the two hawse pipes.
        x=s*.63
        bed(x,74.67,.64,1.56,.105)
        for y in (74.29,75.05):
            h=surface(y)
            post(x,y,h+.08,.18,.56,shade,7)
            post(x,y,h+.64,.24,.08,ash,7)

    # Sleeve onto the existing .974L jackstaff. The two stays land
    # abaft the socket, inside the rail and clear of the bitts.
    y=.974*length
    h=rise(.974)
    post(0,y,h-.07,.21,.56,steel,8)
    post(0,y,h+.49,.14,.14,shade,8)
    for s in sides:
        rod((s*.94,76.06,surface(76.06)),(0,y,h+2.46),.036,ash,4)
    post(0,y,h+2.62,.083,.19,shade,6)
    post(0,y,h+2.62,.057,4.95,pale,6,.72)
    post(0,y,h+7.57,.094,.16,deck,6)
