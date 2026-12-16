"""Fraser 233, 1987 silhouette study. Rounded sheer and split funnels
informed by a stern quarter view of sister 230. Imagined stores transfer.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

fog='b7c8c9'
grey='9caeb6'
sage='527066'
barn='b43a32'

def digits(surface):
    # Narrow clipped corners on the three painted numerals.
    for i,n in enumerate("233"):
        for z in (0,.92,1.84):
            add([surface(i*1.41+x-1.96,z+h) for x,h in
                 [(0,.12),(.12,0),(.96,0),(1.08,.12),(.96,.22),(.12,.22)]],ink)
        for z,x in [(0,0 if n=='2' else .86),(.92,.86)]:
            add([surface(i*1.41+x-1.96+a,z+b) for a,b in
                 [(0,.12),(.22,.12),(.22,1.04),(0,1.04)]],ink)

def shell():
    old=None
    for y,w,m,h in [
        (-56.4,3.49,2.6,4.5),(-55,4.07,3.24,4.5),(-51,4.84,4.14,4.5),
        (-45,5.41,4.89,4.5),(-36,5.89,5.58,4.5),(-25,6.21,5.96,4.5),
        (-13,6.36,6.26,4.5),(0,6.4,6.38,4.5),(12,6.39,6.22,4.5),
        (20,6.21,5.89,4.5),(27,5.91,5.35,4.5),(33,5.43,4.63,4.72),
        (41,4.27,3.24,5.39),(46,3.17,2.25,6.02),(51,1.83,1.12,6.72),
        (54,.87,.44,7.19),(56.4,.05,.026,7.61)]:
        aft=max(-y/56.4,0)**10
        fore=max(y/56.4,0)**4
        u=y-4.6*fore+.86*aft
        d=4.2-aft*3-fore*2
        k=min(w*.34,.58)
        half=[(w-k,y,h),(w-.29*k,y,h-.29*k),(w,y,h-k),
              (m,u,.68),(.995*m,u,.38),(.969*m,u,-.53),
              (.9*m,u+aft,-d*.64),(.71*m,u+aft*2,-d*.9),(.32*m,u+aft*3,-d)]
        q=half+[(-x,l,z) for x,l,z in half[::-1]]
        if old:
            cs=[fog,'aebec3',grey,shade,black,'a84d3e',red,'77362e']
            join(old,q,[deck]+cs+['60332d']+cs[::-1])
            for s in sides:
                rail((s*old[0][0],*old[0][1:]),(s*(w-k),y,h))
                def surface(a,b,r=.034):
                    p=V(old[2]).lerp(V(old[3]),b)
                    x,l,z=p.lerp(V(q[2]).lerp(V(q[3]),b),a)
                    return s*(x+r),l,z
                for i in range(3):
                    a=(i+random.uniform(.14,.72))/3
                    add([surface(a,0),surface(a,.058),surface(a+.034,.058),surface(a+.034,0)][::s],deck)
                    add([surface(a,.058),surface(a+.013,random.uniform(.16,.6)),surface(a+.026,.058)][::s],
                        random.choice(['878889','8e938e','848283']))
                if y==41:
                    digits(lambda x,z:surface(.5+s*x*.12,.749-z*.23,.098))
                elif y<27 or y==51:
                    for a in (.26,.68):
                        for r,c,off in [(.17,shade,.046),(.119,ink,.062)]:
                            add([surface(a+r*cos(i*pi/6)/(y-old[0][1]),.17-r*sin(i*pi/6)/3.4,off)
                                 for i in range(12)][::s],c)
        else:add(q[::-1],ash)
        old=q
    add(q,ash)
    rail((-2.91,-56.4,4.5),(2.91,-56.4,4.5))
    digits(lambda x,z:(x*1.24,-56.4+(3.92-1.32-z)*.86/3.24-.06,1.32+z))

def apron():
    # Raised deck on open braces with stores and a central passage below.
    box(0,-22.5,6.64,11.62,49,.36,ash,.84,deck)
    box(0,-9,4.5,8.91,32,2.14,steel,.42)
    for s in sides:
        for y in range(-46,-25,4):
            box(s*3.86,y,4.5,.31,.28,2.14,ash)
            rod((s*3.86,y,4.71),(s*5.59,y,6.67),.138,shade,4)
            box(0,y,6.38,11.45,.28,.26,steel)
            box(s*2.85,y,4.5,1.47,3,1.57,sage,.17)
            box(s*2.85,y,6.07,1.59,3.1,.13,ash)
        for i in range(11):
            y=-45.9+i*2.18
            rod((s*5.74,y,6.77),(s*6.48,y,7.23),.059,steel)
            rod((s*6.48,y,7.23),(s*6.48,y+2.18,7.23),.045,pale)
            stripe(s*5.25,y,7.024,s*5.25,y+1.42,.14,white)
        stripe(s*.68,-46.5,7.02,s*.68,-9,.118,gold)
        stripe(s*1.24,-36.8,7.04,s*1.24,-33.2,.43,white)
        for y in (-51,46):
            x=s*(3.46 if y<0 else 2)
            z=4.5 if y<0 else 5.88
            box(x,y,z,.86,1.76,.31,steel)
            for l in (y-.42,y+.42):
                post(x,l,z+.31,.23,.51,black)
                post(x,l,z+.82,.31,.1,shade)
    stripe(-1.23,-35,7.04,1.23,-35,.43,white)
    circle(0,-35,7.03,4.33,.208,white)
    for y in (-45,-25):
        stripe(-5,y,7.05,5,y,.16,white)
    box(0,-49,4.5,4,1.5,1.9,steel,.16)
    for i in range(-2,3):
        box(i*.74,-49.8,4.76,.58,.18,1.31,barn)
        box(i*.74,-49.91,5.63,.37,.06,.21,white)

def workshop():
    box(0,-10,13,11.19,24.8,.36,fog,.24,deck)
    box(0,-1,7,10.86,6,6,ash)
    box(0,-21.81,12.43,10.86,1.1,.57,steel)
    for s in sides:
        box(s*4.73,-12.65,7,1.4,17.3,6,ash)
        box(s*5.37,-21.8,7,.12,1,5.45,ash)
        box(s*4.64,-22.28,7,1.58,.14,5.44,fog)
        box(s*3.89,-22.38,7,.12,.08,5.44,black)
        for k in range(9):
            box(s*3.89,-22.44,7.1+k*.59,.12,.04,.29,gold)
        for i in range(3):
            x=s*(.65+i*1.3)
            y=-22.01+i*.26
            with moving(('Port' if s<0 else 'Starboard')+' leaf '+str(i+1),
                        (x,y,7),'tx',s*(3.91-i*1.3),12):
                box(x,y,7.04,1.29,.089,5.35,shade)
                box(x,y-.059,7.11,1.18,.052,5.21,fog)
                for k in range(5):
                    box(x,y-.103,7.31+k*.98,.99,.039,.79,ash)
                box(x,y-.13,8.35,.45,.028,.26,deck)
                box(x,y-.159,8.44,.29,.042,.073,white)
                box(x,y-.13,7.12,1.15,.04,.13,gold)
        for x in (1,2.2,3.4):
            box(x*s,-22.41,12.61,.83,.19,.31,black)
            box(x*s,-22.52,12.66,.71,.06,.19,'fff3c7')
        for i in range(5):
            y=-19.5+i*3.26
            box(s*3.91,y,7,.24,.24,6,shade)
            box(s*3.19,y,7,1.09,2.8,1.17,'376377')
            box(s*3.19,y,8.17,1.2,2.93,.116,white)
            for k in range(3):
                box(s*2.61,y,7.23+k*.34,.1,2.36,.068,pale)
            box(s*3.59,y,12.53,.8,.32,.47,steel)
            box(s*3.59,y,12.47,.76,.29,.06,white)
            box(s*5.46,y,7.09,.13,.153,5.84,pale)
            box(s*5.45,y+1.55,10.67,.15,2.38,1.36,deck)
            for j in range(5):
                box(s*5.56,y+1.55,10.79+j*.25,.12,2.31,.092,ash)
        ladder(s*5.67,-20.67,7,6.36)
        rail((s*5.43,-21.95,13.36),(s*5.43,1.77,13.36))
    rail((-5.4,-22.18,13.36),(5.4,-22.18,13.36))
    # A linen cart emerges only as the doors part and rolls back before closure.
    with moving('Canvas stores cart',(0,-15,7),'ty',-12,12):
        box(0,-15,7.49,2.33,3.32,.23,gold,.09,deck)
        box(0,-15,7.72,2.14,3.07,1.38,'b09b75',.13)
        box(0,-15,9.1,2.23,3.14,.28,sage,.12,t=.88)
        for j in sides:
            box(0,-15+j*.97,7.72,2.17,.15,1.69,'4b5044')
            for s in sides:
                box(s*1.17,-15+j*1.18,7.32,.15,.23,.39,steel)
        for i in range(-3,4):
            box(i*.31,-16.69,7.54,.16,.04,.13,black,dy=.012)
    for j,t in enumerate(sides):
        y=-15+t*1.18
        with moving('Cart axle '+str(j),(0,y,7.418),'ty',-12,12,radius=.36):
            for s in sides:
                for a,b,r,c in [(1.25,1.47,.36,black),(1.47,1.5,.245,ash),(1.5,1.56,.108,deck)]:
                    rod((s*a,y,7.418),(s*b,y,7.418),r,c,14)
                box(s*1.51,y,7.546,.031,.065,.11,gold)

def skyline():
    house(2,26,4.5,9.44,5.4)
    house(9,23,9.9,7.8,2.72)
    bridge(18,12.62,8.14)
    for s in sides:
        boat(s*5.14,5.81,6)
        rail((s*4.68,10,9.9),(s*4.68,25.43,9.9))
        ladder(s*4.89,21.83,4.5,5.4)
        for i in range(11):
            y=10.8+i*1.38
            for a,b,r,c in [(4.71,4.78,.224,pale),(4.78,4.81,.161,ink)]:
                rod((s*a,y,9.04),(s*b,y,9.04),r,c,8)
        # Twin rounded casings and blackened lips.
        x=3.43*s
        def rim(z,a,b):
            return [(x+a*cos(i*pi/10),-4+b*sin(i*pi/10)-.11*(z-13),z) for i in range(20)]
        loft([rim(13.36,1.67,2.59),rim(15.36,1.61,2.46),rim(15.67,1.38,2.1),
              rim(18.89,1.27,1.96)],fog)
        loft([rim(18.89,1.31,2),rim(19.13,1.31,2)],black,ink)
        join(rim(18.11,1.021,1.58),rim(19.16,1.021,1.58),deck)
        for i in range(2):
            rod((x-.08*s,-6.6+i*3.88,13.36),(x-.08*s,-7+i*3.88,16.4),.14,steel,7)
        # Maple leaf painted on the curved outer face.
        leaf=[(0,1),(.2,.59),(.42,.77),(.32,.13),(.69,.47),(.71,.21),
              (1,.22),(.87,-.02),(.97,-.09),(.54,-.43),(.6,-.57),(.06,-.5),(.06,-.9)]
        for j in sides:
            for a,b in zip(leaf,leaf[1:]):
                def point(p):
                    y,z=p
                    return s*(3.43+1.378-.16*y*y),-4.46+j*y-.11*z,17.18+z
                add([point((0,0)),point(a),point(b)][::-s*j],barn)
    post(0,-9,13.36,.43,8.33,black,10,.68)
    post(0,-9,21.69,1.03,.62,fog,14)
    oval(0,-9,22.31,1.03,1.03,1.07,white,14)
    # Narrow lattice beneath the tall white spar.
    def node(s,j,k):
        return s*(1.62-.17*k),12+j*(1.36-.14*k)-.22*k,12.62+1.91*k
    for s in sides:
        for j in sides:
            rod(node(s,j,0),node(s,j,7),.155,steel,6,.58)
            for k in range(7):
                rod(node(s,j,k),node(j,-s,k+1),.065,ash,4)
                rod(node(s,j,k),node(j,-s,k),.072,shade,4)
        for k,w in [(2,5),(4,4.1),(6,3)]:
            x,y,z=node(s,1,k)
            box(s*w/2,y,z,w,.72,.21,steel)
            rod((x,y,z-1.7),(s*w,y,z),.082,shade)
            post(s*(w-.2),y,z+.21,.056,2.38,pale,4)
        rod((s*4,11.9,20.51),(s*4.6,-19,13.36),.029,deck,3)
    post(0,10.46,25.8,.42,7.4,pale,8,.24)
    for i in range(4):
        post(0,10.46,26+i*2,.44-.09*i,.27,shade)
    box(0,10.46,25.88,2.14,1.81,.23,ash,.24)
    post(0,51,6.66,.082,3.26,pale)
    for s in sides:
        post(1.1*s,43,5.44,.69,1.23,steel,12)
        post(1.1*s,43,6.67,.76,.14,ash,12)
        for i in range(4):
            circle(1.1*s,43,6.82,.22+.116*i,.1,'bda075')

if __name__=='__main__':
    begin('stlaurent',112.8)
    shell()
    apron()
    workshop()
    skyline()
    print('verts',len(base.v))
    bake(base)
    finish((0,-23,9.4))
