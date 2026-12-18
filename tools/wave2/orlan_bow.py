"""Project 1144 lead ship. Hatch spacing and blast screen from the overhead USN view."""
from slip import *
from grisha import rbu

oxide='984a38'


def magazines(h):
    # Four files of long clipped covers. Twin hinges face forward.
    paints=('824338','884637','934b3c','8a483a','904735')
    for j in range(5):
        y=41.5+j*3.68
        z=h(y)
        for i,x in enumerate((-5.19,-1.91,1.91,5.19)):
            box(x,y,z-.21,3.27,3.65,.41,deck,.21,'473937')
            box(x,y,z+.17,3.12,3.53,.26,shade,.36,paints[(i*2+j*3)%5])
            stripe(x-1.12,y-1.54,z+.446,x+1.12,y-1.54,.075,'bd7456')
            for s in sides:
                u=x+s*.86
                box(u,y+1.41,z+.42,.32,.54,.105,'574643')
                rod((u-.25,y+1.6,z+.52),(u+.25,y+1.6,z+.52),.126,steel,6)
                stripe(u,y+1.17,z+.45,u+s*.07,y+.66+.13*((j+i)%3),.12,'794234')
                box(x+s*1.32,y-.76,z+.41,.16,.33,.09,deck)
    # Smaller Fort covers have a shallow four-facet crown and a transverse knuckle.
    for j in range(4):
        y=60.03+j*3.79
        z=h(y)
        for x in (-4.97,1.72,5.13):
            box(x,y,z-.26,3.17,3.31,.49,'63403a',.16,'4b3934')
            box(x,y,z+.2,2.81,2.82,.24,shade,.14,'965241')
            corners=ring(x,y,z+.44,2.61,2.57)
            for k,c in enumerate(('7d4238','914c3c','a1543e','864538')):
                add([corners[k-1],corners[k],(x,y,z+.65)],c)
            rod((x-1.47,y-1.32,z+.47),(x+1.47,y-1.32,z+.47),.13,ash,6)
            for s in sides:
                box(x+s*1.15,y-1.29,z+.29,.23,.53,.37,steel)
    for x,y in [(-1.78,60.27),(-1.78,70.66),(0,74.56)]:
        z=h(y)
        box(x,y,z-.21,1.86,1.92,.66,shade,.14,ash)
        box(x,y,z+.45,1.96,2,.11,pale,.12)
        for i in range(4):
            stripe(x-.74,y-.54+i*.36,z+.575,x+.74,y-.54+i*.36,.16,steel)


def metel(h):
    # Paired cylinders with closed doors, common saddle and a rear V blast screen.
    y=81.52
    z=h(y)
    box(0,y,z-.57,6.64,9.53,1.03,steel,.99,oxide)
    post(0,y,z+.45,2.56,.37,deck,16)
    post(0,y,z+.82,2.32,.79,ash,16,.85)
    box(0,y,z+1.58,4.82,2.61,.74,shade,.31)
    for s in sides:
        x=s*1.28
        a=z+2.77
        rod((x,y-4.06,a),(x,y+4.14,a),1.21,steel,16)
        for d in (-4,-1.23,-.46,3.9):
            rod((x,y+d,a),(x,y+d+.14,a),1.26,ash,16)
        for end in sides:
            b=y+end*4.14
            rod((x,y+end*4,a),(x,b+end*.12,a),1.14,shade,16)
            rod((x,b+end*.12,a),(x,b+end*.26,a),1.05,pale,16,.88)
            rod((x,b+end*.26,a),(x,b+end*.31,a),.75,ash,12,.9)
            box(x,y+end*3.29,a+1.11,.79,1.2,.29,shade,.08,ash)
            box(x,y+end*3.52,a+1.39,.57,.44,.14,steel)
        rod((x*1.9,y-3.71,a+.26),(x*1.9,y+3.69,a+.26),.08,pale,5)
        rail((s*3.21,y-3.66,z+.46),(s*3.21,y+3.66,z+.46))
        # Canted plates meet along a vertical spine.
        def edge(x,b):
            return [(s*x,b+v,w) for v,w in
                    [(-.13,z-1),(.13,z-1),(.13,z+3.64),(-.13,z+3.64)]][::s]
        loft([edge(0,76.51),edge(3.5,75.13)],steel)
        rod((0,76.51,z+3.64),(s*3.5,75.13,z+3.64),.108,pale)
        for u in (.34,.66,.96):
            rod((s*3.5*u,76.5-1.38*u,z+3.52),(s*3.5*u,75.5-1.38*u,z-.86),.094,shade)
    box(0,y-.84,z+3.39,1.84,2.52,.67,steel,.24,ash)
    box(0,y-.84,z+4.06,1.38,2.1,.16,pale,.2)


def ground_tackle(h):
    for s in sides:
        x=s*1.85
        y=107.62
        z=h(y)
        post(x,y,z-.36,.92,.64,deck,12)
        post(x,y,z+.28,.64,.88,steel,12,.74)
        post(x,y,z+.41,.69,.23,black,12)
        post(x,y,z+1.16,.64,.14,ash,12)
        post(x,y,z+1.3,.31,.11,shade,8)
        for i in range(21):
            t=i/20
            b=y+10.56*t
            p=V((s*(2.45-1.19*t),b,h(b)+.22+max(.31-1.5*t,0)))
            if i:
                rod(last,p,.12,black,5)
                axis=V((.19,0,0)) if i%2 else V((0,0,.18))
                rod(p-axis,p+axis,.087,deck,4)
            last=p
        post(p.x,p.y,p.z-.55,.56,.64,shade,10)
        post(p.x,p.y,p.z+.09,.4,.035,ink,10)
        for u,b in [(5.13,107.28),(3.54,113.56),(.79,120.33)]:
            a=h(b)
            box(s*u,b,a-.23,.77,1.79,.39,deck)
            for v in sides:
                post(s*u,b+.42*v,a+.16,.24,.78,shade)
                post(s*u,b+.42*v,a+.94,.29,.11,ash)
    post(0,122.68,h(122.68)-.2,.106,4.67,pale,6,.53)


def launch(h):
    # The port boat is stowed high in its cradle alongside the Fort battery.
    x,y=-8.84,66.94
    z=h(y)
    for s in sides:
        b=y+2.53*s
        box(x,b,z-.46,1.91,.29,1.53,shade)
        post(x-.97,b,z-.4,.107,2.96,steel)
        rod((x-.97,b,z+2.56),(x+.06,b,z+2.93),.102,ash)
        rod((x,b,z+2.93),(x,b,z+1.62),.042,deck,4)
    def gunwale(w,l,a):
        return [(x+w*u,y+l*v,z+a+.27*max(v,0)**3) for u,v in
                [(.72,-1),(1,-.48),(1,.37),(.61,.8),(0,1),
                 (-.61,.8),(-1,.37),(-1,-.48),(-.72,-1)]]
    loft([gunwale(.54,3.21,.92),gunwale(.96,3.63,1.79)],shade,deck)
    join(gunwale(.96,3.63,1.78),gunwale(.96,3.63,1.93),pale)
    join(gunwale(.96,3.63,1.93),gunwale(.88,3.51,1.93),ash)
    join(gunwale(.88,3.51,1.93),gunwale(.88,3.51,1.74),steel)
    for u in (-2,-.53,1.05,2.14):
        box(x,y+u,z+1.77,1.62,.38,.14,'94745b')


def draw(sheer):
    def h(y):
        return sheer(y/126)
    magazines(h)
    metel(h)
    launch(h)
    ground_tackle(h)
    z=h(99)
    post(0,99,z-.45,1.78,.89,steel,16,.96)
    post(0,99,z+.44,1.72,.09,oxide,16)
    rbu(0,99,z+.53)
    for s in sides:
        # Swept breakwater, tubular coping and aft brace knees.
        a,b=103.72,101.64
        def edge(x,y):
            return [(s*x,y+v,h(y)+w) for v,w in
                    [(-.12,-.26),(.12,-.26),(.12,1.42),(-.12,1.42)]][::s]
        loft([edge(0,a),edge(7.22,b)],steel)
        rod((0,a,h(a)+1.42),(s*7.22,b,h(b)+1.42),.118,pale)
        for i in range(5):
            u=.18+i*.19
            x=s*7.22*u
            y=a+(b-a)*u
            rod((x,y,h(y)+1.4),(x,y-1,h(y)-.23),.097,shade)
        # Mushroom vents, access plates and flanking pipe runs.
        for x,y in [(8.66,60.48),(8.46,70.36),(6.69,83.42),(5.6,95.74)]:
            z=h(y)
            post(s*x,y,z-.2,.39,.92,shade)
            post(s*x,y,z+.72,.56,.29,ash,8,.81)
            post(s*(x+.78),y+.44,z-.2,.21,.68,steel)
            post(s*(x+.78),y+.44,z+.48,.32,.19,pale,6,.82)
        for y in (89.15,92.42,95.69):
            z=h(y)
            box(s*1.94,y,z-.36,3.57,3.01,.57,'6b3930',.11,oxide)
            stripe(s*1.94-1.51,y+1.32,z+.23,s*1.94+1.51,y+1.32,.095,'bf6e4d')
            for v in sides:
                box(s*1.94+v,y-1.34,z+.2,.45,.23,.14,steel)
        for x,a,b in [(7.53,40,57.41),(7.27,58.3,72.31),(4.56,87.44,96.33)]:
            for y in (a,b,(a+b)/2):
                box(s*x,y,h(y)-.2,.38,.18,.56,shade)
            rod((s*x,a,h(a)+.34),(s*x,b,h(b)+.34),.115,ash)
