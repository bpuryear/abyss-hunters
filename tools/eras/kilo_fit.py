"""Surfaced Project 877. Bow +Y. The sail skin is supplied by iceboats."""
from yard import *

rubber, recess, lip = '26353d', '101a20', '607581'


def bridge(rows, top):
    # Eight small panes following the faceted nose, each with a raised
    # metal gasket, dark reveal and a narrow band of reflected sky.
    for i in range(4,12):
        a,b = map(V,rows[-3][i:i+2])
        along = (b-a).normalized()
        outward = along.cross(V((0,0,1)))
        centre = (a+b)/2
        centre.z = top-.568
        w = min(.57,(b-a).length-.078)

        def bezel(inset, relief):
            return [centre+along*x+V((0,0,z))+outward*relief
                    for x,z,_ in ring(0,0,0,w-inset,.48-inset,.055)]

        rings = [bezel(0,-.012),bezel(0,.043),bezel(.086,.052),bezel(.118,.019)]
        for p,q,c in zip(rings,rings[1:],(rubber,ash,recess)):
            join(p,q,c)
        add(rings[-1],glass)
        add([centre+along*x+V((0,0,z))+outward*.022
             for x,z in [(-w/2+.082,.056),(w/2-.082,.094),
                         (w/2-.097,.147),(-w/2+.097,.147)]],'81a6b0')

    # Masthead light above the glass and three slits below it.
    y = rows[-3][8][1]
    for a,b,r,c in [(-.23,.034,.198,rubber),(.034,.109,.161,lip),(.109,.142,.114,'dfc9a3')]:
        rod((0,y+a,top-.168),(0,y+b,top-.168),r,c,12,.9)
    for s in (0,-1,1):
        x = s*.15
        h = .385 if s else .46
        def nose(u,z):
            low,high = rows[1:3]
            t = (z-low[8][2])/(high[8][2]-low[8][2])
            mid = V(low[8]).lerp(V(high[8]),t)
            side = V(low[7]).lerp(V(high[7]),t)
            return (u,mid.y+.036+(side.y-mid.y)*abs(u)/side.x,z)
        add([nose(x+u,top-2.02+v) for u,v,_ in ring(0,0,0,.095,h,.029)][::-1],recess)

    # Open watch position. The roof itself closes the bottom of the well.
    outer = ring(0,9.47,top,1.88,2.9,.51)
    rim = ring(0,9.47,top+.176,1.88,2.9,.51)
    inner = ring(0,9.47,top+.176,1.66,2.68,.45)
    floor = ring(0,9.47,top+.015,1.66,2.68,.45)
    join(outer,rim,lip)
    join(rim,inner,steel)
    join(inner,floor,rubber)
    add(floor,recess)
    for s in sides:
        x = s*.92
        for y in (8.67,9.49,10.24):
            post(x,y,top+.159,.033,.173,lip,6)
        rod((x,8.64,top+.331),(x,10.27,top+.331),.036,ash,6)
        box(s*.64,9.58,top+.016,.33,1.37,.104,deck,.08)
    post(0,10.22,top,.155,.29,lip)
    post(0,10.22,top+.29,.198,.133,steel,10,.74)
    post(0,10.22,top+.423,.14,.015,glass)


def flanks(rows):
    # Interpolate on the actual sloping sides so the small fittings sit
    # against the skin even where the casing narrows toward the tail.
    def surface(y,z):
        low,high = next((a,b) for a,b in zip(rows,rows[1:]) if b[0][2]>=z)
        t = (z-low[0][2])/(high[0][2]-low[0][2])
        a = V(low[-8]).lerp(V(high[-8]),t)
        for i in range(-7,9):
            b = V(low[i]).lerp(V(high[i]),t)
            if b.y>=y:
                return a.lerp(b,(y-a.y)/(b.y-a.y)).x
            a = b

    for s in sides:
        def at(y,z,d):
            return (s*(surface(y,z)+d),y,z)

        def plate(y,z,w,h,d,c,k=.036):
            add([at(u,v,d) for u,v,_ in ring(y,z,0,w,h,k)][::s],c)

        # Slim navigation light housing, tapering aft.
        outline = [(5.49,7.48),(6.58,7.35),(6.72,7.42),
                   (6.72,7.82),(6.58,7.87),(5.49,7.71)][::s]
        def wedge(d):
            return [at(y,z,d*(y-5.31)) for y,z in outline]
        join(wedge(-.025),wedge(.156),lip)
        add(wedge(.156),'819394')
        plate(6.46,7.61,.35,.27,.216,recess)
        box(s*1.765,6.54,7.524,.148,.168,.172,'62b397' if s>0 else orange,.032)

        # Lower side door, recessed grips and a short bank of louvers.
        plate(6.14,5.27,1,1.88,.018,recess,.186)
        plate(6.14,5.27,.9,1.78,.026,'445661',.158)
        for z in (4.72,5.83):
            plate(5.72,z,.18,.114,.044,lip)
        plate(6.38,5.16,.241,.164,.047,rubber)
        rod(at(6.31,5.16,.055),at(6.47,5.16,.055),.034,ash)
        for i in range(7):
            y = 2.82+i*.308
            plate(y,5.38,.216,.66,.017,recess,.072)
            plate(y,5.69,.161,.052,.029,lip,.019)
        for y in (2.69,4.91,5.48,6.86,8.29,9.46):
            rod(at(y,4.75,-.023),at(y,4.75,.129),.041,lip)
        for a,b in [(2.69,4.91),(4.91,5.48),(6.86,8.29),(8.29,9.46)]:
            rod(at(a,4.75,.129),at(b,4.75,.129),.039,steel,6)


def spars(top):
    # Raised Northern Fleet arrangement. Compress the exposed lengths
    # to keep the original maximum height of the transit model.
    for x,y,h in [(-.59,6.92,3.33),(.57,5.42,3.06),(0,3.72,2.97)]:
        post(x,y,top-.03,.343,.115,recess,12)
        post(x,y,top+.085,.278,.181,lip,12,.79)
        post(x,y,top+.266,.198,.089,rubber,12)
        post(x,y,top+.355,.148,h-.355,'a2aaa6',12,.81)
        post(x,y,top+h,.133,.122,'90795c',10)
        if x:
            post(x,y,top+h+.122,.107,.504,steel,10,.61)
            if x<0:
                post(x,y,top+h+.626,.081,.342,rubber)
                rod((x,y,top+h+.84),(x,y+.102,top+h+.84),.047,'95bfc5',8)
            else:
                post(x,y,top+h+.626,.038,1.54,steel,6,.48)
        else:
            post(x,y,top+h+.122,.157,.176,rubber,12,1.86)
            post(x,y,top+h+.298,.292,.162,ash,12)
            post(x,y,top+h+.46,.292,.344,'a78d67',12,.93)
            post(x,y,top+h+.804,.272,.124,'b79e7d',12,.72)
            post(x,y,top+h+.928,.196,.071,'c9b89c',12,.36)
    for y in (1.98,.44,-.86):
        post(0,y,top-.01,.47,.064,recess,12)
        post(0,y,top+.054,.408,.078,lip,12,.87)
        post(0,y,top+.132,.325,.033,deck,12)
    post(0,.44,top+.165,.138,.392,steel,10,.61)
    post(0,.44,top+.557,.071,1.79,rubber,6,.58)


def fit(rows, top):
    bridge(rows,top)
    flanks(rows)
    spars(top)
    circle(0,15.4,3.992,.83,.176,'cdcfc1')
    for s in sides:
        for y in (-4.56,13.57):
            x = s*1.01
            box(x,y,3.928,.411,.752,.099,rubber,.102)
            for end in sides:
                post(x,y+end*.183,4.027,.095,.155,lip)
                post(x,y+end*.183,4.182,.125,.046,steel)
