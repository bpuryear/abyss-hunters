"""Kiev 051. January 1987 aerial, with elevations inferred from adjacent years."""
from slip import *
from kashin_masts import spar, fence, up, soot


def terrace(x,y,z,w,l,k=1):
    box(x,y,z-.32,w,l,.32,pale,k,'754e44')
    edge=ring(x,y,z,w-.12,l-.12,k)
    points=[]
    for i,b in enumerate(edge):
        a=V(edge[i-1])
        n=ceil((a-V(b)).length/3.4)
        points.extend(a.lerp(V(b),j/n) for j in range(n))
    fence(points,steel)


def pilot(x,y,z,w,l):
    # Glazing and vertical frames follow the outward cant around both wings.
    box(x,y,z,w,l,1.36,steel,1.6)
    a=ring(x,y,z+1.36,w,l,1.6)
    b=ring(x,y,z+2.6,w+.82,l+.82,1.86)
    join(a,b,glass)
    for i in range(8):
        p,q=V(a[i-1]),V(b[i-1])
        n=round((V(a[i])-p).length/1.34)
        for j in range(n):
            spar(p.lerp(V(a[i]),j/n),q.lerp(V(b[i]),j/n),.107,ash)
    box(x,y,z+2.6,w+1.31,l+1.31,.4,pale,2,deck)


def array(y,z,angle,w,h,n,m):
    # Bowed reflector with a rear space frame and forward feed.
    o=V((8,y,z))
    f=V((sin(angle),cos(angle),0))
    u=f.cross(up)
    def point(i,j):
        a,b=i/n,j/m
        v=b*min(1,1.58-.93*abs(a))
        return o+w*a*u+h*v*up+f*(1.45+1.67*a*a+.65*v*v-1.21*v)
    post(8,y,z-h-2,1.36,.16,soot,12)
    post(8,y,z-h-1.84,1.32,h+2.84,soot,10,.46)
    for i in range(-n,n+1):
        for j in range(-m,m+1):
            p=point(i,j)
            if i>-n:
                spar(point(i-1,j),p,.092 if j%3==0 else .056,shade)
            if j>-m:
                spar(point(i,j-1),p,.093 if i%4==0 else .055,deck)
            if not i%4 and not j%2:
                q=p-.77*f
                spar(p,q,.08,deck)
                if j>-m:
                    spar(q,point(i,j-2)-.77*f,.102,deck)
                    spar(q,point(i,j-2),.067,shade)
    for s in sides:
        for j in (-m,0,m):
            spar(o+up*j*.38,point(s*n*.6,j),.146,soot)
        spar(point(s*n,0),o+5.6*f+up,.083,deck)
        spar(o+u*s*.55,o-3.5*f-2*up,.143,black)
        spar(o-3*up,o-3.5*f-2*up,.136,black)
    rod(o-4*f-2*up,o-3*f-2*up,.91,deck,8)
    rod(o+5.3*f+up,o+6*f+up,.36,shade,7)


def director(y,z,d):
    post(8,y,z,1.67,2.1,shade,12,.75)
    box(8,y,z+2,3,2.7,2,steel,.44,deck)
    for s in sides:
        x=8+s*1.9
        o=V((x,y+d,z+3.7))
        rod((8,y,z+3),o,.42,shade,7)
        axis=V((0,d,.36)).normalized()
        v=V((0,-d*.36,1)).normalized()
        def rim(r):
            return [o+axis*(.36*r*r)+1.5*r*(v*sin(i*pi/8)+V((cos(i*pi/8),0,0)))
                    for i in range(16)]
        for a,b in zip(rim(.53),rim(1)):
            spar(o,a,.064,shade)
            spar(a,b,.062,deck)
        for r in (.53,1):
            edge=rim(r)
            for i,b in enumerate(edge):
                spar(edge[i-1],b,.07,shade)
        rod(o,o+axis*1.22,.134,black,6)
        rod(o+axis*1.12,o+axis*1.42,.34,pale,7)


def draw(H):
    box(8,-2,H,13,79,3,steel,2,deck)
    box(8,-1,H+3,13,70,3.5,steel,1,deck)
    terrace(8,-1,H+6.5,15,71)
    for s in sides:
        x=8+6.5*s
        for i in range(31):
            y=-33+2.17*i
            if i%5:
                box(x,y,H+4.44,.12,.54,.68,ink)
            else:
                box(x,y,H+.08,.22,1.34,2.32,shade)
                box(x+.12*s,y,H+.19,.12,1.14,2.11,ash)
                box(x+.2*s,y,H+1.51,.09,.43,.46,glass)
                box(x,y+1,H+.1,.28,.56,.83,orange)
            if i%3==1:
                spar((x,y,H),(x,y,H+6.2),.16,ash)
                spar((x,y,H+5),(x+s*.87,y,H+6.24),.13,shade)
    box(8,-1,H+6.5,12,56,3.4,ash,1,deck)
    pilot(8,23,H+9.9,14.9,12)
    pilot(6,-24,H+9.9,13.5,10)
    box(8,7,H+9.9,11.8,22,9,steel,1.36,deck)
    pilot(8,15,H+12.9,15,8)
    pilot(8,14,H+15.9,12,8)
    terrace(8,7,H+19,13,24)
    # Uptake casing, louvres and paired rows of flues.
    box(8,-11,H+9.9,12,15,9.5,ash,1.2,deck,-.8,.88)
    box(8,-11.8,H+19.4,11,13.6,3.5,soot,1.3,black,-.4,.94)
    for s in sides:
        for i in range(3):
            post(8+2.21*s,-16+3.8*i,H+22.85,1.82,.66,deck,12)
            post(8+2.21*s,-16+3.8*i,H+23.51,1.56,.05,ink,12)
        for i in range(2):
            z=H+11.2+4.45*i
            x=8+s*(5.92-.34*i)
            box(x,-11,z,.48,9,2.16,deck)
            for j in range(6):
                box(x+.25*s,-11,z+j*.36,.19,9,.12,steel)
        for j in range(4):
            z=H+8+3.1*j
            x=8+s*7
            terrace(x,4,z,3.72,4,.67)
            post(x,4,z,.79,.72,shade)
            oval(x,4,z+1.72,1.15,1.15,1.28,pale)
        for y,z in ((30,6.5),(-22,12.9),(23,12.9)):
            x=8+5*s
            post(x,y,H+z,1.27,1.64,shade,10,.73)
            oval(x,y,H+z+2.64,1.29,1.29,1.64,ash)
        spar((8+s*6,26,H+12.9),(8+s*8,26,H+22),.068,black)
    director(24,H+12.9,1)
    director(-25,H+12.9,-1)
    # Fixed aft array, pyramidal mast and the forward scanner seat.
    box(8,15.5,H+19,6,6.4,4.9,shade,.65,deck,.5,.69)
    post(8,16,H+23.9,1.78,1.16,soot,16,.89)
    box(8,-1,H+19,5,5,4,black,.6,deck,0,.63)
    array(-1,H+27.65,2.46,5.1,2.9,8,4)
    for s in sides:
        for t in sides:
            def leg(i):
                return V((8+s*(2.46-.41*i),5+t*(2-.32*i),H+19+i*3.24))
            spar(leg(0),leg(5),.28,soot)
            for i in range(5):
                p=leg(i+1)
                spar(leg(i),V((16-p.x,p.y,p.z)),.096,black)
                spar(leg(i),V((p.x,10-p.y,p.z)),.109,black)
        spar((8,5,H+30),(8+s*8,5,H+33),.168,black)
        spar((8,5,H+33),(8+s*9,5,H+33),.194,black)
        spar((8+s*8,5,H+33),(8+s*7,4,H+19),.041,shade)
    terrace(8,5,H+35.2,7,4,.72)
    post(8,5,H+35.2,1.5,.73,shade)
    rounded(8,5,H+38,2.51,2.51,2.55,white)
    post(8,5,H+40.41,.083,1.82,deck,5)
    return (16,5,H+33)
