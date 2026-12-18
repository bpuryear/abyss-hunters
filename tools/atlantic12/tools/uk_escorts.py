"""British escorts, procedural painted low-poly game miniatures. blender -b -t 1 -P uk_escorts.py"""
import bpy,sys,random
from math import pi,cos,sin,ceil
from mathutils import Vector as V
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from batteries import mk8, seadart, seawolf, gcm
from batteries.rig import export_rig, place
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path(__file__).resolve().parents[1]/'models'
out.mkdir(exist_ok=True)
steel='97a5ac';silver='bbc5c6';snow='f4efe1';dk='27343b';black='19212a'; deck='506663';blue='304d5a';rim='73868d';grey='86959f';red='c74e32';rope='bc9465';hullred='823f38';rust='92614a'
sides=(-1,1)
def face(p,c,shade=1):
    if isinstance(c,str): c=[c]*len(p)
    i=len(P)
    P.extend(p); F.append(list(range(i,i+len(p))))
    C.extend(tuple((n/255)**2.2*shade for n in bytes.fromhex(col))+(1,) for col in c)
def strip(a,b,c,d=None):
    for i in range(len(a)):
        face([a[i-1],a[i],b[i],b[i-1]],[c,c,d or c,d or c])
def solid(a,b,c,top=None):
    strip(a,b,c);face(a[::-1],c,.68);face(b,top or c)
def ring(x,y,z,w,l,t):
    a,b=w/2,l/2
    return [(x+i,y+j,z) for i,j in ([(-a,-b),(a,-b),(a,b),(-a,b)] if not t else
    [(-a+t,-b),(a-t,-b),(a,-b+t),(a,b-t),(a-t,b),(-a+t,b),(-a,b-t),(-a,-b+t)])]
def B(x,y,z,w,l,h,c=steel,t=0,k=1,d=0,top=None):
    solid(ring(x,y,z,w,l,t),ring(x,y+d,z+h,w*k,l*k,t*k),c,top)
def circle(x,y,z,r,n=10,k=1):
    return [(x+r*cos(2*pi*i/n),y+r*k*sin(2*pi*i/n),z) for i in range(n)]
def R(x,y,z,r,h,c,n=10,k=1,l=1,top=None):
    solid(circle(x,y,z,r,n,l),circle(x,y,z+h,r*k,n,l),c,top)
def line(a,b,r=.055,c=silver,n=4,k=1):
    u,v=V(a),V(b); q=(v-u).to_track_quat('Z','Y')
    loop=[q@V(p) for p in circle(0,0,0,r,n)]
    solid([u+p for p in loop],[v+k*p for p in loop],c)
def ball(x,y,z,r,c,h=1,l=1,n=10):
    a=None
    for f in [-1.52,-1,-.54,0,.54,1,1.52]:
        b=circle(x,y,z+r*h*sin(f),r*cos(f),n,l)
        if a:strip(a,b,c)
        a=b
    face(a,c)
def rail(points,h=.95):
    for x,y,z in points:line((x,y,z),(x,y,z+h),.06)
    for a,b in zip(points,points[1:]):
        for t in (h*.5,h):line((*a[:2],a[2]+t),(*b[:2],b[2]+t),.045)
def decal(x,y,z,w,l,c=snow):
    face(ring(x,y,z,w,l,0),c)
def boat(x,y,z):
    B(x,y,z,1.42,5.6,.7,dk,.48,1.27,top=rope)
    B(x,y,z+.69,1.92,7.24,.18,snow,.72,top=deck)
    B(x,y+.52,z+.87,1.39,3,.56,silver,.3)
    B(x,y+.6,z+1.43,1.26,2.46,.45,blue,.23,.9)
    B(x,y+.6,z+1.88,1.45,2.48,.15,rope,.26)
    for a in sides:
        p=(x*.7,y+a*2,z+3.3)
        line((x*.63,y+a*2,z-.8),p,.15)
        line(p,(x*1.05,y+a*2,z+3.62),.16)
        line((x*1.05,y+a*2,z+3.62),(x,y+a*2,z+.82),.045,dk)
def body():
    global L
    L=65.75 if D else 65.6
    stations=[(-L,.79),(-60,.845),(-51,.92),(-40,.97),(-28,.99),(-15,1),(0,1),(13,.998),(23,.977),(32,.916),(40,.82),(47,.68),(53,.51),(58,.34),(62,.19),(L,.018)]
    def beam(y):
        for (a,b),(x,w) in zip(stations,stations[1:]):
            if a<=y<=x:return (b+(w-b)*(y-a)/(x-a))*(7.15 if D else 7.42)
    def high(y):return 4.68+max(y+24,0)*.013+max(0,y-29)**2*.00165
    def sec(y):
        a=beam(y); h=high(y)
        f=max(0,(y-33)/33);t=max(0,(-y-22)/44)
        b=a*(.971-.65*f*f)
        m=y-5.8*f*f+t*t
        u=-4.48+3.89*t*t+1.72*f**3
        return [(a,y,h),(a,y,h-.21),(.99*a,y-1.6*f*f,h*.64),(b,m,.65),(b*.97,m,-.28),(b*.91,m,u*.53-.18),(b*.74,m,u*.82),(b*.42,m,u*.974),(0,m,u)]
    for s in sides:
        for (a,_),(b,_) in zip(stations,stations[1:]):
            p,q=[[(s*x,y,z) for x,y,z in sec(j)] for j in (a,b)]
            for i,c in enumerate([rim,steel,steel,dk,hullred,hullred,hullred,hullred]):
                v=[q[i],p[i],p[i+1],q[i+1]][::s]
                face(v,c,random.uniform(.967,1.014))
            face([(0,a,high(a)),p[0],q[0],(0,b,high(b))][::s],deck)
            for _ in range(3):
                j=random.uniform(a,b-.18)
                x=s*(beam(j)+.032)
                face([(x,j,high(j)-.19),(x,j+.14,high(j)-.19),(x*.998,j,high(j)-random.uniform(.52,1.6))][::-s],random.choice(['948e86','899295','a1998f']))
        rail([(s*(beam(y)-.08),y,high(y)) for y in sorted(set(list(range(-38,64,3))+[j for j,_ in stations if j>=-40]))])
        for y in [-59,-55,-31,-26,-19,-15,-11,-7,-3,2,7,12,28,31,34,42,46,49,52,56]:
            x=beam(y)
            line((s*(x-.24),y,high(y)-.75),(s*(x+.024),y,high(y)-.75),.19,dk,8)
        line((s*3,-52,-1.6),(s*3,-53,-3.58),.21,hullred)
        line((s*2.1,-32,-3.1),(s*3,-55,-3.7),.26,rim,8)
        B(s*2.85,-58,-4.15,.39,3.6,3.18,hullred,.12)
        for i in range(5):
            a=i*pi*.4
            line((s*3,-55,-3.7),(s*3+1.41*cos(a),-55,-3.7+1.41*sin(a)),.23,rope,5,1.45)
        # Chamfered pennants follow the flare of the shell. The lower band
        # crosses the plating seam, so project both ends of every stroke.
        for j,letter in enumerate('D88' if D else 'F88'):
            def paint(outline):
                vertices=[]
                for u,h in outline:
                    y=21+s*((j-1)*1.58+u)
                    z=2.06+h
                    r=(z-.65)/(high(y)*.64-.65)
                    width=.971+.019*min(1,r)+.01*max(0,r-1)*1.45
                    vertices.append((s*(beam(y)*width+.036),y,z))
                face(vertices[::s],black)
            def loop(bottom,top,left,right):
                def corners(inset):
                    a,b=-.584+inset,.584-inset
                    c,d=bottom+inset,top-inset
                    l=max(0,left-inset*.56)
                    r=max(0,right-inset*.56)
                    return [(a+l,c),(b-r,c),(b,c+r),(b,d-r),
                            (b-r,d),(a+l,d),(a,d-l),(a,c+l)]
                outer,inner=corners(0),corners(.21)
                for k in range(8):
                    if outer[k-1]!=outer[k]:
                        paint([outer[k-1],outer[k],inner[k],inner[k-1]])
            if letter=='8':
                loop(0,1.17,.174,.174)
                loop(1.17,2.24,.174,.174)
            elif letter=='D':
                loop(0,2.24,0,.302)
            else:
                paint([(-.584,0),(-.364,0),(-.364,2.24),(-.584,2.24)])
                for h,end in ((1.05,.43),(2.03,.584)):
                    paint([(-.364,h),(end,h),(end,h+.21),(-.364,h+.21)])
    for s in sides:
        p=sec(L*s)
        for i in range(len(p)-1):
            a,b=p[i:i+2]
            face([a,b,(-b[0],*b[1:]),(-a[0],*a[1:])][::s],steel if i<3 else dk if i==3 else hullred)
    ball(0,52,-3.6,2.12,dk,.92,3.7,14)
def house(y,z,w,l,h,t=.54):
    B(0,y,z-.025,w,l,h-.23,steel,t)
    B(0,y,z+h-.28,w+.28,l+.28,.28,rim,t,top=deck)
    for s in sides:
        for i in range(int((l-1)/3.35)):
            yy=y-l*.5+2+i*3.35
            x=s*w*.5
            if i%3==0:
                B(x,yy,z+.22,.14,.97,1.91,rim)
                B(x+s*.06,yy,z+.31,.15,.79,1.68,silver)
                B(x+s*.14,yy,z+1.45,.08,.43,.35,dk)
            elif i%3==1:
                B(x,yy,z+1,.14,1.76,1.19,dk)
                for n in range(4):B(x+s*.1,yy,z+1.1+.26*n,.1,1.78,.103,grey)
            else:
                for k in sides:line((x-s*.1,yy+k*.57,z+1.78),(x+s*.06,yy+k*.57,z+1.78),.235,blue,8)
def bridge(y):
    house(y-7,7.68,10.2,17,2.65)
    B(0,y-2,10.32,12.86,8,.26,grey,.76,top=deck)
    B(0,y-.7,10.58,10,6.5,1,steel,1.31)
    B(0,y-.7,11.57,10,6.5,1.26,blue,1.31,1.071)
    B(0,y-.7,12.82,11.08,7.35,.32,silver,1.38,top=deck)
    for i in range(-4,5):line((.92*i,y+2.55,11.56),(.986*i,y+2.8,12.89),.101,silver)
    for s in sides:
        for j in range(-2,3):line((s*5,y-.7+j,11.54),(s*5.38,y-.7+j*1.071,12.87),.105,silver)
        B(s*6.32,y-2,10.57,.2,6.69,1.09,steel)
        B(s*5.51,y+1.31,10.57,1.74,.2,1.09,steel)
        R(s*6.3,y+1,11.67,.19,.28,red if s<0 else '2c967c')
        for j in range(3):
            B(s*3.88,y-1.95+j*.54,13.14,.72,.36,.34,grey,.04,top=silver)
        R(s*3.76,y-.6,13.13,.29,.62,rim)
        ball(s*3.76,y-.6,13.89,.47,snow)
        line((s*4.8,y-3.44,13),(s*5.73,y-3.61,20.1),.077,dk,5,.37)
    rail([(x,y+2.89,13.14) for x in [-4,-2,0,2,4]],.64)
def pole(y,z,h,wide):
    # A pale, tapered base and narrow, dark upper pole. Keep the chart
    # of the yards distinct on each of the four masts.
    w=2.89 if wide else 2.36
    top=z+h
    B(0,y,z-.04,w,w*1.28,h*.5,steel,.32,.72,-.35)
    B(0,y-.35,z+h*.5-.04,w*.72,w*.92,h*.5,dk,.22,.58,-.37)
    for k in (-1,1):
        for i in range(6):
            line((.82*k,y+.84,z+.4+.43*i),(1.51*k,y+.84,z+.4+.43*i),.039,grey)
    for i,t in enumerate((.57,.89)):
        d=(4.36,6.04)[i] if wide else (2.53,4.9)[i]
        a=top-h*(1-t)
        b=y-.72*t
        B(0,b,a,2*d,.59,.19,black)
        for s in sides:
            line((s*.5,b,a-1.88),(s*d*.94,b,a+.05),.108,dk)
            line((s*d,b,a),(s*d,b,a+1.44),.057,rim)
            line((s*d,b,a),(s*.33,y-.72,top+.48),.024,dk,3)
            R(s*(d-.41),b,a,.17,.41,silver,6)
        if i==0:
            B(0,b-.79,a-.16,3.67,1.81,.19,dk,.25)
            rail([(x,b-1.6,a+.03) for x in (-1.62,0,1.62)],.71)
    R(0,y-.72,top-.04,1.04,.18,black,12)
    R(0,y-.72,top,.16,4.68,dk,6,.38)
    if wide and not D:
        # Broadsword carried a small bar scanner above the yard.
        R(0,y-.72,top+.17,.55,.83,grey,10)
        B(0,y-.72,top+1,4.76,.78,.64,silver,.14)
        B(0,y-.31,top+1.13,4.47,.06,.25,dk)
        R(0,y-.72,top+2.11,.62,.13,dk)
    elif not wide and D:
        R(0,y-.72,top+.1,.52,.84,grey)
        B(0,y-.72,top+.94,6.37,.89,.49,silver,.09)
        B(0,y-.72,top+1.43,5.85,.59,.18,black)
    else:
        B(0,y-.72,top+.41,2.7,.29,.21,black)
        R(0,y-.72,top+1.64,.66,.11,dk,10)
        for x in (-1.14,1.14):
            R(x,y-.72,top+.62,.059,2.21,rim,5,.48)


def grid():
    # Separate Type 965 screen on its short platform behind the bridge.
    y=13.16
    B(0,y,10.29,3.02,3.41,4.37,steel,.32,.7)
    B(0,y,14.63,4.27,3.25,.33,rim,.41,top=deck)
    R(0,y,14.95,.62,1.91,grey,10)
    rail([(x,y-1.49,14.97) for x in (-1.67,0,1.67)],.78)
    B(0,y,16.76,8.23,.52,4.44,dk,.17)
    for i in range(-5,6):
        B(i*.8,y+.28,16.78,.077,.16,4.36,grey)
        if i%2==0:
            line((i*.8,y-.26,16.94),(i*.59,y-1.28,18.9),.086,black)
            line((i*.8,y-.26,20.99),(i*.59,y-1.28,18.9),.086,black)
    for i in range(7):B(0,y+.28,16.8+i*.719,8.17,.18,.076,rim)
    B(0,y-1.27,18.78,5.42,.25,.19,dk)


def stack(y):
    if not D:
        house(y+.4,7.68,9.15,11.5,2.75)
        B(0,y,10.43,7.92,10.34,6.11,steel,1.56,.84,-.81)
        B(0,y-.81,16.54,6.65,8.71,1.31,black,1.31,.94,-.18)
        for s in sides:
            R(0,y-.99+s*1.87,17.85,1.79,.66,dk,14,.93,top=black)
            B(s*3.86,y+.7,11.16,.31,6.74,2.86,dk)
            for i in range(9):
                B(s*4.02,y+.7,11.23+i*.32,.14,6.86,.13,grey)
            for a in sides:
                line((s*4,y+.7+3.56*a,10.42),(s*3.34,y-.11+3.56*a,16.54),.16,silver)
            B(s*3.51,y-.34,15.18,.18,5.16,.51,black)
        return
    house(y,7.66,7.7,10,3.8)
    B(0,y,11.46,6.58,8.65,6.22,steel,1.43,.87,-1.61)
    B(0,y-1.61,17.68,5.76,7.55,2.08,black,1.26,.92,-.5)
    for s in sides:
        R(0,y-2.14+s*1.61,19.76,1.48,.32,rim,12,top=black)
        for a in range(3):
            line((s*3.24,y+.63*a,11.45),(s*2.86,y-1.6+.63*a,17.72),.14,grey)
        B(s*3.89,y,9,.21,6.34,1.81,dk)
        for i in range(6):B(s*4.02,y,9.11+i*.29,.17,6.44,.12,grey)
        # Black recognition stripe
        B(s*3.08,y-1.24,15,.22,4.4,.86,black)
def dome(y,z,r):
    R(0,y,z-.02,r*.72,1.78,grey,12)
    R(0,y,z+1.76,r,.28,rim,12)
    ball(0,y,z+2.02+r*.69,r,snow,1,1,16)
def flight():
    end=-39 if D else -37
    w=10.49 if D else 12.48
    z=4.68
    house((end-16)*.5,z,w,-16-end,6.42)
    B(0,end-.05,z,w-.94,.21,5.63,dk)
    for i in range(16):B(0,end-.19,z+.15+.33*i,w-1.48,.12,.29,grey)
    for s in sides:
        for j in range(6):B(s*(w/2-.68),end-.24,z+.81*j,.29,.22,.46,red if j%2 else snow)
        for j in range(4):
            y=end+2.19+j*1.6
            x=s*(w/2+.33)
            B(x,y,8,.98,1.37,.23,rim)
            line((x,y-.61,8.71),(x,y+.61,8.71),.47,silver,8)
            for k in sides:line((x,y+.31*k,8.71),(x,y+.31*k+.1,8.71),.5,dk,8)
        rail([(s*(w/2-.21),end+1+j*2.6,11.1) for j in range(9)])
        for y in range(-63,end,3):R(s*5.27,y,z,.116,.13,'e9b259',6)
        decal(s*5.12,-52,z+.026,.15,22.7)
    for y in [-63.3,-40.73]:decal(0,y,z+.024,10.28,.17)
    strip(circle(0,-52,z+.03,4.22,36),circle(0,-52,z+.03,3.99,36),snow)
    R(0,-52,z,.92,.048,dk,16)
    for s in sides:decal(s*1.23,-52,z+.061,.35,4.21)
    decal(0,-52,z+.066,2.46,.34)
    for i in range(8):decal(0,-45.51+(.71*i if i<4 else -13-.71*(i-4)),z+.04,.18,.44)
    for s in sides:
        for i in range(2):B(s*3.88,-20-i*2.7,11.1,1.94,2.3,1.26,grey,.22,top=silver)
        line((s*4.9,end+.62,11.1),(s*5.6,end+.13,18.44),.09,dk,5,.3)
def fittings():
    for s in sides:
        for y in [28,31,48,51,54,57]:
            x=s*(4.21 if y<40 else 1.96)
            z=4.68+(y+24)*.013+max(0,y-29)**2*.00165
            B(x,y,z-.08,1.01,1.48,.21,rim)
            for i in sides:
                R(x,y+i*.4,z,.22,.64,dk,7)
                R(x,y+i*.4,z+.64,.27,.12,grey,7)
        # Chain leads sit on the rising foredeck.
        for i in range(20):
            y=49+i*.58
            z=4.68+(y+24)*.013+(y-29)**2*.00165+.12
            line((s*(.6+i*.015),y,z),(s*(.615+i*.015),y+.56,z+.065),.11,black if i%2 else dk,6)
        R(s*.72,54,6.57,.64,.97,grey)
        R(s*.72,54,7.54,.72,.19,dk)
        line((s*.74,61,7.58),(s*.74,61,8.78),.33,black,8)
        boat(s*5.46,4.48 if D else -4.25,8.14)
        rail([(s*6.43,y,7.68) for y in range(-15,28,3)])
        for y in [-12,-10,-8,11,13,15]:
            B(s*5.49,y,7.68,1.34,1.8,.79,grey,.19,top=silver)
    line((0,64,7.61),(0,64,11),.078)
    line((0,-65,4.68),(0,-65.65,9.15),.072)
    for i in range(2):
        for j in range(2):
            a,b=(-65.38-i*1.04,-66.42-i*1.04)
            B(0,(a+b)*.5,7.81+j*.65,.059,1.05,.66,blue if i==0 and j==1 else snow)
    B(0,-66.42,8.37,.077,2.11,.17,red)
    B(0,-66.42,7.8,.077,.17,1.32,red)
    if D:
        house(5,4.93,12.8,47,2.75)
        bridge(22)
        dome(20,13.14,1.97)
        grid()
        pole(7.43,10.33,14.56,True)
        stack(-5)
        pole(-17.88,11.1,12.38,False)
        house(-28,11.1,6.34,9,1.87)
        dome(-30,12.97,1.99)
        # Service panels and the two reload hatches frame the launcher.
        for x in (-1.22,1.22):
            B(x,38.03,5.61,1.37,2.88,.24,rim,.11)
            B(x,38.03,5.85,1.29,2.82,.065,steel,.09)
            for a in (-1,1):
                B(x+.64*a,38.03,5.911,.102,.4,.084,silver)
            B(3.27*x,30.03,5.41,1.71,1.95,.53,steel,.11,top=grey)
        R(0,44,5.61,1.64,.63,grey,20)
        R(0,34,5.36,2.32,.43,steel,20)
    else:
        house(7,4.93,12.98,51,2.75)
        bridge(21)
        for s in sides:
            B(s*5.57,13.43,7.68,1.97,8.44,2.63,steel,.35,top=deck)
            for i in range(4):
                B(s*6.55,10.82+1.64*i,9.21,.14,1.08,.57,blue)
            rail([(s*6.4,14.19+1.62*i,10.31) for i in range(3)])
            R(s*5.75,15.52,10.31,.52,1.13,grey)
            ball(s*5.75,15.52,11.55,.76,snow)
        house(14.53,10.33,5.12,4.27,2.74)
        tracker(14.53,13.07,1)
        pole(7,10.33,14.24,True)
        stack(-10.2)
        house(-22.6,11.1,6.1,5.36,2.32)
        pole(-22.6,13.42,10.98,False)
        for a in sides:
            R(a*3.1,2.7,7.68,.38,6.04,rim)
            ball(a*3.1,2.7,14.32,.86,snow)
        tracker(-28,11.1,-1)
        house(35.1,5.37,6.11,5.41,2.34)
        R(0,35.46,7.71,1.05,.17,rim,16)
        R(0,-34.24,11.1,1.05,.17,rim,16)
        exocet()
    galleries()


def lamp(x,y,z):
    # Bridge wing signalling lamp with yoke, dark louvres and a lens lip.
    s=1 if x>0 else -1
    R(x,y,z,.17,.54,grey)
    for a in sides:
        line((x,y,z+.49),(x,y+.35*a,z+.68),.059,rim)
        line((x,y+.35*a,z+.68),(x,y+.35*a,z+1),.052,steel)
    for a,b,r,c in [(-.36,.18,.32,grey),(.17,.22,.35,silver),(.22,.24,.29,blue)]:
        line((x+s*a,y,z+.99),(x+s*b,y,z+.99),r,c,12)
    for i in range(-2,3):
        B(x+s*.25,y,z+.97+i*.095,.032,.53-.043*i*i,.035,dk)


def tracker(y,z,direction):
    # Exposed tilted tracker and backing on the frigate.
    R(0,y,z,1.28,.22,rim,16)
    R(0,y,z+.22,.69,.91,steel,12)
    for s in sides:
        B(s*.61,y,z+.91,.21,1.19,.89,grey,.08,.61)
    line((-.81,y,z+1.64),(.81,y,z+1.64),.26,rim,10)
    for a,b,r,c,t in [(-.34,.41,.69,rim,1.3),(.41,.7,.96,steel,1.05),(.7,.76,1,silver,.96),(.76,.78,.91,grey,1)]:
        def point(v):return (0,y+direction*v*.83,z+1.64+v*.56)
        line(point(a),point(b),r,c,16,t)


def exocet():
    # Four fixed, slightly splayed boxes on the raised forecastle rack.
    for s in sides:
        for i in range(2):
            x=s*(.85+1.66*i)
            for q in (-2.3,0,2.3):
                B(x,43+q,5.71,1.21,.18,.94+.21*q,rim,.05)
            start=len(P)
            B(0,0,0,1.54,5.82,1.38,grey,.083,top=steel)
            for t in sides:
                B(0,t*2.93,.04,1.49,.09,1.31,silver,.05)
                B(0,t*2.994,.136,1.27,.048,1.13,dk,.06)
                B(0,t*3.021,.185,1.16,.023,1.03,rim,.06)
                for a in (-.48,.48):
                    B(a,t*3.038,.44,.086,.034,.44,grey)
                for u in (.33,2.59):
                    B(0,t*u,-.03,1.59,.107,1.44,silver,.05)
            for j in range(start,len(P)):
                a,b,h=P[j]
                P[j]=(x+a+s*b*.042,43+.978*b-.207*h,6.64+.207*b+.978*h)


def galleries():
    for s in sides:
        lamp(5.84*s,20,10.58)
        y,z=(-1.87,11.46) if D else (11.76,10.31)
        x=5.64*s
        B(x,y,z-.27,3.93,4.44,.27,grey,.52,top=deck)
        for t in sides:
            yy=y+t*1.69
            line((s*6.31,yy,z-1.55),(s*7.34,yy,z-.26),.128,steel,5)
            rail([(s*a,y+t*2.09,z) for a in (4.39,5.84,7.11)],.66)
            B(s*4.18,y+t*1.69,z,.53,.63,.72,grey,.047,top=silver)
            B(s*4.18,y+t*1.69,z+.72,.57,.67,.08,steel,.042)
        if D:
            B(s*5.09,y,7.68,2.91,4.33,3.54,steel,.33,top=deck)
            for j in range(5):
                B(s*6.54,y,8.82+j*.21,.12,2.35,.106,rim)
        for t in range(4):
            B(s*7.44,y-.91+t*.61,z-.34,.105,.21,.08,silver)


# Common deck artist interface. Hull coordinates include the original class
# length correction. The mounts are placed afterwards in unscaled metres.
add=face
rod=line
post=R
ash='a6b5bb'
pale='c5cdcd'
shade=rim
ink='101d26'

def box(x,y,z,w,l,h,c=ash,k=0,top=None,dy=0,t=1):
    B(x,y,z,w,l,h,c,k,t,dy,top)

def loft(rows,c,top=None):
    face(rows[0][::-1],c)
    for a,b in zip(rows,rows[1:]):strip(a,b,c)
    face(rows[-1],top or c)

def train():
    limits.append(len(P))

def elevate(point):
    limits.append(len(P))
    pivots.append(point)

def batteries():
    def mount(*args):place(sys.modules[__name__],*args)
    if D:
        mount(mk8,0,44*scale,6.24,0,1,[(0,0,0),(2,18,11),(4,18,11),
              (7,-21,15),(9,-21,15),(12,0,0)])
        mount(seadart,0,34*scale,5.79,0,1,[(0,0,0),(3,-23,33),(5,-23,33),
              (8,17,49),(9,17,49),(12,0,0)])
    else:
        mount(seawolf,0,35.46,7.88,0,1,[(0,0,0),(2,-19,12),(4,-19,12),
              (8,26,7),(10,26,7),(12,0,0)])
        mount(seawolf,0,-34.24,11.27,0,-1,[(0,0,0),(1,0,0),(4,22,9),(5,22,9),
              (7,-19,14),(9,-19,14),(12,0,0)])
    y,z=(-1.87*scale,11.46) if D else (11.76,10.31)
    mount(gcm,5.64,y,z,1,0,[(0,0,0),(3,27,17),(4,27,17),(6,-21,7),
          (8,-21,7),(11,0,0),(12,0,0)])
    mount(gcm,-5.64,y,z,-1,0,[(0,0,0),(2,0,0),(4,19,11),(6,19,11),
          (9,-27,21),(12,0,0)])

def save(name):
    m=bpy.data.meshes.new(name)
    # Keep the hull centred, with a crosswind carrying the ensign to port.
    for i,(x,y,z) in enumerate(P):
        if z>7.79 and y<-65.3 and .0001<abs(x)<.04:
            x,y=y+65.38,-65.53-x
        P[i]=(x,y*scale,z)
    batteries()
    m.from_pydata(P,[],F)
    m.update()
    paint=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    for pixel,c in zip(paint.data,C):pixel.color=c
    uv=m.uv_layers.new(name='Planar')
    for p in m.polygons:
        p.use_smooth=p.index in smooth
        axes=sorted(range(3),key=lambda i:abs(p.normal[i]))[:2]
        for j in p.loop_indices:
            v=m.vertices[m.loops[j].vertex_index].co
            uv.data[j].uv=[.5+v[i]/140 for i in axes]
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    mat=bpy.data.materials.new('Painted steel')
    mat.use_nodes=True
    mat.use_backface_culling=True
    tree=mat.node_tree
    attr=tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Paint'
    attr.location=(-520,300)
    bs=tree.nodes['Principled BSDF']
    tree.links.new(attr.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.79
    m.materials.append(mat)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            v=a.spaces.active
            v.shading.color_type='VERTEX'
            v.overlay.show_overlays=False
            v.region_3d.view_distance=115
            v.region_3d.view_location=(0,0,10)
            v.region_3d.view_rotation=V((1,.6,.36)).to_track_quat('Z','Y')
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    export_rig(ob,limits,mounts,out)
    if '--preview' in sys.argv:
        sc=bpy.context.scene
        sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False
        sc.world=bpy.data.worlds.new('Overcast')
        sc.world.color=(.52,.58,.65)
        bpy.ops.object.light_add(type='SUN',rotation=(.44,-.81,.34))
        bpy.context.object.data.energy=2.2
        bpy.ops.object.camera_add(location=(-135,85,64))
        cam=sc.camera=bpy.context.object
        cam.rotation_euler=(V((0,0,8))-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.data.type='ORTHO';cam.data.ortho_scale=122
        sc.render.resolution_x=1280;sc.render.resolution_y=520;sc.render.resolution_percentage=100
        sc.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
for D in [True,False]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(42)
    P=v=[]; F=f=[]; C=[]
    scale=125/131.5 if D else 1
    limits,pivots,mounts=[],[],[]
    smooth=set()
    body();flight();fittings()
    save('type42' if D else 'type22')
