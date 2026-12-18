"""Project 1144. Combined mast and uptake, MR-800 pair on separate towers."""
from slip import *
from kashin_masts import fence, spar, soot, up


def gallery(x,y,z,w,l,k=.56):
    box(x,y,z-.27,w,l,.27,ash,k,'814f43')
    points=[]
    edge=ring(x,y,z,w-.12,l-.12,k)
    for i,q in enumerate(edge):
        p=V(edge[i-1])
        n=ceil((V(q)-p).length/3.6)
        points.extend(p.lerp(V(q),j/n) for j in range(n))
    fence(points,steel)


def receiver(x,y,z,r):
    post(x,y,z,r*.69,.52,shade)
    post(x,y,z+.52,r,.24,deck,10)
    post(x,y,z+.76,r,1.14,'827a71',10,.94)
    post(x,y,z+1.9,r*.96,.22,pale,10,.81)


def yard(y,z,w):
    for s in sides:
        tip=V((s*w,y,z))
        for d in sides:
            a=V((s*3,y+d*.89,z))
            b=tip+V((0,d*.3,0))
            spar(a,b,.135,steel)
            spar((s*3,y+d*.89,z-2.2),a.lerp(b,.81),.125,shade)
            for j in range(6):
                p=a.lerp(b,j/5)
                spar(p,p+.89*up,.05,ash)
                if j:
                    spar(a.lerp(b,(j-1)/5)+.89*up,p+.89*up,.04,ash)
        spar((s*2.83,y,z+2.12),tip,.048,shade)
        spar(tip-.99*up,tip+2.1*up,.074,deck)
        for i in (0,1):
            post(s*(w-i*1.3),y,z+.15,.19,.47,black,6)
        post(s*w,y,z+2.08,.119,.3,pale,6)


def uptake():
    # Flared shoulders below the paired blackened exhaust openings.
    sections=[ring(0,y,z,w,l,k) for y,z,w,l,k in (
        (-1,16,13.2,16,1.7),(.34,29.2,10.6,12.6,1.16),
        (-1,32.3,11.72,15,1.9),(-.24,36.65,10.6,12.1,1.68))]
    for a,b,c in zip(sections,sections[1:],(steel,ash,steel)):
        join(a,b,c)
    box(0,-.24,36.65,10.86,12.35,.37,shade,1.7,soot)
    for s in sides:
        x=2.38*s
        box(x,-.81,37,4.06,8.91,.51,deck,1.23,black)
        box(x,-.81,37.51,3.47,8.29,.07,'141c24',1)
        for i in range(6):
            box(x,-3.94+i*1.27,37.58,3.6,.1,.12,shade)
        for i in range(2):
            z=18.1+4.1*i
            x=s*(6.42-.41*i)
            box(x,-2,z,.57,5.13,2.65,shade)
            for j in range(8):
                box(x+s*.31,-2,z+j*.34,.2,5.23,.11,ash)
        # Dark intake bank cut into the upper housing.
        for i in range(3):
            x=s*(5.81-.14*i)
            box(x,-3.54,32.4+i*.81,.24,3.85,.79,black)
            for j in range(3):
                box(x+s*.14,-3.54,32.42+i*.81+.26*j,.12,3.9,.075,shade)


def tower(y,fore):
    z=31 if fore else 25.8
    w=14 if fore else 12
    box(0,y,16,w,15,z-16,steel,1.74,deck,0,.66)
    gallery(0,y,z,w*.82,12.3,1.74)
    yard(y+2.2,z,14.1 if fore else 12)
    for s in sides:
        # Stagger the receivers with the inward slope of the tower.
        for i in range(4 if fore else 2):
            h=16.4+i*3.46
            x=s*(w*.5*(1-.34*(h-16)/(z-16))+1.19)
            a=y-1.7+(i%2)*1.36
            if not i%2:
                gallery(x,a,h,3.8,5.52)
            else:
                box(x,a,h-.33,3.64,3.96,.33,shade,.53,deck)
            for d in sides:
                spar((x+s*1.27,a+d,h-.29),(x-s*1.5,a+d,max(16,h-2.1)),.159,shade)
            receiver(x,a,h,1.08)
        x=s*(w*.43)
        box(x,y+2,z-.31,4.8,4.65,.31,steel,.84,deck)
        receiver(x+s*.86,y+2,z,.92)
        spar((x+s*2,y+2,z),(x+s*2,y+2,z+4.3),.079,shade)
        spar((x+s*2,y+2,z+3.4),(x+s*2,y+2,z+5.41),.049,black)
    # Conical upper stage with a projecting signal deck and two nav bars.
    h=6.8 if fore else 3.9
    post(0,y,z,4.1,h,ash,16,.55)
    gallery(0,y,z+h,13.7,6.65,1.55)
    for s in sides:
        for d in sides:
            spar((s*2.8,y+d,z+1),(s*6.2,y+d,z+h-.27),.22,shade)
        receiver(5.12*s,y,z+h,1)
        post(s*5.12,y,z+h+2.12,.17,.47,deck)
        box(s*5.12,y,z+h+2.59,3,.44,.22,steel)
        spar((s*9.3,y+2.2,z),(s*5,y,z+h-.24),.037,shade)
        spar((s*10.8,y+2.2,z),(s*(w*.5+1.7),y,16.4),.043,shade)
    post(0,y,z+h,2.29,2.51,steel,16,.72)
    post(0,y,z+h+2.51,1.69,.39,deck,16)


def reflector(y,z,angle,w,h,n,m):
    # Clipped corners, a pitched parabolic grid and a triangulated back frame.
    o=V((0,y,z))
    f=V((sin(angle),cos(angle),0))
    u=f.cross(up)
    centre=o+up*(h+1.12)
    def point(i,j):
        a=i/n
        b=j/m*min(1,1.71-1.18*abs(a))
        return centre+w*a*u+h*b*up+f*(1.33+h*(.27*a*a+.09*b*b-.31*b))
    post(0,y,z,1.63,.23,black,14)
    post(0,y,z+.23,1.51,h+2.32,shade,12,.52)
    for i in range(-n,n+1):
        for j in range(-m,m+1):
            p=point(i,j)
            if i>-n:
                spar(point(i-1,j),p,.114 if abs(j)==m else .058,deck)
            if j>-m:
                spar(point(i,j-1),p,.095 if not i%3 else .057,soot)
            if not i%3 and not j%2:
                q=p-.68*f
                spar(p,q,.092,steel)
                if j>-m:
                    spar(q,point(i,j-2)-.68*f,.107,shade)
                    spar(q,point(i,j-2),.083,deck)
                if i>-n:
                    spar(q,point(i-3,j)-.68*f,.091,shade)
    feed=centre+f*(2.27+h*.74)+.65*up
    for s in sides:
        for j in (-m,0,m):
            spar(centre+up*j*.3,point(s*n*.67,j)-.68*f,.165,deck)
        for j in (-m*.66,m*.66):
            spar(point(s*n,j),feed,.093,shade)
        spar(centre+s*.56*u,centre-3.13*f-1.78*up,.17,shade)
        spar(centre-2.76*up,centre-3.13*f-1.78*up,.19,soot)
    rod(centre-3.79*f-1.78*up,centre-2.46*f-1.78*up,.98,deck,10)
    rod(feed-.57*f,feed+.26*f,.49,steel,8)
    spar(centre,centre+(h+1.83)*up,.106,black)
    post(0,y,z+2*h+2.86,.188,.35,orange,6)


def draw():
    uptake()
    tower(-40,False)
    tower(12,True)
    reflector(-40,32.6,2.46,4.86,3,6,4)
    return dict(base=[0,40.7,-12],turns=-1)


def array():
    # Append the rotating group only after the final weapon bearing.
    reflector(12,40.7,-.41,7.1,4.42,9,6)
