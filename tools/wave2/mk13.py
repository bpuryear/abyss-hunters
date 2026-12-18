"""California Mk 13 and Brooke Mk 22 exterior studies. Guide points to +Y.

Shared single arm after Doyle and Halyburton. See docs/SINGLE_ARM.md
for the limits of those comparisons. No magazine or loaded round.
"""
from slip import *


def _stand():
    # Exposed magazine coaming, training race and alignment witness.
    post(0,0,-.04,2.72,.12,shade,32)
    post(0,0,.08,2.65,.41,steel,32)
    post(0,0,.49,2.61,.06,pale,32,.97)
    post(0,0,.55,2.46,.15,black,32)
    post(0,0,.592,2.514,.043,steel,32)
    for s in sides:
        # Cable box visible just below the race, clear of the moving rim.
        box(2.62*s,-.534,.08,.29,.402,.268,shade,.042,steel)
        box(2.771*s,-.534,.102,.027,.322,.196,black)
        box(2.791*s,-.604,.067,.031,.047,.249,pale)
        # Split the paint across the bevel so it follows the actual rim.
        box(s*2.646,0,.081,.032,.126,.412,red)
        stripe(s*2.621,0,.494,s*2.657,0,.126,red)
        add([(s*x,y,h) for x,y,h in [(2.623,-.063,.489),(2.623,.063,.489),
                                     (2.543,.063,.554),(2.543,-.063,.554)][::s]],red)


def _table():
    post(0,0,.68,2.55,.51,ash,32)
    post(0,0,1.19,2.56,.044,pale,32)
    post(0,0,1.234,2.5,.018,'29353d' if base.name=='california' else '394446',32)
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
            # Raised crossbars sit proud of each inspection disk.
            for d in sides:
                def end(k):
                    x,y,h=point(2.709,.946+.105*k)
                    return x-s*sin(a)*k*d*.107,y+cos(a)*k*d*.107,h
                rod(end(-1),end(1),.024,pale,4)
        rod((s*1.803,-1.763,.852),(s*1.897,-1.857,.852),.074,deck,8)
        rod((s*1.887,-1.847,.852),(s*1.941,-1.901,.852),.084,'ab483c',8)
    for a in (1.187,2.087):
        post(0,a,1.25,.344,.037,black,16)
        post(0,a,1.287,.309,.042,steel,16)
        for d in sides:
            box(0,a+d*.14,1.32,.056,.048,.068,ash)
        box(0,a,1.375,.048,.328,.042,pale)
        for i in range(8):
            t=tau*i/8
            box(.262*cos(t),a+.262*sin(t),1.329,.031,.031,.024,pale)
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
    # The hub sits almost flush. The dark gap sits inside the fork.
    hub(.977,1.011,.472,steel)
    hub(1.011,1.021,.409,ash)
    if s>0:
        hub(1.021,1.035,.209,shade)
        hub(1.035,1.062,.19,pale)
        # Stand-off irons follow the rake of the righthand cheek.
        for i in range(4):
            h=1.874+i*.375
            a=pivot+.21+(axis-h)*.194
            for d in sides:
                box(.986,a+d*.141,h-.014,.025,.066,.064,shade)
                box(1.024,a+d*.141,h,.126,.034,.035,steel)
            box(1.083,a,h,.041,.316,.045,shade,top=white)
    else:
        # No ship-specific awards copied from the reference frigate.
        for inside,outside,w,color in [(-.975,-1.036,.799,shade),(-1.03,-1.059,.754,ash)]:
            loft([[(u,a,h) for a,h,_ in ring(pivot+.085,axis-.331,0,w,1.409,.283)]
                  for u in (outside,inside)],color)
        for d in sides:
            for h in (-.69,-.31,.02):
                box(-1.064,pivot+.085+.331*d,axis+h,.035,.034,.039,steel)
    for i in range(7):
        a=i*pi/6
        box(1.016*s,pivot+.438*cos(a),axis+.438*sin(a)-.019,.03,.038,.038,pale)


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
    box(0,-2.057,-.172,.731,.035,.059,pale)
    for a in (-1.15,1.076):
        h=.539+(.128*(a+.39) if a<0 else -.103*(a-.45))
        slope=.128 if a<0 else -.103
        k=len(base.v)
        box(0,a,h-.023,.522,.613,.037,shade,.05)
        box(0,a,h+.014,.478,.572,.024,ash,.05)
        for i in range(k,len(base.v)):
            x,y,z=base.v[i]
            base.v[i]=(x,y,z+(y-a)*slope)
    for s in sides:
        rod((s*.183,-2.08,-.422),(s*.183,-2.167,-.422),.093,black,8)
        # Paired lips leave an open slot below the guide.
        box(s*.185,.103,-.373,.134,3.812,.159,deck)
        box(s*.151,.103,-.397,.206,3.827,.047,'938874')
        box(s*.347,-1.11,-.129,.114,1.412,.096,shade)
        # Keyed service plate, countersunk fasteners and an edge pull.
        for x,k,c in [(.389,0,shade),(.404,.048,ash)]:
            loft([[(u,a,h) for a,h,_ in ring(1.117,.115,0,.632-k,.42-k,.094)]
                  for u in ((x-.027)*s,x*s)][::s],c)
        for a in (.909,1.332):
            for h in (-.02,.244):
                box(.412*s,a,h,.027,.038,.038,pale)
        rod((.4*s,1.144,.087),(.421*s,1.144,.087),.062,deck,8)
        box(.428*s,1.144,.067,.024,.094,.04,pale)
        box(.37*s,1.533,-.14,.051,.727,.052,steel)
        box(.367*s,1.904,-.136,.064,.044,.137,pale)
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
