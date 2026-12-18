"""Kirov 092. Aft AK-630 galleries beside the director house."""
from slip import *
import orlan_gig


def draw(s):
    if s<0:
        orlan_gig.draw()
        stair()
    # Solid fascia above a sheltered passage. Bridge the cutaway between
    # the two house roofs without laying a second deck over either of them.
    def level(h,r):
        pts=[(7.255,-59.12),(10.99,-59.12),(11.86+r,-58.25),
             (11.86+r,-49.75),(10.99,-48.88),(7.115,-48.88),
             (7.115,-50.25),(6.365,-51),(5.105,-51),(7.255,-53.15)]
        return [(s*x,y,h) for x,y in pts[::s]]
    bottom=level(14.46,-.29)
    lower=level(14.59,-.08)
    upper=level(15.77,0)
    seam=level(15.84,.06)
    top=level(16,.06)
    add(bottom[::-1],deck)
    for a,b,c in [(bottom,lower,shade),(lower,upper,steel),
                  (upper,seam,deck),(seam,top,ash)]:
        join(a,b,c)
    add(top,'945043')

    # Short knees take the overhang above head height in the
    # access lane. A separate guard runs along the lower lip below them.
    for y in (-58.11,-55.49,-52.53,-49.89):
        def web(v):
            return [(s*x,y+v,h) for x,h in [
                (7.42,12.05),(7.73,12.05),(8.08,13.9),(11.4,14.48),
                (7.42,14.48)]][::-s]
        loft([web(-.075),web(.075)],shade)
        box(s*7.57,y,11.97,.49,.35,.115,deck,top=steel)
        rod((s*7.72,y,12.07),(s*8.08,y,13.92),.081,steel,4)
        rod((s*8.08,y,13.92),(s*11.34,y,14.47),.09,steel,4)
    rail((s*8.9,-63.7,11.97),(s*8.9,-48.38,11.97),.87)
    # Midspan drain returns beside the door, avoiding the opening.
    for h in (12.21,14.27):
        rod((7.15*s,-55.12,h),(7.47*s,-55.12,h),.106,shade,5)
    rod((7.39*s,-55.12,11.98),(7.39*s,-55.12,14.49),.086,ash,6)
    rod((7.39*s,-55.12,14.41),(11.02*s,-55.12,14.41),.095,shade,6)
    # Narrow scuppers cut through the lip beneath the two-course lifeline.
    for y in (-57.56,-54,-50.44):
        for w,h,x,c in [(.57,.21,11.879,ash),(.46,.129,11.9,deck),(.39,.076,11.924,ink)]:
            box(s*x,y,15.51-h*.5,.058,w,h,c)

    path=[(7.1,-59.05),(10.91,-59.05),(11.8,-58.16),(11.8,-49.84),
          (10.91,-48.95),(7.12,-48.95)]
    line=[V((s*x,y,16)) for x,y in path]
    for a,b in zip(line,line[1:]):
        n=ceil((b-a).length/1.89)
        for i in range(n):
            post(*a.lerp(b,i/n),.032,.73,ash,4)
        for height,r,c in ((.35,.021,steel),(.73,.031,pale)):
            u=V((0,0,height))
            rod(a+u,b+u,r,c,3)
    post(*line[-1],.032,.73,ash,4)


def stair():
    # The diagonal above the small boat is interpreted as an inclined ladder.
    # The landing meets the transverse roof edge beside the existing rail.
    box(-9.49,-47.6,11.74,1.37,.92,.26,steel,top='914d41')
    rail((-10.12,-48.04,12),(-10.12,-46,12))
    for x in (-10.09,-9.11):
        a=V((x,-51.25,8.25))
        b=V((x,-47.98,11.95))
        rod(a,b,.118,steel,4)
        for h in (.43,.86):
            lift=V((0,0,h))
            rod(a+lift,b+lift,.031,pale,4)
        for i in range(4):
            post(*a.lerp(b,i/3),.039,.86,ash,4)
    for i in range(14):
        t=(i+.5)/14
        box(-9.6,-51.25+3.27*t,8.25+3.70*t,.98,.255,.067,shade,top='946152')
