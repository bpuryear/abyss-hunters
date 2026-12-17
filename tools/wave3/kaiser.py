"""USNS Henry J. Kaiser T-AO 187, 1987 study. Metres, +Y forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from durance import rail, cabins
from deck_paint import bake, soft_patch

smooth=[]
slate='475962'
haze='97a8b1'
hose='20282e'
buff='e4ab4d'

def serial(point,s):
    paths=[
        [(0,1),(1.4,0),(1.4,5)],[(.2,5),(2.6,5)],
        [(4,.6),(4.6,0),(6.6,0),(7.2,.6),(7.2,1.9),(6.6,2.5),(4.6,2.5),
         (4,1.9),(4,.6)],[(4.6,2.5),(4,3.1),(4,4.4),(4.6,5),(6.6,5),(7.2,4.4),(7.2,3.1),(6.6,2.5)],
        [(9,.6),(9,0),(12.2,0),(12.2,.7),(10,5)]]
    for c,offset,e in [(ink,-.23,.16),(white,0,.23)]:
        def pos(p):
            return point(.5+s*(p.x-6+offset)*.051,.21+(p.y-offset)*.087,e)
        for path in paths:
            for a,b in zip(path,path[1:]):
                a,b=V(a),V(b)
                d=(b-a).normalized()*.32
                n=V((-d.y,d.x))
                add([pos(p) for p in (a-d+n,b+d+n,b+d-n,a-d-n)],c)

def shell():
    old=None
    for y,w,m,z in [
        (-103.25,10.8,6.4,7),(-99,12.4,8.8,7),(-92,13.6,11.3,7),
        (-82,14.4,13.5,7),(-70,14.8,14.6,7),
        (-60,14.85,14.85,7),(-50,14.85,14.85,7),(-40,14.85,14.85,7),
        *[(i,14.85,14.85,3.65) for i in range(-40,51,10)],(50,14.85,14.85,7),
        (60,14.75,14.49,7.2),(71,14.04,13.1,7.83),(84,11.23,9.18,9.08),
        (92,7.69,5.04,10.16),(99,3.38,1.61,11.33),(103.25,.11,.05,12)]:
        a=max(0,-y/103.25)**12
        b=max(0,y/103.25)**7
        u=y+2*a-5*b
        d=10.7-7*a-3*b
        half=[(w,y,z),(w,y,z-.28),(m,u,.98),(m,u,.53),(m*.997,u,-.65),
              (m*.978,u+3*a,-d*.68),(m*.9,u+5*a,-d*.92),(m*.67,u+7*a,-d)]
        q=half+[(-x,l,h) for x,l,h in half[::-1]]
        if old and old[0][1]==y:
            add([old[0],q[0],q[-1],old[-1]],haze)
        elif old:
            tones=[pale,haze,shade,black,'9f4835',red,'753632']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(old,q,[slate]+tones+['653231']+tones[::-1])
            for s in sides:
                rail((s*old[0][0],*old[0][1:]),(s*w,y,z))
                def point(i,j,e):
                    x,l,h=V(old[1]).lerp(V(old[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                    return s*(x+e),l,h
                def patch(i,j,l,h,c,e=.065):
                    add([point(x,t,e) for x,t in [(i,j),(i,j+h),(i+l,j+h),(i+l,j)]][::s],c)
                for i in (.12,.43,.81):
                    patch(i,0,.054,.06,deck)
                    add([point(i,.06,.08),point(i+.012,random.uniform(.18,.52),.08),
                         point(i+.04,.06,.08)][::s],random.choice(['94857a','838f94','889698']))
                if y==84:serial(point,s)
                if y==99:
                    patch(.11,.17,.34,.2,shade,.16)
                    patch(.15,.19,.26,.16,ink,.19)
                    patch(.24,.37,.04,.45,rust,.18)
                    rod(point(.27,.29,.28),point(.27,.61,.28),.21,black)
                    rod(point(.08,.54,.31),point(.49,.54,.31),.19,deck)
        else:add(q[::-1],steel)
        old=q
    add(q,steel)
    oval(0,95,-6.9,3.3,7.7,3.3,red,12)
    for s in sides:
        x=5*s
        rod((x,-73,-5.8),(x,-95,-7),.56,red)
        box(x,-99,-10.2,.67,4,6.5,red,.22,dy=.8)
        for i in range(5):
            t=tau*i/5
            rod((x,-95,-7),(x+3*cos(t),-95.48,-7+3*sin(t)),.81,'aa8457',5,.38)

def lift(s,y,h):
    x=s*12.48
    # Two slide rails tied back to the post at head and foot.
    for z in (8.62,h-.75):
        box(s*11.7,y,z,2.36,1.96,.46,steel)
    for d in sides:
        post(x,y+.52*d,9,.13,h-9.65,black,6)
    with moving(('Port' if s<0 else 'Starboard')+' hose saddle',(x,y,14),'tz',h-16,12,s*.45):
        box(x,y,13.42,.94,1.7,1.29,buff,.12,deck)
        for d in sides:
            post(x,y+d*.52,13.28,.26,1.61,shade,6)
        for a,b,r,c in [(0,2.53,.39,pale),(1.78,2.15,.46,black),(2.31,2.86,.54,orange),(2.86,2.94,.35,ink)]:
            rod((x+s*a,y,14),(x+s*b,y,14),r,c,8)
        for d in sides:
            # A suspended bight of black hose on each side of the saddle.
            def bend(i):
                t=i*pi/12
                return (x+s*1.32,y+d*(1.55-1.32*cos(t)),13.91-4.82*sin(t))
            for i in range(12):
                rod(bend(i),bend(i+1),.19,hose,5)
            rod((x+s*1.32,y,14),bend(12),.084,steel)
            for i in (0,11):
                rod(bend(i),V(bend(i)).lerp(V(bend(i+1)),.29),.23,buff,6)

def signal(x,y):
    soft_patch(base,x,y,7.023,.77,.54,'222c36',slate)
    for s in sides:
        a=y+s*.19
        box(x+.08,a,7,.43,.22,.15,black,.05)
        rod((x,a,7.13),(x,y+s*.12,7.92),.127,'273c53',6)
        b=y+s*.24
        with moving('Forward wand' if s>0 else 'Aft wand',(x,b,8.37),'x',s*104,12):
            rod((x,b,8.37),(x,b+s*.41,8.18),.11,'304a66',6)
            rod((x,b+s*.38,8.2),(x+.13,b+s*.66,8.21),.092,white,6)
            rod((x+.12,b+s*.63,8.21),(x+.19,b+s*1.13,8.18),.085,'ff6322',6)
    box(x,y,7.81,.41,.58,.65,orange,.09)
    box(x,y,8.14,.43,.6,.095,buff,.09)
    post(x,y,8.46,.167,.32,'a06c4a')
    box(x+.146,y,8.63,.08,.29,.087,ink,.022)
    post(x,y,8.74,.227,.062,gold)
    post(x,y,8.8,.2,.145,gold,8,.66)

def gantry(y,h):
    for s in sides:
        x=s*10
        box(x,y,7,3.7,4.1,2.82,steel,.38,slate)
        box(x,y,9.82,1.61,1.93,h-9.82,haze,.21)
        for z in (11,17,h-1):
            box(x,y,z,1.96,2.25,.28,pale)
        box(x,y,h,2.83,2.7,.35,steel,.22,deck)
        post(x,y,h+.35,.09,6,shade,5)
        for d in sides:
            a=(x,y+d*.68,h-1)
            b=(s*14.38,y+d*.68,h+2.37)
            rod(a,b,.52,ash,4)
            rod((x,y+d*.68,h-2.33),b,.23,shade,4)
            rod((x,y+d*.68,h-5),(s*6,y+d*4,7.17),.079,black,3)
            box(s*6,y+d*4,7,.83,.73,.41,steel,top=buff,t=.58)
        box(s*14.38,y,h+2,.96,1.97,.73,pale,.11)
        if y==8:
            lift(s,y,h)
            for d in sides:
                rod((s*14.38,y+.52*d,h+2),(s*12.48,y+.52*d,h-.44),.079,black,3)
        else:
            for d in sides:
                # Stowed hoses hang in long narrow loops.
                pts=[(s*14.4,y+d*.67,h+2),(s*14.3,y+d*1.61,11),
                     (s*14,y+d*1.37,9.1),(s*13.4,y+d*.68,8.79),
                     (s*13.15,y+d*.41,10),(s*13.66,y+d*.4,h+1.94)]
                for a,b in zip(pts,pts[1:]):rod(a,b,.156,hose,5)
                rod(pts[1],V(pts[1]).lerp(V(pts[2]),.3),.194,buff)
            box(s*13.7,y,9.52,1.73,2.17,.63,steel)
            rod((x,y,9.6),(s*14.4,y,9.84),.26,shade)
        box(x,y+2.9,7,3,1.76,1.41,shade,.14)
        rod((x-s,y+2.9,8.45),(x+s,y+2.9,8.45),.66,black,8)
        for d in sides:
            a=x+d
            rod((a,y+2.9,8.45),(a+d*.18,y+2.9,8.45),.86,pale,8)

def waist():
    box(0,5,6.19,29.7,90,.81,haze,0,slate)
    box(0,5,3.65,24.55,90,2.54,black)
    for s in sides:
        # Recessed doors and louvres behind the open-sided passage.
        for j in range(12):
            y=-36+j*7
            def panel(a,b,w,h,c,e):
                add([(s*(12.275+e),a+i,b+k) for i,k in
                     [(-w,0),(w,0),(w,h),(-w,h)]][::s],c)
            panel(y,3.68,.58,2.09,shade,.035)
            panel(y,4.99,.28,.42,ink,.056)
            for k in range(3):
                panel(y+2,4.54+.29*k,.81,.11,steel,.044)
        x=s*14.74
        for i in range(26):
            a=-39+i*3.5
            post(x,a,3.65,.14,2.54,steel,4)
            rod((x,a,5.2),(x,a+.86,6.22),.093,steel,4)
        for h in (3.65,7):rail((x,-40,h),(x,50,h))
        stripe(s*8,-40,7.022,s*8,50,.13,buff)
        # Broken safety line around the working area.
        for j in range(9):
            stripe(s*11.9,4.6+j*.82,7.036,s*13.8,5.05+j*.82,.21,buff)
        for y in range(-36,50,12):
            box(s*6.3,y,7,2.04,4,.56,shade,.22,pale)
            for d in sides:box(s*6.3+d*.63,y,7.56,.11,3.84,.14,steel)
    oildeck(-40,50,7,8)
    for y,h in [(-29,23),(-11,24),(8,26),(34,26)]:gantry(y,h)
    circle(12.3,3,7.029,1.25,.09,white)
    signal(12.3,3)

def aft():
    platform(-87,10,24,31,7)
    cabins(-71,-40,7,26,2)
    cabins(-69,-43,12.82,20,2)
    cabins(-68,-44,18.64,19,1)
    pilot(-48,21.55,24)
    tower(-55,21.55,14)
    for z,h,c in [(21.55,6,haze),(27.55,1,'225288'),(28.55,.55,buff),
                  (29.1,1,'225288'),(30.1,2,haze),(32.1,.83,black)]:
        box(0,-62-(z-21.55)*.14,z,7.8,7.97,h,c,1.23,dy=-.14*h)
    for s in sides:
        post(9*s,-48,24.33,.11,5.2,pale,5)
        rail((s*11,-51.92,24.33),(s*11,-44.8,24.33))
        post(1.91*s,-64,32.93,1.19,.68,ink)
        for j in range(5):
            box(3.91*s,-62.57,22.6+j*.56,.18,4.53,.24,deck)
        for z in (9.91,12.82):
            rail((13*s,-70,z),(13*s,-41,z))
        rail((9.92*s,-68,18.64),(9.92*s,-44,18.64))
        for y in (-61,-51):
            x=s*12.3
            for d in sides:
                a=y+2.84*d
                rod((x-s*1.62,a,12.82),(x-s*1.62,a,17.8),.24,pale)
                rod((x-s*1.62,a,17.8),(x,a,17.8),.21,pale)
                rod((x,a,17.8),(x,a,15.6),.065,black)
            box(x,y,13.37,2.5,7.73,1.03,'ad3921',1.1,t=1.16)
            box(x,y,14.4,3,9,.19,white,1.33)
            box(x,y,14.59,2.91,8.88,1.23,'ee5826',1.3,t=.68)
            box(x,y,15.82,1.7,2,.58,glass,.31)
            box(x,y,16.4,1.93,2.26,.18,orange,.42)

def bow():
    for s in sides:
        for y,z in [(75,8),(83,8.81)]:
            x=s*4
            post(x,y,z,.89,1.49,steel)
            post(x,y,z+1.49,1.12,.29,black)
        rod((s*4,83,10.21),(s*4.1,95,11.02),.19,black)
        for j in range(3):
            x=s*(3+j*2)
            post(x,65,7.38,.58,1.52,ash)
            post(x,65,8.9,.7,.21,black)
    post(0,86,9,.29,9,ash,7,.67)
    box(0,86,16.48,5.25,.53,.23,steel)
    for s in sides:
        for j in range(6):
            y=51+j*3.45
            x=s*(14.86-.013*min(9,y-50)-.071*max(0,y-59))
            add([(x,y+i,4.55+k) for i,k in
                 [(-.33,0),(.33,0),(.33,.36),(-.33,.36)]][::s],black)
    cabins(50,62,7,20,1)
    box(0,56,9.91,9.6,5,.53,shade,.48,haze)

if __name__=='__main__':
    begin('kaiser',206.5)
    shell()
    aft()
    waist()
    bow()
    bake(base)
    finish((13,6,14),smooth)
