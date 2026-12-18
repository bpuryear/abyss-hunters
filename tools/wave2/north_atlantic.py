"""1943 North Atlantic escorts. Z is height over the boot, Y runs forward."""
from slip import *
from batteries.rig import place
from frigate_pair import bake_recesses
from royal_names import _beam, _stroke, _glyphs


def paint_edge(key,u):
    # Fraction down each frame. FL 10173 shows the wedge below K232.
    # A 18092 suggests a pale forecastle above a dark waterline panel.
    if key=='flower':
        # The dark panel below the boat deck breaks sharply beneath the
        # bridge. The bow panel ends clear of the pennant number.
        return min(.98,max(.07,.79+.32*sin(u*15))) if u<-.6 else (
            .13 if -.45<=u<=-.15 else .39 if u<=0 else .22 if .67<=u<=.76 else .96)
    if key=='z36':
        return .81+.035*cos(u*4)
    if key=='river':
        return min(.98,.44+abs(u-.54)*.91) if u>0 else min(.99,.38+abs(u+.7)*1.3)
    return max(.04,min(.96,.32+max(0,u-.4)*1.17-.32*cos((u+.12)*5)))


def pennant(rows):
    # Tay, K232. Follow the actual flare rather than a vertical decal plane.
    k=[[(0,0),(0,10)],[(5,10),(0,4),(5,0)]]
    for side in sides:
        for i,ch in enumerate('K232'):
            def project(p):
                y=25+side*((i-1.5)*7.4+p.x-2.5)*.145
                z=1.84+p.y*.141
                return (side*(_beam(rows,y,z)+.073),y,z)
            for path in k if ch=='K' else _glyphs[ch]:
                _stroke(path,.55,project,'5c6e74')


def snowberry_numbers(rows):
    # The Charleston views show K166 beneath the gun flat and both
    # stern chutes. Project strokes onto the hull, including stern rake.
    k=[[(0,0),(0,10)],[(5,10),(0,4),(5,0)]]
    for i,ch in enumerate('K166'):
        def offset(p):
            return (-12,-4,-.2,7.1)[i]+p.x
        for path in k if ch=='K' else _glyphs[ch]:
            for side in sides:
                def bow(p):
                    y=16.75+side*offset(p)*.145
                    z=1.46+p.y*.153
                    return (side*(_beam(rows,y,z)+.073),y,z)
                _stroke(path,.62,bow,'202d33')
            def transom(p):
                h=.75+.098*p.y
                a,b=rows[0][1:3]
                return (offset(p)*.093,a[1]+(b[1]-a[1])*(h-a[2])/(b[2]-a[2])-.058,h)
            _stroke(path,.66,transom,'202d33')


def anchor_link(a,b,vertical):
    # Each hollow link passes through the next. Rotate alternate links
    # across the chain run, with a central welded stud.
    m=(a+b)*.5
    d=b-a
    t=d.normalized()
    u=t.cross(V((0,0,1))).normalized()
    if vertical:u=u.cross(t)
    n=u.cross(t)
    last=None
    for j in range(9):
        angle=tau*j/8
        r=cos(angle)*t+sin(angle)*u
        centre=m+r*.118
        if abs(cos(angle))>.001:
            centre+=copysign(max(0,d.length*.5-.042),cos(angle))*t
        ring=[centre+.038*(cos(k*pi/2)*r+sin(k*pi/2)*n) for k in range(4)]
        if last is not None:join(last,ring,'425058' if vertical else '28343d')
        last=ring
    rod(m-u*.102,m+u*.102,.027,steel,4)


def forecastle(rows,z,rise,key):
    l=base.L
    def top(y):
        return z+rise*max(0,(y/l-.55)/.45)**1.6
    for s in sides:
        for t in (.748,.822):
            y=t*l
            x=s*(_beam(rows,y,top(y)-.22)-.81)
            box(x,y,top(y)-.13,.61,1.64,.28,steel,.07,deck)
            for d in sides:
                post(x,y+d*.45,top(y)+.15,.174,.43,black,8)
                post(x,y+d*.45,top(y)+.58,.215,.076,steel,8)
        x=s*.91
        y=.748*l
        h=top(y)
        post(x,y,h-.18,.58,.39,shade,12)
        post(x,y,h+.21,.44,.59,steel,12,.73)
        post(x,y,h+.8,.493,.094,pale,12)
        post(x,y,h+.894,.275,.04,deck,10)
        detailed=key in ('flower','z36')
        count=32 if key=='z36' else 22
        for i in range(count+1):
            t=i/count
            u=(.748+.164*t)*l
            p=V((x-s*.36*t,u,top(u)+.18+.27*max(0,1-i/5)))
            if i and detailed:
                anchor_link(last,p,i%2)
            elif i:
                rod(last,p,.087,black,6)
                axis=V((.137,0,0)) if i%2 else V((0,0,.132))
                rod(p-axis,p+axis,.064,shade,5)
            last=p
        post(p.x,p.y,p.z-.32,.38,.35,steel,10)
        post(p.x,p.y,p.z+.03,.279,.044,black,10)
        if detailed:
            y=.79*l
            h=top(y)
            for j in sides:
                box(s*.82+j*.183,y,h-.07,.092,.68,.41,shade,.04,steel)
            rod((s*.82-.31,y,h+.349),(s*.82+.31,y,h+.349),.061,ash,6)
        y=.86*l
        h=top(y)-1.57
        a=V((s*_beam(rows,y,h),y,h))
        n=V((s,.43,-.09)).normalized()
        rod(a-n*.32,a+n*.085,.59,shade,12)
        rod(a+n*.08,a+n*.126,.47,black,12)
        b=a+n*.41-V((0,0,.79))
        rod(a+n*.18,b,.159,deck,7)
        for j in sides:
            v=b+V((-.23*s*j,.53*j,.13))
            rod(b,v,.142,black,7)
            rod(v,v+V((s*.12,0,.41)),.19,steel,6,.19)
        for i in range(9):
            y=(.916 if key=="flower" else .79)*l
            h=.57+i*.21
            add([(s*(_beam(rows,y+d,h+t)+.044),y+d,h+t)
                 for d,t in [(0,0),(.21,0),(.21,.055),(0,.055)]][::s],white)
    if key=='z36':
        y=45.95
        h=top(y)
        for j in sides:
            x=.72*j
            box(x,y,h-.14,.117,.73,.76,steel)
            rod((x,y,h+.61),(x+j*.085,y,h+.61),.5,shade,12)
        for i in range(14):
            x=-.689+i*.099
            rod((x,y,h+.61),(x+.1,y,h+.61),.37 if i%2 else .36,'948576',12)
    post(0,.965*l,top(.965*l)-.09,.052,2.96,ash,6,.6)


def stern(z):
    # Open sloping roll-off racks, cut ends, two retaining rails on each side.
    l=base.L
    for s in sides:
        x=s*.89
        for t in sides:
            rod((x+t*.29,-l-.24,z+.064),(x+t*.29,-l+5.09,z+.357),.074,shade,6)
        for h in (.29,.82):
            for t in sides:
                rod((x+t*.51,-l-.24,z+h-.15),(x+t*.51,-l+5.09,z+h+.14),.058,steel,4)
        for j in range(6):
            y=-l+.45+j*.8
            h=z+.47+.044*j
            for t in sides:
                post(x+t*.51,y,z,.046,h-z+.34,ash,4)
            rod((x-.446,y,h),(x+.446,y,h),.29,'354348',10)
            for t in sides:
                rod((x+t*.29,y,h),(x+t*.34,y,h),.311,shade,9)
                rod((x+t*.443,y,h),(x+t*.47,y,h),.17,deck,7)
        for j in range(2):
            y=-l+4.37+j*1.54
            box(2.72*s,y,z,.73,1.26,.12,shade,.05)
            for t in sides:
                post(2.72*s,y+t*.345,z+.12,.16,.47,black)
                post(2.72*s,y+t*.345,z+.59,.195,.046,ash)
        rail((x+s*.76,-l+2,z),(x+s*.76,-l+6.6,z))
    rod((0,-l+.49,z),(0,-l+.19,z+3.69),.06,shade)
    post(0,-l+6.74,z,.63,.21,steel,12)
    post(0,-l+6.74,z+.21,.43,.53,shade,12,.74)
    post(0,-l+6.74,z+.74,.48,.14,pale,12)


def build(key,rows,low,high,rise,draft):
    import wartime_main,wartime_light
    flower=key=='flower'
    if flower:
        from snowberry import draw
        snowberry_numbers(rows)
    elif key=='z36':
        from narvik import draw
    elif key=='tribal':
        from tribal43 import draw
    else:
        from river43 import draw
        pennant(rows)
    forecastle(rows,high,rise,key)
    if key!='z36':
        stern(low)
    # Snowberry has a single centre shaft. Underwater lines are estimates.
    for s in ((0,) if flower else sides):
        x=s*1.79
        y=-base.L*.845
        h=-draft*.713
        rod((x,-base.L*.56,-draft*.64),(x,y,h),.21,red,9)
        for side in (sides if flower else (s,)):
            rod((x,y+.64,h),(x+side*1.51,y+2.3,h+1.51),.152,red,6)
        rod((x,y+.43,h),(x,y-.54,h),.307,'96724c',10,.56)
        for j in range(3):
            rings=[]
            for radius,width,sweep in [(.21,.157,0),(.45,.31,.041),(.81,.26,.19),(1.08,.07,.177)]:
                a=j*tau/3
                row=[]
                for k in range(8):
                    u=k*tau/8
                    t=width*cos(u)+sweep
                    row.append((x+radius*cos(a)-t*sin(a),y-(s or 1)*.59*t+.044*sin(u),
                                h+radius*sin(a)+t*cos(a)))
                rings.append(row)
            loft(rings,'a38653')
    post(0,-base.L*.923+.54,-.7,.16,1.37,red,8)
    box(0,-base.L*.923,-draft,.41,2.48,draft-.57,red,.115,dy=.54)
    pin,stations=draw()
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate
    import narvik_guns,convoy_light
    for i,(kind,x,y,z,dx,dy) in enumerate(stations):
        library=(wartime_light if kind in ('aa20','lamp') else convoy_light
                 if kind in ('ger37','pomSingle') else narvik_guns
                 if kind in ('gerSingle','gerTwin') else wartime_main)
        asset=getattr(library,kind)
        # Idle observation only. Stagger the pauses so the deck does not
        # move as a single object. The lamp traverses without a light beam.
        yaw,pitch={'twin47':(14,9),'twin4':(16,22),'single4':(14,11),
                   'gerTwin':(14,10),'gerSingle':(14,10),'ger37':(18,24),
                   'pomSingle':(18,24),'aa20':(22,28),'lamp':(24,11)}[kind]
        a=yaw*(-1 if i%2 else 1)
        place(base,asset,x,y,z,dx,dy,[(0,0,0),(2.8+.23*(i%4),a,pitch),
            (5.03+.22*(i%3),a,pitch),(8.24+.24*(i%4),-a*.83,pitch*.53),(12,0,0)])
    smooth.extend(sorted(base.smooth))
    bake_recesses(strength=.75,reach=1.89,deck_height=low,freeboard=True)
    finish(*pin,(base.limits,base.mounts))
