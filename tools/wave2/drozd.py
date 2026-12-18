"""Project 1134 Vice-Admiral Drozd. Layout from the two 1986 USN views."""
from slip import *
from kashin import bomb_thrower, casing, oxide
from frigate_pair import door, vents
from grisha import rbu
from cg47 import lifering


def yatagan(y,z,d):
    # Crossed aerials and the two pairs of horns on the Volna director.
    post(0,y,z,2.35,.32,shade,14)
    post(0,y,z+.32,1.26,1.82,steel,10,.69)
    post(0,y,z+2.14,1.23,.22,black,12)
    post(0,y,z+2.36,.63,1.83,ash)
    for s in sides:
        for h,x in [(3.3,1.68),(4.51,.93)]:
            rod((0,y,z+h-.46),(x*s,y,z+h),.23,steel)
            a=V((s*x,y,z+h))
            b=V((0,d,.18))
            for i,j,r,t,c in [(-1,.32,.47,1.15,ash),(.32,.79,.55,.24,ink),
                              (-1.09,-1,.39,1,shade)]:
                rod(a+b*i,a+b*j,r,c,9,t)
            rod(a-b*.65-V((0,0,.16)),a-b*1.19+V((0,0,.87)),.12,deck)
            rod(a-b*1.18+V((0,0,.84)),a-b*.41+V((0,0,.84)),.34,shade,8,.41)
    rod((-1.77,y,z+3.45),(1.77,y,z+3.45),.36,deck)


def aviation(z):
    # Split sliding doors, side tracks and a raised central crown.
    box(0,-50,z,8.7,14,5.93,steel,.49,oxide)
    box(0,-50,z+5.93,8.94,14.12,.2,pale,.46,deck)
    box(0,-50,z+6.13,6.19,14,.22,steel,.28,shade)
    box(0,-57.04,z,7.43,.2,5.93,ink)
    y=-68
    box(0,y,z,12.38,16.2,.12,shade,1.11,'744537')
    h=z+.15
    circle(0,y,h,4.79,.21,white)
    circle(0,y,h,1.2,.14,white)
    for s in sides:
        box(s*1.8,-57.18,z+.13,3.51,.19,5.72,ash)
        for j in range(4):
            box(s*(.29+j*.94),-57.3,z+.14,.067,.09,5.69,steel)
        for i in (.31,5.44):
            box(s*1.81,-57.31,z+i,3.45,.12,.12,pale)
        # Two conspicuous door rings in the March 1986 stern photograph.
        for i in range(16):
            def arc(j):
                t=j*pi/8
                return (s*1.88+.57*cos(t),-57.45,z+3.13+.57*sin(t))
            rod(arc(i),arc(i+1),.114,white if i%4 else shade,5)
        for x in (1.59,2.64):
            box(s*x,-50,z+6.35,.124,13.89,.092,pale)
        for j in range(3):
            roof_y=-53.7+j*3.73
            box(s*3.83,roof_y,z+6.13,.78,1.98,.26,ash,.12,steel)
            box(s*3.95,roof_y,z+5.41,1.65,1.92,.17,shade)
            rod((s*4.22,roof_y,z+4.17),(s*4.74,roof_y,z+5.48),.11,steel,4)
        lifering(s*4.36,-54,z+1.39,s)
        for i in range(5):
            box(s*4.37,-56+i*2.91,z+2.43,.19,.16,3.48,ash)
        for i in (2.52,5.67):
            box(s*4.44,-50,z+i,.2,13.29,.19,shade)
        rail((s*4.33,-56.33,z+6.13),(s*4.33,-43.65,z+6.13),.73)
        door(s*4.36,-55.63,z,s)
        stripe(s*1.44,y,h,s*5.93,y,.18,white)
        stripe(0,y+s*1.44,h,0,y+s*7.81,.18,white)
        stripe(s*5.72,y-7,h,s*5.72,y+7,.15,gold)
        stripe(s*1.22,y+5.86,h,0,y+7.69,.2,white)
        for j in range(7):
            post(s*5.99,y-6+j*2,z+.12,.116,.14,white,6)
        for x in (1.29,2.68):
            stripe(s*x,-59.94,z+.026,s*x,-57.23,.11,deck)
        # Projecting mortar gallery.
        box(s*5.79,-46,z,3.04,5,2.36,steel,.54)
        box(s*5.79,-46,z+2.36,3.19,5,.19,pale,.49,oxide)
        bomb_thrower(s*5.95,-46,z+2.55)
        box(s*5.71,-55,z,1.71,2.86,.66,steel,.29,deck)
        for j in (-.71,.71):
            post(s*5.71,-55+j,z+.66,.48,.21,pale)


def cheek(s,z):
    # Fixed paired P-35 tubes with dark closures and reinforcing bands.
    for x in (4.73,6.77):
        a=V((s*x,18,z+1.31))
        b=V((0,.962,.272))
        rod(a,a+b*12.14,.98,steel,12)
        for i in (.06,2.7,5.09,8.3,11.84):
            rod(a+b*i,a+b*(i+.19),1.036,pale,12)
        for i,j,r,c in [(-.12,0,.87,deck),(12.14,12.29,.94,black),(12.29,12.33,.77,shade)]:
            rod(a+b*i,a+b*j,r,c,12)
        rod(a+b*12.33-V((.66,0,0)),a+b*12.33+V((.66,0,0)),.072,ash)
    for y in (19.6,25.7):
        box(s*5.64,y,z,3.94,.97,.74+(y-18)*.28,shade)
        rod((s*7.45,y,z),(s*7.91,y+1.13,z+2.06+(y-18)*.28),.26,ash,4)


def conning(h):
    casing(h,11,30,7.36)
    z=h+2.55
    box(0,19.9,z,7.32,13.28,2.52,steel,1.02)
    box(0,19.9,z+2.52,12.93,11.91,.23,pale,1.32,oxide)
    k=z+2.75
    rows=[ring(0,20.13+d,k+i,w,l,1.34) for i,d,w,l in
          [(0,0,8,9.35),(1.21,0,8,9.35),(2.19,.19,8.49,9.84),(2.43,.19,8.49,9.84)]]
    for a,b,c in zip(rows,rows[1:],(ash,glass,pale)):
        join(a,b,c)
    add(rows[-1],oxide)
    for i in range(8):
        n=ceil((V(rows[1][i])-V(rows[1][i-1])).length/1.06)
        for j in range(n):
            rod(*[V(r[i]).lerp(V(r[i-1]),j/n) for r in rows[1:3]],.074,pale,4)
    yatagan(20.51,k+2.43,1)
    for s in sides:
        cheek(s,h)
        for y in (15,17,19.5,21.5,23.5):
            rod((s*3.61,y,z+1.69),(s*3.77,y,z+1.69),.19,ink,8)
        for y in (15.7,19.41,23.87):
            rod((s*3.55,y,z+.51),(s*6.34,y,k-.15),.163,shade,4)
        box(s*6.37,19.9,k,.18,9.37,1.12,ash)
        box(s*6.37,19.9,k+1.12,.24,9.37,.12,pale)
        box(s*4.41,25.68,k,1.47,.21,1.23,steel)
        rod((s*5.07,25.68,k+.58),(s*6.39,24.42,k+.58),.59,ash,4)
        lifering(s*6.47,19.5,k+.63,s)
        rail((s*4.18,16.89,k+2.43),(s*4.18,23.77,k+2.43))
        post(s*3.21,16.21,k+2.43,.091,4.9,deck,5,.23)
        for y in (16.56,22.92):
            x=s*5.42
            post(x,y,k,.17,1.46,steel)
            rod((x,y-.47,k+1.62),(x,y+.47,k+1.62),.43,shade,9)
            rod((x,y+.47,k+1.62),(x,y+.51,k+1.62),.37,'ffecbd',9)
        box(s*6.56,23.71,k+.76,.41,1,.42,ink)
        post(s*6.69,23.71,k+1.18,.17,.26,orange if s<0 else '4abd80')


def waist(s,z):
    # Quintuple torpedo bank below the boat boom.
    x=s*6.21
    post(x,-10.3,z,1.71,.58,shade,10)
    for i in range(-2,3):
        a=x+i*.72
        rod((a,-14.47,z+.91),(a,-6.13,z+.91),.341,steel,8)
        for y in (-14.57,-11.61,-8.66,-6.33):
            rod((a,y,z+.91),(a,y+.21,z+.91),.37,pale,7)
        rod((a,-14.57,z+.91),(a,-14.68,z+.91),.29,deck,7)
    box(x,-10.31,z+1.26,1.33,1.69,.64,ash,.19,deck)
    # Cantilevered saddle for the derrick heel above the boat's stern.
    box(s*5,-3.44,z+2.32,2.93,1.67,.23,ash,.21,deck)
    for y in (-4.06,-2.85):
        rod((s*4.22,y,z+.47),(s*6.28,y,z+2.33),.16,steel,4)
    for y in (-2,3.47):
        box(x,y,z,1.91,.36,.77,shade)
    box(x,1.16,z+.51,1.88,6.79,1.08,'405659',.89,deck,t=1.18)
    box(x,1.16,z+1.59,2.31,8.11,.15,pale,1,deck)
    if s==1:
        box(x,1.31,z+1.74,1.79,4.31,.67,ash,.34)
        box(x,1.31,z+2.41,1.76,4.26,.45,glass,.33)
        box(x,1.31,z+2.86,1.99,4.53,.14,white,.34)
    else:
        for j in range(6):
            box(x,j*1.12-2,z+1.74,2,.36,.1,'ab7655')
    # AK-630 on the forward sponson.
    box(x,10.21,z,3.47,5.52,2.36,steel,.46)
    box(x,10.21,z+2.36,3.65,5.65,.19,pale,.57,oxide)
    for y in (8.46,10.21,11.96):
        rod((s*7.19,y,z-1.57),(s*7.83,y,z+.06),.16,shade,4)
    # Projecting lip above the braces, open aft to the inboard ladder.
    h=z+2.55
    circle(x,10.21,h+.008,1.23,.115,'733f32')
    circle(x,10.21,h+.009,1.38,.036,'b38365')
    edge=[(6.34,7.48),(7.42,7.48),(7.944,8.01),(7.944,9.46),
          (7.944,10.96),(7.944,12.41),(7.42,12.94),(6.34,12.94)]
    points=[V((s*u,v,h)) for u,v in edge]
    for a in points:
        post(*a,.055,.1,shade,5)
        post(*a,.029,.72,ash,5)
    for a,b in zip(points,points[1:]):
        for height,r,color in [(.055,.059,steel),(.36,.016,ash),(.71,.024,pale)]:
            up=V((0,0,height))
            rod(a+up,b+up,r,color,4)
    # Deck edge web and scuppers beneath the projecting cap.
    box(s*7.96,10.21,h-.26,.075,4.36,.074,shade)
    for y in (8.46,9.32,10.21,11.1,11.96):
        box(s*8.036,y,h-.15,.016,.204,.067,deck,.006)
    # Open 45 mm mounting.
    post(x,15,z,.56,.17,deck)
    post(x,15,z+.17,.31,1,steel,7,.62)
    box(x,15,z+1.17,.91,.48,.48,ash)
    rod((x,15,z+1.41),(x+s*1.96,15,z+1.99),.094,deck,7,.68)


def draw(z):
    from kresta_masts import pair
    aviation(z)
    for a,b,w in [(-43,-15,14.93),(-15,-5.6,8.34),(-5.6,34,14.48),(34,52,10.52)]:
        casing(z,a,b,w)
    h=z+2.55
    conning(h)
    casing(h,-12,11,8.59)
    casing(h,-32,-23,10.57)
    casing(h,-23,-12,7.26)
    k=h+2.55
    casing(k,-30.74,-23.41,7.65)
    yatagan(-26.95,k+2.55,-1)
    for s in sides:
        waist(s,h)
        rbu(s*3.44,36,h)
        for a,b,x in [(-42,-22.15,7.46),(-17.85,-15.05,7.46),(-4.6,33,7.24),(35,51,5.26)]:
            door(x*s,a+1.11,z,s)
            door(x*s,b-1.14,z,s)
            if b-a>4:vents(x*s,a+3.3,z+.95,s,2.02)
            rail((x*s,a,h),(x*s,b,h),.82)
        for y in (-30,-26,-22,-19,1.5,5,8.5,12):
            vents(s*(7.47 if y<0 else 7.25),y,z+.78,s,2.6)
        for y in range(16,31,2):
            rod((s*7.19,y,z+1.67),(s*7.35,y,z+1.67),.186,ink,7)
        for y in (-30,-26):
            vents(s*5.29,y,h+.87,s,2.46)
            box(s*4.13,y,k,1.31,2.53,1.62,pale,.16,steel,dy=.39)
        rail((s*5.28,-31,k),(s*5.28,-24,k))
        rail((s*3.8,-30,k+2.55),(s*3.8,-24,k+2.55))
        for y in (-33.24,-32.15,-31.06,5.51,6.59):
            x=s*6.72
            box(x,y,h,1.31,.71,.54,shade)
            for a,b,r,c in [(-.91,.91,.39,white),(-.62,-.51,.41,deck),(.51,.62,.41,deck)]:
                rod((x+a,y,h+.91),(x+b,y,h+.91),r,c,7)
        post(s*6,-20,h,1.73,.22,shade,16)
        for y in (-40,23):
            lifering(s*(7.47 if y<0 else 7.25),y,z+1.29,s)
    for y in (-38,46):
        post(0,y,h,2.55,.22,shade,20)
    pin=pair('kresta1',(6,k),(-7,k))
    return pin,[('volna',0,46,h+.22,0,1),('volna',0,-38,h+.22,0,-1),
                ('ak725',-6,-20,h+.22,-1,0),('ak725',6,-20,h+.22,1,0)]+[
                ('CloseIn',s*6.21,10.21,k,s,0) for s in sides]
