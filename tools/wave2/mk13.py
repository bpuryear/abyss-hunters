"""Brooke's empty Mk 13. Local +Y points down the guide towards its nose."""
from slip import *


def _stand():
    # Exposed magazine coaming, training race and alignment witness.
    post(0,0,-.04,2.72,.12,shade,32)
    post(0,0,.08,2.65,.41,steel,32)
    post(0,0,.49,2.61,.06,pale,32,.97)
    post(0,0,.55,2.46,.15,black,32)
    for s in sides:
        box(s*2.64,0,.11,.09,.57,.28,deck)
        stripe(s*2.51,0,.553,s*2.58,0,.125,red)
        box(s*2.65,0,.08,.025,.126,.413,red)


def _table():
    post(0,0,.68,2.55,.51,ash,32)
    post(0,0,1.19,2.56,.044,pale,32)
    post(0,0,1.234,2.5,.018,'29353d',32)
    circle(0,0,1.256,1.81,.07,'b64d3f')
    for s in sides:
        stripe(s*1.86,0,1.259,s*2.55,0,.123,red)
        box(s*2.55,0,.68,.034,.125,.557,red)
        for a in (-.49,.49,1.22):
            def point(r,h):
                return (s*r*cos(a),r*sin(a),h)
            rod(point(2.48,.946),point(2.63,.946),.176,shade,8)
            rod(point(2.63,.946),point(2.68,.946),.145,steel,8)
            rod(point(2.68,.946),point(2.697,.946),.087,black,6)
            rod(point(2.683,.807),point(2.695,1.086),.029,pale)
    for a in (1.16,2.08):
        post(0,a,1.25,.42,.063,black,12)
        post(0,a,1.313,.39,.054,steel,12)
        box(0,a,1.367,.13,.54,.05,pale)
    post(0,-.76,1.25,1.394,.08,shade,24)
    post(0,-.76,1.33,1.36,.061,steel,24)


def _cheek(s, pivot, axis):
    # Swept upright with a rounded crown above the trunnion.
    side = [(-1.51,1.39),(.11,1.39),(pivot+.62,axis-.64)]
    side += [(pivot+.54*cos(i*pi/10),axis+.54*sin(i*pi/10)) for i in range(11)]
    loft([[(s*x,a,h) for a,h in side[::s]] for x in (.46,.981)],ash)
    def hub(x,end,r,color):
        rod((s*x,pivot,axis),(s*end,pivot,axis),r,color,12)
    hub(.429,.47,.398,deck)
    hub(.977,1.017,.487,steel)
    hub(1.017,1.05,.318,shade)
    hub(1.05,1.09,.287,ash)
    hub(1.09,1.098,.186,steel)
    # The long black inspection strip on one side and oval cover on the other.
    if s>0:
        box(1.002,pivot+.324,1.84,.058,.302,1.851,black)
        for i in range(5):
            box(1.036,pivot+.324,1.96+i*.362,.024,.338,.038,steel)
    else:
        for x,w,color in [(-.995,.72,shade),(-1.022,.639,steel)]:
            loft([[(u,a,h) for a,h,_ in ring(pivot+.046,axis-.32,0,w,1.361,.216)]
                  for u in (x-.021,x+.021)],color)
        for i in range(3):
            box(-1.054,pivot+.046,axis-.876+i*.115,.032,.294,.055,white)


def _guide():
    # Sections from the heavy heel to the chamfered forward fairing.
    sections=[]
    for a,w,b,t in [(-1.98,.358,-.496,.283),(-1.76,.396,-.224,.363),
                    (-.39,.401,-.281,.539),(.45,.395,-.281,.539),
                    (1.91,.361,-.276,.389),(2.02,.349,-.264,.297)]:
        sections.append([(x,a,h) for x,h,_ in ring(0,(b+t)/2,0,2*w,t-b,.072)[::-1]])
    loft(sections,'d4d5c9',steel)
    rod((-.51,0,0),(.51,0,0),.312,shade,16)
    box(0,-1.92,-.754,.821,.238,1.014,steel,.057,pale)
    box(0,-2.05,-.687,.581,.062,.498,deck)
    for s in sides:
        rod((s*.183,-2.08,-.422),(s*.183,-2.167,-.422),.093,black,8)
        # Paired lips leave an open slot below the guide.
        box(s*.185,.103,-.373,.134,3.812,.159,deck)
        box(s*.151,.103,-.397,.206,3.827,.047,'938874')
        box(s*.347,-1.11,-.129,.114,1.412,.096,shade)
        box(s*.389,1.06,-.011,.059,.414,.317,steel,.025,pale)
        box(s*.407,1.07,.076,.038,.196,.103,shade)
        for a in (-1.51,.699,1.78):
            box(s*.232,a,-.456,.173,.183,.194,black)
            box(s*.237,a,-.415,.184,.129,.093,steel)


def launcher(y,z,sign,limits):
    start=len(base.v)
    _stand()
    limits.append(len(base.v))
    _table()
    pivot,axis=-1.2,3.64
    for s in sides:
        _cheek(s,pivot,axis)
    limits.append(len(base.v))
    _guide()
    c,d=cos(radians(43)),sin(radians(43))
    for i in range(start,len(base.v)):
        x,a,h=base.v[i]
        if i>=limits[-1]:
            a,h=pivot+c*a-d*h,axis+d*a+c*h
        base.v[i]=(sign*x,y+sign*a,z+h)
    return 0,y+sign*pivot,z+axis
