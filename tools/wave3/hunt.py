"""HMS Brecon M29, nominal 1987. Metres, bow +Y.
Approximate exterior. Cable-handling vignette and minor fittings imagined.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch

mist='b3c0c6'
cream='efe8d6'
sea='40575b'
coal='192832'
signal='ff5521'
ochre='ffac27'

def drum():
    # Transverse reel with six raised ribs, contrasting witness marks and
    # a separate bronze traveller running between two buff cheek plates.
    y,z=-20,3.64
    soft_patch(base,0,y-.35,2.216,3,2.61,'1a2c33',sea)
    box(0,y,2.22,4.4,2.64,.16,shade,.17,deck)
    for s in sides:
        x=1.84*s
        box(x,y,2.38,.42,2.25,1.24,ash,0,steel,t=.37)
        rod((1.615*s,y,z),(1.77*s,y,z),.19,coal,12)
        rod((1.72*s,y,z),(2.04*s,y,z),.37,steel,12)
        rod((2.04*s,y,z),(2.13*s,y,z),.24,ochre,10)
        box(x,y-1.65,2.2,.25,.4,1.93,steel)
        box(x,y-1.65,4.13,.32,.46,.15,ochre)
    for h in (2.82,4):
        rod((-1.8,y-1.65,h),(1.8,y-1.65,h),.064,white,8)
    with moving('Cable reel',(0,y,z),'x',360,6):
        rod((-1.46,y,z),(1.46,y,z),.84,'ba351c',20)
        for i in range(18):
            x=-1.43+i*.16
            # Open sleeves over a single core, with contrasting length marks.
            def sleeve(u):
                return [(u,y+.876*cos(j*pi/10),z+.876*sin(j*pi/10)) for j in range(20)]
            paint=[signal if i%6 else ochre]*20
            paint[1+i//6]=paint[11+i//6]=cream
            join(sleeve(x),sleeve(x+.136),paint)
        for s in sides:
            rod((1.46*s,y,z),(1.57*s,y,z),1.12,shade,20)
            rod((1.57*s,y,z),(1.68*s,y,z),.31,coal,12)
            for j in range(6):
                a=j*pi/3
                def spoke(r):return (1.59*s,y+r*cos(a),z+r*sin(a))
                rod(spoke(.27),spoke(1.05),.073,pale if j else ochre,4)
                if j:continue
                for i in (-1,0,1):
                    a0=i*pi/10
                    a1=a0+pi/10
                    add([(s*x,y+1.128*cos(b),z+1.128*sin(b))
                         for b,x in [(a0,1.45),(a1,1.45),(a1,1.58),(a0,1.58)]][::s],cream)
    with moving('Returning cable guide',(-1.22,y-1.65,3.4),'tx',2.44,12):
        for h in (2.69,3.87):
            box(-1.22,y-1.65,h,.8,.39,.26,ochre,.07)
        for x in (-1.49,-.95):
            post(x,y-1.65,2.95,.104,.92,coal)
            post(x,y-1.65,3.06,.116,.7,pale)

def pennant(point):
    for i,line in enumerate(['00 08 24 48 40','07 18 38 47 45 00 40','00 30 41 47 38 18 07 05 14 44']):
        path=[V((int(x)-2+6*(i-1),int(z)-4))*.111 for x,z in line.split()]
        for a,b in zip(path,path[1:]):
            u=(b-a).normalized()*.071
            v=V((-u.y,u.x))
            add([point(*p) for p in (a-u-v,b+u-v,b+u+v,a-u+v)],coal)

def shell():
    last=None
    for y,w,m,h in [
            (-30,3.49,3,2.2),(-28.4,4,3.67,2.2),(-24,4.49,4.22,2.2),
            (-18,4.78,4.69,2.2),(-15,4.86,4.78,2.2),(-14,4.88,4.8,4.16),
            (-8,4.9,4.8,4.16),(0,4.9,4.8,4.16),(8,4.87,4.72,4.16),
            (13,4.64,4.4,4.16),(18,4.22,3.8,4.28),(22,3.48,2.9,4.48),
            (25,2.61,1.98,4.73),(28,1.21,.87,5.04),(30,.04,.03,5.4)]:
        a=max(0,-y/30)**8
        b=max(0,y/30)**5
        l=y-2.86*b
        d=2.56-a*1.57-b*.84
        half=[(w,y,h),(w,y,h-.14),(m,l,.48),(.99*m,l,.26),
              (.98*m,l,-.22),(.91*m,l+a,-d*.7),(.65*m,l+2*a,-d*.94),(.32*m,l+3*a,-d)]
        row=half+[(-x,r,z) for x,r,z in half[::-1]]
        if last:
            colors=[pale,ash,shade,coal,'a54f3e',red,'733831']
            join(last,row,[sea]+colors+['633237']+colors[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                q=(s*w,y,h)
                if y!=-14:rail(p,q,.81)
                rod(p,q,.075,steel)
                def surface(i,j,e=.045):
                    x,r,z=V(last[1]).lerp(V(last[2]),j).lerp(V(row[1]).lerp(V(row[2]),j),i)
                    return (s*(x+e),r,z)
                if y==8:
                    pennant(lambda u,v:surface(.5+s*u/8,.43-v/3.55,.08))
                for i in (random.uniform(.1,.3),random.uniform(.61,.84)):
                    add([surface(k,j) for k,j in [(i,0),(i,.077),(i+.064,.077),(i+.064,0)]][::s],deck)
                    if random.random()<.73:
                        stain=random.choice(['9c9385','8e8175','909797'])
                        bottom=random.uniform(.13,.36)
                        add([surface(k,j) for k,j in [(i,.077),(i+.018,bottom),(i+.035,.077)]][::s],stain)
                if y==28:
                    add([surface(k,j,.128) for k,j in [(.08,.21),(.08,.41),(.44,.41),(.44,.21)]][::s],coal)
        else:add(row[::-1],ash)
        last=row
    add(row,ash)
    pennant(lambda u,v:(u,-30.04,1.21+v))

def fittings():
    for s in sides:
        for x,y,z in [(3.06,-27.4,2.2),(3.78,-16,2.2),(3.22,18,4.28),(1.43,25,4.73)]:
            box(s*x,y,z-.1,.69,1.46,.23,shade)
            for k in sides:
                post(s*x,y+k*.39,z+.13,.157,.44,coal,6)
                post(s*x,y+k*.39,z+.57,.2,.08,pale,6)
        post(s*1.19,21.71,4.36,.51,.45,steel,10)
        post(s*1.19,21.71,4.81,.34,.41,coal,10)
        post(s*1.19,21.71,5.22,.45,.12,pale,10)
        rod((s*1.19,22,4.68),(s*1.27,26,4.87),.085,coal)
        stripe(s*2.65,-26,2.224,s*2.65,-15,.09,cream)
        for i in range(6):
            stripe(s*2.32,-21.9+i*.64,2.23,s*2.65,-21.62+i*.64,.14,ochre)
        box(s*3.53,-18.8,2.2,1.09,2.46,1,mist,.1,steel)
        box(s*3.53,-18.8,3.2,1.14,2.51,.12,pale)
        for j in range(3):
            box(s*3.53,-20.05,2.45+.19*j,.86,.06,.094,shade)
        post(s*1.79,-27.4,2.2,.52,.28,ash)
        post(s*1.79,-27.4,2.48,.34,.51,coal)
        post(s*1.79,-27.4,2.99,.43,.1,steel)
        for j in range(2):circle(s*1.79,-25.8,2.228,.31+j*.11,.093,'bd9c69')
        for y,z,x in [(-17,2.67,4.79),(13,4.6,4.63)]:
            def bead(i):return (s*x,y+.31*cos(i*pi/6),z+.31*sin(i*pi/6))
            for i in range(12):rod(bead(i),bead(i+1),.084,cream if i%3==0 else signal,4)
    post(0,28,5,.05,2.33,pale)
    box(0,16.3,4.21,3.45,2.78,.48,ash,.24,steel)
    for j in range(-2,3):box(j*.61,16.3,4.69,.11,2.39,.08,pale)
    box(0,-29.56,2.2,5.63,.54,.37,steel,.11)
    rod((-2.4,-29.56,2.72),(2.4,-29.56,2.72),.23,coal,12)

def bridge():
    box(0,-3,4.16,6.63,20,2.12,mist,.43)
    box(0,-3,6.28,6.91,20.33,.15,pale,.48,sea)
    box(0,8,4.16,7.13,6.22,2.95,ash,.95)
    box(0,8,7.11,8.79,6.64,.18,pale,1.08,sea)
    box(0,8,7.29,6.3,5.61,.63,mist,1)
    box(0,8,7.92,6.3,5.61,.94,'163a4c',1,dy=.14,t=1.045)
    box(0,8.14,8.86,6.98,6.27,.21,pale,1.19,sea)
    for i in range(-3,4):
        rod((i*.71,10.82,7.91),(i*.742,11.1,8.86),.065,mist,4)
    for s in sides:
        box(s*4.24,8,7.29,.24,4.54,.84,mist)
        rod((s*3.24,11.24,8.12),(s*4.24,10.23,8.12),.085,pale)
        box(s*3.19,11.21,7.29,.32,.21,.87,mist)
        for j in range(5):
            y=6.21+j*.89
            rod((s*3.17,y,7.91),(s*3.31,y+.14,8.87),.075,mist,4)
        rod((s*2.68,10.34,7.91),(s*2.8,10.59,8.87),.066,mist,4)
        for y in (6.6,8.18,9.76):
            rod((s*3.56,y,5.79),(s*3.63,y,5.79),.176,coal,10)
        for y in (1.3,-8,-11):
            x=s*3.33
            box(x,y,4.27,.09,1,1.93,shade)
            box(x+s*.05,y,4.33,.08,.89,1.8,pale)
            box(x+s*.1,y,5.46,.06,.52,.45,glass)
            box(x+s*.11,y-.24,5.1,.06,.27,.06,black)
        for y in (-1.13,-4.37):
            box(s*3.34,y,4.92,.11,2.33,1.16,coal)
            for j in range(5):box(s*3.42,y,5+j*.21,.1,2.26,.076,steel)
        rail((s*3.41,-12.44,6.43),(s*3.41,4.75,6.43))
        for y in (-2.31,-.95):
            box(s*2.42,y,6.43,1.8,1.12,.19,shade)
            rod((s*1.6,y,7.03),(s*3.21,y,7.03),.44,white,10)
            for a in (1.91,2.84):
                rod((s*a,y,7.03),(s*(a+.09),y,7.03),.468,steel,10)
    rail((-3,-13,6.43),(3,-13,6.43))
    box(0,-10.61,6.43,3.58,3.27,.52,steel,.16,ash)
    for j in range(6):
        box(0,-11.91+.52*j,6.95,3.26,.17,.09,pale)
    for x in (-.33,.33):
        rod((x,-15.52,2.2),(x,-14.09,4.83),.046,pale,5)
    for j in range(8):
        box(0,-15.36+j*.135,2.42+j*.25,.81,.26,.078,steel)
    box(0,-13.04,4.23,1.09,.16,1.98,shade)
    box(0,-13.15,4.31,.93,.09,1.82,pale)
    rod((0,-13.18,5.61),(0,-13.24,5.61),.218,glass,10)

def skyline():
    box(0,-5.21,6.43,3.48,4.26,3.54,mist,.73,dy=-.79,t=.79)
    box(0,-6,9.97,2.78,3.4,1.18,coal,.58,dy=-.28,t=.94)
    for s in sides:
        # A white saltire and a gold lozenge on each side of the funnel.
        def badge(points,c,offset):
            add([(s*(1.39-.0834*v+offset),-6+u-.28*v,9.97+1.18*v)
                 for u,v in points][::s],c)
        badge([(-.93,.06),(.93,.06),(.93,.94),(-.93,.94)],'234775',.018)
        badge([(-.93,.06),(-.59,.06),(.93,.94),(.59,.94)],white,.033)
        badge([(-.93,.94),(.59,.06),(.93,.06),(-.59,.94)],white,.041)
        badge([(0,.27),(.25,.5),(0,.73),(-.25,.5)],ochre,.056)
        post(.62*s,-6.22,11.15,.48,.21,black,10)
        post(.62*s,-6.22,11.36,.37,.027,ink,10)
    box(0,2.1,6.43,2.87,3.69,1.66,mist,.34,sea)
    box(0,2.1,8.09,1.91,2.16,5.04,pale,.3,dy=-.36,t=.34)
    post(0,1.74,13.13,.166,4.19,steel,8,.61)
    for z,w in [(12.51,3.73),(15.12,2.06)]:
        box(0,1.74,z,w*2,.24,.21,ash)
        for s in sides:
            rod((0,1.74,z-.95),(s*w*.74,1.74,z),.086,steel)
            post(w*s,1.74,z-.22,.067,1.02,shade,5)
            post(w*s,1.74,z+.8,.073,.18,cream,6)
            rod((s*w,1.74,z),(s*3.25,-1,6.48),.018,deck,3)
            rod((s*.3,2,12.6),(s*3.21,5.9,9.09),.019,deck,3)
    for j in range(3):post(0,1.74,13.26+j*.54,.227,.24,coal)

if __name__=='__main__':
    begin('hunt',60)
    for build in [shell,drum,fittings,bridge,skyline]:
        build()
        print(build.__name__,sum(len(f)-2 for f in base.f),
              sum(len(f)-2 for part in parts for f in part[-2]),flush=True)
    bake(base)
    finish((0,-20.54,3.49))
