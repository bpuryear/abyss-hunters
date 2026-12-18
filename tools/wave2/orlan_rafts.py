"""Longitudinal liferaft cases on the weather deck aft of each forward gallery."""
from slip import *


def canister(x,y,z):
    # Keep the two dark ties in the skin so they survive with the shell.
    profile=[(-.93,.23),(-.88,.32),(-.78,.37),(-.5,.37),(-.42,.37),
             (.42,.37),(.5,.37),(.78,.37),(.88,.32),(.93,.23)]
    rings=[[(x+r*cos(i*tau/10),y+v,z-r*sin(i*tau/10)) for i in range(10)]
           for v,r in profile]
    add(rings[0][::-1],white)
    for a,b,c in zip(rings,rings[1:],[pale,white,white,steel,white,steel,white,white,pale]):
        join(a,b,c)
    add(rings[-1],white)


def draw(s):
    x=11.4*s
    for y in (33.78,35.82):
        # Each pair rests on two transverse bearers, with splayed outer legs.
        for v in (y-.46,y+.46):
            def section(u,z):
                return [(x+u,v-.06,z),(x+u,v+.06,z),
                        (x+u,v+.06,z+.13),(x+u,v-.06,z+.13)]
            loft([section(-.98,8.25),section(-.71,8.76),
                  section(.71,8.76),section(.98,8.25)],steel,shade)
        for d in sides:
            u=x+d*.44
            box(u,y,8.88,.36,1.9,.076,steel,top=shade)
            canister(u,y,9.28)
