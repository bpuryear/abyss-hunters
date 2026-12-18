"""Kirov 092. Open pulling boat under the port derrick, stem aft."""
from slip import *


def draw():
    x,y=-11.38,-46.25
    # Distance along ship, half beam at rubbing strake, rise at the ends.
    stations=[(-2.95,.045,.28),(-2.58,.325,.19),(-2.04,.61,.105),
              (-1.32,.813,.044),(-.57,.903,.009),(.21,.92,0),
              (1,.88,.014),(1.76,.774,.049),(2.42,.624,.102),
              (2.95,.446,.163)]

    def row(w,l,z,rise):
        return [(x+s*b*w,y+d*l,z+h*rise)
                for s in (1,-1) for d,b,h in stations[::s]]

    # Turn the shell back inside the raised strake and down to the sole.
    lower=row(.27,.839,8.56,.88)
    add(lower[::-1],shade)
    for w,l,z,rise,c in [
        (.63,.908,8.695,.93,pale),
        (.858,.962,8.93,.97,'d2d9d7'),
        (.947,.992,9.266,1,white),
        (1,1,9.293,1,deck),
        (1,1,9.347,1,'8d382c'),
        (.972,.997,9.42,1,'be5138'),
        (.87,.965,9.42,1,'d3754e'),
        (.77,.935,9.042,.8,'994230'),
        (.48,.862,8.81,0,'75392e')]:
        upper=row(w,l,z,rise)
        join(lower,upper,c)
        lower=upper
    add(lower,'603a32')

    for d,w in [(-1.77,1.127),(-.91,1.47),(0,1.56),(.91,1.51),(1.81,1.28)]:
        box(x,y+d,9.16,w,.232,.067,'915340',top='c38661')
    for d,w,h in [(-.57,.903,.009),(.21,.92,0),(1,.88,.014)]:
        for s in sides:
            box(x+s*w*.925,y+d,9.41+h,.097,.134,.065,deck,top=ash)

    # Two shaped saddles wrap the turn of the bilge.
    for d,b in [(-1.32,.78),(1.76,.72)]:
        box(x,y+d,8.25,1.93,.32,.103,deck,top=steel)
        box(x,y+d,8.353,b*2,.205,.26,shade)
        for s in sides:
            def knee(v):
                return [(x+s*u*b,y+d+v,z) for u,z in
                        [(.31,8.613),(.82,8.95),(1,8.95),(1,8.613)][::s]]
            loft([knee(-.103),knee(.103)],ash)
