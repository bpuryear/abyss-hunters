"""Enclosed 5"/38. Shield proportions from OP 1112, Mk 30 Mod 75."""
from slip import *
from cg47_mounts import _pose, _turned


def _shield():
    # Section from lower stern around the nose to the clipped after roof.
    # Each station gives longitudinal position, height and half-beam.
    profile = [
        (-2.59,.48,1.31), (1.12,.48,1.49), (1.27,.62,1.44),
        (1.27,1.25,1.44), (1.27,1.55,1.44), (.64,2.56,1.47),
        (-.26,2.72,1.39), (-1.65,2.97,1.27), (-2.12,2.97,1.24),
        (-2.59,2.54,1.23)
    ]
    def cheek(s):
        return [(s*w,a,h) for a,h,w in profile]

    # Leave a channel for the elevating sleeve. Its flexible backing follows
    # the slope of the front plate and turns over the crown.
    for i in range(len(profile)):
        a,b = profile[i-1],profile[i]
        def edge(p,x,dy=0,dz=0):
            return (x,p[0]+dy,p[1]+dz)
        tint = shade if i <= 2 and i else pale if 6 <= i <= 9 else ash
        if 4 <= i <= 6:
            def lip(p):
                d = -.095 if p[1] < 2.6 else 0
                h = -.095 if p[1] > 2 else 0
                return [edge(p,x,k*d,k*h) for x,k in [
                    (-p[2],0),(-.355,0),(-.32,1),(.32,1),(.355,0),(p[2],0)]]
            lo,hi = lip(a),lip(b)
            for j,c in enumerate([tint,shade,black,shade,tint]):
                add([lo[j],hi[j],hi[j+1],lo[j+1]],c)
            if i == 4:
                add(lo[1:-1][::-1],shade)
            if i == 6:
                add(hi[1:-1],deck)
        else:
            add([edge(a,-a[2]),edge(b,-b[2]),edge(b,b[2]),edge(a,a[2])],tint)

    for s in sides:
        # Chamfer at the eaves and rounded front corners.
        outer = [(s*w,a,h) for a,h,w in [
            (-2.59,.48,1.39),(.96,.48,1.60),(1.06,.62,1.60),
            (1.06,1.21,1.60),(1.06,1.40,1.60),(.46,2.28,1.60),
            (-.26,2.41,1.56),(-1.65,2.66,1.46),(-2.12,2.66,1.43),
            (-2.59,2.34,1.39)]]
        join(cheek(s)[::s],outer[::s],steel)
        add(outer[::s],ash)

        # Inspection hatch, hinges, ladder and a seam at the plate joint.
        start = len(base.v)
        for width,height,d,tint in [(.77,1.18,.05,deck),(.71,1.12,.075,steel)]:
            def panel(depth):
                return [(s*(1.60+depth),a,h)
                        for a,h,_ in ring(-1.83,1.49,0,width,height,.072)[::s]]
            join(panel(-.025),panel(d),tint)
            add(panel(d),tint)
        for h in (1.14,1.78):
            box(s*1.69,-2.18,h,.08,.11,.16,pale)
        box(s*1.69,-1.55,1.48,.07,.23,.055,shade)
        box(s*1.61,-1.12,.50,.05,.035,2.06,steel)
        for a in (-.95,-.32):
            box(s*1.65,a,.52,.12,.052,1.92,steel)
        for j in range(7):
            box(s*1.69,-.635,.59+j*.294,.058,.69,.047,pale)
        for i in range(start,len(base.v)):
            x,a,h = base.v[i]
            base.v[i] = (x+s*.076*(a-.22),a,h)

        # Sighting ports and their raised rain brows.
        box(s*.98,1.256,1.18,.49,.09,.31,shade)
        box(s*.98,1.307,1.245,.385,.034,.165,ink)
        box(s*.98,1.30,1.45,.53,.19,.065,pale)
        rod((s*.395,1.27,1.53),(s*.395,.639,2.55),.043,steel,5)
        rod((s*.395,.639,2.55),(s*.395,-.26,2.72),.043,steel,5)

    # Asymmetric sight hood, access scuttle and spent case chute.
    post(-.77,-1.26,2.80,.405,.19,shade,12)
    post(-.77,-1.26,2.99,.36,.34,steel,12)
    post(-.77,-1.26,3.33,.365,.092,black,12)
    post(-.77,-1.26,3.422,.39,.086,pale,12,.87)
    post(.69,-1.71,2.87,.40,.13,deck,12)
    post(.69,-1.71,3,.36,.062,ash,12)
    box(.69,-1.71,3.062,.27,.055,.055,steel)
    box(0,-2.73,.50,1.26,.40,1.22,steel,.08,ash,dy=.15,t=.85)
    box(0,-2.82,1.32,.96,.12,.27,black)
    box(0,-2.84,1.59,1.09,.21,.058,pale)


def gun(y,z,sign,limits):
    start = len(base.v)
    axis = 1.96  # 58 inches above the loading platform.
    post(0,0,-.04,1.40,.20,steel,20,.94)
    post(0,0,.16,1.21,.16,black,20)
    limits.append(len(base.v))
    post(0,0,.29,1.26,.13,shade,20)
    post(0,0,.42,1.31,.09,steel,20)
    _shield()

    limits.append(len(base.v))
    # Pleated blast bag, retaining band, jacket, chase and recessed bore.
    _turned(0,axis,[
        (.24,.28,None),(.61,.305,black),(.83,.30,deck),(.90,.27,black),
        (.98,.315,shade),(1.05,.262,deck),(1.12,.30,shade),(1.20,.246,deck),
        (1.26,.26,shade),(1.34,.204,deck),(1.36,.211,'988d77'),
        (1.43,.211,'ad9e81'),(1.44,.166,shade),(1.85,.155,steel),
        (1.89,.13,deck),(3.94,.114,white),(3.97,.098,steel),
        (4.42,.104,shade),(4.46,.095,shade),(4.46,.0635,pale),(4.10,.0635,ink)
    ],16)
    return _pose(start,limits[-1],y,z,sign,axis,12 if sign>0 else 5)
