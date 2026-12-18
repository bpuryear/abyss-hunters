"""Essex class Mk 32 twin 5"/38, metres, +Y forward.
John Roberts CV/CL drawing and NH 70276, NH 98169 via NavWeaps
WNUS_5-38_mk12. Mod, finish and minor fittings are estimates.
"""
from wartime_light import _turn, iron, black, bore

skin, light, edge, roof = '879aa6', 'a7b5bb', '62798a', '506677'
axis = 1.0668


def shield(b):
    # Cut two recessed slideways through the sloping plate and roof.
    path = [(1.46,.42),(1.46,1.38),(1.33,1.58),(.47,2.91),
            (.29,3.08),(-.42,3.21),(-1.79,3.44)]
    def contour(j):
        y,z=path[j]
        row=[(-2.26,y,z)]
        for x in (-axis,axis):
            for d in (-.31,-.265,.265,.31):
                inset=abs(d)<.3 and 1<j<6
                row.append((x+d,y-(.09 if inset and j<5 else 0),
                            z-(.102 if inset and j>2 else 0)))
        row.append((2.26,y,z))
        return row
    for j in range(1,len(path)):
        a,c=contour(j-1),contour(j)
        tint=skin if j<4 else light if j==4 else roof
        for i in range(9):
            col=tint if j==1 or i in (0,4,8) else black if i in (2,6) else edge
            b.add([a[i],c[i],c[i+1],a[i+1]],col)
    # Clipped stern corners follow the circular rear sweep.
    back=[(2.26,-1.79),(1.61,-2.59),(.65,-3.25),
          (-.65,-3.25),(-1.61,-2.59),(-2.26,-1.79)]
    def cap(z):
        return [(x,y,z) for x,y in back]
    b.add(cap(3.44)[::-1],roof)
    b.add(cap(.42)+[(-2.26,1.46,.42),(2.26,1.46,.42)],iron)
    for i in range(5):
        b.add([cap(.42)[i],cap(3.44)[i],cap(3.44)[i+1],cap(.42)[i+1]],skin)
    for s in (-1,1):
        b.add(([(s*2.26,y,z) for y,z in path]+[(s*2.26,-1.79,.42)])[::s],skin)
        # Two raised sight hoods, the lower one set further forward.
        for y,z in ((.63,2.3),(-.09,2.78)):
            x=s*2.39
            b.box(x,y,z,.34,.58,.36,edge,.044,light,dy=-.165)
            b.box(x,y+.283,z+.032,.242,.035,.28,black,dy=-.128)
            b.box(x,y+.215,z+.298,.35,.23,.048,skin,top=light)
        # Access plate, grab irons and steps.
        b.box(s*2.266,.62,.97,.04,1.02,.98,edge)
        b.box(s*2.291,.62,1.01,.028,.94,.9,skin)
        for y in (.27,.94):
            b.box(s*2.33,y,.96,.085,.145,.08,iron)
        for z in (.69,1.14,1.59,2.04,2.49,2.94):
            b.box(s*2.33,-1.52,z,.166,.39,.044,edge,top=light)
        for y in (-1.13,-.39):
            b.box(s*2.287,y,2.05,.068,.34,.055,edge)
        for x in (.37,1.74):
            for z in (.56,.73,.9):
                b.rod((s*x,1.45,z),(s*x,1.49,z),.041,edge,6)
        # Small painted fastener heads around the forward plate and roof seam.
        for i in range(10):
            x=s*(.18+.22*i)
            for y,z in ((-.512,3.238),(1.466,1.31)):
                if y>0 or abs(abs(x)-axis)>.34:
                    if y>0:b.rod((x,y-.013,z),(x,y+.011,z),.021,edge,4,.72)
                    else:b.post(x,y,z-.018,.018,.029,edge,4,.81)
        for i in range(6):
            b.rod((s*2.254,-.92+(.24*i),.526),(s*2.28,-.92+(.24*i),.526),.022,edge,4)
    # Captain's hood, forward opening with rounded crown.
    b.post(0,-2.72,3.42,.48,.084,iron,12)
    b.box(0,-2.72,3.5,.735,.686,.49,skin,.09,roof)
    b.box(0,-2.37,3.59,.596,.058,.328,black)
    b.box(0,-2.66,3.92,.785,.864,.18,edge,.1,roof,t=.79)
    b.box(0,-3.26,.7,.76,.065,1.89,edge)
    b.box(0,-3.297,.75,.68,.044,1.79,skin)
    b.box(-.222,-3.338,1.63,.076,.062,.233,edge,.013)
    b.rod((-.222,-3.37,1.71),(-.222,-3.43,1.71),.047,iron,8)
    b.rod((-.222,-3.43,1.71),(-.019,-3.43,1.67),.026,light,8)
    for z in (1.04,2.16):
        b.box(.34,-3.34,z,.14,.081,.107,edge)


class twin:
    @staticmethod
    def draw(b):
        b.post(0,0,0,1.88,.101,edge,24)
        b.post(0,0,.101,1.81,.245,iron,24)
        b.limits.append(len(b.v))
        b.post(0,0,.346,1.815,.074,black,24)
        shield(b)
        h=2.24
        b.limits.append(len(b.v))
        b.pivots.append((0,0,h))
        b.rod((-1.25,0,h),(1.25,0,h),.18,iron,10)
        for x in (-axis,axis):
            _turn(b,x,h,[(0,.24,iron),(.885,.24,black),(.94,.218,edge),
                  (1.04,.218,iron),(1.06,.186,edge),(1.62,.174,skin),
                  (1.67,.146,edge),(3.91,.11,skin),(3.99,.106,edge),
                  (4.35,.102,skin),(4.35,.0635,iron),(4.02,.0635,bore)],16)
