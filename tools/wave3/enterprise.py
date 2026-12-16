"""Enterprise CV-6. Pacific, 1944 study. Metres, bow +Y."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch
begin('enterprise',251.4)
D=15.9
navy='33475a'
blue='687f91'
mist='a2b4bd'
chalk='d5d6cb'
soot='1c2c39'
# Camouflage changes follow the sheer and slant at alternate stations.
prev=None
for i,(y,w,m) in enumerate([(-119,2.5,.3),(-117,6.2,2),(-110,9.5,5.6),(-99,11.6,8.4),(-86,12.7,10.8),(-75,13.34,12.32),(-60,13.7,13.52),(-44,13.9,14.2),(-31,13.9,14.4),(-17,13.9,14.4),(0,13.9,14.4),(20,13.9,14.4),(33,13.9,14.3),(49,13.9,13.84),(62,13.82,13.02),(75,13.44,11.6),(84,12.9,10.1),(95,11.43,7.77),(105,9.17,5.13),(114,6.23,2.77),(121,3.1,1.03),(125.7,.06,.04)]):
    aft=max(-y/119,0)**8
    bow=max(y/125.7,0)**6
    h=8+max(0,y-84)**1.45*.014
    a=y+9*aft-7*bow
    if 4<=i<=16:a+=4.3*sin(i*1.8)
    d=8.7-5*aft-2*bow
    side=[(w,y,h),(w,y,h-.26),(.55*m+.45*w,.55*a+.45*y,h*.48),(m,a,.7),(m*.99,a,-.46),(.94*m,a+aft,-d*.65),(.82*m,a+2*aft,-d*.86),(.57*m,a+4*aft,-d*.98),(.24*m,a+6*aft,-d)]
    frame=side+[(-x,t,z) for x,t,z in side[::-1]]
    if prev:
        c=[blue,mist,navy,blue,mist,navy,navy,blue,navy,mist,mist,blue,navy,navy,mist,mist,blue,navy,blue,mist,mist,mist][i]
        paints=[steel,c,c,black,'a04e42',red,'763b35','683533']
        join(prev,frame,[deck]+paints+['603132']+paints[::-1])
        for s in sides:
            def panel(u,v,l,k,col,e=.055):
                pts=[]
                for f,g in [(u,v),(u,v+k),(u+l,v+k),(u+l,v)]:
                    x,t,z=V(prev[1]).lerp(V(frame[1]),f).lerp(V(prev[2]).lerp(V(frame[2]),f),g)
                    pts.append((s*(x+e),t,z))
                add(pts[::s],col)
            if 1<i<21:
                for j in range(5):
                    u=.06+.18*j
                    panel(u,.13,.053,.1,soot)
                    panel(u+.008,.23,.017,random.uniform(.11,.54),'716e68')
            if i==20:
                panel(.07,.22,.33,.25,navy,.12)
                panel(.1,.25,.25,.18,ink,.21)
            if y<=-86 or y>84:
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,h))
    else:add(frame[::-1],navy)
    prev=frame
add(frame,mist)
for s in sides:
    for t,x,z in [(-109,6,8),(-99,9,8),(98,8,8.65),(109,5,9.48),(116,3,10.1)]:
        box(s*x,t,z-.21,1.52,2.19,.36,blue)
        for b in [-.58,.58]:
            post(s*x,t+b,z+.15,.28,.93,black)
            post(s*x,t+b,z+1.08,.34,.13,shade)
# Hangar and blind pockets below the outboard walks.
box(0,0,8,20,170,.18,navy)
for s in sides:
    box(0,84.71*s,8,21,.58,7.21,blue)
    box(0,85.04*s,8,12,.11,5.76,soot)
    for j in range(8):box(0,85.12*s,8.21+.68*j,11.78,.1,.56,navy)
    for i in range(17):
        y=-80+i*10
        c=[blue,navy,navy,mist,blue,blue,mist,navy][i%8]
        box(s*10,y,8,.42,10,7.3,soot)
        box(s*11.53,y-3.79,8,3.5,2.4,7.34,c)
        box(s*13.34,y-3.79,8.04,.16,1.12,2.37,steel)
        box(s*13.44,y-3.79,9.42,.09,.59,.48,ink)
        for j in range(5):
            box(s*11.44,y+1.22,10.21+.68*j,.25,7.54,.59,deck)
        box(s*12,y+1.22,13.48,3.18,7.6,1.52,c)
        box(s*13.32,y,8,.52,10,.68,c)
        rod((s*13.12,y-3.79,9.98),(s*15.44,y-3.79,15.34),.26,blue,4)
    for y in [-115,-109,-103,-97,-91,-86,87,93,99,105,111,116]:
        x=4.1 if abs(y)>105 else 7.8
        z=8+max(0,y-84)**1.45*.014
        post(s*x,y,z-.16,.37,15.47-z,steel,6)
        rod((s*x,y,z+1.09),(s*11.09,y,15.25),.27,blue,4)
        rod((s*x,y,z+.67),(s*x,y-copysign(5,y),15.33),.23,blue,4)
        box(s*5.68,y,14.68,11.36,.44,.53,blue)
    for x in [7.8,10.61]:
        box(s*x,-.5,14.44,.39,239,.75,navy)
        box(s*x,-.5,14.4,.62,239,.12,blue)
    for y in range(-100,101,20):
        x=14 if abs(y)==100 else 15.78
        box(s*x,y,13.64,1.71,18,.37,blue,0,deck)
        box(s*(x+.77),y,14,.16,18,1,steel)
        box(s*(x+.77),y,15,.19,18,.09,pale)
        for j in range(-2,3):
            t=y+j*3.89
            box(s*(x+.87),t,14.18,.08,2.56,.43,navy)
            rod((s*(x-1),t,15.39),(s*(x+.77),t,13.72),.135,blue,4)
        if abs(y) in (40,60,80):
            for k in [-6,-2,2,6]:
                box(s*15.79,y+k,12.45,1.12,3.74,1.26,steel,.31)
                box(s*16.39,y+k,12.65,.13,3.11,.79,navy)
                for j in sides:box(s*16.49,y+k+j,12.43,.1,.16,1.29,black)
    for y in [-77,-43,53,77]:
        box(s*14.33,y,9.43,4.61,10,.39,blue,1,navy)
        for j in sides:
            rod((s*12.27,y+j*3,5.11),(s*16.15,y+j*3,9.52),.3,blue,4)
            box(s*15.15,y+j*2,9.81,2,.29,.61,soot)
        loft([ring(s*15.15,y,10.28,1,6,.4),ring(s*15.15,y,11.45,2.52,8,1)],mist)
        box(s*15.15,y,11.45,2.62,8.12,.18,navy,1)
        box(s*15.15,y,11.63,2.51,7.94,.26,'847e6d',1,t=.84)
# Tapered deck ends, transverse battens and lifts.
def width(y):
    return min(15.04,15.04-max(0,abs(y)-89)*.098)-max(0,abs(y)-120)*.95
for a,b in [(-125.7,-120),(-120,-89),(-89,-67),(-53,89),(89,120),(120,122)]:
    loft([[(s*width(y),y,z) for s,y in [(1,a),(1,b),(-1,b),(-1,a)]] for z in [15.15,D]],blue,deck)
for s in sides:
    box(s*11.02,-60,15.15,8.04,14,.75,blue,0,deck)
    box(s*7.17,-60,8.18,.34,14,7,navy)
    box(0,-60+7.17*s,8.18,14,.34,7,navy)
    for a,b in [(-123,-89),(-89,89),(89,121)]:
        stripe(s*(width(a)-1.06),a,D+.03,s*(width(b)-1.06),b,.36,chalk)
    for y in range(-120,121,2):
        x=width(y)
        stripe(s*(x-.83),y,D+.03,s*(x-.1),y,.14,chalk)
    for y in range(-108,109,4):
        stripe(s*8.7,y-.94,D+.03,s*8.7,y+.94,.27,chalk)
    for a,b,c,d in [(-2.3,-4,-2.3,4),(2.3,-4,2.3,.46),(-2.3,4,2.3,4),(-2.3,0,2.3,0),(-2.3,-4,2.3,-4)]:
        stripe(a*s,(113+b)*s,D+.046,c*s,(113+d)*s,.96,chalk)
for j in range(-250,244):
    y=j*.5+.25
    w=width(y)-.26
    for a,b in ([(-w,-7),(7,w)] if -67<y<-53 else [(-w,w)]):
        stripe(a,y,D+.008,b,y,.47,random.choice(['475a69','495f71','4c6070','506372']))
for y in range(-104,105,4):
    if abs(y+60)>7:stripe(0,y-1,D+.034,0,y+1,.3,chalk)
for y in range(-99,-70,3):stripe(-11,y,D+.05,11,y,.14,black)
def paintlift(y):
    for s in sides:
        for j in range(-6,7):
            stripe(6.58*s,y+j-.36,D+.037,6.58*s,y+j+.36,.18,chalk)
            stripe(j-.36,y+6.58*s,D+.037,j+.36,y+6.58*s,.18,chalk)
for y in (4,72):
    box(0,y,D+.009,13.87,13.87,.012,navy,0,'546776')
    paintlift(y)

# Offset tower with stepped bridge wings, uptakes and tripod.
X=12.61
box(X,9,15.17,7.5,41,.77,steel,1.27,deck)
box(X,9,D,5.82,36,5.44,blue,1.54)
box(X,10,21.34,7.25,37,.39,mist,1.69,deck)
box(X,5,21.73,5.49,20,7,steel,1.29)
for s in sides:
    for y in range(-6,26,3):
        box(X+s*2.94,y,19.3,.14,1.22,.72,ink)
        rod((X+s*2.93,y,20.25),(X+s*3.6,y,21.39),.12,mist,4)
    rail((X+s*3.53,-6.6,21.73),(X+s*3.53,26.7,21.73))
    for y in range(-3,14,4):
        box(X+2.8*s,y,24.02,.17,1.95,2.35,navy)
        for j in range(3):box(X+s*2.92,y,24.14+.83*j,.16,1.99,.13,mist)
    for y in [-6,2,10,18,26]:
        rod((s*1.9+12.2,y,8.7),(s*2+14.3,y,15.45),.44,steel,5)
box(X,5,28.73,5.8,17,.41,mist,1.5,deck)
box(X,5,29.14,5.24,14,5.66,blue,2.18)
box(X,5,34.8,5.43,14.24,1.32,black,2.25,ink)
for y in (1,5,9):post(X,y,36.12,1.67,.17,soot,12)
for i,(y,z,w,l) in enumerate([(21,21.73,6.3,13),(21,25.13,5.68,10.2),(20,28.53,4.78,9.01)]):
    box(X,y,z,w,l,1.66,[navy,blue,mist][i],1.2)
    box(X,y,z+1.66,w,l,1.32,ink,1.2,dy=.32)
    box(X,y+.19,z+2.98,w+1.44,l+1.72,.42,mist,1.65,deck)
    for j in range(-2,3):
        rod((X+j*.59,y+l/2,z+1.66),(X+j*.59,y+l/2+.32,z+3),.093,steel,4)
    for s in sides:
        for j in range(-3,4):
            rod((X+s*w/2,y+j,z+1.66),(X+s*w/2,y+j+.32,z+3),.081,steel,4)
        rail((X+s*(w/2+.6),y-l/2+1,z+3.4),(X+s*(w/2+.6),y+l/2-.79,z+3.4))
        if i==0:
            post(X+s*3.04,y+6.38,z+3.4,.41,.8,steel)
            post(X+s*3.04,y+6.38,z+4.2,.3,.52,chalk)
post(X,18,31.93,.54,14.07,steel,8,.47)
post(X,18,46,.19,5,black,6)
for s in sides:
    rod((X+s*2.13,14,28.64),(X,18,43),.28,blue,6,.71)
    rod((X+s*2,16,32),(X,18,46),.058,black,3)
for z,w in [(37,3.99),(41,3.84),(45,3.4)]:
    box(X,18,z,2*w,1,.26,navy)
    for s in sides:
        rod((X,18,z-2.69),(X+w*s,18,z),.13,steel,4)
        rod((X,18,z+3),(X+w*s,18,z),.05,black,3)
        rod((X+s*w,18,z),(X+s*2,14,29),.04,black,3)
post(X,-5.6,21.73,.44,19,blue,8,.51)
box(X,-5.6,37.45,8,.55,.23,blue)
for s in sides:
    rod((X,-5.6,34),(X+s*4,-5.6,37.52),.11,steel,4)
    rod((X,-5.6,40.59),(X+s*3,18,45),.044,black,3)
# Parked aircraft. Folded panels show blue-white roundels on both sides.
def plane(x,y,run=None):
    coat='253e57'
    def p(a,b,c):return (x+a,y+b,D+c)
    # The lift carries its own painted occlusion with the aircraft.
    soft_patch(base,x,y+.1,D+.017,2.9,4.49,'223647','506372')
    for dx,dy,w,l in [(-1.51,1.49,.44,.73),(1.51,1.49,.44,.73),(0,-4.21,.38,.55)]:
        soft_patch(base,x+dx,y+dy,D+.025,w,l,'0e1a27','425668')
    prev=None
    for t,w,h in [(-5,.13,1.13),(-3,.44,1.52),(-.78,.69,1.97),(1,.82,2.23),(3.33,.83,2.53),(3.71,.72,2.58)]:
        f=[p(w*cos(j*pi/5),t,h-w*sin(j*pi/5)) for j in range(10)]
        if prev:join(prev,f,[blue]+[pale]*4+[blue]+[coat]*4)
        else:add(f[::-1],coat)
        prev=f
    add(f,ink)
    box(*p(0,-4,1.26),4.63,1.53,.17,blue,.54)
    box(*p(0,-4,1.12),.21,1.88,2.02,coat,t=.5,dy=-.64)
    box(*p(0,.04,2.54),1.19,2.64,1.03,glass,.39,t=.51)
    for b in [-.81,.03,.79]:box(*p(0,b,2.71),1.18,.11,.89,steel,t=.55,dy=-b*.34)
    for s in sides:
        box(*p(s*1.22,.96,1.62),2.26,2.77,.22,coat)
        if run:
            loft([[p(s*a,b,h+.1*a+.14*b) for a,b in [(2,-.33),(6.02,.36),(6.39,.84),(6.39,1.51),(5.97,2.02),(2,2.25)]][::s] for h in (1.49,1.67)],coat)
        else:
            loft([[p(s*a,b,h) for b,h in [(2.33,1.69),(-.31,3.91),(-3.51,2.79),(-3.94,1.34)]][::s] for a in (2.17,2.35)],blue)
        def logo(a,b,r):
            if run:return p(s*(4.38+a),1.2+b,1.67+.1*(4.38+a)+.14*(1.2+b)+r)
            return p(s*(2.35+r),-1.53+a,2.38+b)
        add([logo(.74*cos(j*pi/8),.74*sin(j*pi/8),.018) for j in range(16)][::s],ink)
        add([logo(r*sin(j*pi/5),r*cos(j*pi/5),.031) for j in range(10) for r in [.71 if j%2==0 else .29]][::-s],white)
        rod(p(.81*s,1.29,1.65),p(1.51*s,1.49,.38637),.109,steel,5)
        rod(p(1.35*s,1.49,.38637),p(1.69*s,1.49,.38637),.4,black,12)
        rod(p(1.69*s,1.49,.38637),p(1.73*s,1.49,.38637),.21,steel,6)
        for j in sides:box(*p(s*1.51,1.49+j*.41,0),.49,.19,.18,gold)
    post(*p(0,-4.21,.18),.092,1.06,steel,5)
    rod(p(-.13,-4.21,.2),p(.13,-4.21,.2),.2,black,8)
    rod(p(0,3.71,2.58),p(0,3.81,2.58),.19,black,8)
    def blades():
        rod(p(0,3.82,2.58),p(0,4.13,2.58),.26,steel,8,.51)
        for j in range(3):
            a=tau*j/3+.73
            def tip(r):return p(r*sin(a),3.97,2.58+r*cos(a))
            rod(tip(.18),tip(1.55),.139,black,4,.68)
            rod(tip(1.55),tip(1.74),.096,gold,4)
    if run:
        with moving(run,p(0,3.97,2.58),'y',360,2):blades()
    else:blades()
for x,y in [(-11,-65),(11,-65),(-11,18),(-11,31),(-11,44)]:
    plane(x,y)
plane(0,-33,'Aft propeller')
plane(0,-15,'Forward propeller')
with moving('Hangar lift',(0,-60,D),'tz',-6.94,12):
    box(0,-60,D-.74,13.83,13.83,.74,blue,0,'556674')
    for i in range(-13,14):
        stripe(-6.87,-60+.5*i,D+.007,6.87,-60+.5*i,.46,['506572','516677','556978'][i%3])
    for s in sides:
        stripe(s*5.91,-66,D+.021,s*5.91,-54,.081,soot)
        for j in range(-5,6):
            # Tiedown plates stay clear of the folded wings.
            post(s*3.48,-60+j,D,.113,.023,soot,6)
            stripe(s*3.48-.091,-60+j,D+.03,s*3.48+.091,-60+j,.05,steel)
    paintlift(-60)
    plane(0,-60)
bake(base)
finish((0,-59,16.9))
