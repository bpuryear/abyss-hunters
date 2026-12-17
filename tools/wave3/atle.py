"""Atle, Baltic winter service. Approximate 1980s fit, illustrative buoy lift."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from durance import rail
from deck_paint import bake,soft_patch

oxide='c2462c'
flame='f06329'
sun='ffbe34'
pine='41615c'
coal='22282b'
snow='efe6cd'
blue='204477'
smooth=[]


def shell():
    old=None
    for y,w,m,h in [
        (-52.3,5,3.2,4),(-50,7.5,5.9,4),(-47,9,7.6,4),(-42,10.4,9.3,4),
        (-36,11.2,10.7,4),(-30,11.7,11.4,4),(-23,11.9,11.9,4),
        (-23,11.9,11.9,7),(-16,11.9,11.9,7),(-8,11.9,11.9,7),
        (0,11.9,11.9,7),(8,11.9,11.9,7),(16,11.9,11.9,7),
        (23,11.87,11.71,7),(30,11.6,11,7),(36,10.95,9.86,7.21),
        (41,9.87,8.25,7.58),(45,8.34,6.62,8.11),(48,6.48,4.93,8.64),
        (50,4.7,3.25,9.1),(51.7,2.46,1.68,9.45),(52.3,.09,.04,9.6)]:
        a=max(0,-y/52.3)**9
        b=max(0,y/52.3)**5
        u=y+3*a-6*b
        d=8.3-5*a-6*b
        # Inset centreline forms the rubber-lined towing fork.
        notch=max(0,-46-y)*.59
        for s in sides:
            row=[(s*x,l,z) for x,l,z in [
                (notch,y,h),(w,y,h),(w,y,h-.23),(m,u,.86),(.997*m,u,.33),
                (.99*m,u,-.39),(.946*m,u+1.6*a-2*b,-d*.54),
                (.804*m,u+3*a-4*b,-d*.87),(.49*m,u+4*a-6*b,-d),(0,u+4*a-6*b,-d),
                (notch,u,.35)]]
            if s==-1:
                left=row
            if old is None:
                add(row[::-s],coal)
                continue
            prev=old[s]
            if y==-23 and h==7:
                add([prev[0],prev[1],row[1],row[0]][::s],oxide)
                continue
            tones=[coal,pine,white,oxide,'813c33',coal,'913c32','833833','7a3930','733833',coal]
            smooth.extend(len(base.f)+i for i in (3,6,7,8))
            join(*( (prev,row) if s==1 else (row,prev) ),tones)
            def pt(i,t,e=.064):
                p=V(prev[2]).lerp(V(row[2]),i).lerp(V(prev[3]).lerp(V(row[3]),i),t)
                return (p.x+s*e,p.y,p.z)
            def patch(i,t,w,k,c,e=.064):
                add([pt(a,b,e) for a,b in [(i,t),(i,t+k),(i+w,t+k),(i+w,t)]][::s],c)
            for i in (.18,.53,.83):
                patch(i,.035,.067,.063,coal)
                add([pt(i,.098),pt(i+.025,random.uniform(.19,.59)),pt(i+.046,.098)][::s],'893a27')
                if -23<y<=30:
                    patch(i,.22,.064,.076,ink)
            for j in range(12):
                r=random.uniform(.01,.74)
                t=random.uniform(.73,.988)
                add([pt(r,t,.11),pt(r+.037,t+.012,.11),pt(r+random.uniform(.09,.25),t-.013,.11)][::s],
                    random.choice(['c59178','ebae88','975444','afbabe']))
            if y==45:
                patch(.19,.19,.48,.22,shade,.13)
                patch(.24,.22,.38,.16,coal,.16)
                rod(pt(.44,.33,.27),pt(.44,.51,.27),.22,black)
                rod(pt(.08,.45,.24),pt(.8,.45,.28),.167,coal)
            if y==36:
                for j,glyph in enumerate(['010101111101101','111010010010010','100100100100111','111100110100111']):
                    for k,v in enumerate(glyph):
                        if v=='1':
                            patch(.5+s*(4*j+k%3-7)*.046-.023,.15+k//3*.049,.046,.049,snow,.19)
            if y<=30:
                rail(prev[1],row[1])
                rod(pt(0,.58,.02),pt(1,.58,.02),.136,coal,6)
            else:
                for side in sides:
                    add([prev[1],row[1],V(row[1])+V((0,0,1)),V(prev[1])+V((0,0,1))][::side],oxide)
                rod(V(prev[1])+V((0,0,1)),V(row[1])+V((0,0,1)),.102,white)
        old={1:row,-1:left}
    for s in sides:
        add(old[s][::s],oxide)
        for j in range(9):
            post(s*(.18+.43*j),-46.24-.72*j,.46,.46,3.97,coal,9)
        for end in sides:
            x=s*4.62
            y=end*36
            rod((x,26*end,-5.8),(x,y,-5.9),.62,red,10)
            for j in range(4):
                a=j*pi/2
                rod((x,y,-5.9),(x+1.89*sin(a),y+.19*end,-5.9+1.89*cos(a)),.29,'ac8453',7,1.96)
        box(x,-39,-8.23,.55,3.6,4.62,red,.22,dy=.85)


def house(a,b,z,w):
    y=(a+b)/2
    box(0,y,z,w,b-a,2.75,snow,.85)
    box(0,y,z+2.75,w+.58,b-a+.58,.25,white,.93,pine)
    for s in sides:
        x=s*(w/2+.045)
        for j in range(a+2,b-1,2):
            if j in (a+4,b-4):
                box(x,j,z+.1,.12,1.19,2.21,steel)
                box(x+.08*s,j,z+.17,.13,1.04,2.07,white)
            r=x+(.16*s if j in (a+4,b-4) else 0)
            add([(r,j+i,z+t) for i,t in [(-.38,1.29),(.38,1.29),(.38,2),(-.38,2)]][::s],glass)
        rail((x,a+1,z+3),(x,b-1,z+3))
        for j in range(-int(w/2)+2,int(w/2)-1,2):
            add([(j+i,y+s*((b-a)/2+.05),z+t) for i,t in [(-.43,1.31),(-.43,2),(.43,2),(.43,1.31)]][::s],glass)


def skyline():
    house(-21,26,7,20)
    house(-20,24,10,18)
    house(-3,22,13,15)
    house(3,20,16,14)
    # Glazed bridge with deep overhang and forward-raked windows.
    box(0,12,18.74,23,11,.48,white,2,pine)
    box(0,12,19.22,22,10,1.21,snow,2)
    box(0,12,20.43,22.06,10.06,1.47,'17394b',2,dy=.45,t=1.034)
    box(0,12.45,21.9,23.52,11,.44,snow,2.1,pine)
    for s in sides:
        for i in range(-7,8):
            rod((1.28*i,12+5.06*s,20.42),(1.32*i,12.45+5.23*s,21.92),.086,snow,4)
        for i in range(-2,3):
            rod((s*11.06,12+1.48*i,20.42),(s*11.43,12.45+1.52*i,21.92),.092,snow,4)
        rail((-9,12.45+s*5.34,22.34),(9,12.45+s*5.34,22.34))
        for y in (8,15):
            rod((6.97*s,y,16.21),(10.84*s,y,18.8),.23,pale)
        boat(s*9.45,2,13)
        # Twin uptakes flank the boat deck.
        x=6.13*s
        box(x,-9,13,4.6,8,1.48,snow,.69)
        box(x,-9,14.48,4.18,7.41,7.16,oxide,.88,dy=-1.19,t=.85)
        box(x,-10.19,21.64,3.6,6.37,1.91,coal,.74,dy=-.32)
        for k in sides:
            post(x,-10.51+k*1.21,23.55,1,.57,black,12)
        for i in range(6):
            box(x+s*2,-9.41,15.11+.34*i,.23,4.3,.16,coal)
        rod((s*8.91,8,22.34),(0,10,31.5),.042,shade,4)
        post(s*6.43,14.9,22.34,.25,1.86,white)
        oval(s*6.43,14.9,24.29,.65,.65,.74,snow)
    tower(11,22.34,12)
    for j,(y,z,w) in enumerate([(15.8,25.75,5.37),(-2,22.97,4.1)]):
        post(0,y,22.34 if not j else 16,.23,3.61 if not j else 7.17,white)
        with moving(['Bridge scanner','After scanner'][j],(0,y,z),'z',360,3+j):
            post(0,y,z,.37,.44,ink)
            box(0,y,z+.44,w,.51,.37,snow,.13)
    platform(-20.66,14.74,20.8,15.14,7)


def outfit():
    for s in sides:
        for x,y,z in [(7.19,-42,4),(8.97,-29,4),(8.77,29,7),(6.88,36,7.21)]:
            x*=s
            box(x,y,z,1.44,2.8,.24,shade,.15)
            for k in sides:
                post(x,y+k*.69,z+.24,.37,1.09,coal)
                post(x,y+k*.69,z+1.33,.49,.14,steel)
        x=s*2.5
        post(x,33,7,.92,1.71,deck,12)
        post(x,33,8.71,1.09,.28,coal,12)
        rod((x,33,8.21),(s*4,45,8.44),.17,coal)
        box(s*4.4,29,7,2.4,2,1.32,white,.26,pine)
        # Towing winch, side fairleads and wire guide.
        box(x,-27,4,.93,4,2.44,deck,t=.72)
        rod((2.1*s,-27,6.31),(3*s,-27,6.31),.68,steel,10)
        rod((1.87*s,-27,6.31),(2.04*s,-27,6.31),1.82,ochre,14)
        post(s*1.89,-42,4,.6,2.21,shade,10)
        post(s*1.89,-42,6.21,.77,.19,gold,10)
        stripe(3.15*s,-44,4.03,3.15*s,-30,.15,sun)
        for i in range(7):
            stripe(3.2*s,-43+i*2,4.03,3.75*s,-42.5+i*2,.17,sun)
        for i in range(4):
            circle(s*5,-41,4.04,.58+i*.16,.136,'b99062')
        for i in range(9):
            box(s*9.68,-26.54+i*.4,4.24+i*.33,1.5,.43,.13,ash)
        for k in sides:
            x=s*9.68+k*.72
            rod((x,-26.9,4),(x,-23,7),.13,steel)
            rail((x,-26.9,4),(x,-23,7))
    for i in range(-10,11):
        rod((i*.179-.088,-27,6.31),(i*.179+.088,-27,6.31),1.29,shade if i%2 else steel,12)
    rod((0,-27,7.6),(0,-42,5.5),.11,ash)
    rod((-2,-42,5),(2,-42,5),.43,coal,12)
    post(0,50,9,.12,5,snow,7)
    box(-6.4,-34,4,4.62,7.4,.55,deck,.35)
    for j in range(9):
        box(-6.4,-37+j*.75,4.55,4.37,.7,.17,steel)


def lift():
    # Starboard stores crane. Bridle and suspended cage share its slew axis.
    x,y,z=6.37,-30.44,7
    soft_patch(base,x,y,4.015,2.49,2.41,'243631',pine)
    post(x,y,4,1.43,.42,shade,16)
    post(x,y,4.42,1.17,2.39,ochre,14,.79)
    post(x,y,6.81,1.18,.33,coal,16)
    for j in range(12):
        a=j*pi/6
        post(x+1.27*cos(a),y+1.27*sin(a),4.42,.079,.093,black,6)
    with moving('Buoy crane',(x,y,z),'z',66,12):
        post(x,y,z,1.07,.41,sun,16)
        box(x,y,z+.41,1.87,2.97,1.61,ochre,.29)
        box(x,y+.89,z+.65,2.28,1.47,1.61,sun,.19,coal)
        box(x-1,y,z+1.43,1.12,1.49,1.34,glass,.17)
        box(x-1,y,z+2.77,1.24,1.58,.16,white,.13)
        for s in sides:
            u=x+s*.66
            rod((u,y-.68,8.38),(x+.31*s,y-6.7,11.42),.31,sun,4,.72)
            rod((u,y+.67,8.84),(u,y,11.87),.13,ochre,6)
            rod((u,y-.92,8.61),(u,y,11.87),.14,sun,6)
            rod((u,y,11.87),(x+.31*s,y-6.7,11.42),.055,coal)
            rod((u,y-.35,7.74),(u,y-2.39,8.6),.17,deck,8)
            rod((u,y-2.39,8.6),(x+s*.49,y-3.66,9.91),.11,pale,8)
        v=y-6.7
        rod((x-.51,v,11.42),(x+.51,v,11.42),.46,ochre,10)
        for s in sides:
            rod((x+.18*s,v,11.43),(x+.11*s,v,8.77),.048,coal)
            for k in sides:
                rod((x,v,8.67),(x+1.34*s,v+k*.79,6.88),.045,gold)
                post(x+1.34*s,v+k*.79,5.21,.079,1.71,ochre,6)
            for h in (5.53,6.07,6.67):
                rod((x-1.34,v+s*.79,h),(x+1.34,v+s*.79,h),.053,sun)
                rod((x+s*1.34,v-.79,h),(x+s*1.34,v+.79,h),.053,sun)
            u=x+s*.63
            oval(u,v,6.11,.61,.61,.82,flame,12)
            post(u,v,6.05,.62,.16,snow,12)
            post(u,v,6.84,.14,.33,coal)
        box(x,v,8.56,.51,.45,.74,flame,.13)
        box(x,v,5.17,2.84,1.72,.21,ochre,.08,deck)


def signalman():
    x,y=4.52,-35.24
    for s in sides:
        u=x+s*.17
        box(u,y-.061,4,.18,.34,.16,coal,.049)
        rod((u,y,4.13),(u,y-.045,4.52),.098,blue,7,1.17)
        rod((u,y-.045,4.52),(x+s*.09,y,4.91),.121,blue,7)
    post(x,y,4.81,.21,.24,blue)
    post(x,y,4.97,.214,.47,flame,9,1.16)
    post(x,y,5.09,.234,.061,snow,9)
    post(x,y,5.39,.245,.13,flame,9,.71)
    oval(x,y,5.64,.133,.141,.19,'b37d56')
    post(x,y-.027,5.72,.183,.038,sun,10)
    oval(x,y,5.75,.156,.154,.114,sun)
    for s in sides:
        u=x+s*.22
        rod((u,y,5.37),(u+s*.146,y-.17,5.57),.103,blue,8,.84)
        elbow=(u+s*.146,y-.17,5.57)
        with moving('Signal '+('left' if s==1 else 'right'),elbow,'y',s*58,3):
            oval(*elbow,.096,.096,.096,blue,7)
            rod(elbow,(elbow[0]+s*.07,y-.21,5.86),.091,flame,7,.76)
            oval(elbow[0]+s*.09,y-.22,5.91,.091,.08,.119,sun,7)


begin('atle',104.6)
shell()
skyline()
outfit()
lift()
signalman()
bake(base,2)
finish((8.77,-35.24,6.65),smooth)
