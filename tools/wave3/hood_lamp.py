"""Hooded deck light with folded enamel casing and a cast pedestal."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from outfit import *


def hood_lamp():
    begin('hood_lamp', 1.88)
    enamel, edge, dark = '72847a', 'aabbac', '415650'
    turned(V((0,0,0)), V((0,0,1)), 10, [
        (0,.374,deck), (.085,.39,dark), (.106,.36,edge),
        (.106,.28,enamel), (.22,.218,steel), (.57,.176,enamel),
        (.61,.25,dark), (.68,.25,bronze), (.72,.28,deck)], ash)

    lens = V((0,.64,1.55))
    axis = V((0,cos(radians(10)),-sin(radians(10))))
    right = V((1,0,0))
    up = right.cross(axis)

    def point(x, depth, height):
        return lens + right*x + axis*depth + up*height

    # Clipped corners leave broad panels on the flanks and roof.
    def panel(d, r, cut):
        return [point(x,d,-z) for x,z,_ in ring(0,0,0,2*r,2*r,cut)]

    previous = panel(-1.19,.275,.08)
    add(previous[::-1], dark)
    for d,r,k,c in [(-.94,.434,.14,enamel), (-.90,.45,.14,edge),
                    (-.84,.45,.14,dark), (-.83,.44,.14,bronze),
                    (-.19,.462,.14,enamel), (-.15,.48,.14,dark),
                    (-.085,.48,.14,edge)]:
        section = panel(d,r,k)
        join(previous, section, c)
        previous = section
    add(previous, dark)
    turned(lens, axis, 16, [
        (-.11,.462,deck), (.014,.462,black), (.041,.443,bronze),
        (.041,.405,edge), (0,.391,black), (0,.32,'ebc888')], 'fff0bf')
    for z in (-.19,.19):
        rod(point(-.38,.026,z), point(.38,.026,z), .014, deck, 6)

    # The folded brow narrows toward the projecting lip.
    def brow(d, w, z):
        return [point(-w,d,z), point(w,d,z), point(w,d,z-.05), point(-w,d,z-.05)]
    loft([brow(-.35,.365,.494), brow(.046,.365,.494),
          brow(.137,.286,.48)], dark, edge)
    for z in (-.14,0,.14):
        rod(point(-.185,-1.19,z), point(.185,-1.19,z), .04, black, 5)

    h = (lens - axis*.65).z
    box(0,0,.705,1.19,.32,.158,dark,.05,enamel)
    for s in sides:
        box(.546*s,0,.835,.154,.31,h-.835,enamel,.03,edge,t=.82)
        rod((.41*s,0,h),(.642*s,0,h),.184,dark,10)
        rod((.64*s,0,h),(.685*s,0,h),.134,bronze,8,.82)
        rod((.68*s,0,h),(.708*s,0,h),.071,deck,6)
        for y in (-.18,.18):
            post(.26*s,y,.10,.031,.043,deck,6)
    cable = [(0,-.535,1.58),(0,-.68,1.46),(0,-.66,1.05),
             (.13,-.5,.68),(.11,-.12,.42)]
    for a,b in zip(cable,cable[1:]):
        rod(a,b,.034,black,6)
    export(.94,2.18)


if __name__ == '__main__':
    hood_lamp()
