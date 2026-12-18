"""Conventional carrier batteries. Metres, bow +Y, starboard +X."""
from slip import *
from cvn68_mounts import _phalanx, _sparrow

# Order in the rig: Mk 29 x3, then Mk 15 x3. Positions and platforms are
# visual estimates, especially on the far sides, not surveyed frame data.
# CV-59: 1986 plate 515 shows the rounded starboard forward launcher tub.
# https://www.navysite.de/cruisebooks/cv59-86/515.jpg
# Port quarter: October 1988 views 081 and 084, plus 1985 installation notes.
# https://www.seaforces.org/usnships/cv/CV-59-USS-Forrestal.htm
# CV-63: 1982-83 overhaul notes locate two forward CIWS sponsons, port
# farther forward. Interpret the after extension as a port pair pre-SLEP.
# https://www.seaforces.org/usnships/cv/CV-63-USS-Kitty-Hawk.htm
# https://commons.wikimedia.org/wiki/File:USS_Kawishiwi_(AO-146)_refuels_USS_Kitty_Hawk_(CV-63)_and_USS_Missouri_(BB-63)_in_25_July_1986.jpg
STATIONS = {
    'forrestal': ((1,88), (-1,-130), (1,-131), (-1,90), (-1,-47), (1,-121)),
    'kittyhawk': ((1,98), (-1,-132), (1,-143), (-1,118), (1,108), (-1,-144)),
}


def _platform(s,x,y,z,launcher,round_end):
    """Faceted nose or half-round gun tub, tapering into the hull below."""
    radius = 4.35 if launcher else 3.57
    def point(u,v,h=0):
        return (s*(x+u),y+v,z+h)
    if round_end:
        edge=[(radius*cos(i*pi/10),radius*sin(i*pi/10)) for i in range(-5,6)]
    else:
        edge=[(.95,-radius),(radius-.35,1.95-radius),
              (radius-.35,radius-1.95),(.95,radius)]
    def ring_at(h,recess):
        return ([point(12-x,-radius,h)]+[point(u-recess,v,h) for u,v in edge]+
                [point(12-x,radius,h)])[::s]
    loft([ring_at(-4.2,6),ring_at(-1.55,.16),ring_at(-.38,.16)],shade)
    loft([ring_at(-.38,0),ring_at(0,0)],ash,'394450')
    # Three diagonal webs with flange strips. The deep root also reaches
    # inside the shell where the flight deck overhangs the hangar.
    for d in (-radius+.85,0,radius-.85):
        outer=radius-1.87 if d else radius-.55
        def cheek(offset):
            return [point(a,d+offset,h) for a,h in [
                (13-x,-3.96),(outer,-1.46),(outer-6.5,-5.31),(13-x,-5.31)]][::s]
        loft([cheek(-.115),cheek(.115)],deck)
        rod(point(outer-6.5,d,-5.31),point(outer,d,-1.46),.16,steel,4)

    # Low coaming, lifelines and alternating drainage slots on the apron.
    rim=[(-3.65,-radius)]+edge+[(-3.65,radius)]
    for i,(a,b) in enumerate(zip(rim,rim[1:])):
        rod(point(*a,.09),point(*b,.09),.117,steel,4)
        if i%2==1:
            rod(point(*a,-.84),point(*b,-.84),.088,black,4)
        for h in (.4,.77):
            rod(point(*a,h),point(*b,h),.042,pale,4)
        n=ceil(hypot(a[0]-b[0],a[1]-b[1])/2.6)
        for j in range(n):
            u,v=[p+(q-p)*j/n for p,q in zip(a,b)]
            post(*point(u,v),.052,.8,ash,5)
    post(*point(*rim[-1]),.052,.8,ash,5)
    # Equipment lockers with recessed doors and a separate latch.
    for sign in sides:
        v=sign*(radius-.72)
        box(*point(-2.27,v),.87,.94,1.29,steel,.07,pale)
        box(*point(-1.83,v,.12),.04,.8,1.05,shade)
        box(*point(-1.80,v,.17),.04,.71,.95,ash)
        box(*point(-1.76,v+.2,.65),.052,.14,.067,black)
    r=2.96 if launcher else 2.33
    circle(*point(0,0,.015),r,.079,'d4bd83')
    for i in range(8):
        a=i*pi/4
        stripe(*point(r*cos(a),r*sin(a),.019),
               *point((r+.33)*cos(a),(r+.33)*sin(a))[:2],.1,pale)


def draw(key,H,L,flight):
    limits,mounts=[],[]
    for i,(s,y) in enumerate(STATIONS[key]):
        launcher=i<3
        x=max(s*flight((y+d)/L,s) for d in range(-4,5))+3.75
        z=H-(4.96 if launcher else 5.08)
        _platform(s,x,y,z,launcher,key=='forrestal' and launcher)
        start=len(base.v)
        f,h,stow=(_sparrow if launcher else _phalanx)(limits)
        c,r=cos(radians(stow)),sin(radians(stow))
        for j in range(start,len(base.v)):
            u,v,w=base.v[j]
            if j>=limits[-1]:
                v,w=f+(v-f)*c-(w-h)*r,h+(w-h)*c+(v-f)*r
            base.v[j]=(s*(x+v),y-s*u,z+w)
        limits.append(len(base.v))

        # Independent visual readiness sweeps, looped on the 24 fps clock.
        delay=(4,27,14,38,21,9)[i] if key=='forrestal' else (19,7,31,11,35,24)[i]
        yaw=(17,21,19,28,24,26)[i]
        pitch=(8,10,7,13,9,11)[i]
        turn=s if y>0 else -s
        low=-4 if launcher else 4
        curve=((0,0,0),(delay,0,0),(52+delay,yaw,pitch),
               (89+delay,yaw,pitch),(180+delay,4-yaw,low),
               (234+delay//2,4-yaw,low),(288,0,0))
        mounts.append(dict(base=[s*x,z,-y],joint=[s*f,h,0],side=s,
                           keys=[[frame/24,turn*a,s*e] for frame,a,e in curve]))
    return limits,mounts
