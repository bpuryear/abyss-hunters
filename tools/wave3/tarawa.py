"""Tarawa class LHA. Approximate period exterior and tandem transport aircraft."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

H=19
asphalt='40474c'
cream='ded9bf'

def shell():
    old=None
    for y,w,b in [(-124,14,13),(-119,15.4,14),(-103,16.15,15),(-82,16.15,16),(-54,16.15,16.15),(-28,16.15,16.15),(0,16.15,16.15),(20,16.15,16.15),(41,16.15,15.7),(60,16.15,14.6),(77,15.6,12),(91,14,8),(104,11,4.7),(114,7.8,2.3),(121,4,.94),(125,.12,.08)]:
        r=10*max(0,y/125)**5
        d=8.1-4*(abs(y)/125)**10
        q=[(w,y,18),(w,y,15.5),(.7*w+.3*b,y-.3*r,9),(b,y-r,.72),(.99*b,y-r,-.63),(.95*b,y-r,-d*.69),(.81*b,y-r+1,-d*.93),(.55*b,y-r+2,-d)]
        q+=[(-i,j,k) for i,j,k in q[::-1]]
        if old:
            colors=[shade,ash,'96a6ac',tar,'98463c',red,'723536']
            join(old,q,[deck]+colors+['663435']+colors[::-1])
            for s in sides:
                def patch(u,v,a,b,c):
                    def point(i,j):
                        x,y,z=V(old[1]).lerp(V(q[1]),i).lerp(V(old[2]).lerp(V(q[2]),i),j)
                        return s*(x+.065),y,z
                    add([point(u,v),point(u,v+b),point(u+a,v+b),point(u+a,v)][::s],c)
                for j in range(5):
                    u=random.uniform(.03,.87)
                    patch(u,.06,.06,.085,deck)
                    patch(u,.145,.018,random.uniform(.11,.78),'898f8d')
                if y<=77:
                    rod((s*w,y,17.6),(s*q[2][0],q[2][1],9),.095,shade)
                    rod((s*q[2][0],q[2][1],9),(s*q[3][0],q[3][1],.72),.095,shade)
                if y==114:
                    patch(.44,.16,.11,.72,white)
                    patch(.44-.1*s,.21,.11,.13,white)
        else:add(q[::-1],steel)
        old=q
    add(old,ash)
    oval(0,112,-4,3,9,2.9,red,14)
    box(0,-124.2,.28,20,.45,9.6,deck)
    for j in range(11):
        box(0,-124.49,.51+j*.83,19.4,.24,.73,steel)
    for x in (-9,-6,0,6,9):box(x,-124.7,.41,.26,.33,9.2,ash)
    box(0,-124.2,10,25,1.55,.43,ash,0,deck)
    rail((-12,-124.94,10.43),(12,-124.94,10.43))
    box(0,-1,17.95,33,246,1.05,steel,2,asphalt)
    box(0,123.5,17.95,28,3,1.05,steel,1.45,asphalt)
    for s in sides:
        for a,b in [(-119,-76),(-55,76),(76,116)]+([(-76,-55)] if s>0 else []):
            y=(a+b)/2
            box(s*16.93,y,17,1.63,b-a,.43,ash,0,deck)
            rail((s*17.68,a,17.43),(s*17.68,b,17.43),1.42)
            for k in range(a+2,b,5):
                rod((s*17.54,k,17),(s*(16 if k<76 else 16-(k-76)*.28),k,15.2),.22,steel,4)
                box(s*17,k,17.47,.79,1.86,.67,shade)
                rod((s*17,k-.88,18.17),(s*17,k+.88,18.17),.39,pale,7)
        for y in (-32,34,58):
            box(s*16.15,y,10,.3,10,6,deck)
            box(s*16.33,y,10.4,.14,9.4,5.2,black)
            box(s*17,y,10,2,10,.29,steel,0,deck)
            rail((s*17.89,y-5,10.29),(s*17.89,y+5,10.29))
            for j in sides:
                box(s*17,y+j*4,10.29,.75,.44,6.71,ash)
                rod((s*16.1,y+j*4,8),(s*17.93,y+j*4,10),.19,shade)
            if y>0:
                box(s*17,y,11,1.9,8,1.33,ash,.78,orange,t=1.18)
                box(s*17,y,12.33,1.75,5,.95,orange,.6,white,t=.79)
                for j in range(-2,3):box(s*17.8,y+j*.86,12.48,.19,.67,.45,glass)
    # Port outboard elevator and open web framing
    box(-16.16,-65.5,10,.39,19,7.9,ink)
    box(-21.7,-65.5,18,10.4,20.9,1,ash,.89,asphalt)
    for y in (-75,-70,-65,-60,-56):
        rod((-16.4,y,14.7),(-26,y,18),.27,steel,4)
        box(-16.61,y,10,.48,.5,8,shade)
    for j in range(15):stripe(-26.35,-75+j*1.31,H+.04,-26.35,-74.11+j*1.31,.32,gold)

def markings():
    for x in (-15.9,15.9,-1.2):
        stripe(x,-121,H+.03,x,121,.22,white if x!=-1.2 else gold)
    for x in (-8,8):
        for y in range(-117,118,6):
            if x<0 or y<-32 or y>62:stripe(x,y,H+.04,x,y+3,.24,cream)
    for i,y in enumerate(range(95,-106,-25)):
        x=-8 if -36<y<62 or i%2==0 else 8
        circle(x,y,H+.06,5,.21,white)
        for s in sides:
            stripe(x+s*2,y,H+.08,x+s*6.7,y,.36,white)
            stripe(x+s*2,y-1.62,H+.08,x+s*2,y+1.62,.35,white)
    for y in (-113,113):
        stripe(.8,y-7,H+.08,.8,y+7,1.9,white)
        stripe(.8,y+6,H+.09,-2,y+3,1.9,white)
    for y in (-99,-82):
        stripe(-15,y,H+.05,15,y,.19,ochre)
    for x in (-14,14):stripe(x,-99,H+.05,x,-82,.19,ochre)

def island():
    for z,w,l,y,h in [(19,10,82,13,5.5),(24.5,9,64,10,5.6),(30.1,8,48,8,4)]:
        box(11,y,z,w,l,h,ash,.62,deck)
        box(11,y,z+h-.25,w+.52,l+.52,.29,pale,.74,deck)
        for s in sides:
            x=11+s*w/2
            rail((x,y-l/2+1,z+h+.04),(x,y+l/2-1,z+h+.04))
            for j in range(int(l/5)):
                a=y-l/2+2.35+j*5
                if j%3==1:
                    box(x,a,z+1,.18,3,2,deck)
                    for k in range(5):box(x+.12*s,a,z+1.13+k*.38,.12,3,.13,steel)
                else:
                    box(x,a,z+.14,.2,1.16,2.3,shade)
                    box(x+.1*s,a,z+.24,.15,1,2.11,pale)
                    box(x+.19*s,a,z+1.56,.12,.57,.46,glass)
                    post(x+.11*s,a+1.29,z,.085,h,steel)
    for y,z,w in [(41,24.5,13),(34,30.1,14),(-18,30.1,12)]:
        box(11,y,z,w,9,1.4,steel,1)
        box(11,y,z+1.4,w,9,1.4,glass,1,t=1.1)
        box(11,y,z+2.8,w*1.14,10.3,.38,pale,1,deck)
        for s in sides:
            for j in range(-5,6):
                rod((11+j,y+s*4.5,z+1.4),(11+j*1.1,y+s*4.95,z+2.8),.09,ash,4)
            for j in range(-3,4):
                rod((11+s*w/2,y+j,z+1.4),(11+s*w*.55,y+j*1.1,z+2.8),.09,ash,4)
    for y in (-6,18):
        box(11,y,34.1,5.3,7,3.5,pale,1.2)
        box(11,y,37.6,5.45,7.15,.47,shade,1.2,black)
        for s in sides:post(11,y+s*1.53,38,1.31,.47,tar,12)
    for y,h in [(-14,18),(28,20)]:
        def leg(i,j,t):
            return 11+i*(2.63-2*t),y+j*(2.63-2*t),34.1+t*h
        for i in sides:
            for j in sides:
                rod(leg(i,j,0),leg(i,j,1),.23,steel,6,.57)
                for n in range(5):
                    a=leg(i,j,n/5)
                    rod(a,leg(-i,j,(n+1)/5),.106,shade,4)
                    rod(a,leg(i,-j,(n+1)/5),.106,ash,4)
        for t in (.4,.8):
            z=34.1+t*h
            box(11,y,z,10,6,.34,steel,.87,deck)
            for s in sides:
                rail((7,y+s*2.9,z+.34),(15,y+s*2.9,z+.34))
                post(11+s*4.2,y,z+.34,.092,4,pale)
        post(11,y,34+h,.28,5,shade,6,.31)
        rod((5,y,34+h),(17,y,34+h),.14,ash)
        for s in sides:
            rod((11,y,30+h),(11+6*s,y,34+h),.13,steel)
            rod((11,y,38+h),(11+s*5,y,34+h),.049,tar)
    # Stowed utility boom
    post(11,-25,24.5,1.12,3,steel,10)
    rod((11,-25,27),(11,-37,21),.8,ash,6,.53)
    box(11,-37,H,2,1,2,steel)
    for s in sides:rod((11+s,-25,29),(11,-37,21),.066,tar)
    box(11,-25,27,2.42,2,2.25,shade)

def transport(x,y,label,delay):
    body='70827e'
    # Layered deck occlusion and small, harder marks under the tires.
    def shadow(a,b,w,l,h,c):
        add([(a+w*cos(t*tau/20),b+l*sin(t*tau/20),H+h) for t in range(20)],c)
    for j,c in enumerate(('393f43','33383d','2e3337','292e33')):
        shadow(x,y,2.49-.31*j,8.37-.54*j,.093+j*.007,c)
    # Swept octagonal cross sections rise into the tail pylon and
    # narrow around the cockpit. Glazed facets share the body frames.
    old=None
    for u,w,b,h in [(-7.3,.57,2.26,4.17),(-5.8,1.19,1.33,3.91),
                    (-4,1.4,.89,3.81),(4.6,1.4,.89,3.81),(5.86,1.36,.96,3.78),
                    (6.93,1.18,1.15,3.37),(7.64,.77,1.52,2.7),(7.82,.43,1.84,2.23)]:
        d=h-b
        section=[(w*.55,1),(w*.87,.88),(w,.74),(w,.42),(w*.92,.2),(w*.58,0)]
        q=[(x+a*s,y+u,H+b+d*t) for s in (1,-1) for a,t in section[::s]]
        if old:
            tones=['8b9b94',body,body,'65766e','4e5c56']
            if 5<u<7.8:
                tones[1:3]=['355c70','142d3c']
                if u>6:tones[0]='417188'
            join(old,q,[('36596b' if 6<u<7.8 else '93a198')]+tones+['3e504c']+tones[::-1])
            if 5<u<7.8:
                for i in (0,3,8,11):rod(old[i],q[i],.048,body,4)
                for i in (0,1,2,8,9,10):rod(q[i],q[i+1],.047,ash,4)
                if u>6:
                    rod(V(old[0]).lerp(V(old[-1]),.5),V(q[0]).lerp(V(q[-1]),.5),.065,body)
        else:add(q[::-1],green)
        old=q
    add(q,body)
    for s in sides:
        a=x+s*1.4
        # Fairings, turbine mouths and a bright rescue band.
        box(a,y-3.65,H+1.09,1.18,4.53,.84,body,.51,'86978d',t=.81)
        rod((a,y-6,H+3.56),(a,y-2.6,H+3.56),.55,'889793',10)
        for b in (-6.05,-2.54):
            rod((a,y+b-.08,H+3.56),(a,y+b+.08,H+3.56),.47,tar,10)
        rod((a,y-4.39,H+3.56),(a,y-3.73,H+3.56),.57,orange,10)
        for k in range(5):
            box(a+s*.55,y-5.68+.2*k,H+3.4,.05,.077,.32,deck)
        box(a,y+3.47,H+1.37,.084,1.66,1.91,green)
        box(a+.046*s,y+3.47,H+1.43,.06,1.51,1.77,'8c9d95')
        box(a+.1*s,y+3.47,H+2.18,.06,.95,.79,glass)
        box(a+.1*s,y+3.81,H+1.91,.09,.37,.086,gold)
        box(a,y+.01,H+1.78,.084,5.18,.13,cream)
        for j in range(-3,3):
            b=y+j*1.09-.18
            rod((a,b,H+2.54),(a+s*.063,b,H+2.54),.35,ash,10)
            rod((a+s*.063,b,H+2.54),(a+s*.089,b,H+2.54),.286,ink,10)
        for j in (-4,5):
            a=x+s*(1.81 if j<0 else 1.14)
            b=y+j
            shadow(a,b,.54,.81,.126,'24292d')
            shadow(a,b,.31,.48,.136,'181e23')
            for k in sides:
                rod((a-s*.16,b,H+.405),(a-s*.42,b+k*.51,H+1.36),.086,pale,6)
            rod((a-.25,b,H+.41),(a+.25,b,H+.41),.41,'171e23',12)
            rod((a-.27,b,H+.41),(a+.27,b,H+.41),.231,ash,10)
            rod((a-.29,b,H+.41),(a+.29,b,H+.41),.115,deck,8)
            for k in sides:
                box(a,b+k*.51,H,.54,.23,.18,ochre,0,gold,t=.74)
    for s in sides:
        a=y+s*6
        z=H+(4.74 if s>0 else 5.77)
        box(x,a-s*.59,H+3.15,1.76,2.91,z-H-3.62,body,.52,dy=.59*s,t=.6)
        post(x,a,z-.53,.17,.58,steel)
        with moving(label+(' forward rotor' if s>0 else ' aft rotor'),(x,a,z),'z',s*360,2,delay+.19*s):
            post(x,a,z-.069,.39,.28,shade)
            for j in range(3):
                t=j*tau/3
                def pt(r):return (x+r*cos(t),a+r*sin(t),z+.084)
                for u,v,c in [(.26,1,steel),(1,6.72,tar),(6.72,7.08,gold)]:
                    edge=V((-.224*sin(t),.224*cos(t),0))
                    root,b=V(pt(u)),V(pt(v))
                    loft([[p+V((0,0,d)) for p in [root-edge,b-edge,b+edge,root+edge]] for d in (-.071,.071)],c)

if __name__=='__main__':
    begin('tarawa',250)
    shell()
    markings()
    island()
    transport(-8,20,'Midships',.1)
    transport(8,-80,'Stern',.53)
    finish((-8,20,23))
