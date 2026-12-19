"""Project 705, surfaced. See Commons Alfa_class_submarine.jpg and
Alfa_class_submarine_2.jpg for the bridge, aerials and deck outlines.
"""
from yard import *

well, rim, dull, ivory = '0d171e', '657881', '34414a', 'ccd0c5'


def fairing(rows):
    # Use the actual flared sail panels as the coordinate system. Small
    # stencils cross frame edges, so split them at every intermediate rib.
    def surface(u, j, t, lift):
        k = floor(u)
        a, b = k % 32, (k+1) % 32
        def on(i):
            return V(rows[j][i]).lerp(V(rows[j+1][i]), t)
        p, q = on(a), on(b)
        n = (q-p).cross(V(rows[j+1][a])-V(rows[j][a])).normalized()
        return p.lerp(q,u-k) + n*lift

    def band(u, v, j, low, high, color, lift=.025):
        cuts = [u, *range(floor(u)+1, ceil(v)), v]
        for a,b in zip(cuts,cuts[1:]):
            add([surface(i,j,t,lift) for i,t in
                 ((a,low),(b,low),(b,high),(a,high))],color)

    for s in sides:
        # In this winding the two sides both run counterclockwise.
        mid = 0 if s>0 else 16
        # Frame spacing grows abruptly around the beam. Invert the
        # longitudinal coordinates to keep the paired scuppers separate.
        def rib(distance):
            for i in range(5):
                a,b = [surface(mid+s*k,2,.5,0).y for k in (i,i+1)]
                if distance <= b-7.6:
                    return mid+s*(i+(distance+7.6-a)/(b-a))
            return mid+s*5

        for pair in range(-3,4):
            for offset in (-.39,.39):
                centre = 1.92*pair+offset
                a,b = sorted((rib(centre-.245),rib(centre+.245)))
                band(a,b,2,.27,.67,well)
                band(a,b,2,.21,.27,rim)
                band(a,b,2,.63,.67,black,.04)
        for j in (3,4):
            band(mid-3,mid+3,j,.02,.046,dull)
        # Pale square on the after shoulder and narrow depth ticks below.
        u = mid-4.7*s
        band(u-.34,u+.34,4,.14,.81,ivory)
        for i in range(5):
            w = .14 if i%2 else .21
            band(mid-s*3-w,mid-s*3+w,3,.18+i*.15,.225+i*.15,ash)
        # Access panel immediately abaft the bridge.
        u = mid+.68*s
        band(u-.20,u+.20,4,.11,.94,well)
        band(u-.17,u+.17,4,.16,.89,'4c5e68',.045)
        band(u-.09,u+.09,4,.64,.71,steel,.062)


def bridge(z):
    # Low oval cockpit with an open well, rolled coaming and short
    # windscreen on the forward arc. Dark floor covers the original cap.
    y = 10.89
    def loop(w,l,h):
        return [(w*cos(i*tau/24),y+l*sin(i*tau/24),z+h) for i in range(24)]
    base_ring = loop(.94,1.16,.015)
    outer = loop(.87,1.08,.37)
    inner = loop(.75,.96,.37)
    join(loop(.97,1.2,-.07),base_ring,rim)
    join(base_ring,outer,dull)
    join(outer,inner,steel)
    join(inner,loop(.75,.96,.025),black)
    add(loop(.76,.97,.022),well)
    lower = loop(.82,1.03,.36)
    upper = loop(.88,1.08,.68)
    for i in range(2,10):
        add([lower[i],lower[i+1],upper[i+1],upper[i]],glass)
        add([upper[i],upper[i+1],lower[i+1],lower[i]],glass)
        rod(upper[i],upper[i+1],.029,ash)
    for i in range(2,11,2):
        rod(lower[i],upper[i],.032,rim)
    box(0,y+.48,z+.015,.91,.32,.32,deck,.07,black)
    for s in sides:
        x = .965*s
        box(x,y,z-.03,.21,.61,.21,dull,.06,rim)
        post(x,y+.12,z+.18,.083,.13,'64a791' if s>0 else orange)
        post(x,y+.12,z+.31,.09,.044,black)
        rod((x,y-.25,z+.17),(x,y-.25,z+.36),.033,steel)
        rod((x,y-.25,z+.36),(x,y+.19,z+.36),.033,steel)


def aerials(z):
    # Flush covers between the boots on the crown.
    for x,y in ((-.56,9.08),(.56,7.81),(-.47,6.63)):
        post(x,y,z-.012,.28,.064,well,12)
        post(x,y,z+.052,.24,.053,rim,12,.9)
        post(x,y,z+.105,.171,.016,dull,12)
        box(x,y,z+.12,.24,.05,.044,steel)
    for s in sides:
        x = s*.91
        for y in (6.8,8.9):
            post(x,y,z-.018,.043,.156,rim,6)
        rod((x,6.8,z+.136),(x,8.9,z+.136),.033,steel)
    # Each exposed tube sits in its own boot and gland.
    def tube(x,y,h,r):
        box(x,y,z-.04,5*r,5.6*r,.105,dull,r,well)
        post(x,y,z+.052,2*r,.21,rim,12,.85)
        post(x,y,z+.262,1.72*r,.11,black,12)
        post(x,y,z+.372,r,h-.372,ash,12,.84)
        post(x,y,z+h-.23,r,.08,steel,12)
        return z+h

    x,y = .17,9.1
    h = tube(x,y,3.22,.125)
    post(x,y,h,.147,.38,dull,10,.84)
    rod((x,y+.08,h+.23),(x,y+.171,h+.23),.087,well,10)
    rod((x,y+.17,h+.23),(x,y+.18,h+.23),.059,'6c9ba5',10)
    post(x,y,h+.38,.12,.053,ivory,10,.65)

    x,y = -.22,7.78
    h = tube(x,y,2.87,.165)
    post(x,y,h,.26,.42,deck,12)
    post(x,y,h+.42,.285,.102,steel,12)
    oval(x,y,h+.57,.246,.246,.309,ivory,12)
    rod((x-.43,y,h+.23),(x+.43,y,h+.23),.073,rim,8)
    for s in sides:
        post(x+s*.41,y,h+.07,.084,.33,black)

    x,y = .34,6.63
    h = tube(x,y,2.44,.097)
    post(x,y,h,.112,.28,dull,8,.6)
    post(x,y,h+.28,.044,3.03,steel,6,.45)
    for t in (.38,1.43,2.48):
        post(x,y,h+t,.056,.097,black,6)

    # Open cage on the last mast. Leave clear sky between the ribs.
    x,y = -.09,5.55
    h = tube(x,y,2.79,.127)
    post(x,y,h,.2,.16,dull,10,.71)
    post(x,y,h+.16,.066,.78,rim)
    for i in range(8):
        a = i*tau/8
        def p(r,t):
            return x+r*cos(a),y+r*sin(a),h+t
        pts = [p(.08,.16),p(.359,.27),p(.359,.86),p(.06,.94)]
        for u,v in zip(pts,pts[1:]):
            rod(u,v,.031,steel)
        for t in (.27,.86):
            rod(p(.359,t),(x+.359*cos(a+tau/8),y+.359*sin(a+tau/8),h+t),.033,dull)


def deck_marks():
    # The two white outlines follow the fore casing and the exposed aft hull crown.
    for y,z,slope,w in ((25.2,2.08-3.2*1.31/9,-1.31/9,.66),
                        (-13,4.75*.84-2.85,4.75*.1/5,.53)):
        for s in sides:
            a,b = w-.115,w
            add([(s*x,y+t,z+(.012 if y<0 else .036)+slope*t) for x,t in
                     ((a,-.86),(b,-.86),(b,.86),(a,.86))][::s],ivory)
            stripe(-w+.115,y+.8*s,z+.04+slope*.8*s,w-.115,y+.8*s,.12,ivory)
        for t in (-.28,0,.28):
            stripe(-.26,y+t,z+.04+t*slope,.26,y+t,.15,well)


def fit(rows,top):
    fairing(rows)
    bridge(top)
    aerials(top)
    deck_marks()
