"""Kirov's enamel stars between the stem hawse and bow scuttle."""
from slip import *


def draw(s,point):
    def seat(y,z,depth):
        return point((112.5+y,10.05+z))+V((s*depth,0,0))

    # A regular pentagram spans 1.08 m between its lateral tips.
    # Sample both edges of the pale rim on the flared plating.
    foot=[]
    rim=[]
    enamel=[]
    for i in range(10):
        a=i*tau/10
        r=.568 if i%2==0 else .217
        y,z=-r*sin(a),r*cos(a)
        foot.append(seat(y,z,-.012))
        rim.append(seat(y,z,.041))
        enamel.append(seat(.82*y,.82*z,.048))

    # Sink the skirt into the hull and raise the centre to form five ridges.
    crown=seat(0,0,.093)
    for i in range(10):
        add([foot[i-1],foot[i],rim[i],rim[i-1]][::s],'82745b')
        add([rim[i-1],rim[i],enamel[i],enamel[i-1]][::s],'f2e1b8')
        add([enamel[i-1],enamel[i],crown][::s],'c52e26' if i%2 else 'b12621')
