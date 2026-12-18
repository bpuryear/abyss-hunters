"""D187, September 1986. Bridge stations estimated from DN-ST-87-07134/07145."""
from slip import *


def gun_director(y,z):
    # SPG-60 trained ahead. The dish stands clear of the open triangular elevation arms.
    post(0,y,z,1.18,.27,steel,16,.92)
    post(0,y,z+.27,1.06,.23,black,16)
    post(0,y,z+.5,1.1,.51,ash,16,.81)
    box(0,y-.15,z+1,1.66,1.57,.95,steel,.22,shade,dy=-.31,t=.86)
    box(0,y-.96,z+1.26,1.28,.58,.78,shade,.1,steel)
    center=V((0,y+1.49,z+3.17))
    axis=V((0,.99,.141)).normalized()
    up=V((0,-axis.z,axis.y))
    def loc(x,h,d):
        return center+V((x,0,0))+up*h+axis*d
    def skin(r,d):
        return [loc(r*cos(tau*i/24),r*sin(tau*i/24),d) for i in range(24)]
    rows=[skin(r,d) for r,d in ((.29,-.16),(.86,-.04),(1.45,.29),(1.45,.39),
                                 (1.4,.39),(.81,.1),(.23,0))]
    add(rows[0],deck)
    for a,b,c in zip(rows,rows[1:],(steel,ash,pale,steel,'536976','405767')):
        join(b,a,c)
    add(rows[-1][::-1],shade)
    for i in range(12):
        rod(rows[0][i*2],rows[2][i*2],.046,shade,3,.6)
    rod(loc(0,0,-.64),loc(0,0,-.13),.32,steel,10)
    for s in sides:
        p=V((.69*s,y-.36,z+1.71))
        q=loc(.49*s,0,-.53)
        rod(p,q,.15,steel,5,.79)
        rod(p+V((0,.74,-.58)),q,.11,ash,4)
        rod(p+V((0,.36,-.29)),q-up*.75,.078,shade,4)
        rod(q-up*.75,q,.082,steel,4)
        rod(q-up*.75,loc(.49*s,-.75,-.06),.08,steel,4)
        rod(p,p+V((s*.28,0,0)),.32,shade,9)
        rod(q,loc(.49*s,0,-.08),.13,ash,5)
    rod(loc(-.68,0,-.53),loc(.68,0,-.53),.18,shade,8)
    for i in range(3):
        rod(rows[4][8*i+6],loc(0,0,1),.037,pale,4)
    rod(loc(0,0,.82),loc(0,0,1.18),.143,black,8)
    rod(loc(0,0,1.18),loc(0,0,1.27),.095,white,7)


def lamp(x,y,z,s):
    aim=V((s*.8,.6,0))
    side=V((.6,-s*.8,0))
    p=V((x,y,z+1.54))
    post(x,y,z,.19,.98,steel,7,.64)
    rod(p-V((0,0,.65)),p-V((0,0,.45)),.31,shade,8)
    for k in sides:
        a=p+side*.49*k
        rod(a,p+side*.22*k-V((0,0,.54)),.065,steel,4)
        rod(a,a-side*.16*k,.095,black,6)
    for a,b,r,c in ((-.49,.12,.4,steel),(.12,.24,.435,black),
                    (.24,.31,.426,pale),(.31,.32,.37,shade),(.32,.33,.326,'b4c9c5')):
        rod(p+aim*a,p+aim*b,r,c,12)
    for i in range(-2,3):
        q=p+aim*.35+V((0,0,.116*i))
        w=sqrt(.355**2-(.116*i)**2)
        rod(q-side*w,q+side*w,.025,deck,3)


def windows(y,z):
    # Seven front lights and two returns per cheek. The recess is built into
    # the shell so the lights stay legible without overlapping glass decals.
    low=ring(0,y,z,9.32,12.4,1.39)
    high=ring(0,y+.09,z+.92,9.48,12.58,1.47)
    for i,n in enumerate((0,5,2,7,2,5,0,0)):
        a,b,c,d=[V(p) for p in (low[i-1],low[i],high[i-1],high[i])]
        if not n:
            add([a,b,d,c],steel)
            continue
        if n==5:
            if i==1:
                e,f=a.lerp(b,.54),c.lerp(d,.54)
                add([a,e,f,c],steel)
                a,c=e,f
            else:
                e,f=b.lerp(a,.54),d.lerp(c,.54)
                add([e,b,d,f],steel)
                b,d=e,f
        normal=(b-a).cross(c-a).normalized()
        def pane(u,v,h,depth):
            return [a.lerp(b,r/n).lerp(c.lerp(d,r/n),t)-normal*depth
                    for r,t in ((u,h),(v,h),(v,1-h),(u,1-h))]
        for j in range(n):
            frame=pane(j,j+1,0,0)
            edge=pane(j+.088,j+.912,.075,0)
            light=pane(j+.126,j+.874,.113,.065)
            join(frame,edge,ash)
            join(edge,light,deck)
            l,r,t,q=light
            p=l.lerp(q,.69)
            u=r.lerp(t,.76)
            add([l,r,u,p],('193746','213e4b','203947')[j%3])
            add([p,u,t,q],glass)
            if i==3 and j%2:
                rod(q.lerp(t,.57)+normal*.072,l.lerp(r,.18)+normal*.073,.021,black,4)


def bridge(y,z):
    box(0,y,z-.18,10.2,13,.21,ash,.74,deck)
    box(0,y,z+.03,9.32,12.4,1.09,steel,1.39)
    windows(y,z+1.12)
    box(0,y+.09,z+2.04,9.48,12.58,.5,steel,1.47)
    box(0,y+.09,z+2.06,9.88,12.89,.119,shade,1.55)
    box(0,y,z+2.46,10,13,.2,ash,.61,deck)
    # Square-fronted flying bridge with a spray lip, plotting table and binnacle.
    box(0,y+6.17,z+2.66,8.64,.18,1.03,ash)
    box(0,y+6.23,z+3.62,8.86,.38,.17,pale,top=steel)
    box(0,y+4.02,z+2.66,1.86,1.01,.91,steel,.12,shade)
    box(0,y+4.02,z+3.57,2.01,1.11,.1,pale,.09,deck)
    post(0,y+5.45,z+2.66,.18,1.1,steel)
    post(0,y+5.45,z+3.76,.286,.18,black,10)
    post(0,y+5.45,z+3.94,.236,.094,pale,10,.83)
    # Aft block carries the gun director. Leave the gallery open around it.
    box(0,y-3.42,z+2.66,7.72,6.12,2.76,steel,.43)
    box(0,y-3.42,z+5.42,8,6.16,.19,pale,.46,deck)
    gun_director(y-4.3,z+5.61)
    # Access up the face between the two weather doors.
    for i in range(8):
        h=z+2.95+.344*i
        rod((-.31,y-.16,h),(.31,y-.16,h),.037,pale,4)
    for x in (-.31,.31):
        post(x,y-.16,z+2.74,.046,3.72,ash,5)
        for h in (2.94,4.18,5.46):
            rod((x,y-.4,z+h),(x,y-.16,z+h),.046,shade,4)
        rod((x,y-.16,z+6.46),(x,y-.48,z+6.66),.045,ash,4)
    for s in sides:
        rail((s*.31,y-.48,z+5.61),(s*3.46,y-.48,z+5.61),1.05)
        for h in (.525,1.05):
            rod((s*3.46,y-.48,z+5.61+h),(s*3.89,y-.91,z+5.61+h),.038,pale,3)
        rail((s*3.89,y-6,z+5.61),(s*3.89,y-.91,z+5.61),1.05)
        rail((s*4.81,y-5.45,z+2.66),(s*4.81,y+.83,z+2.66))
        for h in (.465,.93):
            rod((s*4.81,y+.83,z+2.66+h),(s*4.22,y+.83,z+2.66+h),.038,pale,3)
            rod((s*6.51,y-4.89,z+.02+h),(s*6.33,y-5.08,z+.02+h),.038,pale,3)
        rod((s*3.86,y+5.6,z+1.03),(s*4.25,y+6.16,z+2.51),.103,steel,4)
        box(s*4.22,y+3.49,z+2.66,.18,5.46,1.03,ash)
        box(s*4.22,y+3.40,z+3.62,.34,5.28,.17,pale,top=steel)
        for j in range(4):
            box(s*4.07,y+1.22+j*1.47,z+2.66,.15,.09,.95,steel,t=.59)
        for j in (1.79,4.71):
            x=s*3.43
            post(x,y+j,z+2.66,.16,1.25,steel,6,.7)
            post(x,y+j,z+3.91,.267,.17,deck,8)
            for k in sides:
                rod((x+.11*k,y+j-.15,z+4.15),(x+.11*k,y+j+.24,z+4.15),.092,black,6,1.29)
        box(s*1.26,y-.32,z+3.73,.69,.16,.86,shade)
        for j in range(5):
            box(s*1.26,y-.22,z+3.82+j*.157,.74,.16,.077,ash,dy=-.045)
        box(s*2.41,y-.35,z+2.77,1.14,.09,2.22,shade)
        box(s*2.41,y-.28,z+2.87,.97,.11,2.02,ash)
        rod((s*2.41,y-.23,z+4.29),(s*2.41,y-.2,z+4.29),.21,glass,10)
        box(s*2.67,y-.2,z+3.73,.27,.09,.062,deck)
        # Wing deck and knee braces beneath its projecting edge.
        box(s*5.38,y,z-.22,2.52,10.46,.24,steel,.32,deck)
        for a in (-4.44,-1.47,1.47,4.44):
            rod((s*4.92,y+a,z-1.72),(s*6.47,y+a,z-.21),.14,shade,4,.74)
        box(s*6.51,y+2,z+.02,.19,5.84,1.08,ash)
        box(s*5.61,y+4.92,z+.02,2.04,.19,1.08,ash)
        box(s*6.51,y+1.94,z+1.1,.26,5.7,.08,pale)
        rail((s*6.51,y-4.89,z+.02),(s*6.51,y-.92,z+.02))
        rail((s*6.33,y-5.08,z+.02),(s*4.51,y-5.08,z+.02))
        box(s*5.61,y+4.92,z+1.1,2,.26,.08,pale)
        post(s*6.12,y+4.49,z,.21,1.88,steel,7,.81)
        post(s*6.12,y+4.49,z+1.88,.123,.34,red,6,.56)
        post(s*6.12,y+4.49,z+2.22,.045,8.63,shade,4,.31)
        box(s*6.63,y+3.31,z+.41,.47,.79,.55,shade,top=steel)
        post(s*6.83,y+3.62,z+.49,.172,.34,'30795d' if s>0 else 'aa4334',8)
        box(s*5.91,y+.08,z+.06,.86,1.39,.72,steel,.07,deck)
        box(s*5.91,y+.08,z+.78,.94,1.46,.09,ash,.08,shade)
        post(s*5.54,y+2.59,z+.02,.182,1.27,steel,7,.68)
        post(s*5.54,y+2.59,z+1.29,.32,.17,deck,10)
        post(s*5.54,y+2.59,z+1.46,.24,.066,pale,9)
        lamp(s*5.66,y-3.73,z+.02,s)
        box(s*4.68,y-1.56,z+.14,.11,1.03,2.09,shade)
        box(s*4.76,y-1.56,z+.22,.09,.89,1.93,ash)
        box(s*4.82,y-1.56,z+1.3,.05,.5,.47,glass)
        box(s*5.48,y-1.51,z+2.14,1.84,2.27,.12,ash,.12,steel)
        for j in sides:
            rod((s*4.7,y-1.51+j*.92,z+1.64),(s*6.26,y-1.51+j*.92,z+2.14),.057,shade,4)
