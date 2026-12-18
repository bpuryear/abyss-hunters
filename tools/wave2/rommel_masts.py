"""D187 in September 1986. Stations and heights from USN 07134, widths from 07145."""
from slip import *
from adams_masts import spar, platform


def uptake(y,z,top,forward):
    # Raked casing, projecting lip and swept exhaust elbows. Leave the two
    # mouths recessed so the soot band also reads from above the ship.
    aft=y-1.6
    def section(h,w,d):
        return [(w*cos(i*tau/16),y-1.6*(h-z)/(top-z)+d*sin(i*tau/16),h)
                for i in range(16)]
    loft([section(z-.06,1.97,2.23),section(top-1.82,1.76,2.04)],ash)
    loft([section(top-1.83,1.81,2.09),section(top-1.62,1.81,2.09),
          section(top-.68,1.72,2.02)],black,ink)
    for h in (z+.25,top-3.47):
        w=1.97-.21*(h-z)/(top-z-1.82)
        join(section(h,w+.04,w+.31),section(h+.1,w+.04,w+.31),steel)
    for s in sides:
        x=s*.79
        def mouth(t,h,r,angle):
            return [(x+r*cos(a),aft+t+1.14*r*cos(angle)*sin(a),h+1.14*r*sin(angle)*sin(a))
                    for a in (j*tau/12 for j in range(12))]
        tube=[mouth(.32,top-1.31,.75,0),mouth(.12,top-.62,.76,.47),
              mouth(-.79,top-.57,.77,1.27),mouth(-1.78,top-.69,.79,1.62),
              mouth(-1.78,top-.69,.67,1.62),mouth(-1.15,top-.63,.65,1.52)]
        for i,(a,b) in enumerate(zip(tube,tube[1:])):
            join(a,b,('222a30',black,black,deck,ink)[i])
        add(tube[-1],'0c141b')
        rod((s*1.77,y+.95,z),(s*1.56,aft+.87,top-1.42),.105,steel,6)
        rod((s*1.55,aft+.87,top-1.53),(s*1.55,aft+.87,top-.95),.13,black)
        # Separate maintenance ledges aft of the uptakes.
        h=top-1.65
        spar((s*.83,aft-1.38,h-1.4),(s*.83,aft-2.98,h),.1,shade)
    box(0,aft-2.22,h-.14,2.52,1.81,.14,shade,.31,deck)
    rail((-1.06,aft-3.04,h),(1.06,aft-3.04,h),.83)
    if forward:
        for s in sides:
            spar((s*.93,aft-.28,top-.92),(s*.93,aft-.28,top+.87),.055)
        for k in sides:
            rail((-.93,aft-.28+k*.74,top+.87),(.93,aft-.28+k*.74,top+.87),.83)
        box(0,aft-.28,top+.72,2.14,1.7,.16,black)
    else:
        # The after radar is carried over the casing, below the signal yard.
        for s in sides:
            rod((s*1.39,aft+1.11,top-1.57),(s*1.28,aft+.87,top+.51),.125,black)
        platform(aft+.39,top+.54,3.21,2.28)


def yard(y,z,r,drop=.85):
    box(0,y,z-.21,2*r,.42,.24,black)
    for s in sides:
        spar((0,y,z-1.93),(s*r*.53,y,z-.16),.114)
        spar((s*.56,y,z-drop),(s*r*.98,y,z-drop),.062)
        for i in range(1,7):
            x=s*i*r*.163
            spar((x,y,z-drop),(x,y,z),.054)
            if i in (2,5,6):
                post(x,y,z,.065,.6+i*.1,black,4,.47)
        post(s*r*.98,y,z+1.14,.107,.2,pale,5)


def planar():
    # Shallow rectangular panel with the top edge leaning toward the bow.
    post(0,-10.1,19.12,.58,1.88,black,9,.83)
    post(0,-10.1,20.67,.73,.28,deck,10)
    def p(x,h,d=0):
        return (x,-10.95+.37*h-d,20.91+h)
    loft([[p(x,h,d) for x,h in ((-1.98,0),(1.98,0),(1.98,2.88),(-1.98,2.88))]
          for d in (-.63,0)],black)
    for i in range(12):
        h=.04+i*.234
        for x in (-1.93,.04):
            add([p(a,b,.012) for a,b in ((x,h),(x+1.89,h),(x+1.89,h+.196),(x,h+.196))],'34434d')
    for h in (0,1.42,2.83):
        spar(p(-1.87,h,-.65),p(1.87,h,-.65),.089,deck)
    for x in (-1.87,0,1.87):
        spar(p(x,0,-.64),p(x,2.88,-.64),.097,deck)
        spar(p(x,0,-1.6),p(x,2.88,-.64),.112)
        for i in range(3):
            spar(p(x,i*.91,-1.6+i*.31),p(x,i*.91,-.61),.083)
        spar((0,-10.1,20.47),p(x,.11,-.69),.128)
    spar(p(-1.95,0,-1.59),p(1.95,0,-1.59),.13)


def climb(a,b):
    a,b=V(a),V(b)
    count=ceil((a-b).length/.39)
    u=V((.24,0,0))
    for s in sides:
        spar(a+s*u,b+s*u,.051,deck)
    for i in range(count):
        v=a.lerp(b,i/count)
        spar(v-u,v+u,.042,shade)
        if i%4==1:
            for s in sides:
                spar(v+s*u,v+s*u-V((0,.42,0)),.057,deck)


def after_mast():
    y=-7.35
    climb((0,y+.38,8),(0,y+.29,30.42))
    post(0,y,8,.32,10.66,steel,8,.91)
    post(0,y,18.66,.29,11.91,black,8,.69)
    for s in sides:
        spar((s*1.28,-9.23,19.11),(0,y,22.5),.13)
        spar((s*1.28,-9.23,19.11),(0,y,19.11),.11)
    yard(y,24.78,5.58)
    platform(y-.56,30.47,2.3,2.46)
    spar((0,y,28.85),(0,y-1.57,30.39),.112)
    spar((0,y-1.41,30.56),(0,-19.6,31.44),.052,shade)
    post(0,y+.39,30.47,.084,2.06,deck,5)
    for axis in ((1,0),(0,1)):
        def loop(i):
            a=i*tau/12
            return (.57*axis[0]*cos(a),y+.39+.57*axis[1]*cos(a),32.13+.57*sin(a))
        for i in range(12):
            spar(loop(i),loop(i+1),.038,deck)
    planar()


def reflector():
    # Open basket on the tripod, with the feed above the ribbed reflector.
    post(0,14.82,27.26,.63,1.44,black,9,.79)
    def p(i,j,d=0):
        u=i/5
        return (2.61*u,14.79+.147*(j-2)**2-.14*j+.29*u*u+d,
                28.61+.55*j+.49*u*u)
    for i in range(-5,6):
        for j in range(4):
            spar(p(i,j),p(i,j+1),.067)
            if i<5:
                spar(p(i,j),p(i+1,j+1),.037,deck)
        if i%2==0:
            for j in (0,4):
                spar(p(i,j),p(i,2,-.51),.064)
    for j in range(5):
        for i in range(-5,5):
            spar(p(i,j),p(i+1,j),.073 if j in (0,4) else .048)
    for s in sides:
        spar((0,14.82,28.19),p(s*4,0),.13)
        spar((0,14.82,28.19),p(s*4,2,-.51),.105)
        spar(p(s*3,4),p(s*2,4,1.62),.093)
        spar(p(s*4,0),p(s*2,4,1.62),.059)
    rod(p(-2,4,1.62),p(2,4,1.62),.152,deck,6)


def tripod():
    foot=V((0,16,14))
    head=V((0,14.76,27.34))
    climb((0,16.77,14),(0,15.36,27.24))
    rod(foot,foot.lerp(head,.45),.68,steel,10,.93)
    rod(foot.lerp(head,.45),head,.64,black,10,.81)
    for s in sides:
        a=V((s*3,12,14))
        post(*a,.4,.27,shade)
        rod(a,a.lerp(head,.45),.236,steel,7)
        rod(a.lerp(head,.45),head,.236,black,7,.77)
        for t in (.18,.45,.76):
            spar(a.lerp(head,t),foot.lerp(head,t),.131,steel if t<.5 else black)
            spar(a.lerp(head,t),foot.lerp(head,t-.16),.101,steel if t<.5 else black)
        # Two sets of signal halyards fan out from the deck.
        for i in range(3):
            spar((s*(3.72-i*.31),14,14),(s*(5.63-i*.69),15,26.89),.031,shade)
    for z,w,y in ((21.21,4.78,16.14),(24.03,4.65,14.86),(27.28,3.21,14.82)):
        platform(y,z,w,2.92)
        for s in sides:
            for k in sides:
                spar((0,15.46,z-1.68),(s*(w/2-.29),y+k,z-.2),.103)
    yard(15,26.97,5.91)
    yard(14.53,24.09,6.41,1.04)
    for s in sides:
        post(s*1.82,15.26,24.03,.31,1.23,black)
        post(s*1.82,15.26,25.22,.45,.35,shade)
    # Forward extension and two small horizontal scanners.
    for y,z,w in ((17.82,21.21,3.15),(17.02,24.03,2.61)):
        box(0,y-.58,z-.2,1.93,2.64,.2,black)
        spar((0,15.44,z-1.91),(0,y+.41,z-.14),.116)
        post(0,y,z,.25,1.25,black)
        box(0,y,z+1.24,w,.66,.48,shade,.16,deck)
        box(0,y+.34,z+1.25,w-.32,.05,.37,ash)
    reflector()


def topmast():
    # Offset post behind the rotating basket. Its braced galleries reach
    # forward to the tripod at two levels.
    y=10.43
    climb((0,11.27,24),(0,10.79,35.2))
    rod((0,10.85,23.76),(0,y,35.36),.37,black,8,.77)
    for z in (24.03,26.97):
        box(0,12.14,z-.19,1.64,4.84,.19,black)
        for s in sides:
            spar((s*.26,15.33,z-2.82),(s*.6,10.38,z-.11),.139)
            rail((s*.75,9.85,z),(s*.75,13.61,z),.79)
    for s in sides:
        spar((s*.61,14.63,24),(s*.26,y,28.83),.14)
        spar((s*.61,14.63,26.87),(s*.26,y,32.45),.117)
        spar((s*.61,11.94,26.87),(s*.26,y,35.22),.099)
    yard(y,32.56,4.16,.61)
    box(0,y+1.97,32.36,1.43,5.48,.2,black,.21)
    spar((0,y,30.43),(0,y+4.44,32.41),.104)
    post(0,y+4.21,32.56,.16,1.14,deck,5,.4)
    platform(y,35.21,2.92,2.84)
    post(0,y,35.21,.84,.68,black,10)
    oval(0,y,35.86,.84,.84,.93,black)
    # Large horizontal hoop with a smaller concentric ring and spokes.
    def p(i,r):
        return (r*cos(i*tau/24),y+r*sin(i*tau/24),35.07)
    for i in range(24):
        for r in (3.24,4.14):
            spar(p(i,r),p(i+1,r),.063)
        if i%2==0:
            spar(p(i,4.14),p(i,1),.062)
            spar((0,y,33.65),p(i,4.14),.052)
    pole=8.51
    box(0,8.94,35.04,1.54,2.19,.17,black)
    rod((0,pole,35.17),(0,pole,42.82),.17,black,7,.52)
    for s in sides:
        spar((s*.62,9.66,35.19),(0,pole,38.43),.099)
        spar((s*.73,8.1,35.21),(s*1.23,7.33,37.11),.042)
    for z in (36.71,38.44,39.89,41.29):
        post(0,pole,z,.27,.21,deck,6)
        spar((-.47,pole,z+.1),(.47,pole,z+.1),.07)
    post(0,pole,42.39,.156,.82,black,6)
    pin=(0,5.6,34.5)
    rod((0,y,34.65),pin,.091,deck)
    spar(pin,(0,pole,36.08),.033,shade)
    spar(pin,(0,5.6,32.11),.04,shade)
    spar((0,5.6,32.11),(0,y,26.83),.038,shade)
    return pin


def rig():
    uptake(12,10.6,19.9,True)
    uptake(-9,8,18.6,False)
    after_mast()
    tripod()
    return topmast()
