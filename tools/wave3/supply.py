"""Fleet train. Full hulls at loaded trim, derricks in local deck service."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

def plating():
    prev=None
    for u,w,m in [(-1,stern,.37),(-.97,stern+.06,.57),(-.89,.92,.77),(-.76,.97,.92),(-.59,1,.99),(-.37,1,1),(0,1,1),(.35,1,1),(.48,.985,.963),(.62,.924,.867),(.74,.795,.692),(.84,.602,.461),(.92,.361,.219),(.97,.163,.078),(1,.005,.004)]:
        y=L*u
        rake=max(u,0)**5*6
        aft=max(-u,0)**8
        z=Z+rise*max(0,(u-.62)/.38)**1.8
        d=D*(1-.57*aft-.35*max(0,u)**6)
        q=[(B*w,y,z),(B*w,y,z-.28),(B*m,y-rake,.8),(B*m,y-rake,-.42),(B*m*.98,y-rake+aft*2,-d*.59),(B*m*.89,y-rake+aft*4,-d*.84),(B*m*.64,y-rake+aft*6,-d)]
        q+= [(-x,a,b) for x,a,b in q[::-1]]
        if prev:
            colors=[pale,skin,'282f34','994e42',red,'723b36']
            join(prev,q,[deck]+colors+['643334']+colors[::-1])
            for s in sides:
                def pos(a,b,extra=.04):
                    p=V(prev[1]).lerp(V(prev[2]),b).lerp(V(q[1]).lerp(V(q[2]),b),a)
                    return s*(p.x+extra),p.y,p.z
                def patch(a,b,t,h,c):
                    add([pos(i,j) for i,j in [(a,b),(a,b+h),(a+t,b+h),(a+t,b)]][::s],c)
                for i in range(4):
                    a=random.uniform(.04,.91)
                    patch(a,.025,.033,.053,deck)
                    patch(a,.079,.012,random.uniform(.1,.66),random.choice(['7a898c','807f77','75878d']))
                if u==.97:
                    rod(pos(.24,.34,-.3),pos(.24,.34,.4),1,black,10)
                    rod(pos(.24,.34,.43),pos(.24,.57,.44),.34,ash)
                    rod(pos(.02,.52,.41),pos(.47,.52,.41),.28,shade)
                p=(s*prev[0][0],*prev[0][1:]);r=(s*q[0][0],*q[0][1:])
                if u>.62 or u<-.59:rail(p,r)
                else:rod(p,r,.118,ash,4)
        else:add(q[::-1],steel)
        prev=q
    add(q,steel)
    oval(0,L-9,-D*.59,2.5,7.3,2.7,red,12)
    for s in sides:
        x=s*B*.36
        rod((x,-L*.68,-D*.57),(x,-L*.91,-D*.7),.58,red)
        box(x,-L*.952,-D,.68,4,D*.78,red,.2,dy=1)
        for j in range(5):
            a=tau*j/5
            rod((x,-L*.91,-D*.7),(x+cos(a)*2.75,-L*.91-.49,-D*.7+sin(a)*2.75),.72,'a38354',5,.4)
        for y in [.73,.79]:
            post(x,y*L,Z,.83,1.86,shade)
            post(x,y*L,Z+1.7,1.05,.26,black)
        rod((x,.79*L,Z+1.4),(s*B*.28,.93*L,Z+rise*.66),.24,black)

def accommodation(y,z,w,l,h):
    box(0,y,z,w,l,h,steel,.63,deck)
    for j in range(h//3):
        b=z+j*3
        box(0,y,b+2.78,w+.53,l+.52,.23,ash,.68,deck)
        for s in sides:
            x=w*s/2
            for i in range(int(l/2.25)-1):
                a=y-l/2+2.2+i*2.25
                if i%5==j%4:
                    box(x,a,b+.25,.32,1.2,2.21,shade)
                    box(x+s*.17,a,b+.36,.13,.94,2,ash)
                    box(x+s*.26,a,b+1.68,.08,.42,.39,glass)
                elif i%6==4 and j==1:
                    for k in range(4):box(x,a,b+.96+k*.36,.23,1.78,.19,deck)
                elif (i+j)%7:box(x,a,b+1.52,.16,.85,.6,glass)
        for i in range(-int(w/2.5),int(w/2.5)+1):
            box(i*1.1,y+l/2,b+1.58,.6,.18,.54,ink)

def wheelhouse(y,z,w):
    box(0,y,z,w,7,1.12,ash,1)
    box(0,y,z+1.12,w+.15,7.13,1.39,glass,1,dy=.39)
    for i in range(-7,8):
        x=(w-2)*i/14
        rod((x,y+3.57,z+1.08),(x,y+3.99,z+2.56),.103,pale,4)
    box(0,y+.28,z+2.49,w+1,8,.35,pale,1,deck)
    for s in sides:
        for i in range(-2,3):box(s*(w/2+.08),y+i,z+1,.18,.14,1.5,pale,dy=.39)
        x=s*(w/2+1.89)
        box(x,y,z-.66,3.71,5.65,.36,deck,.38)
        for i in (-2,2):
            rod((x+s*1.63,y+i,z-.5),(x-2*s,y+i,z-2.6),.19,shade)
        box(x,y,z-.31,4.2,6,.34,pale,.4,deck)
        box(x,y+2.8,z,4,.34,1.26)
        box(x+1.88*s,y,z,.26,5.6,1.21)
        rod((x+1.82*s,y,z),(x-2*s,y,z-3),.21,shade)
        post(x,y+2.8,z+1.22,.32,.57,orange if s<0 else '45bc92')
    rail((-w/2,y+3.91,z+2.84),(w/2,y+3.91,z+2.84))

def pole(y,z,h):
    for s in sides:
        rod((s*2,y-2,z),(0,y,z+h*.71),.26,shade)
        rod((s*5,y,z+h*.57),(0,y,z+h*.78),.053,black)
        foot=(s*6.8,y-3,z)
        box(foot[0],foot[1],z,.55,.55,.28,shade)
        rod((0,y,z+h*.83),foot,.057,deck)
    post(0,y,z,.64,h,shade,8,.22)
    for a,w in [(.57,11),(.77,6)]:
        box(0,y,z+a*h,w,1.03,.28,black)
        for s in sides:
            post(s*(w/2-.19),y,z+a*h,.084,2.27,black)
    box(1.2,y,z+h-2.2,2.43,.12,1.42,orange)
    box(.61,y-.03,z+h-1.61,1.23,.19,.83,'263956')

def gig(y,z):
    for s in sides:
        x=s*(B-2.09)
        loft([ring(x,y,z+.37,1.21,6,.5),ring(x,y,z+1.43,3,9,1.34),ring(x,y,z+1.67,3.1,9.1,1.34)],orange,deck)
        box(x,y,z+1.67,2.56,5.88,.8,glass,.67)
        box(x,y,z+2.41,2.6,6,.23,white,.63)
        for a in (-2.7,2.7):
            rod((x-s*2,y+a,z),(x-s*1.74,y+a,z+4),.2,steel)
            rod((x-s*1.74,y+a,z+4),(x,y+a,z+4.58),.19,pale)
            rod((x,y+a,z+4.58),(x,y+a,z+2.41),.067,ink)
            box(x,y+a,z,2.22,.4,.65,shade)

def drum(x,y,z,active):
    for s in sides:box(x,y+s*1.42,z,1.44,.31,1.92,steel,.14,t=.72)
    def reel():
        rod((x,y-1.29,z+1.45),(x,y+1.29,z+1.45),1,black,12)
        for s in sides:
            a=y+s*1.09
            rod((x,a,z+1.45),(x,a+.15,z+1.45),1.26,gold,12)
        for j in range(3):
            a=tau*j/3
            rod((x+cos(a),y-.93,z+1.45+sin(a)),(x+cos(a),y+.98,z+1.45+sin(a)),.087,rust)
    if active:
        with moving('Hauling drum',(x,y,z+1.45),'y',360,4,0):reel()
    else:reel()

def crane(y,s,angle):
    x=s*(B-4)
    post(x,y,Z,1.52,3,shade,10,.89)
    with moving('Deck crane '+('starboard' if s>0 else 'port'),(x,y,Z+3),'z',-s*angle,12,s+1):
        z=Z+3
        post(x,y,z,1.54,.58,black,12)
        box(x,y-.72,z+.53,3.35,4.4,2.83,ash,.47,deck)
        box(x,y+1,z+1.63,3.45,1.76,1.53,glass,.27)
        box(x,y+1,z+3.16,3.6,2,.22,pale,.35)
        def node(t,a=0,b=0):
            return (x+a*(.73-.41*t),y+1+11*t,z+3.57+6*t+b*(.93-.53*t))
        tip=node(1)
        for a in sides:
            p=(x+a*.69,y-2.3,z+7.41)
            rod((x+a,y-2,z+2),p,.18,shade)
            rod(p,tip,.079,ink)
            rod((x+a*.71,y+.39,z+3),p,.12,steel)
            for b in sides:rod(node(0,a,b),node(1,a,b),.14,pale)
            for j in range(8):
                k=(-1)**j
                rod(node(j/8,a,k),node((j+1)/8,a,-k),.078,steel)
        rod((x-.64,*tip[1:]),(x+.64,*tip[1:]),.52,gold,8)
        p=(x,tip[1],tip[2]-4.46)
        for s1 in sides:rod((x+s1*.31,*tip[1:]),p,.067,black)
        box(x,p[1],p[2]-.66,.88,.74,1.05,orange,.18)
        rod((x,p[1],p[2]-.65),(x,p[1],p[2]-1.3),.15,ink)
        rod((x,p[1],p[2]-1.3),(x+.32,p[1],p[2]-1.05),.12,ink)

def rig(y,h,wet):
    x0=B-5.05
    z=Z+h
    box(0,y,Z,2*x0+3,4,1.14,shade,.5,deck)
    if not wet or key=='sacramento':
        box(0,y,z-2,2*x0,1.15,.95,ash,top=deck)
        rail((-x0,y,z-1.05),(x0,y,z-1.05))
    for s in sides:
        x=x0*s
        box(x,y,Z,2,2.68,h,ash,.31,t=.62)
        box(x,y,z-.72,2.7,3,.71,steel,.33,deck)
        for a in sides:
            rod((x+.61*a,y-1.33,Z+1),(x+.43*a,y-.87,z-.4),.104,shade)
        for i in range(1,h-1):
            box(x,y-1.36+.028*i,Z+i,1.16,.15,.103,shade)
        if wet:
            tip=(x+s*4.7,y,z+2.65)
            rod((x,y,z-1.45),tip,.78,steel,6,.69)
            for j in range(4):
                a=x+s*(.85+j)
                rod((a,y-.75,z-.68+.85*j),(a,y+.75,z-.68+.85*j),.23,deck,7)
            for i in range(2):
                p=(x+s*(1.46+1.68*i),y,z-.43+1.52*i)
                lead_z=p[2]
                for j in range(14):
                    t=(j+1)/14
                    r=(x+s*(1.46+1.68*i),y+8*t,lead_z-sin(pi*t)*(h-4.6+.31*i)-t*2)
                    assert r[2]-.29>Z+1.6, (key,r)
                    rod(p,r,.247,black,6)
                    if j in (4,9):rod(p,V(p).lerp(V(r),.26),.29,gold)
                    p=r
                rod((x,y,z-.46),p,.085,ink)
                rod((x,y,z-2.34),p,.14,steel)
        else:
            box(x,y,z,4.47,2,.62,pale,top=deck)
            rail((x-2,y-.84,z+.62),(x+2,y-.84,z+.62))
            rod((x+s*.68,y,Z+1),(x+s*1.89,y,z),.29,steel)
            rod((x+s*1.81,y,z),(x+s*1.81,y,Z+3),.079,black)
            box(x+s*1.76,y,Z+3,1,1.33,1.45,gold)
        box(x,y-2.51,Z,3.05,2.48,3.3,steel,.33,deck)
        for j in range(5):box(x+s*1.54,y-2.51,Z+.85+.37*j,.16,1.84,.18,deck)

def sternwork(a,b):
    z=Z+3.3
    broad=key=='wichita'
    w=B*(1.81 if broad else 1.66)
    recess=w-3 if broad else w
    box(0,(a-L)/2,Z-.2,recess,L+a,3.48,shade,1,deck)
    for s in sides:
        box(s*recess/2,(a-L)/2,Z+.41,.22,L+a-2,2.58,black)
        if broad:
            box(s*recess*.24,-L,Z+.36,recess*.445,.21,2.61,ink)
            for j in range(4):
                box(s*(1+j*3.12),-L-.11,Z,.26,.28,3.28,ash)
        for j in range(2,int(a+L)-1,3):
            box(s*w/2,j-L,Z,.38,.23,3.28,ash)
    box(0,(a-L)/2,z-.39,w+.9,L+a,.39,ash,1.4,deck)
    circle(0,a-13,z+.08,7,.29,white)
    for s in sides:
        stripe(s*2,a-16,z+.09,s*2,a-10,.43,white)
        stripe(s*(w/2-.54),a-.45,z+.12,s*(w/2-.54),-L+1.33,.23,white)
    stripe(-2,a-13,z+.09,2,a-13,.42,white)
    box(0,(a+b)/2,Z,w,b-a,12,steel,.63,deck)
    box(0,(a+b)/2,Z+11.63,w+.67,b-a+.69,.38,pale,.7,deck)
    for s in sides:
        x=s*w*.235
        box(x,a,z,w*.39,.3,7.42,ink)
        with moving('Hangar shutter '+('starboard' if s>0 else 'port'),(x,a,z),'tz',3.35,12,3+s):
            box(x,a-.23,z+.21,w*.385,.16,4.2,shade)
            for j in range(9):box(x,a-.33,z+.26+.47*j,w*.381,.08,.31,ash)
            box(x,a-.37,z+.21,w*.385,.09,.19,gold)
        box(x,a-.37,z+7.44,w*.4,.75,.53,ash)
        for i in range(3):box(x,a-.758,z+7.53+i*.13,w*.34,.04,.064,orange)
        for i in range(int((b-a-2)/3)):
            box(s*w/2,a+2+i*3,Z+8,.31,1.07,.85,glass)
        rail((w*s/2,a,Z+12),(w*s/2,b,Z+12))
    if broad:
        stack(0,b-6,Z+12,7,7.55)
        post(0,a+3,Z+12,.38,10.5,shade,8,.52)
        for h in (6,9):
            box(0,a+3,Z+12+h,12-h,.72,.25,deck)
    elif oil:
        stack(0,(a+b)/2+1.75,Z+12,9.5,6.73)
        for s in sides:
            box(s*8,a+6,Z+12,4.6,8,2.17,steel,.42,deck)
            for i in range(4):
                box(s*10.32,a+6,Z+12.4+.41*i,.18,6,.19,shade)

def build():
    plating()
    sternwork(*hangar)
    a,b=house_span
    w=B*(1.35 if oil else 1.47)
    accommodation((a+b)/2,Z,w,b-a,12)
    accommodation(b-6,Z+12,w-.98,11,3)
    wheelhouse(b-3,Z+15,w)
    pole(b-8,Z+15,19 if oil else 16)
    if not oil:stack(0,a+6,Z+12,9,6)
    gig(a+6,Z+1)
    for s in sides:
        box(s*(B-2.23),a+6,Z,4.2,11,1,ash,.28,deck)
        rail((s*(B-.22),a+.67,Z+1),(s*(B-.22),a+11,Z+1))
    for j,y in enumerate(stations):
        rig(y,14+2*(j%2)+(2 if oil else 0),oil and j<len(stations)-1)
    for j,y in enumerate(stores):
        if oil:
            for x in [-2,0,2]:
                box(x,y,Z,1.43,10,.22,deck)
                rod((x,y-5,Z+.84),(x,y+5,Z+.84),.48,ash,10)
                for end in sides:
                    oval(x,y+5*end,Z+.84,.48,.48,.48,steel,8)
                    rod((x,y+2.21*end,Z+.84),(x,y+2.48*end,Z+.84),.57,shade,10)
                for k in sides:post(x,y+4*k,Z,.64,1.47,shade)
        else:
            box(0,y,Z,11,8,1.26,shade,.43,steel)
            for i in range(-3,4):box(0,y+i,Z+1.24,10,.18,.12,pale)
            if j%2:
                box(0,y,Z+1.38,7,3,1.36,'617877',.13,shade)
                for k in [-3,-1,1,3]:box(k,y,Z+1.37,.17,3.08,1.43,'c1ac8a')
                continue
            for i in [-1,1]:
                box(2*i,y,Z+1.39,3,4,2,'997a57' if i==1 else '577b78',.12)
                for k in sides:box(2*i+k,y,Z+1.36,.16,4.08,2.09,'decc9c')
    for s in sides:
        crane(cy,s,slew)
        drum(s*(B-3.2),cy+6,Z,s>0)
    assert min(v[2] for v in base.v) > -D-1, key
    finish((B+1,cy+6,Z+9.4))

for key,length,beam,D,Z,stern,rise,skin,hangar,house_span,stations,stores,cy,slew in [
    ('sacramento',241.3,32.6,11.8,8.7,.81,4.4,'81959e',(-88,-64),(42,65),[-55,-34,-13,9,76],[-44,-23,-2,20,34],24,66),
    ('wichita',200.9,29.3,10.5,8.2,.78,3.1,'859ba6',(-73,-54),(35,53),[-47,-28,-9,9,62],[-36,-18,1,19,29],19,78),
    ('mars',177,24.1,7.5,10.7,.77,3.7,'8a9ba1',(-62,-44),(-27,4),[-35,12,34,52],[24,44],17,55),
    ('kilauea',171.9,24.7,8.8,10.1,.82,2.45,'8c9da4',(-60,-47),(-45,-20),[-11,14,34,51],[2,24,43],-5,71)
]:
    oil=key in ('sacramento','wichita')
    L,B=length/2,beam/2
    begin(key,length)
    build()
