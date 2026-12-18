"""CVN-68, before the island and radar tower were joined at refuelling."""
from slip import *


def number(s,y,H):
    # Clipped Navy block figures. Keep the counter open to the bulkhead.
    for offset,c,depth in [(.21,ink,5.54),(0,'f4f2df',5.59)]:
        for digit in range(2):
            def paint(points):
                add([(26+s*depth,y+s*(u+4.15*digit-3.75+offset),H+2.54+v-offset)
                     for u,v in points],c)
            for row in range(2):
                z=3.1*row
                outer=[(.58,0),(2.77,0),(3.35,.58),(3.35,3.46),(2.77,4.04),
                       (.58,4.04),(0,3.46),(0,.58)]
                inner=[(1.08,.94),(2.27,.94),(2.41,1.08),(2.41,2.96),
                       (2.27,3.1),(1.08,3.1),(.94,2.96),(.94,1.08)]
                if row:
                    # Start the uprights at the waist of the lower loop.
                    outer[2]=(3.35,.94)
                    outer[7]=(0,.94)
                    inner[2]=(2.41,.94)
                    inner[7]=(.94,.94)
                    if not digit:
                        outer[2]=(3.35,2.32)
                        inner[2]=(2.41,2.32)
                for i in range(3 if row else 0,8):
                    paint([(x,v+z) for x,v in (outer[i-1],outer[i],inner[i],inner[i-1])])


def gallery(x,y,z,w,l,k,guard=True):
    box(x,y,z-.33,w,l,.33,ash,k,deck)
    if guard:
        edge=ring(x,y,z,w-.12,l-.12,k)
        for i,p in enumerate(edge):
            rail(edge[i-1],p,.89)


def bridge(x,y,z,w,l):
    # Outward cant of the windows, mullions follow each facet.
    gallery(x,y,z,w+1.55,l+1.5,2,False)
    box(x,y,z,w,l,1.27,steel,1.55)
    box(x,y,z+1.18,w+.23,l+.23,.13,pale,1.61)
    low=ring(x,y,z+1.31,w,l,1.55)
    high=ring(x,y,z+2.68,w+.78,l+.78,1.73)
    join(low,high,[ink,glass,'182f3f','285065',ink,'1c3948',glass,'152e40'])
    for i,p in enumerate(low):
        n=ceil((V(p)-V(low[i-1])).length/1.31)
        for j in range(n):
            a,b=[V(r[i-1]).lerp(V(r[i]),j/n) for r in (low,high)]
            rod(a,b,.094,ash,4)
    box(x,y,z+2.67,w+1,l+1,.22,deck,1.78)


def shell(H):
    box(26,-24,H,11,29,10.62,steel,.84)
    box(26,-24,H,11.15,29.15,.48,deck,.87)
    for s in sides:
        number(s,-27 if s<0 else -16,H)
        x=26+5.5*s
        for y in (-36,-32,-21,-12):
            box(x,y,H+.12,.25,1.08,2.19,shade)
            box(x+.14*s,y,H+.22,.12,.94,1.98,ash)
            box(x+.22*s,y,H+1.48,.06,.43,.4,glass)
            box(x+.22*s,y-.25,H+.94,.09,.28,.07,black)
            box(x,y,H+2.41,.66,1.38,.11,steel)
        for y in (-35.6,-17.2 if s<0 else -27):
            for h in (3.52,6.75):
                box(x,y,H+h,.28,3.25,1.86,deck)
                for j in range(6):
                    box(x+.19*s,y,H+h+.18+j*.3,.16,3.2,.093,steel)
        for y in (-37.5,-32.1,-21.95,-10.8):
            post(x+s*.13,y,H+.26,.136,10.1,ash,5)
            for h in (2.8,6,9):
                box(x+s*.11,y,H+h,.4,.44,.12,shade)
        for y in (-37,-32,-21,-12):
            rod((x,y,H+8.4),(x+s*1.66,y,H+10.54),.17,shade,4)
        for h in (3.5,6.7,9.9):
            gallery(x,-37.7,H+h,3.84,5,.47)
            for i in sides:
                rod((x,-37.7+i*1.8,H+h-1.93),(x+s*1.69,-37.7+i*1.8,H+h-.3),.1,shade,4)
    # Port flight deck control bay and projecting PriFly galleries.
    gallery(20.35,-14.1,H+3.53,3.35,6,.66)
    box(20,-14,H+3.53,2.09,4.94,1,steel,.37)
    box(20,-14,H+4.53,2.09,4.94,1.2,glass,.37,t=1.12)
    box(20,-14,H+5.73,2.7,5.84,.25,pale,.43,deck)
    for i in range(-2,3):
        rod((18.95,-14+i,H+4.53),(18.82,-14+i,H+5.73),.072,ash,4)
    gallery(26,-24,H+10.82,14.53,32,1.57,False)
    box(26,-28,H+10.82,12.64,21.4,2.97,ash,.9)
    gallery(26,-27,H+13.83,15.8,25.94,1.63)
    box(26,-28,H+13.83,10.8,19.26,2.96,steel,1.17)
    gallery(26,-27,H+16.84,12.68,22.18,1.24)
    for s in sides:
        for j in range(9):
            box(26+s*5.44,-35.4+j*1.65,H+15.07,.14,1.2,.68,glass)
        for y in (-36,-33,-30,-27,-24):
            rod((26+s*6.3,y,H+12),(26+s*7.76,y,H+13.56),.11,shade,4)
        for y in (-35,-30,-24):
            box(26+s*4.28,y,H+16.84,1.5,2.51,1.22,ash,.2,shade)
            post(26+s*4.28,y,H+18,.069,3.63,black,4,.39)
    # Aft-facing flight-control windows below the projecting roof.
    for j in range(-3,4):
        x=26+j*1.23
        box(x,-37.68,H+14.91,1.12,.16,1.24,glass,dy=-.24)
        box(x,-37.93,H+16.16,1.22,.54,.1,pale)
    for i in range(3):
        bridge(25.37,-13.38-i*.42,H+10.82+i*3,14.83-i*.85,11.4-i*.76)
    gallery(25.37,-14.22,H+19.82,14.67,11.44,1.96)
    box(26,-23.4,H+16.84,7.82,11.57,2.25,ash,.78,deck)
    for s in sides:
        for j in range(5):
            post(25.37+s*5.83,-17+j*1.4,H+19.82,.11,1.36,shade,5)
            post(25.37+s*5.83,-17+j*1.4,H+21,.29,.48,pale,6)


def aft_tower(H):
    def corners(i):
        return ring(26,-51,H+i*3.5,4.8-.39*i,4.8-.39*i)
    for i,p in enumerate(corners(0)):
        rod(p,corners(6)[i],.24,steel,6,.69)
        for j in range(6):
            a,b=corners(j),corners(j+1)
            rod(a[i],a[i-1],.11,shade,4)
            rod(a[i],b[i-1],.095,shade,4)
            rod(a[i-1],b[i],.095,steel,4)
    post(26,-51,H,.49,21,shade)
    gallery(26,-51,H+21,7.4,7.4,.86)
    post(26,-51,H+21,.94,1.62,steel)
    # Curved open reflector, trussed back, feed horn on the forward boom.
    def dish(i,j):
        return (26+i*.49,-51+i*i*.018-j*.33+j*j*.13,H+24.45+j*.38)
    for i in range(-9,10,2):
        for j in (-4,0):
            rod(dish(i,j),dish(i,j+4),.053,shade,3)
    for j in range(-4,5,2):
        for i in range(-9,9,6):
            rod(dish(i,j),dish(i+6,j),.065 if abs(j)==4 else .044,steel,3)
    for s in sides:
        rod((26,-51,H+22.4),dish(s*8,0),.13,shade,4)
        rod(dish(s*6,-4),(26,-47,H+24.7),.094,shade,4)
    box(26,-47,H+24.56,.69,.49,.36,black)


def foremast(H):
    # Rectangular air search array in front of the signal mast.
    post(26,-18,H+19.81,.79,2.06,shade)
    box(26,-18,H+21.76,4.83,.64,4.97,shade)
    for s in sides:
        for i in range(8):
            box(26,-18+s*.36,H+22+i*.57,4.81,.13,.083,ash)
        for i in range(3):
            box(23.64+i*2.36,-18+s*.44,H+21.76,.085,.12,4.97,steel)
        rod((26,-18,H+20.62),(26+s*2,-18,H+21.87),.15,steel,5)
    y=-23.5
    post(26,y,H+19,.87,21.2,steel,10,.39)
    for s in sides:
        rod((26+s*3.5,y-3,H+19),(26,y,H+30),.25,shade,5)
        rod((26+s*4,-32,H+16.88),(26,y,H+39),.038,deck,3)
    for j,(h,w) in enumerate([(26,4.6),(33.52,9.35),(39.62,7.32)]):
        z=H+h
        box(26,y,z,2*w,.93,.34,shade)
        for s in sides:
            end=(26+s*w,y,z+.22)
            rod((26,y,z-3.38),end,.127,steel,4)
            rod((26,y,z+2.51),end,.054,deck,3)
            for i in range(1,6):
                x=26+s*w*i/5
                post(x,y,z+.33,.082,1.53+(i%2)*1.03,deck,4,.52)
                if i%2:
                    post(x,y,z+2.42,.155,.42,pale,5)
                if j==1:
                    rod((x,y,z),(26+s*5.5,y-2+i*.49,H+16.87),.033,deck,3)
        if j==0:
            for s in sides:
                post(26+s*3,y,z+.32,.32,1.12,ash)
                oval(26+s*3,y,z+1.86,.91,.91,1.01,pale,8)
    for s in sides:
        z=H+29.6+s*1.39
        box(26,y+s*2.37,z,2,5.2,.31,ash,.37,deck)
        rod((26,y,z-2.39),(26,y+s*4.53,z),.14,shade,4)
        post(26,y+s*4,z+.3,.34,.87,steel)
        box(26,y+s*4,z+1.15,4.98,.42,.4,white)
    post(26,y,H+40,.23,11.58,deck,6,.36)
    for h in (41,44,47,50):
        box(26,y,H+h,1.33,.27,.15,shade)
        post(26,y,H+h+.15,.21,.36,white,6)
    pin=(26,y-6,H+40.34)
    rod((26,y,H+38.91),pin,.11,steel,5)
    rod((26,y,H+43.1),pin,.046,deck,3)
    rod(pin,(26,y-6,H+17),.037,deck,3)
    return pin


def draw(H):
    shell(H)
    aft_tower(H)
    return foremast(H)
