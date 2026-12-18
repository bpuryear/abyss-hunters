"""I-36 off Majuro, 22 April 1944, after the floatplane launch.
Stations from I-29's broadside. Bridge lights and wire runs after I-30.
Type 22 brackets, deck fittings and paint are interpretations.
"""
from slip import *
import vintage

rim='abb5b8'
skin='808b92'
dark='505c65'
coal='303b44'
pane='142631'
wood='594f45'
pin=(1.84,-8.55,7.64)


def deck_z(y):
    return vintage.shape(y/base.L)[2]


def fence(path,height):
    for i,(x,y,z) in enumerate(path):
        post(x,y,z-.025,.035,height+.025,skin,5)
        if i:
            a,b,h=path[i-1]
            for u in (.48*height,height):
                rod((a,b,h+u),(x,y,z+u),.024,rim,4)


def aircraft():
    # Pressure cylinder sunk through the casing with a rounded forward cover.
    def section(y,r):
        return [(r*cos(j*pi/16),y,2.89-r*sin(j*pi/16)) for j in range(32)]
    loft([section(y,r) for y,r in [(2,1.78),(4.8,1.68),(12.94,1.65),
          (13.43,1.54),(13.73,1.38)]],skin)
    for y,r in [(5.1,1.69),(8.65,1.68),(12.78,1.67),(13.65,1.48)]:
        join(section(y,r),section(y+.085,r),dark)
        join(section(y+.085,r),section(y+.12,r),rim)
    loft([section(y,r) for y,r in [(13.7,1.435),(13.85,1.435),(13.88,1.27)]],dark)
    loft([section(y,r) for y,r in [(13.88,1.235),(14.05,1.18),(14.23,.89),
          (14.32,.51),(14.36,.18)]],skin,rim)
    for i in range(-2,11):
        a=i*pi/8
        x,z=1.33*cos(a),2.89+1.33*sin(a)
        rod((x,13.82,z),(x,13.96,z),.071,rim,6)
    for z in (2.62,3.31):
        box(1.39,13.57,z,.21,.65,.17,dark,.048)
        rod((1.4,13.85,z+.08),(.73,14.25,z+.08),.095,rim)
        post(1.4,13.82,z-.065,.136,.31,skin)
    for s in sides:
        rod((s*1.79,3.21,3.01),(s*1.7,12.8,3.01),.046,rim)
        for y in (4,6,8,10,12.8):
            rod((s*1.57,y,3.01),(s*1.8,y,3.01),.044,dark)
    # Inclined launch bed. The two transfer tracks continue to the door.
    def level(y):
        return 2.77+.025*(y-16)
    def beam(x,w,low,high,color,a=16,b=43.35):
        corners=[(x+w/2,a),(x+w/2,b),(x-w/2,b),(x-w/2,a)]
        loft([[(u,v,level(v)+h) for u,v in corners] for h in (low,high)],color)
    beam(0,1.19,-.38,-.3,dark)
    beam(0,1.02,-.3,-.14,coal)
    beam(0,.29,-.14,-.112,pane)
    for s in sides:
        beam(.52*s,.09,-.31,-.062,skin)
        beam(.52*s,.165,-.062,0,rim,14.08)
        beam(.26*s,.085,-.14,-.085,skin)
        box(.52*s,15.12,2.14,.1,1.93,.53,dark)
        for i in range(17):
            y=16.45+1.64*i
            z=level(y)
            box(s*.46,y,deck_z(y)-.04,.43,.36,z-deck_z(y)-.31,dark,.06)
            box(s*.46,y,z-.46,.54,.52,.09,skin)
            box(s*.567,y,z-.31,.058,.125,.24,rim)
            if i<16:
                rod((s*.569,y,z-.274),(s*.569,y+1.64,z-.047),.036,skin,4)
        for y in (16.5,41.93):
            box(s*.38,y,level(y)-.11,.15,.98,.165,dark,.05,top=rim)
            rod((s*.18,y,level(y)-.022),(s*.48,y,level(y)-.022),.11,coal,10)


def bridge():
    side=[(1.58,-3.93),(1.72,-2.98),(1.73,-1.98),(1.73,-1),
          (1.73,0),(1.73,.84),(1.73,1.68),(1.72,2.48)]
    outline=side+[(1.72*cos(j*pi/10),2.48+1.87*sin(j*pi/10)) for j in range(1,10)]
    outline+=[(-x,y) for x,y in reversed(side)]
    def frame(z,k):
        return [(x*k,y*k,z) for x,y in outline]
    loft([frame(2.12,1.14),frame(3.5,1.044),frame(5.42,1)],skin)
    loft([frame(5.42,1),frame(5.55,1.02),frame(5.62,1.02)],dark,rim)
    loft([frame(5.62,1),frame(6.49,1.027)],skin)
    # Slanted glazing follows each facet around the bow.
    low,high=frame(5.71,1.007),frame(6.375,1.029)
    for j in range(4,len(low)-2):
        p,q=V(low[j-1]),V(low[j])
        a,b=V(high[j-1]),V(high[j])
        add([p.lerp(q,.065),q.lerp(p,.065),b.lerp(a,.065),a.lerp(b,.065)],pane)
        rod(p,a,.036,rim,4)
        rod(p,q,.035,rim,4)
    loft([frame(6.49,1.065),frame(6.62,1.065),frame(6.9,1)],dark,wood)
    for z,k,h,r,c in [(6.9,1,7.39,1.02,skin),(7.39,1.02,7.44,1.06,dark),
                      (7.44,1.06,7.49,1.06,rim),(7.49,1.06,7.49,.955,rim),
                      (7.49,.955,6.9,.945,dark)]:
        join(frame(z,k),frame(h,r),c)
    for s in sides:
        for y in (-2.75,-1.96,-1.17):
            rod((s*1.68,y,4.73),(s*1.823,y,4.73),.211,dark,12)
            rod((s*1.823,y,4.73),(s*1.851,y,4.73),.151,pane,12)
        box(s*1.735,-2.42,5.63,.36,.96,.56,dark,.08)
        box(s*1.921,-2.31,5.71,.029,.62,.41,coal)
        post(s*1.94,-2.15,5.75,.11,.32,'397462' if s>0 else '853e37')
        for y in (-.94,-.45):
            rod((s*2.06,y,2.15),(s*1.92,y,7.48),.041,skin)
            for z in (2.45,4,5.4,7.43):
                rod((s*1.67,y,z),(s*(2.12-.026*z),y,z),.037,dark)
        for j in range(16):
            x=s*(2.05-.0083*j)
            z=2.49+.318*j
            rod((x,-.94,z),(x,-.45,z),.034,rim)
        box(s*1.836,1.31,3.07,.11,2.07,.73,dark,.05)
        box(s*1.9,1.31,3.14,.045,1.96,.586,pane)
        for j in range(5):
            box(s*1.937,1.31,3.19+.119*j,.081,1.98,.046,skin)
        # Lookout glasses and pedestal.
        post(s*1.08,2.41,6.9,.124,1.05,dark)
        post(s*1.08,2.41,7.95,.231,.145,skin)
        for x in (s*.96,s*1.2):
            rod((x,2.13,8.08),(x,2.73,8.23),.071,coal,8,1.57)
            rod((x,2.73,8.23),(x,2.76,8.239),.091,glass,8)
    post(0,2.96,6.9,.53,.14,coal,16)
    post(0,2.96,7.04,.439,.065,skin,16)


def basket():
    # Stepped trunk with wing braces and slotted flood openings.
    box(0,-5.86,2.12,3.44,6.03,2.85,skin,.66,t=.82,dy=.27)
    box(0,-3.72,4.66,3.01,2.01,2.07,skin,.36,t=.86)
    aft=[(1.83*cos(i*pi/12),-6.85-1.89*sin(i*pi/12)) for i in range(13)]
    edge=[(1.74,-3.6),(1.83,-4.59),(1.83,-5.72)]+aft
    edge+=[(-1.83,-5.72),(-1.83,-4.59),(-1.74,-3.6)]
    def floor(z,k):
        return [(x*k,-6+(y+6)*k,z) for x,y in reversed(edge)]
    loft([floor(4.91,.87),floor(5.14,1)],dark)
    loft([floor(5.14,1),floor(5.28,1)],rim,wood)
    # Sweep the bridge shoulders into the lower gun deck.
    for s in sides:
        profile=[(-3.59,5.27),(-5.12,5.27),(-4.79,5.43),
                 (-4.47,5.74),(-4.24,6.11),(-4.07,6.58),(-3.59,6.58)]
        loft([[(s*x,y,z) for y,z in profile[::-s]] for x in (1.37,1.61)],skin)
        for (y,z),(v,w) in zip(profile[1:],profile[2:]):
            rod((s*1.56,y,z),(s*1.56,v,w),.052,rim)
    post(0,-6.65,5.254,.73,.026,dark,24)
    # Leave one bay open for the stern ladder.
    for run in (edge[:9],edge[10:]):
        fence([(x,y,5.28) for x,y in run],.87)
    for s in sides:
        for y in (-5,-6.12,-7.34):
            rod((s*1.506,y,3.56),(s*1.8,y,5.16),.076,dark,5)
        for j in range(9):
            y=-7.42+.395*j
            box(s*1.60,y,3.06,.1,.254,.212,pane)
            box(s*1.624,y,3.038,.106,.29,.042,rim)
        box(s*1.298,-5.24,5.28,.56,.89,.52,dark,.087)
        box(s*1.298,-5.24,5.8,.61,.92,.07,skin,.083,top=rim)
        for x in (s*1.13,s*1.48):
            box(x,-5.697,5.65,.087,.06,.184,coal)
        for y in (-10.31,-11.12,-11.93):
            rod((s*.36,y,2.17),(s*1.15,y,2.58),.39,dark,12)
            rod((s*1.15,y,2.58),(s*1.22,y,2.61),.315,pane,12)
    for x in (-.32,.32):
        rod((x,-9.08,2.16),(x,-8.91,5.62),.052,skin)
        rod((x,-8.91,5.62),(x,-8.58,5.68),.053,rim)
    for i in range(10):
        y=-9.06+i*.015
        z=2.45+i*.3
        rod((-.32,y,z),(.32,y,z),.046,rim)


def aerial():
    for y,h in [(1.55,9.8),(0,10.4)]:
        post(0,y,6.9,.41,1.52,dark,12,.78)
        post(0,y,8.42,.35,.19,rim,12)
        post(0,y,8.61,.158,h-8.81,skin,10,.72)
        post(0,y,h-.2,.126,.24,coal)
        box(0,y+.117,h-.12,.128,.061,.105,glass)
        for s in sides:
            rod((s*.56,y,6.9),(s*.225,y,8.52),.084,skin)
    box(0,.78,8.12,.45,1.57,.22,skin)
    post(0,-1.55,6.9,.195,6.96,skin,10,.37)
    for h in (8.75,10.98,13.72):
        post(0,-1.55,h,.156,.135,rim)
    rod((-.85,-1.55,13.63),(.85,-1.55,13.63),.046,skin)
    for s in sides:
        rod((s*.89,-2.21,6.9),(0,-1.55,10.19),.08,skin)
    # Paired Type 22 horns on a separate forward pedestal, mouths open.
    post(0,4.46,4.41,.159,3.41,dark)
    for h in (5.29,7.41):
        box(0,4.295,h,.51,.67,.145,skin)
    box(0,4.46,7.78,.96,.32,.22,dark,.09)
    for s in sides:
        x=s*.343
        post(x,4.46,7.94,.084,.31,skin)
        def horn(y,r):
            return [(x+r*cos(i*pi/8),y,8.24-r*sin(i*pi/8)) for i in range(16)]
        add(horn(4.24,.121)[::-1],dark)
        for (a,b),(c,d),col in zip([(4.24,.121),(4.68,.123),(5.11,.32),(5.18,.32),(5.18,.276)],
                                  [(4.68,.123),(5.11,.32),(5.18,.32),(5.18,.276),(4.47,.096)],
                                  [dark,skin,dark,rim,pane]):
            join(horn(a,b),horn(c,d),col)
        add(horn(4.47,.096),coal)
        # Twin parallel radio wires and porcelain insulators.
        rod((s*1.63,-7.54,5.25),(s*1.84,-8.55,6.97),.057,skin)
        post(s*1.84,-8.55,5.97,.06,1.75 if s>0 else 1.18,rim)
        rod((s*1.23,-8.18,5.23),(s*1.84,-8.55,6.23),.052,dark)
        rod((s*.51,-39,deck_z(-39)),(s*1.15,-40,4.88),.071,skin)
        rod((s*.78,-41.31,deck_z(-41.31)),(s*1.15,-40,4.88),.068,dark)
        for dz in (0,.44):
            a,b=V((s*1.84,-8.55,6.06+dz)),V((s*1.15,-40,4.44+dz))
            rod(a,b,.026,coal,4)
            for u in (.045,.063,.92,.94):
                rod(a.lerp(b,u),a.lerp(b,u+.008),.064,dark,6)
    rod((-1.15,-40,4.88),(1.15,-40,4.88),.057,rim)


def fittings():
    loft([ring(0,y,z,w,l,k) for y,z,w,l,k in [
        (-50.64,-5.17,.19,2.63,.067),(-50.73,-4.72,.42,3.64,.151),
        (-50.12,-1.54,.52,4.16,.217),(-49.85,-.34,.32,3.59,.137)]],vintage.wet)
    post(0,-49.85,-2.98,.31,2.96,dark)
    for s in sides:
        for a,b in [(-36,-23),(-15,14),(15,34)]:
            n=ceil((b-a)/2.54)
            path=[]
            for i in range(n+1):
                y=a+i*(b-a)/n
                _,w,z=vintage.shape(y/base.L)
                path.append((s*(w-.11),y,z))
            fence(path,.855)
        for y in (-43,-26,37,46):
            z=deck_z(y)
            x=s*(vintage.shape(y/base.L)[1]-.56)
            box(x,y,z-.074,.45,1.11,.18,dark,.09)
            for dy in (-.27,.27):
                post(x,y+dy,z+.106,.11,.24,coal)
                post(x,y+dy,z+.346,.151,.066,rim)
    post(0,-18.65,2.11,.974,.18,dark,24)
    circle(0,-18.65,2.295,.786,.047,rim)
    for y in (-34,-23,-14.58,46.51):
        z=deck_z(y)
        post(0,y,z-.12,.57,.23,coal,16)
        post(0,y,z+.11,.516,.094,skin,16)
        post(0,y,z+.204,.407,.031,dark,16)
        for j in range(8):
            def point(i):
                return (.252*cos(i*pi/4),y+.252*sin(i*pi/4),z+.31)
            rod(point(j),point(j+1),.028,rim)
            if j%2==0:
                rod((0,y,z+.23),point(j),.024,skin)
    for y in (-39,-30,-28,-26,-21.4,-12.91,48.4):
        z=deck_z(y)
        box(0,y,z-.124,1.26,1.59,.198,dark,.056,top=pane)
        for j in range(9):
            box(0,y-.68+.17*j,z+.074,1.19,.091,.038,wood)


def draw(screw):
    vintage.hull('b1',rudder=False,screw=screw,paint=(rim,'717c85',dark,wood,'323b43'))
    casing()
    ease_slots()
    aircraft()
    bridge()
    basket()
    aerial()
    fittings()
    return pin,[('jp14',0,-18.65,2.29,0,-1),('jp25',0,-6.65,5.28,0,-1)]


def casing():
    # Lay boards in short runs using the actual sheer and deck edge frames.
    # Stagger the lower flood openings below the existing upper row.
    for j in range(-29,30):
        def frame(i):
            u=i/32
            w,d,z=vintage.shape(u)
            keel=-5.4*(1-.75*max(0,-u)**5-.85*max(0,u)**9)
            def corner(x,h):
                t=(z-h)/(z-keel)
                y=base.L*(u+.126*max(0,-u)**8*t-.089*max(0,u)**7*t**1.8)
                return V((x,y,h))
            return [corner(d,z),corner(d+.012,z-.1),corner(max(d*1.03,w*.845),z*.29)]
        start,end=frame(j),frame(j+1)
        for s in sides:
            for k in range(10):
                def plank(f,u):
                    x,y,z=f[0]
                    return (s*x*u,y,z+.021)
                a=k*.1+.005
                b=a+.071
                add([plank(start,a),plank(start,b),plank(end,b),plank(end,a)][::s],
                    random.choice(['61574d','504941','635649','534b44','5b534b']))
            for i in range(3):
                if (3*j+i)%13==0:
                    continue
                def slot(u,v):
                    x,y,z=start[1].lerp(start[2],v).lerp(end[1].lerp(end[2],v),u)
                    return (s*(x+.022),y,z)
                a=(i+.094)/3
                b=a+.238
                add([slot(a,.647),slot(a+.022,.808),slot(b,.808),slot(b-.022,.647)][::s],pane)
                add([slot(a+.022,.808),slot(a+.023,.84),slot(b,.84),slot(b,.808)][::s],skin)
    # Starboard anchor pocket and flukes.
    rod((1.49,41.72,1.09),(2.18,41.72,1.09),.692,dark,16)
    rod((2.18,41.72,1.09),(2.21,41.72,1.09),.55,pane,16)
    rod((2.28,41.72,.6),(1.72,41.72,2.19),.136,skin)
    for s in sides:
        rod((2.28,41.72,.6),(2.21,41.72+s*.53,.92),.115,skin)
        rod((2.21,41.72+s*.53,.92),(2.2,41.72+s*.39,1.24),.172,dark,5,.19)


def ease_slots():
    # Clip both rows, including the shared vintage hull's upper openings.
    # Only the dark flood patches above the waterline use these two paints.
    paints=[[v/255 for v in bytes.fromhex(c)] for c in (pane,vintage.deep)]
    colors=[]
    index=0
    for i,face in enumerate(base.f):
        stop=index+4*len(face)
        if len(face)==4 and base.colors[index:index+3] in paints and base.v[face[0]][2]>.3:
            pts=[V(base.v[j]) for j in face]
            clipped=[]
            for j,p in enumerate(pts):
                for q in (pts[j-1],pts[(j+1)%4]):
                    clipped.append(p.lerp(q,min(.29,.068/(p-q).length)))
            extra=list(range(len(base.v),len(base.v)+4))
            base.v.extend(clipped[4:])
            for j,p in zip(face,clipped):
                base.v[j]=p
            base.f[i]=tuple(face)+tuple(extra)
            colors.extend(base.colors[index:stop])
        colors.extend(base.colors[index:stop])
        index=stop
    base.colors=colors
