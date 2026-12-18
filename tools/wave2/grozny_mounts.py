"""Groznyy 179. Two four-tube banks, Volna and the stepped stern battery."""
from slip import *
from batteries.rig import place
from kiev_mounts import CloseIn
import grozny_quad, volna, ak726


def battery_decks():
    # Level the forward race over the rising sheer.
    post(0,34,6,2.85,.25,steel,24)
    # Low Volna magazine with a projecting rim and clear sides for loading.
    box(0,47,6.18,7.2,7.8,1.56,steel,1.33)
    box(0,47,7.69,7.53,8.1,.26,ash,1.42,'a25944')
    # Upper twin sits on its own deckhouse ahead of the lower twin.
    box(0,-42,3.6,7.26,6.84,2.92,steel,.62)
    box(0,-42,6.46,7.54,7.12,.26,ash,.71,'a25944')
    for s in sides:
        rail((s*3.63,44.6,7.95),(s*3.63,49.4,7.95),.78)
        rail((s*3.65,-44.72,6.72),(s*3.65,-39.28,6.72),.84)
        for y,z in [(46,6.8),(48,6.8),(-43.6,4.94)]:
            box(s*3.63,y,z,.16,1.26,.68,shade)
            box(s*3.72,y,z+.07,.04,1.1,.54,deck)
            for i in range(4):
                box(s*3.75,y,z+.16+i*.13,.09,1.14,.044,ash)
        box(s*3.66,-41.67,3.92,.12,1,2.01,shade,.045)
        box(s*3.74,-41.67,3.98,.08,.87,1.89,ash,.035)
        box(s*3.81,-41.92,4.95,.09,.26,.07,deck)
        # Ladder standing off the after casing with grips above the rim.
        for x in (2.14,2.73):
            rod((s*x,-45.68,3.65),(s*x,-45.68,7.52),.044,pale,4)
            for z in (4,5.29,6.59):
                rod((s*x,-45.68,z),(s*x,-45.38,z),.038,shade,4)
        for i in range(10):
            z=3.91+i*.302
            rod((s*2.14,-45.68,z),(s*2.73,-45.68,z),.038,steel,4)


def gallery(s):
    # Groznyy 179, DN-SN-86-04122 and starboard quarter 02151026.
    # Both guns stand on a deep slab-sided house. Fold the short
    # projecting ends back to the main deck at the waist.
    def level(edge,a,b,cut,h):
        outline=[(4.6,a),(edge-cut,a),(edge,a+cut),(edge,b-cut),(edge-cut,b),(4.6,b)]
        return [(s*x,y,h) for x,y in outline[::s]]
    body=level(7.83,11.92,19.78,.27,6.02)
    rim=level(8.4,11.4,20.3,.84,9.03)
    loft([body,level(7.92,11.92,19.78,.27,8.45),rim],steel)
    top=level(8.4,11.4,20.3,.84,9.25)
    join(rim,top,ash)
    add(top,'99533e')
    # Light toe plate and two thin lifelines below the gun sleeves.
    box(s*8.35,15.85,9.25,.1,7.22,.105,steel,top=pale)
    for i in range(7):
        post(s*8.36,12.24+i*1.203,9.25,.028,.7,ash,4)
    for h in (9.59,9.93):
        rod((s*8.36,12.24,h),(s*8.36,19.46,h),.022,steel,4)
    for d in sides:
        y=15.85+d*3.61
        rail((s*8.36,y,9.25),(s*7.54,y+.8*d,9.25),.67)

    # Narrow brackets at each recess and an external drain with bands.
    for d in sides:
        y=15.85+d*3.42
        for u in (7.26,7.8):
            rod((s*u,y,7.94),(s*u,y+d*.62,9.04),.078,shade,4)
        post(s*7.95,y,6.22,.058,2.35,shade,5)
        for h in (6.52,7.91):
            box(s*7.91,y,h,.22,.21,.078,steel)
        circle(s*6.8,15.85+2.45*d,9.262,1.09,.033,'b58c74')
    # The tall circular screen is inboard between the mounts. Keep the
    # centre open and the little instrument visible from the upper orbit.
    x,y=s*5.6,15.85
    def ring_at(r,h):
        return [(x+r*cos(i*tau/24),y+r*sin(i*tau/24),h) for i in range(24)]
    rings=[ring_at(r,h) for r,h in [(.96,9.25),(.96,10.78),(.99,10.8),
                                     (.99,10.86),(.89,10.86),(.89,9.38)]]
    for a,b,c in zip(rings,rings[1:],[steel,shade,ash,pale,shade]):
        join(a,b,c)
    add(rings[-1],deck)
    post(x,y,9.25,1.02,.104,shade,24)
    post(x,y,9.38,.17,1.15,shade,8,.68)
    rod((x-.33,y,10.51),(x+.33,y,10.51),.107,ash,8)
    for d in sides:
        post(x+d*.24,y,10.51,.048,.32,steel,5)
        rod((x+d*.24,y-.18,10.82),(x+d*.24,y+.15,10.82),.069,black,6)

    # Fine vertical seams and a small access step on the inboard tub.
    for a in (-1.13,.29,1.42):
        post(x+s*.957*cos(a),y+.957*sin(a),9.39,.023,1.36,ash,4)
    for h in (9.49,9.79):
        box(s*6.64,y-.06,h,.24,.49,.047,shade,top=ash)
    box(s*4.27,14.32,9.26,.63,1.08,1.21,steel,.06,ash)
    for h in (9.38,9.92):
        box(s*4.59,14.32,h,.074,.89,.45,shade)
        for i in range(3):
            box(s*4.64,14.32,h+.07+i*.13,.064,.79,.059,ash)

    # Ladder standing off the after wall with curved rim grips.
    for u in (5.78,6.35):
        rod((s*u,11.74,6.08),(s*u,11.28,9.81),.034,pale,5)
        rod((s*u,11.28,9.81),(s*u,11.65,9.82),.034,pale,5)
        post(s*u,11.65,9.25,.034,.57,pale,4)
    for i in range(10):
        h=6.34+i*.31
        a=11.74-(h-6.08)*.46/3.73
        rod((s*5.78,a,h),(s*6.35,a,h),.034,ash,4)


def draw():
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate

    def occupy(artist,x,y,z,dx,dy,delay,yaw,pitch):
        keys=[(0,0,0),(delay,0,0),(delay+2.75,yaw,pitch),
              (delay+4,yaw,pitch),(delay+7,-yaw,7),
              (delay+8,-yaw,7),(12,0,0)]
        if artist is volna:
            # The forward guides dip before the return sweep.
            keys.insert(4,(delay+5,yaw,7))
        place(base,artist,x,y,z,dx,dy,keys)

    battery_decks()
    for s in sides:
        gallery(s)
    occupy(grozny_quad,0,34,6.25,0,1,.5,12,10)
    occupy(grozny_quad,0,-31,3.65,0,-1,1.25,-12,10)
    occupy(volna,0,47,7.95,0,1,.75,-21,15)
    occupy(ak726,0,-42,6.72,0,-1,1,22,14)
    occupy(ak726,0,-50,3.65,0,-1,1.5,19,13)
    for s in sides:
        for i,y in enumerate((13.4,18.3)):
            occupy(CloseIn,s*6.8,y,9.25,s,0,1+.5*s+.25*i,s*(40*i-20),18+i)
    smooth.extend(sorted(base.smooth))
    return base.limits,base.mounts
