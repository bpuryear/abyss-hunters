"""João Belo F480. Approximate 1987 silhouette based on sister ship F481."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

sea='566c6c'
fog='b1bfbd'
navy='203553'
verm='e5302e'
lemon='ffce32'

def shell():
    prev=None
    for y,b,w,h in [
        (-51.35,3.63,3,3.85),(-48,4.23,3.58,3.85),(-42,4.93,4.41,3.85),
        (-36,5.4,5,3.85),(-30,5.68,5.41,3.85),(-24,5.82,5.69,3.85),
        (-18,5.88,5.82,3.85),(-12,5.9,5.85,3.85),(-6,5.9,5.86,3.85),
        (0,5.9,5.87,3.85),(6,5.9,5.83,3.85),(8,5.9,5.8,6.25),
        (13,5.86,5.63,6.25),(19,5.71,5.33,6.25),(24,5.46,4.95,6.25),
        (29,5.07,4.36,6.38),(34,4.49,3.64,6.62),(41,3.17,2.29,7.16),
        (45,2.12,1.41,7.59),(48,1.19,.74,7.98),(51.35,.034,.02,8.49)]:
        aft=max(0,-y/51.35)**8
        rake=max(0,y/51.35)**5
        u=y-4.8*rake+.94*aft
        d=3.9-2.83*aft-rake*1.85
        side=[(b,y,h),(b,y,h-.19),(w,u,.47),(.99*w,u,-.34),
              (.89*w,u+.5*aft,-.68*d),(.68*w,u+aft,-.91*d),(.32*w,u+2*aft,-d)]
        cur=side+[(-x,l,z) for x,l,z in reversed(side)]
        if prev:
            bands=[pale,'9dadae',black,'a05543',red,'813b35']
            join(prev,cur,[sea]+bands+['633739']+bands[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*b,y,h))
                def patch(a,v,l,k,c,e=.032):
                    quad=[]
                    for p,q in [(a,v),(a,v+k),(a+l,v+k),(a+l,v)]:
                        x,t,z=V(prev[1]).lerp(V(prev[2]),q).lerp(V(cur[1]).lerp(V(cur[2]),q),p)
                        quad.append((s*(x+e),t,z))
                    add(quad[::s],c)
                for a in (.16,.64):
                    patch(a,.038,.082,.058,deck)
                    if y!=41:
                        patch(a,.096,.026,random.uniform(.08,.35),'918882')
                        patch(a+.045,.096,.014,random.uniform(.05,.2),'868d8c')
                if y==41:
                    # F480, tall dark stencilling on the flared bow.
                    for i,j,l,k in [(0,0,4,1),(0,1,1,7),(1,3,2.5,1),
                            (5,0,1,4),(6,4,2,1),(5,4,1,1),(8,0,1,8),
                            (10,1,1,6),(13,1,1,6),(11,0,2,1),(11,3,2,1),(11,7,2,1),
                            (15,1,1,6),(18,1,1,6),(16,0,2,1),(16,7,2,1)]:
                        patch(.5+(s*(i+l/2-9.5)-l/2)*.041,.257+j*.045,l*.041,k*.045,ink,.057)
                if y==48:
                    patch(.15,.23,.5,.14,shade,.08)
                    patch(.22,.255,.36,.09,ink,.11)
        else:add(cur[::-1],steel)
        prev=cur
    add(cur,steel)
    rail((-3.61,-51.35,3.85),(3.61,-51.35,3.85))
    for s in sides:
        for x,y,z in [(3,-48,3.85),(4.21,-37,3.85),(4.72,15,6.25),
                      (4.51,25,6.29),(3.67,34,6.65),(1.87,43,7.4)]:
            box(s*x,y,z-.17,.69,1.32,.33,shade)
            for t in (-.32,.32):
                post(s*x,y+t,z+.16,.16,.42,black)
                post(s*x,y+t,z+.58,.21,.085,steel)
        for y,z in [(-46,3.85),(39,7.05)]:
            post(s*1.21,y,z-.17,.55,.54,steel)
            post(s*1.21,y,z+.37,.32,.53,deck)
            post(s*1.21,y,z+.9,.42,.1,fog)
        rod((s*1.21,39,7.55),(s*.87,46,7.83),.11,black)
    # Stylised canvas housings
    for y,z in [(33.1,6.64),(24,8.6),(-28,6.31),(-39,3.85)]:
        t=1 if y>0 else -1
        post(0,y,z-.24,2.24,.81,deck,12)
        post(0,y,z+.57,2.31,.15,pale,12)
        box(0,y,z+.72,4.41,5.06,1.15,fog,.89,t=.98)
        box(0,y,z+1.87,4.32,4.96,1.35,fog,.87,dy=-.77*t,t=.56)
        for s in sides:
            box(2.19*s,y,z+.96,.084,1.34,.6,steel)

def buildings():
    for a,b,z,w,h in [(-32,-11,3.85,7.85,2.46),(-10,8,3.85,4,2.4),
                       (8,27,6.25,8.04,2.35),(8,21,8.6,7.6,1.92)]:
        box(0,(a+b)/2,z,w,b-a,h-.18,ash,.55)
        box(0,(a+b)/2,z+h-.18,w+.36,b-a+.16,.18,pale,.58,sea)
        for s in sides:
            x=s*w/2
            for i,y in enumerate(range(a+2,b-1,3)):
                if i%3==0:
                    box(x,y,z+.12,.14,.99,h-.44,shade)
                    box(x+s*.09,y,z+.21,.093,.83,h-.62,fog)
                    box(x+s*.15,y+.19,z+.91,.08,.22,.065,deck)
                elif i%3==1:
                    box(x,y,z+.45,.18,2.29,1.12,deck)
                    for j in range(5):box(x+s*.12,y,z+.5+j*.22,.131,2.21,.068,steel)
                else:
                    for l in (-.8,0,.8):
                        rod((x,y+l,z+1.09),(x+s*.14,y+l,z+1.09),.2,glass,10)
            if a==-32:
                rail((s*4,-31.3,6.31),(s*4,-11.61,6.31))
    box(0,14,10.52,10.8,13.86,.23,fog,.92,sea)
    box(0,14.8,10.75,7.72,10.79,.89,fog,1.34)
    box(0,14.8,11.64,7.72,10.79,.95,glass,1.34,dy=.21,t=1.034)
    box(0,15,12.59,8.62,11.81,.21,pale,1.56,sea)
    for j in range(-4,5):
        rod((.63*j,20.2,11.64),(.65*j,20.61,12.59),.062,pale,4)
    for s in sides:
        rod((s*3.16,19.56,11.64),(s*3.28,19.94,12.59),.075,fog,4)
        for y in range(11,20):
            rod((s*3.87,y,11.64),(s*4,y+.24,12.59),.071,fog,4)
        box(s*5.27,14,10.75,.26,11.78,.94,fog)
        box(s*4.4,19.71,10.75,1.54,.27,.94,fog)
        rail((s*5.19,8.26,10.75),(s*3.26,7.31,10.75))
        post(s*5,19.62,11.69,.18,.33,verm if s<0 else '49d89a')
        for y in range(9,21,3):
            rod((s*3.77,y,9.37),(s*5.22,y,10.6),.13,steel,4)
        for y in (-24,-22,-14,-12):
            rod((s*1.89,y,6.89),(s*3.66,y,6.89),.53,white,9)
            for x in (2.25,3.11):
                rod((s*x,y,6.89),(s*(x+.13),y,6.89),.56,shade,9)
                box(s*x,y,6.31,.14,1.14,.29,steel)
        for y in (-8,-3,2):
            rod((s*2.74,y,3.85),(s*3.44,y,7.29),.14,steel)
            rod((s*3.44,y,7.29),(s*4.53,y,7.44),.14,pale)
        for y in (-5.56,-.51):
            box(s*4.05,y,4.65,2.12,4.83,.21,black,.57)
            box(s*4.05,y,4.86,1.96,4.71,.52,steel,.56,sea)
            box(s*4.05,y,5.38,1.92,4.68,.41,'93958b',.59,dy=-.23,t=.71)
            for a in (-1.57,1.57):
                rod((s*3.35,y+a,4.68),(s*3.75,y+a,3.85),.122,shade)
                rod((s*4.73,y+a,4.68),(s*4.44,y+a,3.85),.122,shade)

def skyline():
    box(0,6.44,6.25,4.65,4.65,2.35,steel,.22,sea)
    box(0,-6.21,6.25,4.45,6.29,7.24,fog,1.05,dy=-.37,t=.94)
    box(0,-6.58,13.49,4.37,6.12,1.06,black,1.04,dy=-.16)
    for s in sides:
        post(s*.91,-7,14.55,.72,.31,ink)
        for x,r,c in [(2.26,.89,navy),(2.31,.68,white),(2.35,.42,navy),(2.39,.18,lemon)]:
            rod((s*2,-6.39,11.24),(s*x,-6.39,11.24),r,c,16)
        for i in range(3):
            box(s*2.24,-7.31+i*.6,7.76,.12,.28,.88,deck)
        post(s*2.22,-3.45,6.25,.1,13.7,steel,6,.41)
        rod((s*2.22,-3.45,17.21),(s*2.22,-1.23,17.21),.055,deck)
    def point(a,b,k):
        r=1.91-1.59*k
        return (a*r,6.62+b*r-.72*k,8.6+14.9*k)
    for a in sides:
        for b in sides:
            rod(point(a,b,0),point(a,b,1),.146,steel,5,.48)
            for i in range(7):
                rod(point(a,b,i/7),point(b,-a,(i+1)/7),.069,shade,4)
                rod(point(a,b,i/7),point(b,-a,i/7),.074,steel,4)
        rod(point(a,-1,.91),(a*2.22,-3.45,19.88),.027,deck,3)
        rod(point(a,-1,.86),(a*4.76,8.94,10.75),.023,deck,3)
    for k,w in [(3,4.08),(5,3.57),(7,2.64)]:
        x,y,z=point(0,0,k/7)
        box(0,y,z,w*2,.74,.19,shade)
        box(0,y,z+.19,2.26,2.42,.21,pale,.42,sea)
        for s in sides:
            rod((0,y,z-1.57),(s*w,y,z),.092,steel)
            post(s*w,y,z,.073,1.52,deck)
            rod((s*w,y,z),(s*4.19,7.71,10.75),.023,deck,3)
    post(0,5.9,23.9,.13,3.39,deck)
    box(0,5.9,24.65,4.15,.58,.29,fog)
    box(0,8.55,19.36,3.39,4.33,.21,steel,.39,sea)
    rod((0,6.46,16.2),(0,10.21,19.36),.19,steel)
    post(0,9.38,19.57,.54,1.29,ash)
    oval(0,9.38,21.15,1.79,.75,1.14,fog)
    post(0,-16.27,6.31,1.35,3.25,ash,10,.8)
    box(0,-16.27,9.56,3.07,2.79,.31,pale,.55,sea)
    oval(0,-16.27,10.87,1.34,1.37,1.21,fog)
    post(0,-50.9,3.85,.091,5.76,pale)
    with moving('Bandeira',(0,-50.9,9.4),'z',22,3):
        def cloth(i,h):
            return (.14*sin(i*.88)+.06*i,-50.9-.28*i,9.4-h-.034*i+.07*sin(i*.8))
        for i in range(10):
            for s in sides:
                add([cloth(i,0),cloth(i+1,0),cloth(i+1,1.74),cloth(i,1.74)][::s],
                    '158056' if i<4 else verm)
            # Gold sphere and shield in relief at the colour change.
        x,y,z=cloth(4,.87)
        rod((x-.22,y,z),(x+.22,y,z),.406,lemon,14)
        rod((x-.24,y,z),(x+.24,y,z),.28,verm,9)
        rod((x-.26,y,z),(x+.26,y,z),.192,white,9)

def watch():
    x,y,z=3,-19.56,6.31
    oil='ec6025'
    for s in sides:
        a=x+s*.13
        b=y+s*.21
        box(a+.081,b,z,.37,.193,.143,black,.052)
        rod((a,b,z+.1),(a+.04,y+s*.18,z+.55),.112,navy,7)
        rod((a+.04,y+s*.18,z+.55),(x,y+s*.11,z+.92),.133,navy,7)
    box(x,y,z+.82,.361,.447,.51,navy,.079,t=1.12)
    box(x,y,z+.97,.444,.502,.48,oil,.093,t=1.08)
    for h,c in [(1.06,ink),(1.32,white)]:box(x,y,z+h,.48,.54,.074,c,.104)
    box(x+.242,y,z+.99,.03,.041,.44,black)
    post(x,y,z+1.45,.097,.12,'a05c3b')
    with moving('Lookout',(x,y,z+1.48),'y',-29,6,.32):
        oval(x+.012,y,z+1.63,.151,.151,.182,'bd7850',9)
        oval(x+.154,y,z+1.62,.041,.043,.048,'b86b48',6)
        box(x+.133,y,z+1.643,.06,.255,.046,ink,.02)
        post(x,y,z+1.71,.199,.035,lemon,10)
        oval(x,y,z+1.761,.165,.169,.112,lemon)
    with moving('Lifting the lifebuoy',(x,y,z+1.38),'y',-66,6):
        for s in sides:
            shoulder=(x,y+s*.284,z+1.38)
            elbow=(x+.269,y+s*.411,z+1.133)
            hand=(x+.591,y+s*.435,z+1.157)
            rod(shoulder,elbow,.116,navy,8,.8)
            oval(*shoulder,.116,.114,.119,navy,7)
            rod(elbow,hand,.097,navy,7,.76)
            rod((x+.49,y+s*.43,z+1.149),hand,.089,lemon,7)
            oval(*hand,.116,.093,.108,'edab41',7)
        def rim(i):
            a=tau*i/32
            return (x+.656,y+.43*cos(a),z+1.157+.43*sin(a))
        for i in range(32):
            def band(j):
                a=tau*j/32
                return [(x+.656+.096*sin(b),y+(.43+.096*cos(b))*cos(a),
                         z+1.157+(.43+.096*cos(b))*sin(a)) for b in (k*tau/10 for k in range(10))]
            join(band(i+1),band(i),white if i%8 in (3,4) else 'ff4d17')
        def line(i):
            a=tau*i/32
            r=.516+.057*abs(cos(4*a))
            return (x+.68,y+r*cos(a),z+1.157+r*sin(a))
        for i in range(32):rod(line(i),line(i+1),.016,'e8c896',4)
    for t in (-1,1):
        a=y+t*1.43
        box(2.45,a,z,1.81,.96,.89,steel,.088)
        box(2.45,a,z+.89,1.88,1.03,.132,fog,.09,sea)
        for h in (.18,.69):box(3.37,a,z+h,.08,.73,.092,pale)
        for i in range(4):circle(2.51,a,z+1.035,.16+.051*i,.048,'c59a68')

if __name__=='__main__':
    begin('belo',102.7)
    shell()
    buildings()
    skyline()
    watch()
    bake(base)
    soft_patch(base,3,-19.56,6.323,.79,.86,ink,sea)
    finish((3.39,-19.56,7.69))
