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
    # Both beam guns share the same cantilever. The inboard edge keys into
    # the bridge casing, and the knees run down to the main deck.
    outline=[(4.29,11.4),(7.56,11.4),(8.4,12.24),
             (8.4,19.46),(7.56,20.3),(5,20.3),(5,12.11)]
    def level(z):
        return [(s*x,y,z) for x,y in outline[::s]]
    loft([level(8.93),level(9.25)],ash,'a25944')
    for y in (11.96,14.72,16.08,19.3):
        def web(v):
            return [(s*x,y+v,h) for x,h in
                    [(4.86,6.03),(5.3,6.03),(8.19,8.96),(4.86,8.96)]][::-s]
        loft([web(-.087),web(.087)],shade)
        rod((s*5.3,y,6.07),(s*8.19,y,8.95),.108,steel,4)
    # Solid spray screen with a light cap below barrel height.
    inset=[(4.35,11.46),(7.53,11.46),(8.33,12.27),
           (8.33,19.43),(7.53,20.24),(5,20.24)]
    def profile(p,q):
        return [(s*x,y,h) for (x,y),h in
                [(p,9.24),(p,9.95),(q,9.95),(q,9.24)]]
    rows=list(map(profile,outline[:-1],inset))
    for first,last in zip(rows,rows[1:]):
        for j,c in enumerate((ash,pale,steel)):
            add([first[j],last[j],last[j+1],first[j+1]][::s],c)
    add(rows[0][::s],ash)
    add(rows[-1][::-s],ash)
    for y in (12.48,14.18,15.85,17.52,19.22):
        box(s*8.35,y,9.24,.13,.08,.74,steel)
    box(s*5.73,15.85,9.25,1.4,1.27,1.02,steel,.12,pale)
    box(s*6.45,15.85,9.37,.06,1,.74,shade)
    for d in sides:
        box(s*6.5,15.85+.245*d,9.41,.055,.45,.65,ash)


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
