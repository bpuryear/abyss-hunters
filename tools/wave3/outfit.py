"""Reusable deck fittings. Pivot at the deck, bow along +Y."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from slip import *

bronze = 'b18550'

def turned(origin, axis, n, profile, cap):
    # Each ring carries the colour of the surface leading up to it.
    u = V((1,0,0))
    w = axis.cross(u)
    directions = [u*cos(i*tau/n) + w*sin(i*tau/n) for i in range(n)]
    previous = None
    for offset, radius, color in profile:
        section = [origin + axis*offset + d*radius for d in directions]
        if previous is None:
            add(section[::-1], color)
        else:
            join(previous, section, color)
        previous = section
    add(previous, cap)

def export(radius, height):
    assert max(hypot(x,y) for x,y,z in base.v) <= radius
    assert min(z for x,y,z in base.v) == 0
    assert max(z for x,y,z in base.v) <= height
    assert sum(len(f)-2 for f in base.f) < 1200
    save(())

def lamp():
    begin('lamp', 1.88)
    turned(V((0,0,0)), V((0,0,1)), 12, [
        (0,.365,deck), (.075,.365,shade), (.105,.27,ash), (.19,.21,steel),
        (.58,.135,ash), (.62,.17,steel), (.66,.17,bronze),
        (.72,.23,deck), (.8,.23,steel)], pale)
    axis = V((0,cos(radians(10)),-sin(radians(10))))
    lens = V((0,.64,1.55))
    turned(lens, axis, 16, [
        (-1.18,.19,deck), (-1.11,.29,shade), (-.97,.382,steel),
        (-.91,.41,pale), (-.86,.41,deck), (-.84,.394,bronze),
        (-.18,.416,ash), (-.15,.44,pale), (-.12,.44,deck),
        (-.09,.47,bronze), (.022,.47,steel), (.04,.447,pale),
        (.04,.405,bronze), (0,.391,black), (0,.32,'ebc888')], 'fff0bf')
    pivot = lens - axis*.65
    h = pivot.z
    box(0,0,.79,.91,.19,.145,shade,.03,ash)
    for s in sides:
        rod((.4*s,0,.865),(.527*s,0,1.075),.113,steel,6)
        box(.525*s,0,1.01,.14,.2,h-1.01,ash,.025)
        rod((.38*s,0,h),(.63*s,0,h),.145,shade,10)
        rod((.63*s,0,h),(.68*s,0,h),.104,bronze,8,.74)
        rod((.68*s,0,h),(.694*s,0,h),.055,deck,6)
        for y in (-.18,.18):
            post(.18*s,y,.088,.027,.034,deck,6)
    cable = [(0,-.52,1.75),(0,-.66,1.64),(.04,-.69,1.36),
             (.13,-.6,.92),(.19,-.41,.67),(.16,-.23,.55),(.067,-.08,.5)]
    for a,b in zip(cable,cable[1:]):
        rod(a,b,.032,black,6)
    export(.94,2.18)

if __name__=='__main__':
    lamp()
