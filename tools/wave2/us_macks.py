"""CG-26 and CG-16 mast/stack pairs, in metres. USN 6433631/32 and 6408652/60."""
from slip import *
from knox_mack import scanner

charcoal='22272c'
iron='363f46'
mesh='505960'


def stay(a,b,r=.048,c=iron):
    rod(a,b,r,c,4 if r>=.038 else 3)


def platform(y,z,w,l,cut):
    box(0,y,z-.21,w,l,.21,charcoal,cut,iron)
    rim=ring(0,y,z,w-.12,l-.12,cut)
    for a,b in zip(rim,rim[1:]+rim[:1]):
        span=V(b)-V(a)
        count=ceil(span.length/1.65)
        for j in range(count):
            p=V(a)+span*j/count
            stay(p,p+V((0,0,1)),.041)
        for h in (.51,1):
            v=V((0,0,h))
            stay(V(a)+v,V(b)+v,.038,mesh)


def trunk(y,b,z,fore,bel):
    # Oval uptake, side relief pipes and a black exhaust hood between
    # the two service galleries. Heights measured from the waterline.
    def rim(h,a,d):
        return [(a*cos(t*tau/16),y+d*sin(t*tau/16),h) for t in range(16)]
    h=z-4.5
    loft([rim(b,2.66,3.43),rim(h,2.25,2.78)],ash)
    loft([rim(h-.06,2.26,2.8),rim(z-.08,2.46,2.96)],charcoal)
    width=10.6 if fore and bel else 7.8
    platform(y,h,width,7.46,1.55)
    for s in sides:
        for t in sides:
            stay((s*1.97,y+t*1.44,h-2.67),(s*(width/2-.22),y+t*1.89,h-.17),.115,shade)
            stay((s*1.67,y+t*1.62,h-1.63),(s*2.2,y+t*3.21,h-.14),.102,steel)
            rod((s*2.59,y+t*.72,b),(s*2.21,y+t*.72,h),.118,steel)
            rod((s*2.21,y+t*.72,h),(s*2.47,y+t*.72,z-.16),.095,iron)
        if fore and bel:
            x=s*3.94
            post(x,y-.38,h,.98,1.2,iron)
            post(x,y-.38,h+1.2,1.01,1.6,white,12)
            oval(x,y-.38,h+2.77,1,1,.94,white,12)
        else:
            box(s*3.02,y,h,1.15,2.5,1.07,iron,.18)
            for k in range(4):
                box(s*3.6,y,h+.18+k*.21,.08,2,.09,charcoal)
        stay((s*.3,y-3.61,b),(s*.3,y-2.96,h),.05,shade)
    for i in range(1,int((h-b)/.34)):
        d=y-3.61+.65*i*.34/(h-b)
        stay((-.3,d,b+i*.34),(.3,d,b+i*.34),.039,pale)
    # Two outboard exhaust throats with open lips.
    for s in sides:
        x=s*1.7
        lower=ring(x,y,z-.17,1.32,3.24,.32)
        lip=ring(s*2.18,y,z+.85,1.68,3.76,.35)
        inside=ring(s*2.18,y,z+.85,1.44,3.54,.31)
        join(lower,lip,charcoal)
        join(lip,inside,mesh)
        join(inside,lower,'11151b')
        add(lower,'141a1e')


def yard(y,z,r,foot):
    dy,dz=foot
    box(0,y+dy,z+dz,5.63,.21,.13,iron)
    for s in sides:
        stay((0,y+dy,z+dz+1.23),(s*2.72,y+dy,z+dz),.078)
    box(0,y,z,2*r,.35,.21,charcoal)
    for s in sides:
        stay((0,y,z-2.64),(s*r*.69,y,z+.07),.124)
        stay((s*1.1,y,z-.91),(s*(r-.12),y,z-.91),.04,mesh)
        for i in range(9):
            x=s*(1.1+(r-1.22)*i/8)
            stay((x,y,z-.91),(x,y,z+.2),.046,mesh)
            if i:
                stay((prev,y,z-.86 if i%2 else z),(x,y,z if i%2 else z-.86),.046,steel)
            prev=x
        x=s*(r-.12)
        stay((x,y,z+.16),(x,y,z+1.58),.065)
        stay((x,y,z+1.56),(s*(r-2.11),y,z+.11))
        post(x,y,z+1.53,.104,.26,white,6)
        for f in (.49,.71,.94):
            stay((s*r*f,y,z),(s*2.72,y+dy,z+dz),.024,steel)
    return (r-.12,y,z)


def planar(y,z,angle):
    # Tilted SPS-48 face with a stepped back frame and separate IFF bar.
    def p(x,d,h):
        a=d-.19*h
        return (x*cos(angle)-a*sin(angle),y+x*sin(angle)+a*cos(angle),z+h)
    def slab(x,d,h,w,l,t,c):
        loft([[p(x+i*w/2,d+j*l/2,h+k) for i,j in ((1,-1),(1,1),(-1,1),(-1,-1))]
              for k in (0,t)],c)
    post(0,y,z-4.54,1,1.7,charcoal,10,.8)
    slab(0,0,-3.02,5.67,1.04,6.04,charcoal)
    for j in range(24):
        slab(0,.56,-2.94+j*.245,5.54,.151,.136,iron if j%4 else mesh)
    for i in range(-3,4):
        x=i*.89
        stay(p(x,-.57,-3),p(x,-.57,3),.105,iron)
        if i:
            for s in sides:
                stay(p(x,-.58,s*2.52),p(0,-1.16,0),.071)
    for s in sides:
        stay(p(s*2.8,.64,-3),p(s*2.8,.64,3),.094)
        stay(p(s*1.47,-.42,3),p(s*1.47,.51,3.75),.086)
        stay(p(s*1.47,.51,3),p(s*1.47,.51,3.75),.068)
    slab(0,.51,3.69,4.78,.51,.23,iron)


def pair(key,fore,aft):
    bel=key=='belknap'
    y,b=fore
    z=27.1 if bel else 25.3
    trunk(y,b,z,True,bel)
    platform(y+1.18,z,6.44,9.44,1.12)
    planar(y+3.51,z+4.49,.34 if bel else -.23)
    m=y-2.83
    post(0,m,z-.31,.58,11.05,charcoal,10,.63)
    for s in sides:
        def node(i):
            return (s*(.64-.07*i),m+4.62-i*1.01,z+2.57*i)
        rod(node(0),node(4),.141,iron)
        for i in range(3):
            stay(node(i),(s*.33,m,z+2.57*(i+1)),.094)
            stay(node(i+1),(s*.33,m,z+2.57*i),.089)
        stay((0,m,z+7.33),(s*1.68,m+1.89,z+10.38),.098)
    platform(m+.74,z+10.52,4.23,4.54,.63)
    # Small surface set and offset topmast.
    post(0,m+1.31,z+10.52,.39,1.85,iron)
    scanner(m+1.31,z+12.75,.28,1.86,.7,False)
    pole=m if bel else m-1.26
    height=9.13 if bel else 11.72
    post(0,pole,z+10.51,.261,height,charcoal,8,.46)
    for h in (1.74,4.46,height-.18):
        post(0,pole,z+10.51+h,.34,.18,iron)
    # Separate antenna spreaders, cap lights and topmast shrouds.
    for s in sides:
        stay((s*1.87,m-.59,z+10.52),(0,pole,z+height+10.44),.025,steel)
        stay((s*1.87,m+2.27,z+10.52),(0,pole,z+height+10.44),.025,steel)
        for h in (14.97,17.48):
            stay((0,pole,z+h),(s*1.21,pole,z+h),.075)
            post(s*1.21,pole,z+h,.091,.23,white,6)
            post(s*1.21,pole,z+h+.23,.041,.87,iron,4,.53)
        stay((s*.29,m-.58,z),(s*.29,m-.41,z+10.4),.044)
    for i in range(30):
        d=m-.58+.00567*i
        stay((-.29,d,z+.32+i*.34),(.29,d,z+.32+i*.34),.037,mesh)
    flag=yard(m,z+(10.28 if bel else .05),8.31 if bel else 9.64,(0,-10.28) if bel else (.65,-4.55))

    y,b=aft
    z=23.56 if bel else 21.67
    trunk(y,b,z,False,bel)
    platform(y+1.1,z,5.54,9.61,.88)
    m=y+4.91
    post(0,m,z-4.61,.46,17.74,charcoal,8,.48)
    for s in sides:
        stay((s*1.3,y+2.3,z-4.51),(0,m,z-4.48),.14)
        stay((0,m,z),(s*1.34,y+2.27,z-3.38),.11)
        stay((0,m,z+6.85),(s*.79,y+.08,z),.126)
        stay((0,m,z+2),(s*1.48,y+1.21,z+3.55),.112)
    box(0,y-.95,z,2.35,2.27,3.56,charcoal,.21,t=.76)
    platform(y-.49,z+3.63,4.71,5.18,.86)
    post(0,y-.95,z+3.63,.81,1.52,iron,10,.81)
    scanner(y-.95,z+6.51,pi+(.33 if bel else -.46),3.94,1.72,True)
    # Aft mast ladder and transverse trusses under the air search table.
    for s in sides:
        stay((s*.28,m+.51,z-.18),(s*.28,m+.38,z+10.68),.047)
        for t in sides:
            stay((s*2.02,y-.49+t*1.76,z+3.49),(s*1.27,y-.95+t*.83,z),.122)
            stay((s*2.02,y-.49+t*1.76,z+3.49),(-s*1.27,y-.95+t*.83,z),.086)
        stay((0,m,z+9.16),(s*1.1,m,z+10.64),.089)
        stay((0,m,z+10.63),(s*3.41,y+.83,z-4.49),.032,shade)
        for h in (1.72,5.1,9.41):
            stay((0,m,z+h),(s*1.32,m,z+h),.067)
            post(s*1.32,m,z+h,.102,.32,ash,6)
    for i in range(31):
        d=m+.51-.0042*i
        stay((-.28,d,z+.2+i*.34),(.28,d,z+.2+i*.34),.037,mesh)
    platform(m,z+10.74,2.67,2.32,.44)
    post(0,m,z+13.1,.38,.29,iron)
    if bel:
        box(0,m,z+7.28,7.86,.22,.18,iron)
        for s in sides:
            stay((0,m,z+5.31),(s*3.34,m,z+7.31),.097)
            post(s*3.62,m,z+7.4,.066,1.82,iron,5)
    else:
        yard(m,z+3.78,6.61,(0,-3.78))
        post(0,m,z+13.34,.165,4.29,iron,6,.63)
        oval(0,m,z+17.51,.52,.52,.57,pale)
    return flag
