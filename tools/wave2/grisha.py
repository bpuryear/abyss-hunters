"""Project 1124, late twin 57 mm fit. See Russianships 1124_30 profile."""
from slip import *
from frigate_pair import door, vents, director
from cg47 import lifering

oxide='914a36'


def numbers(s):
    # MPK-143 in May 1987. Interpolate the starboard surface between shell frames.
    def p(y,z,gap):
        t=(2.96-z)/2.42
        def edge(u,f):
            return V((5.075*f*(1-t*(.008+.56*u**3)),35.6*u-3.87*u**3*t,z))
        a,b=edge(.32,.983),edge(.46,.945)
        v=a.lerp(b,(y-a.y)/(b.y-a.y))
        return (s*(v.x+gap),y,z)
    digits=[[(0,1),(.9,1),(.9,0),(0,0)],[(.85,1),(.85,0)],[(0,1),(.92,1),(.17,0)]]
    for j,line in enumerate(digits):
        for j2,(a,b) in enumerate(list(zip(line,line[1:]))+([((0,.5),(.9,.5))] if j==0 else
                  [((0,1),(0,.39)),((0,.39),(.95,.39))] if j==1 else [])):
            for c,g,d in [(black,.04,-.055),(white,.079,0)]:
                i,k=[V((13.55+s*((j-1)*1.32+x-.45-d),.94+h*1.57+d)) for x,h in (a,b)]
                u=(k-i).normalized()*.095
                v=V((-u.y,u.x))
                add([p(q.x,q.y,g+j2*.003) for q in (i-u-v,k+u-v,k+u+v,i-u+v)],c)


def rbu(x,y,z):
    post(x,y,z,1.18,.25,shade,16)
    post(x,y,z+.25,.89,.29,pale,12)
    box(x,y,z+.54,1.14,1.28,1.27,steel,.18)
    rod((x-.96,y,z+1.66),(x+.96,y,z+1.66),.34,shade,8)
    axis=V((0,.934,.357))
    for j in range(12):
        a=(j-5.5)*.343
        q=V((x+.94*sin(a),y-.335*cos(a),z+1.66+.88*cos(a)))
        rod(q-axis*.87,q+axis*.84,.151,ash,7)
        rod(q+axis*.62,q+axis*.81,.168,shade,7)
        rod(q+axis*.84,q+axis*.868,.122,ink,7)
        rod(q-axis*.87,q-axis*.892,.116,deck,6)


def foredeck(z):
    # Flared break to quarterdeck and long raised forecastle.
    loft([ring(0,8.1,z,9.16,21.3,.52),ring(0,9.25,z+2.28,9,18.92,.46)],steel)
    box(0,9.25,z+2.28,9.13,19.04,.16,pale,.52,oxide)
    h=z+2.44
    box(0,5.52,h,6.71,11.11,1.58,ash,.64,oxide,dy=.24,t=.92)
    for s in sides:
        numbers(s)
        rail((s*4.49,.31,h),(s*4.49,18.19,h),.82)
        for y in (1.9,3.23,6,8,10.5,13.3,15.6):
            rod((s*4.46,y,z+1.54),(s*4.62,y,z+1.54),.175,black,9)
            rod((s*4.62,y,z+1.54),(s*4.66,y,z+1.54),.122,glass,8)
        door(s*4.56,11.77,z,s)
        lifering(s*3.28,3.81,h+.93,s)
        rbu(s*2.26,16.95,h)
        post(s*3.48,12.29,h,.087,7.63,shade,5,.3)
        for y in (2,6.1,8.54):
            vents(s*3.27,y,h+.29,s,1.45)
    box(0,13.91,h,2.21,1.18,.23,shade,.2,steel)
    h+=1.58
    # Forward-canted windows, compact hexagonal cabin and low signal wings.
    rings=[ring(0,9.12+d,h+a,w,l,.87) for a,d,w,l in
           [(0,0,4.8,3.4),(1,0,4.8,3.4),(1.96,.17,5.22,3.73),(2.12,.17,5.33,3.87)]]
    for a,b,c in zip(rings,rings[1:],(ash,'173644',pale)):
        join(a,b,c)
    add(rings[-1],oxide)
    for i in range(8):
        n=ceil((V(rings[1][i])-V(rings[1][i-1])).length/.92)
        for j in range(n):
            rod(*[V(r[i]).lerp(V(r[i-1]),j/n) for r in rings[1:3]],.063,pale,4)
    for s in sides:
        x=s*3.45
        box(x,9,h-.19,1.95,2.85,.21,pale,.21,oxide)
        box(x,10.34,h,1.96,.14,1.15,ash)
        box(s*4.31,9,h,.14,2.7,1.15,steel)
        rod((s*3.07,8,h-1.21),(s*4.2,8,h-.17),.11,shade)
        post(x,9.49,h,.135,1.51,shade)
        rod((x,9.31,h+1.55),(x,9.78,h+1.55),.29,pale,10)
        rod((x,9.78,h+1.55),(x,9.8,h+1.55),.24,'ffe5ad',10)
        rail((s*2.41,8.38,h+2.12),(s*2.41,10.36,h+2.12),.63)
        post(s*1.67,9.82,h+2.12,.059,3.04,shade,4,.53)
        for y in (4.86,6.35):
            box(s*1.88,y,h,.78,.76,.68,steel,.12)
            rod((s*1.88,y-.34,h+1.07),(s*1.88,y+.39,h+1.07),.43,pale,10)
            rod((s*1.88,y+.39,h+1.07),(s*1.88,y+.44,h+1.07),.34,deck,10)
    box(0,9.61,h+2.12,2,1.2,.41,steel,.19)
    post(0,9.61,h+2.53,.25,.29,shade)
    box(0,9.61,h+2.82,2.62,.35,.19,white)
    director(5.51,h,1,1.01)


def foremast(z):
    # Narrow plated trunk. The yard forks back from the search platform.
    box(0,2.44,z,1.96,2.16,5.54,steel,.37,deck,-.39,.61)
    box(0,2.07,z+5.54,3.04,3.12,.24,pale,.53,deck)
    for s in sides:
        rail((1.47*s,1.19,z+5.78),(1.47*s,3,z+5.78),.68)
        for h in (1.17,2.37):
            box(s*.82,1.74,z+h,1.64,1.36,.14,shade)
            rod((0,2,z+h-.87),(s*1.61,1.74,z+h),.077,ash)
        post(s*1.51,1.74,z+2.51,.084,1.18,pale)
        oval(s*1.51,1.74,z+3.78,.39,.39,.42,white,8)
        for j in range(2):
            rod((s*(.59+j*.25),1.47,z+5.66-j*.77),(s*.22,-1.55,z+9.66-j*1.34),.094,deck)
        for j in range(5):
            def q(a,b):
                return V((s*(.59+b*.25),1.47,z+5.66-b*.77)).lerp(V((s*.22,-1.55,z+9.66-b*1.34)),a/5)
            rod(q(j,j%2),q(j+1,1-j%2),.063,shade,4)
            rod(q(j,1),q(j,0),.046,steel,4)
        rod((s*.22,-1.55,z+8.32),(0,-1.55,z+11.46),.082,black)
        rod((s*1.5,1.74,z+2.49),(s*4,-.45,z+3.64),.083,ash)
        post(s*4,-.45,z+3.64,.063,2,black)
        rod((s*4,-.45,z+3.64),(s*.22,-1.55,z+9.66),.035,deck,3)
        rod((s*.22,-1.55,z+9.66),(s*3,-12.66,9.8),.037,deck,3)
    post(0,-1.55,z+9.2,.11,2.99,shade,6,.31)
    for h in (9.73,10.95):
        rod((-1,-1.55,z+h),(1,-1.55,z+h),.074,shade)
    post(0,2,z+5.78,.49,1.45,shade)
    # Curved, open MR-302 reflector and triangular feed supports
    def point(x,v):
        return (x,2+.103*x*x+.29*v*v-.35*v,z+7.88+v*(1-.035*x*x))
    for j in range(-8,9):
        x=j*.32
        for a in (-1,0):
            rod(point(x,a),point(x,a+1),.055,shade,4)
        if j<8:
            for v in (-1,-.5,0,.5,1):
                rod(point(x,v),point(x+.32,v),.051 if v else .086,pale if abs(v)==1 else steel,4)
    for s in sides:
        rod(point(s*2.24,0),(0,4.03,z+7.68),.066,shade)
        rod(point(0,s),(0,4.03,z+7.68),.066,shade)
    box(0,4,z+7.59,.87,.24,.19,black)


def waist(z):
    # Low exhaust casing with cowl banks and paired DTA tubes outboard.
    box(0,-4.64,z,4.76,5.52,2.86,steel,.61,oxide)
    box(0,-5.12,z+2.86,3.72,4.51,1.97,ash,.62,deck,-.39,.9)
    box(0,-5.51,z+4.83,3.47,4.14,.31,black,.56,ink)
    for s in sides:
        post(s*.73,-5.71,z+5.14,.68,.12,shade,10)
        post(s*.73,-5.71,z+5.26,.54,.018,ink,10)
        for y in (-6.56,-5.25,-3.94):
            box(s*1.96,y,z+2.86,.92,.95,1.68,pale,.13,steel)
            vents(s*2.42,y,z+3.21,s,.81)
        post(s*3.69,-6.43,z,.95,.48,shade,12)
        box(s*3.69,-6.43,z+.48,1.79,3.91,.32,deck)
        for x in (s*3.28,s*4.1):
            h=z+1.17
            rod((x,-10.51,h),(x,-2.56,h),.365,steel,10)
            for y in (-10.47,-9.1,-7.3,-5.5,-3.47,-2.77):
                rod((x,y,h),(x,y+.16,h),.424,pale,8)
            rod((x,-2.56,h),(x,-2.53,h),.29,shade,10)
        post(s*3,-12.66,z,.12,6.67,steel,6,.52)
        rod((s*3,-12.66,9.8),(s*1.88,-16.2,6.55),.041,shade,4)
        for j in range(3):
            y=-19.13+j*.98
            box(s*3.74,y,z,1.63,.78,.48,shade)
            for r,w,x,c in [(.416,1.83,0,white),(.435,.11,-.55,shade),(.435,.11,.55,shade)]:
                rod((s*3.74+x-w/2,y,z+.88),(s*3.74+x+w/2,y,z+.88),r,c,8)
    # Motor cutter in the port davits.
    for y in (-15.34,-11.82):
        rod((-2.65,y,z),(-3.04,y,z+3.32),.121,ash)
        rod((-3.04,y,z+3.32),(-4.01,y,z+3.76),.118,pale)
        post(-4.01,y,z+1.48,.041,2.28,deck)
    box(-4.01,-13.59,z+.58,1.29,4.64,.88,'435652',.6,deck,t=1.21)
    box(-4.01,-13.59,z+1.46,1.68,5.75,.14,pale,.77,deck)
    for y in (-15.12,-14.11,-13.1,-12.09):
        box(-4.01,y,z+1.6,1.38,.26,.097,'ba895d')


def deck_gear(z):
    # Stern handling hatch, twin guides and low capstan.
    box(0,-31.47,z,3.22,3.54,.18,shade,.43,oxide)
    box(0,-31.47,z+.18,2.93,3.16,.14,steel,.34,deck)
    for s in sides:
        box(s*.683,-31.47,z+.32,1.29,2.93,.11,ash,.11,steel)
        for y in (-32.24,-30.79):
            box(s*1.3,y,z+.43,.33,.19,.078,shade)
        box(s*1.87,-32.48,z,.14,5.91,.17,pale)
        post(s*1.87,-34.83,z+.17,.172,.42,deck)
        post(s*1.87,-34.83,z+.59,.214,.12,steel)
        # Service ladders, open railings and lockers either side of the directors.
        for x,y,h in [(s*1.57,-9.91,2.52),(s*.84,18.98,2.44)]:
            for t in sides:
                post(x+t*.29,y,z,.046,h+.67,ash,5)
                for r in (.36,h-.21):
                    rod((x+t*.29,y,z+r),(x+t*.29,y-.35,z+r),.042,shade,4)
            for j in range(8):
                box(x,y,z+.25+j*.32,.59,.076,.068,pale)
        rail((s*2.4,-19.17,z+2.52),(s*2.4,-10.66,z+2.52),.77)
        rail((s*3.04,.91,z+4.02),(s*3.04,7.09,z+4.02),.71)
        for x,y,h in [(1.36,-13.09,2.52),(2.18,1.68,4.02),(3.62,14.03,2.44)]:
            box(s*x,y,z+h,.71,1.38,.64,shade,.081)
            box(s*x,y,z+h+.64,.76,1.43,.108,pale,.12,steel)
            for t in sides:
                box(s*(x+.37),y+t*.48,z+h+.48,.087,.103,.21,deck)
        # Trunk ladder and platform stays.
        rod((s*.31,1.24,z+4.02),(s*.31,1.23,z+9.56),.041,pale,4)
        rod((s*.52,2.37,z+8.09),(s*1.39,2.48,z+9.56),.09,ash)
        post(s*1.69,-13.86,z+2.52,.061,6.81,shade,5,.43)
        post(s*1.69,-13.86,z+2.52,.121,.83,black)
        post(s*4.12,10.32,z+5.07,.131,.26,'52b384' if s>0 else orange)
    for j in range(15):
        box(0,1.235,z+4.28+.353*j,.66,.08,.063,ash)
    # Tread plates between the bow winches.
    box(0,27.17,z+.51,1.1,1.68,.41,shade,.19,steel)
    box(0,27.17,z+.92,.91,1.51,.084,pale,.12,deck)
    for j in range(5):
        box(0,26.63+j*.27,z+1.004,.85,.066,.038,ash)
    post(0,-34.18,z,.48,.19,steel,10)
    post(0,-34.18,z+.19,.31,.53,deck,10)
    post(0,-34.18,z+.72,.43,.14,ash,10)
    # Small direction-finding loop above the aft edge of the foremast platform.
    post(0,.56,z+9.8,.075,.76,ash,5)
    def q(i):
        return (0,.56+.36*cos(i*tau/12),z+10.9+.36*sin(i*tau/12))
    for j in range(12):
        rod(q(j),q(j+1),.047,deck,4)


def draw(z):
    deck_gear(z)
    foredeck(z)
    foremast(z+4.02)
    waist(z)
    house(-19.98,-10.12,z,4.85,2.52)
    box(0,-16.41,z+2.52,3.87,4.04,1.36,steel,.38,oxide)
    director(-16.41,z+3.88,-1,1.02)
    # Open raised AK-630 gallery, spare drums below.
    post(0,-22,z,1.11,2.3,steel,12)
    box(0,-21.57,z+2.3,3.93,4.39,.22,ash,.6,oxide)
    for s in sides:
        rail((s*1.91,-23.14,z+2.52),(s*1.91,-19.94,z+2.52),.67)
        rod((s*.85,-21.47,z+.77),(s*1.77,-22,z+2.3),.112,shade)
        lifering(s*2.42,-19.21,z+1.7,s)
        box(s*2.84,-30.47,z,1.16,4.23,.33,deck)
        for j in range(6):
            y=-32.12+j*.66
            rod((s*2.33,y,z+.65),(s*3.35,y,z+.65),.309,shade,8)
            rod((s*3.35,y,z+.65),(s*3.38,y,z+.65),.23,steel,8)
        for x in (2.26,3.4):
            box(s*x,-30.47,z+.57,.084,4.23,.19,pale)
        rail((0,-35.52,z),(s*4.04,-35.52,z))
    post(0,21.8,z,1.83,3.78-z,steel,24)
    post(0,-26.3,z,1.76,.24,shade,24)
    post(0,-22,z+2.52,1.08,.16,shade,16)
    post(0,-35.31,z,.088,4.42,ash,6,.56)
    oval(0,-35.31,z+4.42,.109,.109,.109,gold,6)
    return (0,-35.31,z+4.42),[
        ('osa',0,21.8,3.78,0,1),('ak725',0,-26.3,3.37,0,-1),('ak630',0,-22,5.81,0,-1)]
