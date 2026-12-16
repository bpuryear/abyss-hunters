"""Hr.Ms. Zuiderkruis A832. Approximate 1987 silhouette and deck activity.
Bow quarter study after the Northern Fury Netherlands photograph (image6).
The aft outfit, hose rig and animation are illustrative."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from service import *
from deck_paint import bake, soft_patch

mist='b6c3c6'
line='dabb80'
rubber='242b34'
sea='40595b'
smooth=[]

def topsides():
    begin('zuiderkruis',170.5)
    old=None
    for y,w,m,z in [
        (-85.25,6.8,3,6.2),(-82,8.5,5.2,6.2),(-77,9.34,7.13,6.2),
        (-69,9.91,8.89,6.2),(-60,10.1,9.82,6.2),
        *[(y,10.1,10.1,6.2) for y in range(-50,41,10)],
        (47,10.1,9.86,6.64),(55,9.96,9.11,7.42),(62,9.37,7.9,8.14),
        (74,6.17,3.76,9.53),(79,3.88,1.89,10.11),(82,2.16,.93,10.48),
        (85.25,.058,.028,10.96)]:
        a=max(-y/85.25,0)**13
        b=max(y/85.25,0)**6
        p=y+5.4*a-5.5*b
        d=8.1-6.7*a-3*b
        q=[(w,y,z),(w,y-.12*b,z-.27),(m,p,1.02),(m*.995,p,.74),
           (m*.986,p,-.42),(m*.957,p+1.2*a,-d*.62),(m*.84,p+2*a,-d*.86),
           (m*.56,p+3*a,-d)]
        q += [(-x,u,h) for x,u,h in q[::-1]]
        if old:
            bands=[pale,'8e9faa',shade,tar,'a44f40',red,'754036']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(old,q,[sea]+bands+['623437']+bands[::-1])
            for s in sides:
                rail((s*old[0][0],*old[0][1:]),(s*w,y,z))
                def side(i,j,e):
                    A=V(old[1]).lerp(V(old[2]),j)
                    B=V(q[1]).lerp(V(q[2]),j)
                    x,u,h=A.lerp(B,i)
                    return (s*(x+e),u,h)
                def stain(i,j,l,h,c,e=.047,t=1):
                    add([side(u,v,e) for u,v in [(i,j),(i,j+h),(i+l*t,j+h),(i+l,j)]][::s],c)
                for k in range(3):
                    i=.05+.31*k+random.random()*.13
                    stain(i,.02,.049,.064,deck)
                    stain(i,.084,.032,random.uniform(.24,.66),'837e75',t=.16)
                    stain(i+.002,.084,.011,random.uniform(.12,.29),rust,.063,.19)
                    stain(i+.06,.91,.13,.087,'757f80',t=.42)
                if y==74:
                    # Shadowed, slightly sloped pennant on the curved plating.
                    for j,g in enumerate(('010101111101101','111101111101111',
                                          '111001111001111','111001111100111')):
                        for i,pixel in enumerate(g):
                            if pixel=='1':
                                for off,c,e in [(.014,ink,.136),(0,white,.182)]:
                                    a=.5+s*((4*j+i%3-7)*.044-off)
                                    stain(a-.022,.29+i//3*.063+off,.044,.063,c,e)
                elif y==79:
                    stain(.18,.23,.49,.18,shade,.14)
                    stain(.22,.25,.39,.14,ink,.16)
                    stain(.34,.41,.11,.51,rust,.16,.18)
                    rod(side(.38,.24,.23),side(.43,.53,.21),.23,deck)
                    rod(side(.2,.48,.24),side(.63,.48,.24),.2,tar)
                elif -69<=y<=-30 or 30<=y<=47:
                    for j in range(5):
                        stain(.1+j*.18,.29,.045,.088,glass)
        else:
            add(q[::-1],steel)
        old=q
    add(q,steel)

def cabin(a,b,z,w,levels):
    for i in range(levels):
        h=z+i*2.9
        box(0,(a+b)/2,h,w,b-a,2.71,mist,.71)
        box(0,(a+b)/2,h+2.71,w+.4,b-a+.4,.19,ash,.85,sea)
        for s in sides:
            for y in range(a+2,b-1,3):
                x=s*w*.5
                if (y-a+i)%4==0:
                    box(x,y,h+.1,.14,1.19,2.3,shade)
                    box(x+s*.08,y,h+.16,.11,1,2.12,ash)
                    box(x+s*.14,y+.27,h+.97,.12,.36,.09,deck)
                box(x+s*.12,y,h+1.49,.14,.56,.54,glass)
                box(x,y,h+2.09,.51,.82,.09,pale)
            for x in range(1,int(w/2)-1,2):
                box(x*s,b,h+1.45,.54,.12,.51,ink)

def islands():
    cabin(25,40,6.2,16,3)
    pilot(36,14.9,15.5)
    tower(31,14.9,11.8)
    for s in sides:
        boat(s*9.36,29,9.1)
        box(s*8.86,32.5,8.86,2.15,15,.24,ash,0,sea)
        rail((s*9.88,33,9.1),(s*9.88,39.8,9.1))
        rod((s*8,37,6.4),(s*9.78,37,8.91),.17,shade)
        post(s*3,35,17.68,.36,2.25,shade)
        oval(s*3,35,20,.88,.88,.9,white)
    # Raised promenade over the aft service bays and a roller hangar door.
    passage(-58,-29,19.86,8.65)
    cabin(-57,-30,6.2,15.68,1)
    cabin(-46,-31,9.1,13,2)
    box(0,-51.8,9.1,16.4,11.6,6.54,mist,.69)
    box(0,-51.8,15.64,16.88,12,.32,ash,.72,sea)
    box(0,-57.63,9.1,12.5,.19,6.11,ink)
    for j in range(11):
        box(0,-57.79,9.23+.52*j,12,.15,.46,steel)
    platform(-71.5,9.1,20.2,27,6.2)
    for s in sides:
        rail((s*8.32,-57,15.96),(s*8.32,-46.5,15.96))
        boat(s*8.74,-38,9.1)
        for j in range(6):
            box(s*7.41,-57.66,9.1+j*.91,.53,.2,.9,orange if j%2 else white)
            box(s*9.84,-83+j*4.34,9.1,.26,.3,.17,gold)
        for j in range(5):
            box(s*8.22,-56+j*2.11,9.1,.19,.24,6.55,ash)
        for j in range(3):
            y=-55+j*1.78
            rod((s*9.33,y,9.86),(s*9.33,y+1.61,9.86),.54,white,8)
            for t in (.23,1.23):
                rod((s*9.33,y+t,9.86),(s*9.33,y+t+.12,9.86),.57,shade)
    box(0,-42,14.9,6.4,7.4,7.5,pale,1,dy=-.88)
    box(0,-42.88,22.4,6.48,7.5,2.37,tar,1,ink,dy=-.28)
    for s in sides:
        post(s*1.5,-43,24.77,1.12,.64,black,12)
        box(s*3.22,-42,16,.14,4.62,4.32,deck)
        for j in range(9):
            box(s*3.3,-42,16.18+j*.45,.13,4.64,.16,ash)
        post(s*1.64,-34,14.9,.28,16.8,steel)
        rod((s*1.64,-34,15),(s*1.64,-31.4,15),.15,steel)
        rod((s*1.64,-31.4,15),(s*1.64,-34,31.4),.21,steel)
        for j in range(5):
            rod((s*1.64,-34,15+j*3.25),(-s*1.64,-34,18.25+j*3.25),.08,shade)
    for z,w in ((23,12),(31.6,5)):
        box(0,-34,z,w,2.24,.29,ash,0,deck)
        rail((-w/2,-33,z+.29),(w/2,-33,z+.29))
    post(0,-34,31.89,.12,3.78,black)
    box(0,-34,33,5,.33,.21,white)

def loop(x,y,z,r,drop):
    # Sweep uninterrupted rings along an elliptical hose bight.
    rings=[]
    for j in range(11):
        t=j*pi/10
        center=V((x,y+r*cos(t),z-drop*sin(t)))
        up=V((0,drop*cos(t),-r*sin(t))).normalized()
        rings.append([center+.193*(V((cos(a),0,0))-up*sin(a))
                      for a in (i*tau/6 for i in range(6))])
    loft(rings,rubber)

def derrick(name,y,h,phase):
    box(0,y,h-1.12,14.32,1.65,1.12,mist,.25,sea)
    rail((-7,y,h),(7,y,h))
    for s in sides:
        label=name+(' starboard' if s==1 else ' port')
        x=s*6.82
        soft_patch(base,x,y,6.222,3,4,'1e2c36',sea)
        box(x,y,6.25,3.45,4.6,2.61,steel,.33,deck)
        for i in range(6):
            box(s*8.56,y,6.71+i*.29,.12,3.43,.16,ink)
        post(x,y,8.86,.86,h-7.93,ash,10,.71)
        post(x,y,h+.93,.69,.25,black)
        rod((x,y,h-5.7),(x*.42,y,h-.84),.24,mist)
        rod((x,y,h),(s*5.32,y-6,6.4),.098,tar)
        for z in (9,12,16,h-2):
            post(x,y,z,.94,.24,shade)
        for k in sides:
            post(x+k*.36,y+.94,8.86,.07,h-8.4,pale,4)
        for i in range(int((h-9)*2)):
            rod((x-.36,y+.94,9.2+.5*i),(x+.36,y+.94,9.2+.5*i),.054,steel,4)
        box(s*8.35,y,h-2,3.4,.9,.86,steel)
        box(s*9.66,y,h-2,.77,7.9,.76,ash,0,shade)
        for k in sides:
            a=y+k*3.57
            rod((x,y,h+.85),(s*9.66,a,h-1.24),.107,tar)
            rod((x,y,h-5.1),(s*9.05,a,h-1.84),.24,steel)
            box(s*9.39,a,h-1.95,1.21,.37,.56,ash)
            post(s*9.66,a,6.32,.097,h-8.21,tar,6)
            post(s*9.66,a,6.2,.32,.54,steel)
        u=s*9.66
        with moving(label+' double hose lift',(u,y,13.5),'tz',h-16.15,12,phase+3*(1-s)):
            box(u,y,13.22,.64,7.47,.54,ochre,.12,line)
            box(u,y,13.18,.75,6.85,.11,black)
            for k in sides:
                post(u,y+k*3.57,13.03,.39,.96,orange,6)
                b=y+k*1.53
                loop(u,b,13.25,1.16,4.74 if k==1 else 3.95)
                for d in sides:
                    post(u,b+d*1.16,12.48,.242,.53,steel,6)
                    post(u,b+d*1.16,12.44,.26,.16,line,6)
        if y==0:
            # Short separate travelling hook on the forward outboard guide.
            a=5
            rod((u,3.7,h-1.62),(u,a,h-1.62),.21,mist)
            rod((u,a,7),(u,a,h-1.62),.068,black)
            post(u,a,6.2,.33,.82,steel)
            with moving(label+' runner',(u,a,10),'tz',9.6,6,s):
                box(u,a,9.5,.68,.85,1.18,orange,.14)
                box(u,a,9.87,.74,.88,.33,line)
                def hook(j):
                    t=j*pi/5
                    return (u,a+.35-.35*cos(t),9.47-.5*sin(t))
                for j in range(5):
                    rod(hook(j),hook(j+1),.115,tar)

def weatherdeck():
    box(0,-2,8.43,2.61,54,.27,steel,0,sea)
    for s in sides:
        rail((s*1.26,-29,8.7),(s*1.26,25,8.7))
        for y in range(-28,25,6):
            post(s*1.11,y,6.2,.19,2.23,shade)
        for j in range(3):
            x=s*(1.86+j*.74)
            rod((x,-29,6.92),(x,25,6.92),.27,(ash,ochre,steel)[j],7)
            for y in range(-28,25,7):
                rod((x,y,6.92),(x,y+.29,6.92),.33,shade)
        for y in (-10,10):
            x=s*6.84
            soft_patch(base,x,y,6.226,3,4.5,'283538',sea)
            box(x,y,6.26,4.76,4,.46,shade,.48)
            rod((x-1.85,y,8.4),(x+1.85,y,8.4),1.43,tar,12)
            for k in sides:
                stripe(x-2.58,y+2.41*k,6.26,x+2.58,y+2.41*k,.16,line)
                box(x+2.14*k,y,6.72,.33,2.43,1.93,steel,t=.66)
                rod((x+1.85*k,y,8.4),(x+1.99*k,y,8.4),1.64,ash,12)
                for i in range(5):
                    t=i*tau/5
                    a=x+2*k
                    rod((a,y,8.4),(a,y+1.56*cos(t),8.4+1.56*sin(t)),.097,shade)
            for i in range(7):
                a=x-1.56+i*.49
                rod((a,y,8.4),(a+.26,y,8.4),1.48,black,12)
        for y,z in ((48,6.62),(55,7.35),(62,8.06),(70,9),(76,9.63)):
            x=s*(7 if y<70 else 3.93 if y==70 else 2.45)
            box(x,y,z-.12,1.48,2.81,.57,steel,.29)
            for k in sides:
                post(x,y+.68*k,z+.45,.38,.79,tar)
                post(x,y+.68*k,z+1.24,.46,.18,ash)
        post(s*2.4,56,7.39,1.03,1.61,shade,10)
        post(s*2.4,56,9,1.22,.32,steel,10)
        rod((s*2.4,56,8.76),(s*1.5,76,10.21),.13,black)
    # Fine goalpost ahead of the bridge, with a single pale dome.
    for s in sides:
        x=s*2.91
        post(x,50,6.79,.34,13.44,ash,8,.72)
        rod((x,50,16.41),(x*.22,50,19.84),.136,steel)
        rod((x,50,20),(x,59,8),.052,tar)
        rod((x,50,14),(x,61,9.52),.24,ash)
        rod((x,50,20.31),(x,61,9.52),.07,tar)
    box(0,50,19.74,6.56,1.76,.49,mist,0,deck)
    rail((-3.2,50.82,20.23),(3.2,50.82,20.23))
    post(2.91,50,20.23,.53,1.54,steel)
    oval(2.91,50,22.13,.96,.96,1.14,white)
    post(0,81,10.18,.125,5.56,tar)
    post(0,81,15.74,.21,.22,white)

if __name__=='__main__':
    topsides()
    islands()
    weatherdeck()
    derrick('Forward',18,22,3)
    derrick('Waist',0,24,0)
    derrick('After',-19,22,7)
    print('Triangles',sum(len(f)-2 for f in base.f),
          sum(len(f)-2 for part in parts for f in part[-2]),flush=True)
    bake(base)
    finish((9.66,0,15.4),smooth)
