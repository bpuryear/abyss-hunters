"""Deck searchlight with a sealed sheet-metal hood and powered pedestal."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from outfit import *


def box_lamp():
    begin('box_lamp', 1.88)
    axis = V((0,cos(radians(10)),-sin(radians(10))))
    lens = V((0,.64,1.55))
    pivot = lens - axis*.65
    right = V((1,0,0))
    up = right.cross(axis)

    def local(x,y,z):
        return lens + right*x + axis*y + up*z

    def panel(y,w,h,k):
        return [local(x,y,-z) for x,z,_ in ring(0,0,0,w,h,k)]

    # Seamed rear access cover, chamfered housing and black face seal.
    rear = panel(-1.19,.77,.69,.12)
    add(rear[::-1],steel)
    for y,w,h,k,color in [
        (-1.10,.95,.84,.125,ash),
        (-1.04,.95,.84,.125,pale),
        (-1.01,.95,.84,.125,deck),
        (-.19,.95,.84,.125,'c9d9da'),
        (-.16,1,.9,.135,white),
        (-.09,1,.9,.135,pale),
        (-.055,.95,.85,.125,shade)]:
        front = panel(y,w,h,k)
        join(rear,front,color)
        rear = front
    add(front,steel)
    turned(lens,axis,20,[
        (-.07,.423,deck),(-.015,.437,ink),(.024,.426,black),
        (.024,.391,ink),(0,.378,shade),(0,.32,'ebc888')], 'fff0bf')

    # Rear cooling grille with projecting louvres.
    for i in range(5):
        z = -.18+i*.09
        add([local(x,-1.194,h) for x,h in
             [(-.26,z),(.26,z),(.26,z+.06),(-.26,z+.06)]],ink)
        add([local(x,y,h) for x,y,h in [
            (-.27,-1.235,z+.036),(.27,-1.235,z+.036),
            (.27,-1.19,z+.065),(-.27,-1.19,z+.065)]],pale)

    box(0,0,0,.61,.55,.09,deck,.095,steel)
    box(0,0,.09,.51,.47,.46,ash,.065,pale,t=.89)
    box(0,0,.55,.5,.47,.055,shade,.06)
    post(0,0,.605,.283,.13,black,12)
    box(0,0,.735,1.31,.39,.17,steel,.07,pale)
    for s in sides:
        # Paired slashes on the forward cheeks.
        for y,color in [(-.49,ink),(-.395,orange)]:
            add([local(.477*s,y+d,z) for d,z in
                 [(0,-.115),(.062,-.115),(.142,.115),(.08,.115)]][::s],color)
        box(.58*s,0,.9,.152,.38,pivot.z-.9,steel,.035,pale,t=.87)
        rod((.46*s,0,pivot.z),(.686*s,0,pivot.z),.169,shade,12)
        rod((.686*s,0,pivot.z),(.725*s,0,pivot.z),.134,pale,12,.86)
        rod((.725*s,0,pivot.z),(.738*s,0,pivot.z),.064,deck,6)
        for y in (-.192,.192):
            post(.232*s,y,.09,.022,.035,black,6)
    export(.94,2.18)


if __name__=='__main__':
    box_lamp()
