"""Tally-Ho, P317. Group III silhouette after the May 1943 broadside."""
from slip import *
import vintage
from royal_names import _glyphs, _stroke

plate,shadow,lip='546670','394b56','98a6a7'
rub,coal,boards='9aadae','141f26','373f41'
stains=['635552','5f6967','3b4950','394953','514849']


def bow():
    # Rounded casing over the forward external tubes, with a short ramp down
    # to the main walk. The fine stem continues between the two shutters.
    sections=[]
    for y,w,z in [(25.2,1.98,1.79),(26.35,2,2.78),(26.67,2,2.87),
                  (30,1.96,2.84),(34,1.84,2.77),(37.4,1.66,2.66),
                  (39,1.44,2.54),(40.6,1.02,2.32),(41.33,.67,2.26),(41.71,.36,2.19),
                  (41.93,.11,2.02),(41.98,.035,1.83)]:
        side=[(.81*w,y,z),(.91*w,y,z-.075),(w,y,z-.26),
              (w*1.02,y,1.33),(w*.91,y,.7)]
        r=side+[(-x,a,b) for x,a,b in reversed(side)]
        if sections:
            last=sections[-1]
            join(last,r,[boards,rub,lip,plate,shadow,coal,shadow,plate,plate,lip])
            if 30<=y<=37.4:
                for s in sides:
                    # Pairs of dark flood ports recessed within worn lips.
                    for t in (.18,.36,.63,.81):
                        def port(a,b):
                            x,v,h=V(last[3]).lerp(V(r[3]),t+a)
                            return (s*(x+.026),v,h+.09+b)
                        for size,c in ((1,lip),(.71,coal)):
                            loop=[port(.049*size*cos(i*pi/4),.079*size*sin(i*pi/4)) for i in range(8)]
                            add([(x+s*(.014 if size<1 else 0),v,h) for x,v,h in loop][::s],c)
            for s in sides:
                for k in range(1,5):
                    def plank(row,t):return (row[0][0]*t*s,row[0][1],row[0][2]+.017)
                    add([plank(row,t*.2) for row,t in ((last,k),(r,k),(r,k-.07),(last,k-.07))][::s],coal)
                if 27<y<38:
                    for j in range(5):
                        def slot(a,b):
                            x,yy,h=V(last[2]).lerp(V(r[2]),(j+a)/5)
                            return (s*(x+.032),yy,h-b)
                        add([slot(a,b) for a,b in ((.1,.11),(.1,.22),(.55,.22),(.55,.11))][::s],coal)
        sections.append(r)
    add(sections[0][::-1],shadow)
    add(sections[-1],shadow)
    for s in sides:
        # Taper the outboard blisters into the casing. Oblique mouths.
        rings=[]
        for y,x,w,h,sweep,c in [(32,1.4,.21,.26,0,plate),(36,1.59,.44,.53,0,plate),
                                (38.1,1.52,.51,.55,.38,plate),(39.4,1.32,.48,.52,1,plate),
                                (39.44,1.32,.43,.46,1,lip),(39.46,1.32,.36,.4,1,shadow)]:
            r=[(s*x+w*cos(a*pi/10),y-s*sweep*cos(a*pi/10),1.88-h*sin(a*pi/10)) for a in range(20)]
            if rings:join(rings[-1],r,c)
            rings.append(r)
        add(rings[-1],coal)
        for i in range(4):
            y=35.7+i*.56
            post(.97*s,y,2.61,.055,.16,shadow)
        rod((0,41.92,2.17),(s*.98,38.8,2.59),.052,lip)
    post(0,40.8,2.22,.12,.28,shadow)
    rod((-.28,40.8,2.47),(.28,40.8,2.47),.064,lip)


def bridge():
    # Flat sides, curved brow, short straight run into the after platform.
    def contour(h,w):
        return [(w,-5.62,h),(w,-.85,h)]+[
            (w*cos(j*pi/12),-.85+1.46*sin(j*pi/12),h) for j in range(1,13)
        ]+[(-w,-5.62,h),(-w*.78,-6.4,h),(w*.78,-6.4,h)]
    rings=[contour(z,w) for z,w in [(1.64,1.55),(2,1.42),(4.89,1.42),
           (4.98,1.51),(5.07,1.51),(5.07,1.31),(3.84,1.31)]]
    for a,b,c in zip(rings,rings[1:],[shadow,plate,shadow,lip,rub,shadow]):
        join(a,b,c)
    add(rings[-1],boards)
    glyphs=dict(_glyphs,P=[[(0,0),(0,10),(4,10),(5,9),(5,6),(4,5),(0,5)]])
    for s in sides:
        # Painted on the parallel run between y -5.62 and -.85.
        for offset,h,c in [(.019,3.43,coal),(.046,3.48,'b3b6a7')]:
            start=-12
            for ch in 'P317':
                for path in glyphs[ch]:
                    _stroke(path,.535,lambda p:(s*(1.42+offset),-3.24+s*(start+p.x)*.169,h+(p.y-5)*.19),c)
                start+=3+max(i for path in glyphs[ch] for i,j in path)
        for j in range(52):
            y=random.uniform(-5.61,-.96)
            h=random.choice([4.88,4.86,2.32])
            r=random.uniform(.012,.065)
            x=s*1.432
            add([(x,y-r,h),(x,y,h-random.uniform(.1,.54)),(x,y+r,h)][::s],random.choice(stains))
        for y in (-5.74,-.97):
            post(s*1.44,y,1.73,.044,3.23,shadow)
        for j in range(7):
            y=-5.25+j*.66
            box(1.42*s,y,2.13,.037,.33,.116,coal)
            box(1.44*s,y,2.1,.038,.34,.03,lip)
        # Wing lookouts and voice pipes, either side of the forward standard.
        x=.97*s
        post(x,-1.24,3.83,.09,1.43,lip)
        post(x,-1.24,5.18,.17,.12,shadow)
        for d in sides:
            a=x+d*.096
            rod((a,-1.46,5.36),(a,-.95,5.36),.088,coal,8,1.21)
            rod((a,-.96,5.36),(a,-.93,5.36),.077,glass,8)
        post(s*.89,-2.33,3.83,.052,1.08,lip)
        rod((s*.89,-2.33,4.9),(s*.73,-2.33,5.03),.058,shadow,8,1.85)
    for j in range(-4,5):
        a=j*pi/12
        def pt(r,h):return (r*sin(a),-.85+r*cos(a),h)
        rod(pt(1.52,4.67),pt(1.59,4.67),.113,lip,10)
        rod(pt(1.58,4.67),pt(1.61,4.67),.084,coal,10)
    # Gun foundation and wing walks alongside the revolving screen.
    box(0,.37,1.67,2.68,3,1.31,plate,.45,boards)
    post(0,2.52,1.67,1.56,1.26,plate,32)
    post(0,2.52,2.92,1.62,.12,lip,32)
    for s in sides:
        box(1.36*s,.62,1.7,.38,2.86,1.32,plate,.12,lip)
        box(1.42*s,.12,3.02,.21,1.51,.91,plate,.07,lip)
        for i in range(4):
            y=.12+i*.54
            box(s*1.554,y,2.46,.038,.28,.145,coal)
        for y in (.21,.63):
            post(s*1.69,y,1.71,.036,1.42,lip,5)
        for j in range(5):
            h=1.91+j*.29
            rod((s*1.69,.2,h),(s*1.69,.64,h),.036,rub)
            for y in (.21,.63):rod((s*1.53,y,h),(s*1.69,y,h),.032,shadow)


def basket():
    box(0,-6.95,1.68,2.22,2.9,1.85,shadow,.71,boards,dy=.29,t=.8)
    box(0,-7.45,3.47,3.3,3.1,.21,plate,.78,boards)
    for s in sides:
        for y in (-6.53,-7.33,-8.16):
            rod((s*.8,y+.3,2.36),(s*1.58,y,3.53),.086,shadow)
        path=[(1.42,-5.91),(1.61,-6.71),(1.61,-7.48),(1.61,-8.2),(.85,-8.96),(0,-8.96)]
        for i,(x,y) in enumerate(path):
            if x or s==1:post(s*x,y,3.66,.038,1.16,lip,5)
            if i:
                a,b=path[i-1]
                for h in (4.05,4.41,4.81):rod((s*a,b,h),(s*x,y,h),.032,lip,4)
        for y in (-6.85,-7.27):
            post(s*1.78,y,1.71,.04,2.63,lip)
        for h in (1.91,3.56):
            for y in (-6.85,-7.27):
                rod((s*1.78,y,h),(s*(1.57 if h>3 else .93),y,h),.044,shadow)
        for j in range(7):
            h=1.93+j*.26
            rod((s*1.78,-6.87,h),(s*1.78,-7.26,h),.031,rub)
        box(s*.99,-7.84,3.68,.53,.8,.58,shadow,.08,lip)
        post(s*.99,-7.84,4.26,.18,.06,coal)
    post(0,-7.77,3.68,.36,.17,shadow,16)
    post(0,-7.77,3.85,.145,.86,plate,10)
    post(0,-7.77,4.71,.205,.08,lip,10)


def standards():
    for y in (-4.69,-2.18):
        post(0,y,3.81,.34,1.56,shadow,14,.91)
        post(0,y,5.34,.247,1.79,lip,14,.77)
        for h,r in ((5.31,.35),(5.68,.27),(6.79,.219),(7.14,.16)):
            post(0,y,h,r,.096,lip,12)
        for s in sides:
            rod((0,y,5.41),(s*.73,y,4.01),.066,shadow)
        post(0,y,7.22,.106,.21,coal)
        box(0,y+.093,7.29,.116,.05,.08,glass)
    box(0,-3.44,6.95,.45,3.14,.19,lip,.15,rub)
    for s in sides:
        rod((0,-3.43,7.02),(0,-3.43+s*1.24,6.66),.046,shadow)
    for a,b in [((0,-2.11,7.03),(0,37.38,2.97)),((0,-4.78,7.03),(0,-36,1.76))]:
        post(0,b[1],b[2]-.54,.055,.59,plate)
        for f in (.061,.078,.89):
            rod(V(a).lerp(V(b),f),V(a).lerp(V(b),f+.009),.069,lip,6)
        rod(a,b,.024,coal,4)
    pin=(1.61,-6.71,6.11)
    post(*pin[:2],3.67,.045,2.57,lip)
    rod((0,-4.69,6.85),pin,.029,shadow,4)
    return pin


def deckwork():
    for y in (-30,-22,-15,-10.55,7.3,14,21,29.5,33):
        z=2.82 if y>26 else vintage.shape(y/42)[2]
        if y in (-22,-10.55,7.3,21,29.5):
            post(0,y,z-.07,.61,.18,shadow,20)
            post(0,y,z+.11,.51,.08,lip,20)
            post(0,y,z+.19,.43,.055,plate,20)
            post(0,y,z+.24,.065,.125,vintage.brass)
            for j in range(8):
                def rim(i):return (.26*cos(i*pi/4),y+.26*sin(i*pi/4),z+.36)
                rod(rim(j),rim(j+1),.027,lip,4)
                if j%2==0:rod((0,y,z+.36),rim(j),.024,lip,4)
            box(0,y-.46,z+.14,.41,.17,.14,shadow)
        else:
            box(0,y,z-.075,1.62,2.67,.145,lip,.12,coal)
            for j in range(13):
                box(0,y-1.13+j*.19,z+.07,1.42,.12,.034,plate)
            for s in sides:box(s*.56,y,z+.105,.04,2.44,.034,shadow)
    for s in sides:
        for y in (-35,-26,-12,9,24,32):
            z=2.81 if y>26 else vintage.shape(y/42)[2]
            x=s*vintage.shape(y/42)[1]*.63
            box(x,y,z-.08,.42,1.03,.159,shadow,.058,plate)
            for d in sides:
                post(x,y+.26*d,z+.07,.105,.255,shadow)
                post(x,y+.26*d,z+.32,.144,.066,lip)
        # Low flush stanchion sockets. The Barrow broadside shows a
        # clear foredeck, with the guard lines struck down.
        for start,end in [(-31,-9),(5,24)]:
            for i in range(11):
                y=start+i*(end-start)/10
                _,w,z=vintage.shape(y/42)
                x=w*.92*s
                post(x,y,z-.05,.048,.102,lip,6)
    # Raked rudder and exposed pintles beneath the overhang.
    loft([ring(0,y,z,w,l,k) for y,z,w,l,k in [
          (-39,-4.3,.2,1.62,.08),(-38.91,-4.11,.29,2.08,.11),
          (-38.61,-2.26,.37,2.73,.17),(-38.23,-1,.27,2.11,.11)]],'283740')
    for z in (-3.96,-3.08,-2.21):
        post(0,-38,z,.2,.17,shadow,10)


def casing():
    # Follow the original raked frames down the exposed upper strake.
    # Keep the wear below the slot sills and vary its fall between frames.
    for s in sides:
        for i in range(-28,20):
            u=i/32
            w,d,z=vintage.shape(u)
            k=-4.54*(1-.75*max(0,-u)**5-.85*max(0,u)**9)
            def edge(x,h):
                f=(z-h)/(z-k)
                return V((s*(x+.019),42*(u+.126*max(0,-u)**8*f-.089*max(0,u)**7*f**1.8),h))
            top=edge(d+.012,z-.1)
            bottom=edge(max(d*1.03,w*.67),z*.29)
            if i>-28:
                def surface(t,b):return a.lerp(top,t).lerp(c.lerp(bottom,t),b)
                rod(a,top,.033,lip,4)
                for j in range(4):
                    t=random.uniform(.04,.91)
                    h=random.uniform(.63,.91)
                    r=random.uniform(.006,.029)
                    add([surface(q,b) for q,b in ((t-r,.57),(t-r*.4,h),(t+r,.57))][::s],random.choice(stains))
                if i%3==0:
                    add([surface(q,b) for q,b in ((.97,0),(.97,.98),(1,.98),(1,0))][::s],shadow)
            a,c=top,bottom
        # Plates and fasteners along the edges of the gangway.
        for j in range(-10,10):
            y=j*1.98
            x=s*(vintage.shape(y/42)[1]-.14)
            z=vintage.shape(y/42)[2]
            box(x,y,z-.03,.16,1.93,.067,shadow,top='526064')
            for d in sides:post(x,y+.82*d,z+.036,.041,.025,lip,5)
        for j in range(-9,10,3):
            y=j*2
            x=s*1.83
            z=vintage.shape(y/42)[2]
            box(x,y,z-.02,.26,.53,.066,shadow,.044,coal)
            for k in range(4):
                box(x,y-.18+k*.12,z+.044,.24,.041,.027,lip)


def draw(screw):
    vintage.hull('tclass',rudder=False,screw=screw,paint=(lip,plate,shadow,boards,'23323b'))
    bow()
    bridge()
    basket()
    deckwork()
    casing()
    return standards(),[('qf4',0,2.52,3.04,0,1)]
