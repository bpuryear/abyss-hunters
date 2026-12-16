"""LPH-2, approximate 1980s appearance. Metres, positive Y forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

H=16
asphalt='41494f'
cream='ded6bb'
gray='88999f'
yellow='edb447'
lifts={-1:21,1:-36}

def shell():
    begin('iwojima',180.44)
    last=None
    # Independent lines at the gallery, chine and waterline.
    for y,b,w in [(-89,10,6),(-83,11.7,8),(-71,12.7,10.7),(-56,13,12),
                  (-42,13,12.8),(-24,13,12.8),(-6,13,12.8),(11,13,12.8),
                  (28,13,12.8),(43,13,12.5),(56,12.8,11),(67,12.2,8.5),
                  (76,10.6,5.6),(82,8,3.4),(87,4.5,1.5),(90.22,.1,.08)]:
        rake=7*max(0,y/90)**5
        aft=max(0,-y/89)**10
        d=8.2-5*aft-.5*rake
        half=[(b,y,14.95),(b,y,8.3),(.32*b+.68*w,y-rake*.52,4),
              (w,y-rake,.72),(.99*w,y-rake,-.65),(.93*w,y-rake+aft*3,-d*.68),
              (.72*w,y-rake+aft*4,-d*.93),(.42*w,y-rake+aft*5,-d)]
        q=half+[(-a,t,z) for a,t,z in half[::-1]]
        if last:
            tones=[gray,'82959d','798c93',tar,'994538','853e36','703534']
            join(last,q,[deck]+tones+['613537']+tones[::-1])
            for s in sides:
                def spot(u,h,du,dh,color,off=.054):
                    pts=[]
                    for i,j in [(u,h),(u,h+dh),(u+du,h+dh),(u+du,h)]:
                        k=int(j)
                        a,t,z=V(last[k]).lerp(V(q[k]),i).lerp(V(last[k+1]).lerp(V(q[k+1]),i),j-k)
                        pts.append((s*(a+off),t,z))
                    add(pts[::s],color)
                for j in range(5):
                    u=.09+.18*j
                    spot(u,.23,.076,.104,deck)
                    spot(u+.012,.255,.054,.06,black,.068)
                    spot(u,.334,.034,random.uniform(.27,1.84),'798689')
                    spot(u,.334,.012,random.uniform(.12,.62),'957868',.07)
                spot(.012,.03,.012,2.8,shade)
                if y==87:
                    spot(.18,.56,.48,.33,tar,.17)
                    spot(.26,.89,.11,.82,rust,.17)
        else:add(q[::-1],steel)
        last=q
    add(q,gray)
    oval(0,79,-4.2,2.6,7,2.7,red)
    rod((0,-50,-4),(0,-79,-5),.54,red)
    for j in range(5):
        a=tau*j/5
        rod((0,-78,-5),(3*cos(a),-78.7,-5+3*sin(a)),.76,'ae8251',7,.54)
    box(0,-83,-8,.88,5,6,red,.4,dy=1)
    for z,w,l in [(4,12,2),(9,17,2.4)]:
        box(0,-89,z,w,l,.42,steel,.35,deck)
        rail((-w/2,-89-l/2,z+.42),(w/2,-89-l/2,z+.42))
        for i in range(-2,3):
            box(i*3,-89,z+.71,1.7,.1,1.49,tar)
            rod((3*i,-88,z-1.57),(3*i,-89.9,z),.15,shade)

def elevator(s,y):
    box(s*13.9,y,6.1,2.3,19,.7,steel,.2,deck)
    box(s*13.25,y,6.8,.66,16,8.1,ink)
    for t in sides:
        b=y+t*8.59
        box(s*14,b,5,2.3,1,9.94,shade)
        box(s*15.13,b,5.2,.48,.62,9.7,pale)
        rod((s*12,b,3),(s*14.8,b,6.5),.29,gray)
    with moving(('Port' if s<0 else 'Starboard')+' deck lift',(s*15.4,y,H),'tz',-7,12,0 if s<0 else 4):
        box(s*19.12,y,15.36,7.32,17.8,.64,steel,.46,asphalt)
        for t in sides:
            box(s*15.42,y+t*8.59,14.1,.31,.85,.82,shade)
            stripe(s*15.6,y+t*8,H+.035,s*22,y+t*8,.23,cream)
        stripe(s*22,y-8,H+.035,s*22,y+8,.23,cream)
        for j in range(-4,5):
            b=y+1.92*j
            rod((s*15.6,b,14.15),(s*22.6,b,15.4),.16,gray)
            rod((s*15.6,b,14.15),(s*15.6,b,15.4),.17,shade)
            stripe(s*22.26,b,H+.04,s*22.64,b+.52,.22,yellow)
        rod((s*15.6,y-8.5,14.15),(s*15.6,y+8.5,14.15),.18,steel)

def gallery():
    old=None
    for y,w in [(-90.22,10),(-86,14.1),(-64,15.4),(62,15.4),(83,14),(88,11),(90,7)]:
        q=[(-w,y,H),(w,y,H),(w,y,15),(-w,y,15)]
        if old:join(old,q,[shade,asphalt,shade,deck])
        else:add(q[::-1],steel)
        old=q
    add(old,ash)
    for s in sides:
        elevator(s,lifts[s])
        for y in range(-60,61,8):
            if abs(y-lifts[s])<13:continue
            box(14.7*s,y,14.22,3.8,7.94,.31,gray,0,shade)
            rail((16.52*s,y-4,14.53),(16.52*s,y+4,14.53))
            for j in (-3,0,3):
                rod((12.88*s,y+j,11.4),(16.29*s,y+j,14.28),.18,steel,4)
            for j in (-2.4,0,2.4):
                rod((16.69*s,y+j-1,14.86),(16.69*s,y+j+1,14.86),.42,white,7)
                for k in (-.6,.6):
                    rod((16.69*s,y+j+k,14.86),(16.69*s,y+j+k+.13,14.86),.45,shade,6)
        for y in (-68,69,-6):
            box(s*13.34,y,8.13,4.68,10,.47,steel,.4,deck)
            boat(s*14.3,y,8.6)
            for j in sides:
                rod((11.5*s,y+3*j,5),(15.4*s,y+3*j,8.3),.23,shade)
        for y in (-49,-24,3,36,52):
            if abs(y-lifts[s])<12:continue
            box(s*13,y,8.2,.31,3.42,3.84,tar)
            box(s*13.78,y,8.12,1.88,5,.32,steel)
            rail((14.7*s,y-2.5,8.44),(14.7*s,y+2.5,8.44))
            for j in range(7):box(13.21*s,y,9.9+.31*j,.23,3.24,.15,steel)

def two(x,y,z,size,side=0):
    for a,b,c,d in [(-1,2,1,2),(1,2,1,0),(1,0,-1,0),(-1,0,-1,-2),(-1,-2,1,-2)]:
        if side:
            box(x,y+side*(a+c)*size/2,z+(min(b,d)-.21)*size,.1,
                (abs(c-a)+.42)*size,(abs(d-b)+.42)*size,white)
        else:stripe(x+a*size,y+b*size,z,x+c*size,y+d*size,.45*size,cream)

def markings():
    for i in range(340):
        x=random.uniform(-13,13)
        y=random.uniform(-82,79)
        stripe(x,y,H+.013,x+.19,y+random.uniform(.8,4),random.uniform(.08,.56),random.choice(['464e53','3a4349','4e5558']))
    for x in (-12,6):
        stripe(x,-84,H+.04,x,84,.26,cream)
        for i in range(-80,81,4):
            stripe(x+.49,i,H+.04,x+.49,i+2.6,.16,yellow)
    for j in range(-7,8):
        y=j*11
        stripe(-3,y-3,H+.04,-3,y+3,.37,cream)
    for j in range(-3,4):
        y=j*22
        for s in sides:
            stripe(-3+s*10,y,H+.05,-3+s*2,y,.31,cream)
            stripe(-3+s*8,y,H+.05,-3+s*3,y+5,.32,cream)
            stripe(-3+s*9,y-3,H+.05,-3+s*11,y-3,.23,cream)
        circle(-3,y,H+.06,1.67,.25,yellow)
    for y in (-81,81):two(1,y,H+.08,2.29)

def island():
    x=11.6
    box(x,8,H,6.8,33,4.2,gray,.82,deck)
    for s in sides:
        for y in range(-5,24,4):
            box(x+s*3.4,y,16.3,.19,1.22,2.36,shade)
            box(x+s*3.5,y,16.4,.14,1.06,2.14,ash)
            box(x+s*3.6,y,17.65,.09,.56,.54,glass)
            for i in range(3):box(x+s*3.4,y+1.5,18.47+.38*i,.25,2,.2,deck)
    for i in range(2):
        y=9+i
        l=28-i*4
        z=20.2+i*3.32
        box(x,y,z,9,l,.36,pale,.77,deck)
        box(x,y,z+.36,7,l-1,1.52,gray,.86)
        box(x,y,z+1.88,7.09,l-.96,1.44,glass,.86,t=1.034)
        for s in sides:
            rail((x+s*4.4,y-l/2+.74,z+.36),(x+s*4.4,y+l/2-.74,z+.36))
            for j in range(1,l-1):
                box(x+s*3.61,y-l/2+j+.5,z+1.88,.24,.15,1.46,ash)
            for j in range(-2,3):
                box(x+j,y+s*(l/2-.48),z+1.88,.15,.19,1.45,ash,dy=s*.42)
    box(x,10,26.84,8.32,24,.37,pale,.78,deck)
    box(x,2,27.21,6.21,6.93,4.68,steel,.7,tar)
    for s in sides:
        two(x+s*3.12,2,29.6,.87,s)
        post(x+1.38*s,2,31.87,1.12,.67,tar,12)
        post(x+s*3,19,27.21,.13,5.7,steel)
        rod((x+s*3,19,32.9),(x,11,43),.039,black)
    post(x,11,27.21,.76,18.42,steel,9,.39)
    for z,w in [(31,6),(36,10),(41,8),(45,5)]:
        box(x,11,z,w,2,.34,ash,0,shade)
        rail((x-w/2,10,z+.34),(x+w/2,10,z+.34))
        for s in sides:
            rod((x,11,z-2),(x+s*w*.46,11,z),.145,gray)
            post(x+s*w*.46,11,z,.08,1.89,pale)
    post(x,11,45,.15,5,tar)

def tandem(x,y,folded=False):
    z=H
    olive='526158'
    # Graduated ambient occlusion painted into the hardstand.
    def shadow(a,b,w,l,h,c):
        add([(a+w*cos(i*pi/8),b+l*sin(i*pi/8),z+h) for i in range(16)],c)
    for i,c in enumerate(['3c454b','353e44','313a40','2d363b']):
        shadow(x,y+.24,2.5-i*.39,7.15-i*.65,.023+i*.004,c)
    old=None
    # Raked cargo ramp and faceted cockpit, each station an octagonal hoop.
    for b,w,lo,hi in [(-6.48,.59,2.34,3.49),(-5,.96,1.62,3.64),
                       (-3,1.34,.75,3.31),(4.64,1.34,.75,3.31),
                       (5.79,1.27,.84,3.21),(6.83,.94,1.03,2.67),(7.28,.43,1.45,2.21)]:
        d=hi-lo
        q=[(x+w*u,y+b,z+lo+d*v) for u,v in [(-.62,1),(.62,1),(1,.79),(1,.27),(.68,0),(-.68,0),(-1,.27),(-1,.79)]]
        if old:
            panes=b>4.64
            c='29495a' if panes else olive
            e='52758a' if panes else '627266'
            join(old,q,[e,green if b<6 else glass,e,c,green,'38484a',green,c])
            if b>5:
                for i in [0,1,2,7]:rod(old[i],q[i],.052,olive,4)
                if b<7:
                    for i in [-2,-1,0,1,2]:rod(q[i],q[i+1],.055,olive,4)
                rod((x,old[0][1],old[0][2]),(x,y+b,z+hi),.061,olive,4)
        else:add(q[::-1],green)
        old=q
    add(q,olive)
    box(x,y,z+3.24,1.31,9,.33,olive,.39)
    for s in sides:
        oval(x+s*1.32,y-3.14,z+1.41,.61,2.32,.65,green,8)
        rod((x+s*1.14,y-6,z+3),(x+s*1.14,y-2,z+3),.59,olive,9)
        for a,b,r,c in [(-6.52,-5.96,.44,tar),(-2.18,-1.98,.61,ash),(-2,-1.94,.46,ink)]:
            rod((x+s*1.14,y+a,z+3),(x+s*1.14,y+b,z+3),r,c,8)
        for offset in (-1.12,-.12,.88,2.43,3.36):
            b=y+offset
            rod((x+s*1.31,b,z+2.24),(x+s*1.38,b,z+2.24),.288,steel,6)
            rod((x+s*1.37,b,z+2.24),(x+s*1.41,b,z+2.24),.23,ink,6)
        # Orange door surround, grab handle and medical panel.
        for b in (2.85,3.94):
            box(x+s*1.36,y+b,z+1.28,.08,.094,1.55,orange)
        for h in (1.28,2.79):
            box(x+s*1.36,y+3.39,z+h,.08,1.12,.09,orange)
        box(x+s*1.39,y+3.62,z+1.72,.09,.31,.07,cream)
        box(x+s*1.35,y+4.27,z+1.32,.08,.53,1.51,orange)
        box(x+s*1.36,y+1.66,z+1.56,.08,.76,.8,white)
        for w,h in [(.62,.21),(.21,.62)]:
            box(x+s*1.42,y+1.66,z+1.96-h/2,.08,w,h,'287292')
        for t in sides:
            b=y+(4.36 if t>0 else -3.69)
            a=x+s*1.6
            shadow(a,b,.67,.81,.041,'30383d')
            shadow(a,b,.38,.45,.045,'232b31')
            rod((x+s*.78,b,z+1.17),(a,b,z+.41),.114,ash)
            rod((x+s*1.14,b-.69,z+1.24),(a,b,z+.41),.084,steel)
            rod((a-s*.2,b,z+.42),(a+s*.19,b,z+.42),.42,'1c2529',12)
            rod((a+s*.18,b,z+.42),(a+s*.23,b,z+.42),.21,steel,6)
    for s in sides:
        a=y+s*5
        h=4.36 if s>0 else 5.68
        box(x,a,z+3,1.72,2,h-3.44,olive,.38,t=.64)
        post(x,a,z+h-.44,.24,.51,ash)
        if folded:
            post(x,a,z+h,.43,.28,shade)
            for j in (-1,0,1):
                end=x+j*.89
                rod((x,a,z+h+.12),(end,a-1.1*s,z+h+.12),.135,steel)
                rod((end,a-1.1*s,z+h+.12),(end,a-7*s,z+h+.12),.17,tar,4)
                rod((end,a-7*s,z+h+.12),(end,a-7.4*s,z+h+.12),.17,yellow,4)
            continue
        with moving(('Forward' if s>0 else 'Aft')+' cargo rotor',(x,a,z+h),'z',360*s,2):
            post(x,a,z+h,.4,.32,shade)
            for j in range(3):
                u=tau*j/3
                for p,q,c in [(0,1,steel),(1,7.1,tar),(7.1,7.55,yellow)]:
                    rod((x+p*cos(u),a+p*sin(u),z+h+.17),(x+q*cos(u),a+q*sin(u),z+h+.17),.164,c,4)

def tug(x,y):
    z=H
    with moving('Tow tractor',(x,y,z),'ty',16,12,2):
        box(x,y,z+.32,1.54,4,.71,yellow,.14)
        box(x,y,z+1,2.26,4.2,.21,yellow,.14,cream)
        box(x,y+.61,z+1.21,1.79,1.86,.84,glass,.13)
        box(x,y+.61,z+2.05,1.96,1.98,.13,yellow,.13)
        post(x+.54,y,z+2.18,.13,.21,orange)
        for s in sides:
            for t in sides:
                box(x+s*.89,y+.61+t*.77,z+1.21,.09,.11,.84,yellow)
            box(x+s*.72,y+2.07,z+1,.42,.16,.18,white)
            box(x+s*.72,y-2.07,z+1,.42,.16,.18,red)
        for j in range(-3,4):box(x+j*.17,y+2,z+.54,.09,.1,.38,tar)
    for t in sides:
        b=y+t*1.26
        with moving(('Front' if t>0 else 'Rear')+' tractor axle',(x,b,z+.47),'ty',16,12,2,radius=.48):
            for s in sides:
                rod((x+s*.73,b,z+.47),(x+s*1.13,b,z+.47),.48,tar,16)
                rod((x+s*1.12,b,z+.47),(x+s*1.17,b,z+.47),.29,yellow,10)
                for j in range(5):
                    a=tau*j/5
                    box(x+s*1.17,b+.19*sin(a),z+.43+.19*cos(a),.07,.08,.08,steel)

if __name__=='__main__':
    shell()
    gallery()
    markings()
    island()
    tandem(-3,-44)
    for x in (-8,0,8):
        tandem(x,62,True)
    tug(3.8,-21)
    finish((-10,-38,18))
