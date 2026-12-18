"""Kiev, January 1987. Static aircraft spots, headings clockwise from the bow."""
from slip import *
import kiev_kamov
import kiev_yak


def _contact(yak, paint):
    # Fade from the underside into the local apron colour, with a smaller
    # dark core at each wheel station. Draw in aircraft coordinates.
    def patch(x,y,rx,ry,z,k):
        rim = [(x+rx*cos(i*tau/12),y+ry*sin(i*tau/12),z) for i in range(12)]
        for i in range(12):
            add([(x,y,z),rim[i-1],rim[i]],paint)
            for channel in (-12,-11,-10):
                base.colors[channel] *= k

    if yak:
        patch(0,0,2.3,6.1,.029,.56)
        wheels = [(0,4.05),(-1.373,-.98),(1.373,-.98)]
    else:
        patch(0,0,2.52,4.56,.029,.5)
        wheels = [(s*x,y) for s in sides for x,y in [(1.67,-1.84),(1.02,2.62)]]
    for x,y in wheels:
        patch(x,y,.76,.92,.036,.2)


def draw(H,L,flight):
    lane,apron = '555d61','925344'
    spots = [('spread',-5-(y+110)*.13,y,angle,lane)
             for y,angle in [(-109,-8),(-85,-6),(-61,-9),(-37,-7)]]
    # Two fighters facing inboard aft. The mix in the tightly packed
    # forward row is inferred from the January port aerial.
    spots += [('yak',8.5,-96,-55,apron),('yak',8.5,-85,-56,apron),
              ('folded',-28,32,-7,lane),('folded',-21,32,-7,lane),
              ('yak',-14,32,-7,lane),('yak',-7,32,-7,apron)]
    for kind,x,y,heading,paint in spots:
        start = len(base.v)
        _contact(kind=='yak',paint)
        if kind=='yak':
            kiev_yak.draw()
        else:
            kiev_kamov.draw(folded=kind=='folded')
        a = radians(heading)
        c,s = cos(a),sin(a)
        for i in range(start,len(base.v)):
            u,v,w = base.v[i]
            base.v[i] = x+u*c+v*s,y+v*c-u*s,H+w
