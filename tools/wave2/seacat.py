"""Four-round Sea Cat. Local +Y down the rails, +Z up, dimensions in metres."""
from slip import *


def _round(x,z):
    # Dark bodies and warm nose covers after the June 1986 Pearl Harbor view.

    body,wing='3d474a','56616a'
    cover='ca613f' if x>0 else 'd8ad62'
    last=None
    for y,r,c in [(-.432,.079,deck),(-.41,.108,shade),(.07,.108,body),
                  (.095,.11,deck),(.78,.11,body),(.802,.11,pale),
                  (.898,.094,cover),(.991,.055,cover),(1.048,.009,cover)]:
        rim=[(x+r*cos(i*tau/10),y,z-r*sin(i*tau/10)) for i in range(10)]
        if last is None:
            add(rim[::-1],ink)
        else:
            join(last,rim,c)
        last=rim
    add(last,cover)
    for i in range(4):
        a=i*pi/2
        for outline,c in [
            ([(.166,.10),(.696,.10),(.346,.35),(.133,.35)],wing),
            ([(-.415,.099),(-.258,.099),(-.303,.275),(-.441,.275)],body)
        ]:
            # Local axes run along the body, then outwards along the fin.
            loft([[(x+r*cos(a)+w*sin(a),y,z+r*sin(a)-w*cos(a))
                   for y,r in outline] for w in (-.009,.009)],c)


def _tray(x,z):
    # Spun launching cup on a square breech, mesh basket behind it.
    box(x,-.566,z-.318,.594,.235,.636,ash,.033,pale)
    box(x,-.724,z-.221,.452,.091,.442,deck)
    box(x,-.776,z-.184,.388,.026,.368,black)
    for y,r,c in [(-.463,.33,deck),(-.438,.307,black)]:
        rod((x,y,z),(x,y+.029,z),r,c,12)
    for s in sides:
        box(x+s*.208,-.55,z-.294,.063,.216,.588,steel)
        # Narrow open guards straddle the fins. A flat strap shoulders each
        # upright before it reduces to a round bar above the retaining hoop.
        for d in sides:
            u,h=x+s*.235,z+d*.235
            box(u,-.22,h-.021,.049,.568,.042,steel)
            rod((u,.033,h),(u,.738,h),.015,deck,5)
        rod((x+s*.235,.08,z-.235),(x+s*.334,.08,z),.014,deck,5)
        rod((x+s*.334,.08,z),(x+s*.235,.08,z+.235),.014,deck,5)
        rod((x+s*.225,-.68,z-.22),(x+s*.225,-.81,z-.22),.026,orange,5)
    _round(x,z)


def draw(b):
    h=1.54
    post(0,0,0,.513,.072,steel,16)
    post(0,0,.072,.408,.563,ash,16)
    post(0,0,.635,.419,.051,pale,16)
    post(0,0,.686,.368,.052,black,16)
    for s in sides:
        for d in sides:
            loft([[(s*u,d*u+w,z) for u,z in
                   [(.255,.061),(.509,.061),(.255,.377)][::s]]
                  for w in (.026,-.026)],steel)

    b.limits.append(len(b.v))
    post(0,0,.733,.373,.098,steel,16)
    post(0,0,.831,.351,.618,ash,16,.653)
    rod((-.335,0,h),(.335,0,h),.239,steel,14)
    for s in sides:
        rod((s*.321,0,h),(s*.354,0,h),.21,deck,12)

    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    # Two cheeks flank the trunnion. The bridge and aerial stay forward
    # of the bearing so the entire rack can tilt back on the pedestal.
    for s in sides:
        rod((s*.348,0,h),(s*.423,0,h),.237,shade,12)
        box(s*.411,.064,h-.386,.089,.813,.772,ash,.021,pale)
        box(s*.788,-.537,h-.102,.748,.32,.204,steel,.026)
        box(s*.461,-.38,h-.437,.158,.252,.874,steel)
        box(s*.46,.032,h-.295,.03,.544,.59,shade)
        box(s*.481,.032,h-.269,.024,.501,.538,pale)
        for d in sides:
            _tray(s*.794,h+d*.397)
    box(0,.427,h-.318,.787,.142,.636,steel,.056,pale)
    for y,l,r,c,t in [(.486,.061,.295,deck,1),(.547,.067,.278,pale,.83),
                      (.614,.582,.212,white,.89),(1.196,.084,.189,white,.84),
                      (1.28,.057,.159,white,.59),(1.337,.023,.094,white,.32)]:
        rod((0,y,h),(0,y+l,h),r,c,12,t)
