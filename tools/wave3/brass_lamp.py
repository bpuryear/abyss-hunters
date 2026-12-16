"""Ribbed brass deck light with a raised guard around the glass."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from outfit import *


def brass_lamp():
    begin('brass_lamp', 1.88)
    enamel, edge, brass = '244449', 'eac482', 'c5924f'
    turned(V((0,0,0)), V((0,0,1)), 8, [
        (0,.37,black), (.08,.37,enamel), (.13,.245,bronze),
        (.22,.18,enamel), (.54,.119,enamel), (.59,.17,brass),
        (.7,.17,black), (.76,.245,bronze), (.817,.245,brass)], edge)

    # Keep the standard lamp's disc and optical axis free inside the hoop.
    axis = V((0,cos(radians(10)),-sin(radians(10))))
    lens = V((0,.64,1.55))
    turned(lens, axis, 16, [
        (-1.29,.175,enamel), (-1.22,.235,brass), (-1.18,.235,black),
        (-1.09,.355,bronze), (-1.02,.398,brass), (-.94,.398,enamel),
        (-.91,.365,edge), (-.19,.39,brass), (-.145,.439,bronze),
        (-.12,.439,black), (-.09,.47,edge), (.022,.47,enamel),
        (.04,.447,edge), (.04,.405,bronze), (0,.391,black),
        (0,.32,'ebc888')], 'fff0bf')

    right = V((1,0,0))
    down = axis.cross(right)
    hoop = []
    for i in range(16):
        angle = i*tau/16
        radial = right*cos(angle) + down*sin(angle)
        if i%2:
            rod(lens-axis*.99+radial*.37, lens-axis*.15+radial*.395,
                .031,enamel,4)
            rod(lens+radial*.442, lens+axis*.119+radial*.442,.026,bronze,3)
        hoop.append([lens + axis*z + radial*r for r,z in
                     [(.422,.099),(.422,.139),(.462,.139),(.462,.099)]])
    for i,section in enumerate(hoop):
        join(hoop[i-1],section,[brass,bronze,edge,edge if i%2 else brass])

    pivot = lens-axis*.65
    box(0,0,.8,.82,.16,.108,enamel,top=brass)
    for s in sides:
        knee = (.537*s,0,1.11)
        rod((.31*s,0,.85),knee,.095,enamel,6)
        for y in (-.105,.105):
            rod(knee,(.537*s,y,pivot.z),.049,enamel,4)
        def hub(x):
            return pivot+right*(s*x)
        rod(hub(.35),hub(.608),.151,enamel,8)
        rod(hub(.608),hub(.673),.124,brass,8,.74)
        rod(hub(.673),hub(.698),.055,black,5)
    export(.94,2.18)


if __name__ == '__main__':
    brass_lamp()
