"""Project 1134A, Admiral Yumashev in the 688 period.
Fit from https://russianships.info/eng/warships/project_1134a.htm
Stations estimated from 657 broadside and 688 bow-quarter views.
"""
from slip import *
from frigate_pair import door, vents
from kashin import oxide, bomb_thrower
from grisha import rbu
from cg47 import lifering


def casing(z,a,b,w,h=3,k=.64):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.16,steel,k)
    box(0,y,z+h-.16,w+.18,b-a+.14,.16,pale,k,oxide)


def grom(y,z,d):
    # Paired large Head Lights reflectors, smaller tracking pair above.
    post(0,y,z,1.58,1.22,steel,10,.69)
    post(0,y,z+1.22,1.22,.32,deck,12)
    post(0,y,z+1.54,.79,5.14,ash,10)
    box(0,y,z+4.67,5.8,1.74,2.09,steel,.37,deck)
    for s in sides:
        for x,h,r,e in [(2.62,5.54,2.23,.17),(1.53,8.59,1.39,.49)]:
            p=V((s*x,y+.88*d,z+h))
            a=V((0,d*cos(e),sin(e)))
            b=V((0,-sin(e),d*cos(e)))
            def rim(t):
                return p+(V((cos(t),0,0))+b*sin(t))*r+a*r*.32
            for i in range(12):
                q=rim(i*pi/6)
                add([p,rim((i+1)*pi/6),q],ash if i%2 else steel)
                rod(p,q,.053,shade,4)
                for u in (.56,1):
                    off=a*.048
                    rod(p.lerp(q,u)+off,p.lerp(rim((i+1)*pi/6),u)+off,
                        .064 if u==1 else .036,deck,4)
                if i%4==0:
                    rod(q,p+a*r*.81,.044,pale,4)
            rod(p+a*r*.74,p+a*r*.91,.16,deck,7)
            rod((0,y,z+4.75),p,.34,shade,6)
            rod((0,y,z+6.54),p,.17,ash,5)
        rod((s*2.34,y,z+5.24),(s*1.52,y+.73*d,z+8.59),.243,shade,6)
        box(4.42*s,y,z+4.35,.78,1.29,2.32,ash,.28)
        rod((0,y,z+6.54),(s*3,y,z+8.26),.09,steel,4)


def bridge(z):
    casing(z,6,31,9,3,1.48)
    casing(z+3,14,28,8.28,3,1.04)
    h=z+6
    box(0,18.33,h-.24,13.51,5.37,.24,pale,.82,oxide)
    rings=[ring(0,22+dy,h+t,w,l,1.23) for dy,t,w,l in
           [(0,0,8.94,10),(0,1.33,8.94,10),(.2,2.26,9.43,10.57),
            (.2,2.31,9.69,10.83),(.2,2.51,9.69,10.83)]]
    for a,b,c in zip(rings,rings[1:],[ash,ink,shade,pale]):
        join(a,b,c)
    add(rings[-1],oxide)
    for i in range(8):
        n=ceil((V(rings[1][i])-V(rings[1][i-1])).length/1.21)
        for j in range(n):
            rod(*[V(r[i]).lerp(V(r[i-1]),j/n) for r in rings[1:3]],.086,pale,4)
    grom(19.56,h+2.51,1)
    for s in sides:
        x=s*6.66
        box(x,18.62,h,.18,4.51,1.22,ash)
        box(x,18.62,h+1.22,.22,4.51,.087,pale)
        box(s*5.63,20.78,h,2.09,.18,1.22,ash)
        for y in (16.76,18.52,20.44):
            rod((s*4,y,z+3.51),(x,y,h-.19),.17,steel,4)
        lifering(x,18.48,h+.62,s)
        box(x,20.11,h+.77,.42,.86,.31,deck)
        post(x,20.11,h+1.08,.13,.29,orange if s<0 else '63bfa5')
        for y in (17.19,19.75):
            post(s*5.59,y,h,.18,1.55,shade)
            p=V((s*5.59,y,h+1.66))
            a=V((s*.6,.8,.05))
            rod(p-.47*a,p+.35*a,.48,steel,10)
            rod(p+.35*a,p+.46*a,.42,'fff0cb',10)
        post(s*4,23,h+2.51,.082,5.6,shade,5,.31)
        rail((s*4.38,21,h+2.51),(s*4.38,25.9,h+2.51))
        rail((0,27.48,h+2.51),(s*3.35,27.48,h+2.51))
        box(s*2.63,25.35,h+2.51,1,1.33,.78,steel,.16,shade)
        for y in (27.38,25.43,23.48):
            rod((4.46*s,y,z+1.82),(4.58*s,y,z+1.82),.2,ink,8)


def metel(s,z):
    # Four inclined KT-100 containers grouped about a common square flange.
    a=V((0,.933,.36))
    b=V((0,-.36,.933))
    o=V((s*6.22,14,z+2.57))
    box(s*6.22,14,z,3.56,7.81,1.51,shade,.33)
    for y in (10,17.36):
        box(s*6.22,y,z,3.91,.51,2.23+(y-10)*.38,steel)
    for t in (-.87,.87):
        for u in (-.87,.87):
            p=o+V((t,0,0))+b*u
            rod(p-4.85*a,p+5.01*a,.87,steel,10)
            for l in (-4.84,-2.3,2.94,4.89):
                rod(p+l*a,p+(l+.15)*a,.937,ash,10)
            rod(p+5.04*a,p+5.25*a,.81,pale,12,.86)
            rod(p+5.25*a,p+5.4*a,.69,ash,12,.67)
            rod(p-4.85*a,p-4.93*a,.77,deck,10)
    for v in (-4.68,4.77):
        loft([[o+V((x,0,0))+a*l+b*q for x,q in
               [(-1.86,1.86),(1.86,1.86),(1.86,-1.86),(-1.86,-1.86)]]
              for l in (v,v+.16)],ash)


def waist(s,z):
    x=s*6.32
    # Recessed quintuple banks below open motor launch galleries.
    post(x,-11,z,1.78,.46,shade,10)
    for i in range(-2,3):
        a=x+i*.755
        h=z+1.04
        rod((a,-15.1,h),(a,-6.9,h),.35,steel,8)
        for y in (-15.14,-12,-8.8,-7):
            rod((a,y,h),(a,y+.14,h),.388,pale,7)
        rod((a,-6.9,h),(a,-6.8,h),.284,ink,8)
    for y in (-16,-5.6):
        post(x,y,z,.17,2.79,steel)
    # Square the inboard corners to close the triangular opening by
    # the walkway. Keep the boat gallery lip just above the deck.
    edge=[(4.25,-17.09),(7.76,-17.09),(8.37,-16.48),
          (8.37,-4.95),(7.76,-4.34),(4.25,-4.34)]
    loft([[(s*u,v,z+h) for u,v in edge[::s]] for h in (2.79,3.035)],ash,oxide)
    for y in (-13,-8):
        box(x,y,z+3,2.36,.28,.72,shade)
    box(x,-10.65,z+3.32,1.82,7.4,1.03,'556968',.85,deck,t=1.24)
    box(x,-10.65,z+4.35,2.37,9.23,.16,pale,1.14,deck)
    box(x,-10,z+4.51,1.78,3.81,.58,ash,.23)
    box(x,-10,z+5.09,1.69,3.66,.47,glass,.21)
    box(x,-10,z+5.56,1.8,3.8,.15,'d08959',.24)
    for y in (-11,-10,-9):
        box(x,y,z+5.09,1.74,.091,.47,pale)
    rail((s*8.23,-16,z+3),(s*8.23,-5.6,z+3))
    # Close-in pair and intervening fire control position.
    x=s*7.16
    from coastal import stowed_ak630
    for y in (1.7,6.67):
        stowed_ak630(x,y,z+3,s)
    box(x,4.16,z+3,2.3,2.13,2.29,steel,.26,oxide)
    post(x,4.16,z+5.29,.48,.86,shade)
    oval(x,4.16,z+6.43,.86,.86,.83,ash,8)


def flight(z):
    # Shallow roof of the semi-recessed hangar above the raised landing deck.
    casing(z,-58.76,-45,10.58,3.93,1)
    h=z+3
    box(0,-68.28,h-.38,14.41,20.21,.38,steel,2.16,'76473a')
    box(0,-58.81,z+.24,7.16,.17,3.39,deck)
    for i in range(8):
        box(0,-58.94,z+.36+i*.397,6.82,.11,.32,ash)
    circle(0,-68.82,h+.035,5,.23,white)
    circle(0,-68.82,h+.035,1,.14,white)
    for s in sides:
        # Fascia, safety nets and braces under the overhanging landing spot.
        box(s*7.04,-68.28,h-.79,.26,16,.47,shade)
        for i in range(8):
            y=-76+i*2
            rod((s*6.91,y,h-.62),(s*7.77,y,h-.09),.067,steel,4)
            for t in (.42,1):
                x=s*(6.91+.86*t)
                rod((x,y,h-.62+.53*t),(x,y+2,h-.62+.53*t),.047,ash,4)
        for y in (-76,-72,-68,-64,-60.51):
            box(s*5.36,y,h-1.07,3.21,.28,.73,shade,.11)
            if y<-61:
                rod((s*4.36,y,z+.24),(s*4.36,y+4,h-.48),.134,steel,5)
            post(s*4.36,y,z,.17,2.62,steel,6)
            rod((4.36*s,y,z+.26),(6.86*s,y,h-.37),.12,ash,4)
            post(6.81*s,y,h,.12,.12,white,6)
        stripe(0,-68.82+s*1.26,h+.052,0,-68.82+s*8.5,.18,white)
        stripe(s*1.26,-68.82,h+.052,s*6.16,-68.82,.17,white)
        stripe(s*6.43,-76,h+.037,s*6.43,-61,.17,gold)
        stripe(s*1.12,-62,h+.062,0,-60.77,.23,white)
        rail((s*5.24,-57.65,h+.93),(s*5.24,-46.17,h+.93))
        vents(s*5.31,-52,z+1.3,s,3.56)
        door(s*5.31,-56,z,s)
        box(s*6.11,-49,z,2.63,5.29,3,steel,.45,oxide)
        bomb_thrower(s*5.98,-49,h)


def missile_decks(h):
    # 688 bow view for the low housings. The 657 port quarter shows the
    # red paint carried up the plinth and waterways, and a ladder abaft
    # the RBU pair. Locations estimated, less distinct on the after deck.
    for y in (43,-39):
        post(0,y,h,2.95,.39,oxide,20)
        post(0,y,h+.39,3.01,.09,'b26046',20)
        post(0,y,h+.48,2.66,.22,shade,20)
    for s in sides:
        # Low toe plates following the taper just inside the stanchions.
        for a,b,x,w in [(35,52,7.62,6.09),(-44,-33,6.66,6.66)]:
            edge=[(x-.07,a),(x+.07,a),(w+.07,b),(w-.07,b)]
            loft([[(s*u,v,z) for u,v in edge[::s]] for z in (h,h+.24)],
                 oxide,'b26046')
        # Lidded lockers on dark plinths.
        for x,y in [(5.26,36.84),(4.93,-34.13)]:
            box(s*x,y,h,1.35,2.55,.19,deck)
            box(s*x,y,h+.19,1.48,2.71,1.02,steel)
            box(s*x,y,h+1.21,1.56,2.79,.11,pale)
            box(s*(x+.75),y,h+.87,.06,.33,.12,shade)

        def side(y):
            return s*(7.81-(y-35)*1.5/17)

        for y in (37.6,39.78,46.8,49.02):
            x=side(y)
            rod((x-.04*s,y,h-1.16),(x+.09*s,y,h-1.16),.19,ink,6)
        for y in (43.83,44.48):
            box(side(y)+.07*s,y,h-3,.18,.09,3.61,pale)
        for i in range(9):
            z=h-2.73+i*.32
            rod((side(43.83)+.15*s,43.83,z),(side(44.48)+.15*s,44.48,z),
                .045,ash,3)


def draw(z):
    from kresta_masts import pair
    flight(z)
    casing(z,-45,-17,13.71)
    casing(z,-17,-4.2,8.86)
    casing(z,-4.2,9,16.53)
    casing(z,9,20,8.92)
    casing(z,20,35,15.66)
    loft([[(s*w,y,a) for s,y,w in [(1,35,7.81),(1,52,6.31),
                                     (-1,52,6.31),(-1,35,7.81)]]
          for a in (z,z+3)],steel,oxide)
    h=z+3
    casing(h,-4,6,10.94)
    bridge(h)
    casing(h,-32,-18.3,7.2)
    casing(h+3,-30,-23,5.82,2.6)
    grom(-27,h+5.6,-1)
    post(0,-20.9,h+3,1.12,1.43,steel)
    oval(0,-20.9,h+5,1.37,1.37,1.18,pale)
    for s in sides:
        box(s*6.22,14,z,3.91,9.74,.86,steel,.38,oxide)
        metel(s,z+.86)
        waist(s,z)
        x=s*3.74
        post(x,56,z+1,1.48,.57,steel,12)
        rbu(x,56,z+1.57)
        post(s*6,-23,z,2.04,2.81,steel,14)
        # The circular cap and the painted deck used to be coplanar.
        post(s*6,-23,z+2.81,2.16,.25,ash,14)
        for a,b,w in [(-44,-26,6.81),(-20,-18,6.81),(21,34,7.78)]:
            rail((s*w,a,h),(s*w,b,h))
        for y in (-43,-35.55,22):
            door(s*(6.86 if y<0 else 7.83),y,z,s)
        # Break the lifelines at the side ladder.
        rail((s*7.77,35,h),(s*7.01,43.56,h))
        rail((s*6.89,44.75,h),(s*6.24,52,h))
        for y in (-42,-33,-28,23,26,29,32):
            x=s*(6.86 if y<0 else 7.84)
            rod((x,y,z+1.84),(x+s*.13,y,z+1.84),.194,ink,8)
        for y in (-38,-19):
            vents(s*6.89,y,z+.95,s,2.75)
        for y in (-32,-30.73,-29.46,30,31.27,32.54):
            x=s*5.63
            box(x,y,h,1.71,.66,.53,shade)
            rod((x-.94,y,h+.88),(x+.94,y,h+.88),.43,pale,7)
            box(x,y,h+.49,.13,.82,.84,shade)
        for y in (11,15):
            box(s*4.48,y,z,.18,3.34,2.84,shade)
        rail((s*3.56,-30,h+3),(s*3.56,-24,h+3))
    missile_decks(h)
    pin=pair('kresta2',(1,z+6),(-10,h))
    return pin,[('shtorm',0,43,h+.7,0,1),('shtorm',0,-39,h+.7,0,-1),
                ('ak725',-6,-23,h+.06,-1,0),('ak725',6,-23,h+.06,1,0)]
