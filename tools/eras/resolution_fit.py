"""Resolution class, informed by Repulse on the Clyde c.1979."""
from yard import *

deep = '101b23'
rim = '596b73'
brow = '95a2a4'


def paint(i,j):
    # Pale leading face wraps around the crown. Subdue the contrast at sea.
    if j == 4:
        return '798c92'
    if j == 3 or 5 <= i < 11:
        return brow
    return '28353e'


def bridge(rows,z):
    # Port and starboard lights follow individual facets of the rounded bow.
    for i in range(5,11):
        a,b = map(V,rows[-3][i:i+2])
        normal = (b-a).cross(V((0,0,1))).normalized()

        def pane(inset,low,high,depth,tone):
            start = a.lerp(b,inset)+normal*depth
            end = a.lerp(b,1-inset)+normal*depth
            p,q = V((0,0,low)),V((0,0,high))
            add([start+p,end+p,end+q,start+q],tone)

        pane(.055,.108,.535,.018,rim)
        pane(.095,.14,.506,.032,deep)
        pane(.15,.36,.46,.043,'466875')

    # Open bridge with a rolled lip, dark well and wind deflector.
    def sill(scale,height):
        return ring(0,27.67,z+height,2.02*scale,3.35*scale,.47*scale)

    box(0,27.67,z-.04,2.02,3.35,.07,brow,.47,deep)
    join(sill(1,.03),sill(1,.15),brow)
    join(sill(1,.15),sill(.89,.15),ash)
    join(sill(.89,.15),sill(.89,.03),black)
    a,b = sill(.95,.15),sill(1,.39)
    for i in range(3):
        # Give each pane thickness so its inside stays visible from astern.
        outer = [a[i],a[i+1],b[i+1],b[i]]
        inner = [(x*.967,27.67+(y-27.67)*.967,h) for x,y,h in outer]
        loft([inner,outer],'415c68')
        rod(b[i],b[i+1],.032,rim)
    for i in range(4):
        rod(a[i],b[i],.035,steel)
    box(0,28.75,z+.025,1.14,.32,.19,deck,.09)
    # The companionway and two instrument repeaters seen looking down.
    post(0,26.88,z+.026,.493,.077,deck,14)
    post(0,26.88,z+.1,.419,.03,deep,14)
    for s in sides:
        x = .86*s
        rod((x,26.54,z+.22),(x,27.56,z+.22),.04,steel)
        for y in (26.54,27.56):
            post(x,y,z+.025,.043,.195,rim,6)
        post(.58*s,27.95,z+.02,.094,.23,black)
        post(.58*s,27.95,z+.25,.13,.085,shade)

        rod((s*.58,28,z+.34),(s*.58,27.88,z+.39),.115,steel,10)
        rod((s*.58,27.89,z+.386),(s*.58,27.85,z+.402),.091,deep,10)
        # Flush access cover and recessed folding treads on the fin side.
        def plate(y,h,w,d,tone,offset=.02):
            def corner(u,v):
                p = V(rows[2][0]).lerp(V(rows[2][1]),(u-23.4)/2.33)
                q = V(rows[3][0]).lerp(V(rows[3][1]),(u-23.4)/2.33)
                x,_,_ = p.lerp(q,(v-p.z)/(q.z-p.z))
                return (s*(x+offset),u,v)
            add([corner(y,h),corner(y+w,h),corner(y+w,h+d),corner(y,h+d)][::s],tone)
        plate(23.61,z-3.22,.93,1.71,deep)
        plate(23.66,z-3.17,.83,1.61,deck,.035)
        plate(24.18,z-2.39,.23,.072,steel,.05)
        for h in (z-3.05,z-1.88):
            plate(23.54,h,.27,.11,rim,.047)
        # Low grab rail above the access cover follows the local taper.
        for y in (23.67,24.96):
            rod((s*1.29,y,z-1.24),(s*1.45,y,z-1.24),.042,rim,6)
        rod((s*1.45,23.67,z-1.24),(s*1.45,24.96,z-1.24),.045,shade,7)
        for j in range(7):
            h = z-3.35+j*.38
            plate(25,h,.36,.14,deep)
            plate(25,h,.36,.035,rim,.036)


def spars(z):
    # Separate tapered scope, broad cap and dark sleeve, as seen from ahead.
    for x,y,r,h in [(-.17,25.1,.14,4.5),(.22,22.25,.19,3.96),
                    (-.05,20.6,.157,3.11)]:
        post(x,y,z-.045,.43,.115,deep,12)
        post(x,y,z+.065,.385,.105,rim,12,.83)
        for i in range(8):
            a = i*tau/8
            post(x+.285*cos(a),y+.285*sin(a),z+.165,.036,.049,steel,5)
        post(x,y,z+.165,r*1.6,.31,black,10,.81)
        post(x,y,z+.47,r*1.24,.12,ash,10)
        post(x,y,z+.58,r,h-.58,steel,10,.94)
        post(x,y,z+h-.075,r*1.05,.08,deck,10)

    # Stowed heads and service grates between the deployed spars.
    for x in (-.45,.45):
        box(x,23.72,z-.01,.63,1.37,.061,deep,.13)
        for j in range(7):
            box(x,23.23+.16*j,z+.047,.49,.066,.04,rim)
    post(0,17.48,z-.045,.42,.121,deep,12)
    post(0,17.48,z+.071,.346,.118,rim,12,.87)
    post(-.17,25.1,z+4.5,.14,.56,black,10,.43)
    post(-.17,25.1,z+5.055,.06,.73,rim)
    box(-.17,25.15,z+5.66,.084,.044,.083,deep)
    post(.22,22.25,z+3.96,.22,.19,black,10,1.76)
    post(.22,22.25,z+4.15,.388,.15,deck,12,.96)
    post(.22,22.25,z+4.3,.37,.07,rim,12,.76)
    post(-.05,20.6,z+3.11,.165,1.61,deep,10)
    post(-.05,20.6,z+4.72,.165,.09,deck,10,.8)

    box(0,18.7,z-.05,1.22,1.65,.51,brow,.28,steel,t=.89)
    post(0,18.7,z+.455,.45,.57,black,14)
    post(0,18.7,z+1.02,.46,.1,rim,14,.91)
    for s in sides:
        post(.59*s,19.97,z-.03,.124,.245,deck)
        post(.59*s,19.97,z+.21,.035,3.62,rim,5,.55)


def foredeck():
    # Follow the two gradients of the forward casing.
    for a,b,h,k in [(32,39,1.5-6*.07/13,1.43),(39,48,1.43,1.124)]:
        for s in sides:
            x = .79*s
            add([(x+u,y,z+.026) for u,y,z in
                 [(-.044,a,h),(.044,a,h),(.044,b,k),(-.044,b,k)]],ash)
    box(0,34.5,1.4,1.39,2.49,.1,deep,.19)
    box(0,34.5,1.495,1.26,2.34,.032,deck,.14)
    for y in (33.74,35.26):
        box(.62,y,1.52,.105,.24,.052,rim)

    post(0,38,1.39,.71,.116,deep,16)
    post(0,38,1.5,.634,.062,rim,16)
    post(0,38,1.558,.531,.055,black,16)
    box(0,38,1.61,.58,.092,.071,steel)
    for i in range(12):
        a = tau*i/12
        post(.58*cos(a),38+.58*sin(a),1.555,.035,.051,steel,6)
    for s in sides:
        for y in (40.8,46.3):
            # Flush fairleads sit just proud of the sloping casing.
            h = 1.43-(y-39)*.034
            box(s*.44,y,h-.048,.44,1.06,.084,deep,.11)
            for dy in (-.22,.22):
                post(s*.44,y+dy,h+.029,.117,.083,rim,8,1.24)
    # Banded post with a light guard over the crown.
    post(0,44,1.18,.55,.16,deck,14,.87)
    post(0,44,1.336,.33,1.1,deep,14)
    for z in (2.01,2.37):
        post(0,44,z,.34,.079,pale,14)
    post(0,44,2.445,.26,.46,black,12,.35)
    for s in sides:
        rod((s*.284,44,2.44),(s*.12,44,2.91),.043,ash)
    rod((-.12,44,2.91),(.12,44,2.91),.043,ash)


def fit(rows,top):
    bridge(rows,top)
    spars(top)
    foredeck()
