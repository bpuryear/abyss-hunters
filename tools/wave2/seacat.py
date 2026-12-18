"""Four-round Sea Cat. Local +Y down the rails, +Z up, dimensions in metres."""
from slip import *


def _turned(x,z,profile,n=12):
    # Share ring vertices for a continuous highlight in the Photo view.
    # Paint still belongs to face corners, including the change at the nose.
    last=None
    for y,r,color in profile:
        rim=list(range(len(base.v),len(base.v)+n))
        base.v.extend((x+r*cos(i*tau/n),y,z-r*sin(i*tau/n)) for i in range(n))
        if last is None:
            base.f.append(tuple(reversed(rim)))
            base.colors.extend(([v/255 for v in bytes.fromhex(color)]+[1.])*n)
        else:
            base.smooth.update(range(len(base.f),len(base.f)+n))
            base.f.extend((last[i-1],last[i],rim[i],rim[i-1]) for i in range(n))
            base.colors.extend(([v/255 for v in bytes.fromhex(color)]+[1.])*4*n)
        last=rim
    base.f.append(tuple(last))
    base.colors.extend(([v/255 for v in bytes.fromhex(color)]+[1.])*n)


def _round(x,z):
    # Amazon at Pearl Harbor, June 1986. The red ogive begins just
    # ahead of the guides, with no light band at its shoulder.
    body,wing,cover='20233a','343750','cf4637'
    _turned(x,z,[(-.432,.079,ink),(-.41,.108,shade),(.07,.108,body),
                 (.095,.11,'43485b'),(.782,.11,body),(.905,.097,cover),
                 (.991,.055,cover),(1.048,.009,cover)])
    for i in range(4):
        a=i*pi/2
        for outline,c in [
            ([(.166,.10),(.696,.10),(.346,.35),(.133,.35)],wing),
            ([(-.415,.099),(-.258,.099),(-.303,.275),(-.441,.275)],body)
        ]:
            # Local axes run along the body, then outwards along the fin.
            loft([[(x+r*cos(a)+w*sin(a),y,z+r*sin(a)-w*cos(a))
                   for y,r in outline] for w in (-.009,.009)],c)


def _hoop(x,z):
    # Four rails meet a narrow rolled strap, clear of the swept fins.
    # Each quarter has three facets, with a vertex at each rail.
    sections=[]
    for i in range(12):
        a=pi/4+i*tau/12
        sections.append([(x+r*cos(a),y,z+r*sin(a)) for r,y in
                         [(.326,.514),(.339,.514),(.339,.538),(.326,.538)]])
    for i in range(12):
        join(sections[i-1],sections[i],[shade,ash,pale,white])


def _tray(x,z,loaded):
    # Square breech with a dark cup forward and a recessed exhaust aft.
    box(x,-.566,z-.318,.594,.235,.636,ash,.033,pale)
    box(x,-.724,z-.221,.452,.091,.442,deck)
    lip=None
    for y,r,c in [(-.765,.213,steel),(-.809,.197,steel),
                  (-.809,.168,deck),(-.775,.153,black)]:
        rim=[(x+r*cos(i*tau/12),y,z+r*sin(i*tau/12)) for i in range(12)]
        if lip is not None:
            join(lip,rim,c)
        lip=rim
    add(lip,ink)
    for y,r,c in [(-.463,.33,deck),(-.438,.307,ink)]:
        rod((x,y,z),(x,y+.029,z),r,c,12)
    for s in sides:
        box(x+s*.208,-.55,z-.294,.063,.216,.588,steel)
        for d in sides:
            u,h=x+s*.235,z+d*.235
            # The flat foot tapers into a slender forward guide.
            rod((u,-.449,h),(u,.518,h),.033,pale,4,.48)
            rod((u,.533,h),(u,.738,h),.012,ash,5)
        rod((x+s*.225,-.68,z-.22),(x+s*.225,-.81,z-.22),.026,'925745',5)
    _hoop(x,z)
    if loaded:
        _round(x,z)


def draw(b,amazon=False):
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
            # Amazon at Pearl Harbor shows daylight through the lower guides.
            _tray(s*.794,h+d*.397,loaded=not amazon or d>0)
    box(0,.427,h-.318,.787,.142,.636,steel,.056,pale)
    aerial='dfa043' if amazon else white
    rod((0,.486,h),(0,.547,h),.295,deck,16)
    rod((0,.547,h),(0,.614,h),.278,pale,16,.74)
    _turned(0,h,[(.61,.159,aerial),(1.185,.156,aerial),(1.247,.143,aerial),
                 (1.302,.111,aerial),(1.337,.064,aerial),(1.35,.012,aerial)],16)


class Amazon:
    @staticmethod
    def draw(b):
        draw(b,amazon=True)
