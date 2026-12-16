"""Courbet, 1917. Provisional artistic silhouette. Laundry day in the Ionian."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

haze='84929a'
blue='536679'
oak='ae8965'
linen='eee1c3'
navy='28456c'
wine='b63939'

def shell():
    prev=None
    for y,w,z in [(-83,.22,5),(-82,4,5),(-79,7,5),(-72,9,5),(-62,10.7,5),(-50,12,5),(-40,12.6,5),(-34,13,5),(-33,13,7.2),(-20,13.3,7.2),(-8,13.35,7.2),(5,13.35,7.2),(19,13.3,7.2),(32,13,7.2),(46,12.1,7.2),(56,10.5,7.2),(65,8,7.6),(73,5,8.15),(79,2.4,9),(83,.09,9.8)]:
        aft=max(-y/83,0)**11
        bow=max(y/83,0)**7
        u=y+6*aft-1.6*bow
        m=min(13.5,w*1.018)
        d=8.8-5*aft-3*bow
        side=[(w,y,z),(w,y,z-.26),(m,u,2.48),(m,u,2.19),(m,u,.58),(m*.99,u,-.62),(.95*m,u+2*aft,-.56*d),(.84*m,u+4*aft,-.87*d),(.49*m,u+5*aft-bow,-d)]
        q=side+[(-a,b,c) for a,b,c in side[::-1]]
        if prev:
            tones=[pale,haze,blue,'687d8a',black,'a05242',red,'773937']
            join(prev,q,[oak]+tones+['633337']+tones[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,z))
                n=max(1,round((y-prev[0][1])/2))
                for j in range(n):
                    def mark(i,k):
                        x,b,c=V(prev[1]).lerp(V(prev[2]),k).lerp(V(q[1]).lerp(V(q[2]),k),i)
                        return (s*(x+.041),b,c)
                    a=(j+.5)/n
                    add([mark(a+.12*cos(i*pi/4)/n,.4+.056*sin(i*pi/4)) for i in range(8)][::-s],black)
                    add([mark(a-.042/n,0),mark(a+.042/n,0),mark(a,random.uniform(.16,.73))][::-s],'847c70')
                for i in range(int(min(w,prev[0][0])*2)):
                    x=s*(i+.5)/2
                    p,l,h=prev[0]
                    tint=random.choice(['9f8468','ad906e','a3896c'])
                    # Subdivide the working deck so its fixtures shade the timber.
                    n=ceil((y-l)/1.2) if x>5 and -20<y<=5 else 1
                    for part in range(n):
                        a=l+(y-l)*part/n
                        b=l+(y-l)*(part+1)/n
                        add([(x-.233,a,h+.017),(x+.233,a,h+.017),(x+.233,b,z+.017),(x-.233,b,z+.017)],tint)
        else:add(q[::-1],haze)
        prev=q
    add(q,haze)

def skyline():
    for y,z in [(-62,5),(-46,5),(38,7.2),(53,7.2),(7,7.2)]:
        for x in ([-8.25,8.25] if y==7 else [0]):
            r=4.24 if x else 5.65
            h=4.6 if abs(y) in (46,38) else 1.05
            post(x,y,z,r,h,blue,16)
            post(x,y,z+h-.34,r+.17,.34,deck,16)
            box(x,y,z+h,r*2.05,11,3.6,haze,2.62,shade,t=.89)
            box(x,y,z+h+3.6,r*1.84,9.9,.22,ash,2.42,blue)
    house(-32,1,7.2,11,3)
    house(13,32,7.2,12,3)
    box(0,7,7.2,6,13,3,shade)
    for y,z in [(18,23),(10.5,23),(-18,21)]:
        def rim(h,t):
            return [(2.73*t*cos(i*pi/9),y+3*t*sin(i*pi/9),h) for i in range(18)]
        for a,b,t,c in [(10,11,1.13,blue),(11,z-2,1,haze),(z-2,z,1,black),(z,z+.29,1.05,ink)]:
            loft([rim(a,t),rim(b,t)],c,ink)
        for h in (13,16,19):
            loft([rim(h,1.025),rim(h+.11,1.025)],shade)
        for s in sides:
            post(2.74*s,y,10,.18,z-10,ash)
            for i in range(4):
                p=rim(z+.28,1)[i+4+(s+1)*4]
                rod(p,(0,y,z+.91),.067,black,4)
    for y,h in [(24,37),(-27,32)]:
        for s in sides:
            rod((s*4,y-2.5,10),(0,y,22),.32,shade,7,.69)
            for l in (-7,7):
                rod((s*8.7,y+l,7.2),(s*2.7,y,h-6),.053,deck,4)
        post(0,y,10,.57,h-10,steel,10,.17)
        for z,r in [(21,2.5),(h-10,1.7)]:
            post(0,y,z-1,.62,1,blue,12,r/.62)
            post(0,y,z,r,.95,ash,12)
        for a,w in [(h-6,9),(h-2,5)]:
            rod((-w,y,a),(w,y,a),.142,blue)
            for s in sides:
                rod((s*w,y,a),(0,y,a+2),.048,deck,4)
                rod((s*w,y,a),(s*4,y,17 if y>0 else 10),.042,black,4)
    for s in sides:
        rod((s*5,24,35),(s*5,-27,30),.048,deck,4)
    house(22,31,10.2,8,3)
    box(0,26.5,13.2,18,9.6,.37,ash,1,oak)
    house(25,30,13.57,7,3)
    for s in sides:
        rail((9*s,22.7,13.57),(9*s,30.3,13.57))
        for y in (23,30):
            rod((s*5,y,10),(s*8.8,y,13.2),.15,shade)
        for j in range(4):
            box(s*3.51,26+j,15,.12,.73,.99,glass)
    rail((-8,31.3,13.57),(8,31.3,13.57))
    for j in range(7):
        box(j-3,30,15,.76,.1,.99,glass)

def details():
    # Raised brass rims on the cowls and dark throats behind them.
    for s in sides:
        for y,x,z in [(-71,4,5),(-53,7,5),(-31,8,7.2),(-15.8,7,7.2),(1,6.3,7.2),(32,8,7.2),(46,7.9,7.2),(60,5,7.33)]:
            x*=s
            post(x,y,z-.25,.79,.56,blue,10)
            post(x,y,z+.31,.55,1.65,steel,10)
            rod((x,y,z+1.96),(x,y+.54,z+2.57),.55,ash,10,1.29)
            rod((x,y+.54,z+2.57),(x,y+1.24,z+2.57),.705,steel,12,1.2)
            rod((x,y+1.22,z+2.57),(x,y+1.33,z+2.57),.873,'c89b67',12)
            rod((x,y+1.33,z+2.57),(x,y+1.345,z+2.57),.759,'703c34',12)
        for y,z,x in [(-75,5,5),(-55,5,9),(-39,5,10),(40,7.2,10),(55,7.2,8),(65,7.6,5.8)]:
            x*=s
            box(x,y,z-.27,1.21,2.6,.46,blue,.25)
            for l in (-.65,.65):
                post(x,y+l,z+.19,.31,.98,deck,8)
                post(x,y+l,z+1.17,.43,.14,black,8)
        for y in (-29,-23,-17,-11,-5):
            x=s*5.54
            box(x,y,8.05,.22,3.4,1.65,blue)
            for j in range(6):
                box(x+.15*s,y,8.18+.26*j,.24,3.22,.087,ash)
        for a,b in [(-31,-19),(-18,-3),(14,21)]:
            x=s*(5.5 if a<0 else 6)
            rail((x,a,10.2),(x,b,10.2))
        for y in (-13,-6):
            for i in range(12):
                a=i*pi/6
                b=a+pi/6
                def rim(t):return (s*5.97,y+.51*cos(t),9+.51*sin(t))
                rod(rim(a),rim(b),.132,wine if i%3 else linen,6)
        for x in (6.77,8.14):
            a=(x*s,-1,7.24)
            b=(x*s,-4.5,10.2)
            rod(a,b,.112,shade,4)
            rod((x*s,-1,8.25),(x*s,-4.5,11.2),.066,ash)
            for j in (0,4,8):
                p=V(a).lerp(V(b),j/8)
                rod(p,p+V((0,0,1)),.065,ash)
        for j in range(9):
            box(7.46*s,-1-.4375*j,7.2+.365*j,1.44,.48,.14,oak)
        box(6.5*s,-5.6,9.99,3.6,2.6,.21,ash,0,deck)
        for j in range(2):
            y=-14.78+j*1.86
            x=s*8.94 if j==0 else s*7.39
            box(x,y,7.2,1.64,1.68,1.48,rust,.08,oak)
            for a in (-.55,.55):
                box(x+a,y,7.2,.087,1.73,1.52,deck)
                box(x+s*.833,y+a,7.2,.08,.13,1.48,oak)
            for k in range(4):
                box(x+s*.835,y,7.25+k*.44,.067,1.68,.12,oak)
    for y,z in [(-77,5),(-37,5),(-8,10.2),(65,7.52)]:
        box(0,y,z-.38,4,4,.99,shade,.29)
        box(0,y,z+.61,4.2,4.2,.18,ash,.34,deck)
        for j in range(9):
            box(-1.71+.43*j,y,z+.79,.12,3.66,.08,steel)
    # A string of coloured cloth between the after yard and the boat deck.
    rod((8,-27,26),(5,-21,10.2),.033,deck,4)
    for i,c in enumerate([gold,navy,wine,white,navy,gold]):
        a=V((8,-27,26)).lerp(V((5,-21,10.2)),.08+i*.087)
        b=a+V((-.165,.33,-.869))
        p=[a,b,b+V((0,-1.36,-.25)),a+V((0,-1.36,-.25))]
        add(p,c)
        add(p[::-1],c)

def washday():
    for y in (-14,-3):
        post(10,y,7.2,.09,3.1,rust)
        post(10,y,10.3,.13,.16,gold)
    rod((10,-14,10.22),(10,-3,10.22),.035,linen)
    for i,c in enumerate([linen,navy,white,linen,navy,white]):
        y=-13+1.8*i
        for s in sides:
            box(10,y+s*.51,10.14,.122,.08,.21,oak)
        with moving('Drying linen %d'%(i+1),(10,y,10.15),'y',-37-i,3 if i%2 else 4,.27*i):
            for j in range(6):
                x=10.03+.04*cos(j*pi*.67)
                a=y-.55+.22*j
                hem=8.72+[0,.31,.08,-.15,.27,.02][i]
                box(x,a,hem,.098,.23,10.13-hem,c)
                box(x,a,hem+.13,.11,.23,.095,navy if c!=navy else linen)
    for x,y in [(11,-9.31),(11.6,-7.84),(8.6,-5)]:
        post(x,y,7.2,.54,.88,oak,12,1.18)
        for z in (7.31,7.86,8.06):
            post(x,y,z,.57+.107*(z-7.2),.064,rust,12)
        post(x,y,8.124,.55,.02,deck,12)
        oval(x,y,8.18,.52,.5,.25,linen,8)
    for s in sides:
        for y,z in [(-23,7.2),(19,7.2),(-9,7.2)]:
            if s==1 and y==-9:continue
            x=s*10
            for j in sides:
                a=y+j*3
                rod((x*.78,a,z),(x*.78,a,z+5),.16,ash)
                rod((x*.78,a,z+5),(x,a,z+5.7),.155,pale)
                rod((x,a,z+5.7),(x,a,z+2),.048,black)
            box(x,y,z+1,2.3,8,1,linen,1,rust,t=1.28)
            box(x,y,z+2,2.98,10.34,.17,oak,1.32,deck)
            for j in range(-3,4):
                box(x,y+j,z+2.17,2.79,.34,.09,oak)
    post(0,-79,5,.115,7,ash)
    with moving('Tricolore',(0,-79,12),'z',-24,2):
        for i,c in enumerate([navy,white,wine]):
            for j in range(3):
                n=3*i+j
                box(.21+.115*cos(n*.9),-79.3-n*.406,9.94+.11*sin(n*.74),.118,.409,1.93,c)

if __name__=='__main__':
    begin('courbet',166)
    shell()
    skyline()
    washday()
    details()
    bake(base)
    finish((10,-8,9))
    print(sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
