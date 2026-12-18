"""15 cm Tbts KC/36. Local +Y is forward, Z=0 on the mounting deck.

LC/38 arrangement drawing and Z39 photos NH 75382 and NH 75408 at
navweaps.com/Weapons/WNGER_59-48_skc36.php. Single shield dimensions,
raft stowage and fittings inside the open back are visual estimates.
"""
from math import cos, sin, tau

paint, light, edge = 'abb9be', 'bbc7c9', '84969e'
roof, grey, dark = '667780', '546871', '35434b'
black, brass, canvas = '17232b', 'b3965a', 'a9a692'


def bearing(b, r):
    b.post(0,0,0,r,.068,grey,24)
    b.post(0,0,.065,r*.96,.107,edge,24,.93)
    b.post(0,0,.17,r*.87,.053,black,24)
    b.train()
    b.post(0,0,.21,r*.89,.057,dark,24)
    b.post(0,0,.26,r*.95,.075,grey,24)


def barrel(b, x, z, front):
    # The canvas extends inside the sloping face so the collar can rise
    # with the tube. Alternating radii gather the folds at the drawstring.
    rings = [(front-.74,.32,dark),(front-.39,.359,grey),
             (front-.18,.317,dark),(front+.12,.241,grey),
             (front+.15,.251,dark),(front+.2,.243,black),
             (front+.21,.201,edge),(3.92,.165,paint),(3.98,.139,edge),
             (5.69,.111,paint),(5.74,.111,grey),(5.75,.124,edge),
             (6.02,.124,paint),(6.05,.114,grey),(6.05,.075,dark),
             (5.67,.075,'0b1219')]
    for j,(y,r,color) in enumerate(rings):
        row = []
        for i in range(16):
            a = tau*i/16
            radius = r*(.89 if j<4 and i%2 else 1)
            row.append((x+radius*cos(a),y,z-radius*sin(a)))
        if j:
            b.join(prev,row,color)
        else:
            b.add(row[::-1],black)
        prev = row
    b.add(prev,'050a0e')


def raft(b, s, width, y):
    # Lashed rectangular floats on the shield sides. Rounded corners,
    # open centres and a pair of bands over each long edge.
    x = s*(width+.124)
    points = [(x,y+a,1.32+h) for a,h in
              [(-.59,-.69),(.59,-.69),(.74,-.54),(.74,.54),(.59,.69),
               (-.59,.69),(-.74,.54),(-.74,-.54)]]
    for i,p in enumerate(points):
        b.rod(points[i-1],p,.158,canvas,8)
    for a in (-.44,.44):
        for h in (.63,2.01):
            b.rod((x,y+a-.038,h),(x,y+a+.038,h),.172,grey,8)
        b.rod((s*(width+.267),y+a,.63),(s*(width+.267),y+a,2.01),.023,dark)
    b.rod((x,y-.74,1.3),(x,y+.74,1.3),.025,grey)


def face(b, w, y, z, slope, twin):
    # Sights behind hinged shutters. Both faces slope back towards the
    # trunnions. The central steps on the twin fit between the gun ports.
    def panel(x,h,width,height,c,out=.025):
        b.box(x,y-slope*h+out,.32+h,width,.07,height,c,dy=-slope*height)

    for s in (-1,1):
        x = s*(w-.39)
        panel(x,.94,.415,.54,grey)
        panel(x,.97,.374,.487,paint,.057)
        for h in (1.01,1.33):
            panel(x-s*.19,h,.11,.058,edge,.09)
        panel(x,1.45,.5,.046,light,.085)
        panel(s*(w-.26),.42,.18,.054,edge)
    if twin:
        for h in (.24,.58,.92,1.26,1.6,1.84):
            panel(0,h,.235,.031,grey,.104)
            for x in (-.103,.103):
                b.box(x,y-h*slope+.054,.32+h,.032,.123,.034,edge)
    for x in ((-.53,.53) if twin else (0,)):
        panel(x,z-.79,.71,.96,grey)
        panel(x,z-.76,.63,.92,black,.047)


class gerTwin:
    @staticmethod
    def draw(b):
        bearing(b,1.59)
        # Cross sections of the tapered bustle, high ridge and raked
        # forehead. The wing plates meet the narrower roof at a chine.
        def section(y,w,h,r,t,dy=0):
            return [(w,y,.32),(-w,y,.32),(-w,y+dy,h),(-r,y+dy,t),
                    (r,y+dy,t),(w,y+dy,h)]

        aft = section(-3.68,1.36,2.18,1.22,2.25)
        waist = section(-1.48,1.7,2.25,.85,2.945)
        brow = section(.67,1.7,2.25,.85,2.85)
        nose = section(2.1,1.7,2.18,.86,2.25,-.48)
        b.add(aft[::-1],grey)
        for a,d in ((aft,waist),(waist,brow),(brow,nose)):
            b.join(a,d,[paint,dark,paint,edge,roof,edge])
        b.add(nose,paint)
        face(b,1.7,2.1,1.88,.48/1.86,True)
        for s in (-1,1):
            raft(b,s,1.7,-.42)
            # Rear access doors and their locking levers.
            x = s*.685
            b.box(x,-3.684,.56,.84,.055,1.39,grey)
            b.box(x,-3.716,.594,.77,.041,1.32,paint)
            for z in (.78,1.67):
                b.box(x+s*.375,-3.744,z,.147,.044,.073,edge)
            b.rod((x-s*.25,-3.75,1.23),(x,-3.75,1.33),.031,dark)
            b.rod((s*1.71,-1.45,2.18),(s*1.71,1.52,2.18),.026,light)
        b.elevate((0,0,1.88))
        for x in (-.53,.53):
            barrel(b,x,1.88,2.1)


class gerSingle:
    @staticmethod
    def draw(b):
        bearing(b,1.26)
        b.box(0,-.04,.32,2.93,3.16,.09,grey,.12,dark)
        # The sloping shield and folded hood stop short of the rear
        # platform. A low raised cap sits over the sighting positions.
        profile = [(1.56,.32),(1.09,2.13),(.62,2.39),(-1.04,2.39)]
        for s in (-1,1):
            outside = [(s*1.48,y,h) for y,h in profile]+[(s*1.48,-1.04,.32)]
            inside = [(s*1.415,y,h) for _,y,h in outside]
            b.loft([inside[::s],outside[::s]],paint)
            raft(b,s,1.48,-.05)
            b.box(s*1.405,-1.04,.41,.16,.078,1.98,edge)
        for i,((a,h),(d,k)) in enumerate(zip(profile,profile[1:])):
            points = [(1.46,a,h),(-1.46,a,h),(-1.46,d,k),(1.46,d,k)]
            inner = [(x,y-(.068 if i==0 else 0),z-(.07 if i else 0))
                     for x,y,z in points]
            b.loft([inner,points],dark,paint if i<2 else roof)
        b.box(0,-.15,2.38,2.18,1.4,.31,edge,top=roof,t=.78)
        face(b,1.48,1.56,1.63,.47/1.81,False)

        for s in (-1,1):
            # Loader platform and side seats, trunnion cheeks and wheels.
            b.box(s*.89,-1.08,.405,.82,1.18,.079,edge,.08,grey)
            b.post(s*1.02,-.47,.48,.064,.45,grey)
            b.post(s*1.02,-.47,.92,.224,.078,dark,10)
            b.box(s*.438,.13,.41,.21,1.21,1.25,grey,.071,edge,t=.74)
            b.rod((0,0,1.63),(s*.598,0,1.63),.174,dark,10)
            x = s*.69
            b.rod((s*.43,-.23,1.29),(x,-.23,1.29),.072,edge,8)
            wheel = [(x,-.23+.228*cos(i*tau/10),1.29+.228*sin(i*tau/10))
                     for i in range(10)]
            for i,p in enumerate(wheel):
                b.rod(wheel[i-1],p,.023,black)
            for i in (0,2,4):
                b.rod(wheel[i],wheel[i+5],.018,edge)
            b.rod(wheel[3],(x+s*.107,*wheel[3][1:]),.026,brass)

        b.elevate((0,0,1.63))
        barrel(b,0,1.63,1.56)
        for lo,hi in [(-.89,-.20),(-.20,.20),(.20,.89)]:
            b.rod((0,lo,1.63),(0,hi,1.63),.25,grey,12)
        b.box(0,-.89,1.37,.57,.91,.52,dark,.067,grey)
        b.box(0,-1.365,1.409,.49,.073,.44,edge)
        b.box(0,-1.408,1.51,.21,.042,.24,black)
        for h in (1.353,1.907):
            b.rod((0,-1.09,h),(0,.91,h),.102,grey,10)
            b.rod((0,-1.14,h),(0,-1,h),.111,edge,10)
        b.rod((.19,-1.413,1.46),(.19,-1.43,1.82),.029,brass)
