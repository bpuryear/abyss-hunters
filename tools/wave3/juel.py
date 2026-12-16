"""F354, Danish coastal escort. Family profile after the bow view of F356.
Fictional rescue refit with a sliding deck crane, in metres, bow +Y.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

grey='9faeb6'
mist='c3cfd0'
green='526963'
scarlet='ce2835'
amber='f79331'
canvas='aa8957'


def shell():
    last=None
    for y,w,m,z in [
        (-42,3.66,3.32,3.82),(-39,3.99,3.55,3.82),(-34,4.38,4.09,3.82),
        (-29,4.68,4.44,3.82),(-22,4.92,4.81,3.82),(-13,5.1,5.06,3.82),
        (0,5.15,5.14,3.82),(10,5.13,5.06,3.82),(18,4.91,4.61,3.82),
        (27,4.28,3.71,4.22),(32,3.52,2.84,4.58),(36,2.53,1.8,4.97),
        (39,1.45,.96,5.36),(42,.04,.02,5.82)]:
        bow=max(0,y/42)**4
        aft=max(0,-y/42)**7
        depth=3.48-1.87*aft-1.74*bow
        u=y-2.4*bow+.68*aft
        half=[(w,y,z),(w,y,z-.23),(m,u,.48),(.99*m,u,-.42),(.91*m,u,-depth*.58),
              (.75*m,u+.54*aft,-depth*.84),(.35*m,u+1.23*aft,-depth)]
        frame=half+[(-x,b,h) for x,b,h in half[::-1]]
        if not last:
            add(frame[::-1],grey)
        else:
            paint=[mist,steel,black,'a94f3e',red,'743936']
            join(last,frame,[green]+paint+['663831']+paint[::-1])
            for s in sides:
                if -29<y<=18:
                    p,q=last[0],frame[0]
                    def wall(a,h):
                        x,b,_=V(p).lerp(V(q),a)
                        return (s*(x-.065*h),b,z+h)
                    def cross(a,h):
                        x,b,k=wall(a,h)
                        return [(x,b,k),(-x,b,k),(-x,b,z),(x,b,z)][::-s]
                    if s==1:
                        join(cross(0,2.64),cross(1,2.64),[grey,shade,grey,green])
                        if y==-22:add(cross(0,2.64)[::-1],grey)
                        if y==18:add(cross(1,2.64),grey)
                    rail(wall(0,2.64),wall(1,2.64))
                else:
                    rail((s*last[0][0],max(-41.93,last[0][1]),last[0][2]),(s*w,min(y,41.93),z))
                def mark(a,b,c,d,color,off=.035):
                    def pt(i,j):
                        x,l,h=V(last[1]).lerp(V(last[2]),j).lerp(V(frame[1]).lerp(V(frame[2]),j),i)
                        return s*min(5.15,x+off),l,h
                    add([pt(a,b),pt(a,d),pt(c,d),pt(c,b)][::s],color)
                for j in range(3):
                    a=(j+random.uniform(.18,.62))/3
                    mark(a,0,a+.04,.057,shade)
                    mark(a,.057,a+.012,random.uniform(.13,.45),'858889')
                if y==27:
                    glyphs=[
                        ['1111','1000','1000','1110','1000','1000','1000'],
                        ['1111','0001','0001','0111','0001','0001','1111'],
                        ['1111','1000','1000','1111','0001','0001','1111'],
                        ['1001','1001','1001','1111','0001','0001','0001']]
                    for k,rows in enumerate(glyphs):
                        for j,row in enumerate(rows):
                            for i,ch in enumerate(row):
                                if ch=='1':
                                    a=.47+s*((k-1.5)*5+i-1.5)*.028
                                    b=.158+j*.079
                                    mark(a-.011*s,b+.03,a+.017*s,b+.109,ink,.073)
                                    mark(a,b,a+.028,b+.079,white,.109)
        last=frame
    add(frame,grey)
    rail((-3.6,-41.93,3.82),(3.6,-41.93,3.82))
    for s in sides:
        x=s*1.89
        rod((x,-30,-2),(x,-38,-2.48),.2,red,8)
        for i in range(4):
            a=i*pi/2
            rod((x,-38,-2.48),(x+cos(a),-38.16,-2.48+sin(a)),.27,canvas,6,.45)
        box(x,-39.8,-3.27,.26,1.62,2.6,red,.08,dy=.31)
        for y,h in [(36,4.97),(-39,3.82)]:
            post(s,y,h-.14,.55,1,shade,10)
            post(s,y,h+.86,.62,.14,mist,10)
            for j in range(4):circle(s,y,h+1.02,.16+.084*j,.07,canvas)
        for y,x,h in [(32,2.68,4.58),(-36,3.28,3.82),(-40,2.96,3.82)]:
            box(x*s,y,h-.15,.78,1.52,.34,deck)
            for j in sides:
                post(x*s,y+j*.4,h+.19,.19,.49,black)
                post(x*s,y+j*.4,h+.68,.26,.1,steel)
    for y,z,w,l in [(27,4.22,3.75,5.3),(-34,3.82,4.41,5.42)]:
        box(0,y,z-.22,w,l,1.57,grey,.54,t=.83)
        box(0,y,z+1.35,w*.87,l*.87,.16,mist,.45,green)
        for s in sides:
            box(s*.72,y,z+1.51,1.23,2.79,.19,shade,.11)
            for j in range(6):box(s*.72,y-1.14+j*.45,z+1.7,1.13,.23,.085,grey)


def cabins():
    for a,b,w,z,h in [(-27,-16,6.32,6.46,2.44),(-16,-6,3.42,6.46,2.44),
                       (-6,9,7.43,6.46,2.44),(9,17.89,8.62,6.46,2.44),
                       (17.89,21,6.67,3.82,5.08)]:
        y=(a+b)/2
        box(0,y,z,w,b-a,h-.18,grey,.62)
        box(0,y,z+h-.18,w+.16,b-a+.12,.18,mist,.62,green)
        for s in sides:
            x=s*w/2
            if b<=9:rail((x,a+.62,8.9),(x,b-.62,8.9))
            for i in range(int((b-a)/3)):
                u=a+1.61+i*3
                k=z+h-2.44
                if i%3==0:
                    box(x,u,k+.12,.21,1.02,1.98,shade)
                    box(x+.12*s,u,k+.21,.08,.86,1.81,mist)
                    rod((x,u,k+1.49),(x+s*.19,u,k+1.49),.21,glass,10)
                    box(x+.19*s,u,k+.91,.08,.41,.062,deck)
                elif i%3==1:
                    box(x,u,k+.65,.18,2.32,1.27,black)
                    for j in range(5):box(x+.115*s,u,k+.73+j*.25,.1,2.28,.09,steel)
                else:
                    for j in (-1,0,1):
                        rod((x,u+j*.85,k+1.64),(x+s*.11,u+j*.85,k+1.64),.24,glass,8)
    # Wraparound, flared wheelhouse and projecting bridge wings.
    box(0,15,8.9,7.26,7.8,1.16,grey,.96)
    box(0,15,10.06,7.3,7.82,1.18,glass,1,dy=.18,t=1.061)
    box(0,15.18,11.24,8.19,8.66,.22,mist,1.22,green)
    for a,b in zip(ring(0,15,10.06,7.3,7.82,1),ring(0,15.18,11.24,7.74,8.29,1.06)):
        rod(a,b,.114,mist,4)
    for s in sides:
        for j in range(-2,3):
            rod((s*3.65,15+j,10.06),(s*3.87,15.18+j*1.06,11.24),.09,pale,4)
        box(s*4.28,13.95,8.9,1.63,4.95,.21,ash,top=green)
        box(s*4.94,13.95,9.11,.28,4.95,1,grey)
        box(s*4.3,16.28,9.11,1.56,.29,1,grey)
        post(s*4.94,15.71,10.11,.17,.28,scarlet if s<0 else '32b685')
        post(s*3.31,13.19,11.46,.057,8.62,shade,5,.36)
        rail((s*3.96,12.31,11.46),(s*3.96,15.12 if s>0 else 18.1,11.46))
    # Raised starboard light platform with two knees under the projecting lip.
    box(3.49,16.95,11.46,2.86,3.14,.16,ash,.24,green)
    for y in (15.92,17.73):
        rod((3.77,y,10.91),(4.74,y,11.49),.087,grey,5)
    rail((2.26,18.43,11.62),(4.63,18.43,11.62))
    for j in range(-2,3):
        rod((j,18.91,10.06),(j*1.06,19.33,11.24),.085,mist,4)
    # Enamel shield and brass cross above the foc'sle.
    box(0,21,7.06,1.19,.14,1.44,red)
    box(0,21.1,7.09,.17,.11,1.38,gold)
    box(0,21.1,7.83,1.17,.11,.17,gold)
    box(0,13.68,11.46,3.36,3.23,1.23,grey,.31,green)
    for s in sides:
        post(s*.85,13.68,12.69,.21,.55,shade)
        oval(s*.85,13.68,13.56,.6,.6,.61,white)
    # Squat uptakes, smoke-black lips.
    box(0,-2.27,8.9,5.28,5.42,2.41,grey,.82,dy=-.51,t=.9)
    box(0,-2.78,11.31,4.86,4.96,.89,black,.73,ink,dy=-.19)
    for s in sides:
        post(s,-2.97,12.2,.83,.23,deck,12)
        post(s,-2.97,12.43,.71,.06,ink,12)
        for i in range(4):box(s*(2.59-i*.05),-2.6,9.41+i*.36,.16,2.86,.16,deck)


def upperworks():
    box(0,6.47,8.9,3.74,4.66,6.56,grey,.52,dy=-.48,t=.64)
    box(0,5.99,15.46,2.44,3.06,4.27,black,.39,t=.8)
    for z,w in [(15.46,4.37),(19.73,2.21)]:
        box(0,5.99,z,w*2,2.47,.24,shade,.43,deck)
        for s in sides:
            rod((s,5.99,z-1.36),(s*w,5.99,z+.11),.086,ash)
            post(s*(w-.3),5.99,z+.24,.055,1.04,pale)
            rod((s*w,5.99,z+.24),(s*4.02,13,8.9),.023,deck,3)
        rail((-w+.45,4.79,z+.24),(w-.45,4.79,z+.24))
    post(0,5.99,19.97,.37,1.16,black)
    with moving('Weather scanner',(0,5.99,21.13),'z',360,6):
        box(0,5.99,21.13,3.79,.55,1.32,deck,.2)
        for j in range(-5,6):box(.32*j,6.28,21.16,.06,.06,1.26,steel)
        box(0,5.99,22.45,3.82,.58,.12,mist)
    for i in range(4):
        a=ring(0,-20,8.9+i*1.65,3.2-.48*i,3.2-.48*i)
        b=ring(0,-20,10.55+i*1.65,2.72-.48*i,2.72-.48*i)
        for j in range(4):
            rod(a[j],b[j],.102,steel)
            rod(a[j],b[j-1],.062,ash,4)
            rod(a[j],a[j-1],.067,grey,4)
    box(0,-20,15.5,6.14,1.84,.16,deck,.27)
    post(0,-20,15.66,.19,1.1,shade)
    oval(0,-20,17.17,.74,.74,.83,white)
    for s in sides:
        post(s*2.51,-20,15.66,.053,3.69,shade)
        rod((s*2.51,-20,15.66),(s*1.98,5.99,19.96),.024,deck,3)
        rod((s*2.51,-20,15.66),(s*2,-28,6.46),.025,deck,3)
    post(0,-28.71,6.46,.074,4.05,ash)
    with moving('Dannebrog',(0,-28.71,9.6),'z',21,4):
        for j in range(10):
            def corner(i,k):
                return (.17*sin(i),-28.71-.31*i,10.46-.2*k-.012*i)
            for a,b in [(0,4),(4,5),(5,9)]:
                face=[corner(j,a),corner(j+1,a),corner(j+1,b),corner(j,b)]
                for s in sides:add(face[::s],white if j==3 or a==4 else scarlet)


def rescue():
    x=3.85
    for y in (-12.75,-9.25):
        box(2.05,y,6.46,.59,.69,4.12,steel)
        rod((2.05,y,9.01),(2.91,y,10.55),.116,grey)
        box(2.16,y,10.93,4.74,.74,.12,ash)
        for s in sides:box(2.16,y+s*.32,10.49,4.74,.12,.47,ash)
        for j in range(5):box(3.61+.19*j,y-.39,10.49,.086,.04,.56,black,dy=0)
    soft_patch(base,x,-11,6.475,1.31,3.78,'303d43',green)
    with moving('Rescue tender and telescoping davit',(x,-11,8.5),'tx',3.24,12):
        for y in (-12.75,-9.25):
            box(1.87,y,10.63,4.48,.36,.28,deck)
            box(x,y,10.21,.53,.46,.42,amber)
            post(x,y,9.83,.056,.38,black)
            for s in sides:
                rod((x,y,9.83),(x+s*.85,y,8.39),.031,canvas)
        # Inflatable collar with rolled ends, rubbing strake, grip lines.
        stations=[(-3,.82,.09,.01),(-2.61,.82,.33,0),(-2,.82,.33,0),
                  (-1.83,.82,.33,0),(.8,.82,.33,0),(1,.82,.33,0),
                  (1.9,.76,.33,.06),(2.5,.48,.33,.21),(2.79,0,.33,.32)]
        for s in sides:
            last=None
            for i,(u,w,r,h) in enumerate(stations):
                p=[(x+s*w+r*cos(j*pi/5),-11+u,8.39+h-r*sin(j*pi/5)) for j in range(10)]
                if last:
                    colors=[amber if i not in (3,5) else mist]*10
                    colors[0 if s>0 else 5]=black
                    join(last,p,colors)
                else:add(p[::-1],deck)
                last=p
            for i in range(5):
                y=-13.39+i*.8
                rod((x+s*.83,y,8.68),(x+s*.83,y+.4,8.79),.031,ink,4)
                rod((x+s*.83,y+.4,8.79),(x+s*.83,y+.8,8.68),.031,ink,4)
        box(x,-11,7.81,1.34,4.62,.47,deck,.37,steel,t=1.24)
        box(x,-11,8.28,.77,.73,.69,white,.09,t=.83)
        box(x,-10.74,8.97,.74,.14,.34,glass,dy=.15)
        box(x,-13.54,7.73,.49,.59,1.09,black,.08)
        for j in sides:
            box(x,-11+j*1.31,8.28,1.07,.38,.28,deck)
            box(x,-11+j*1.31,8.56,1.09,.4,.09,scarlet)
            post(x+j*.56,-13.11,8.43,.054,.96,grey)
        box(x,-13.11,9.39,1.21,.15,.12,mist)
        post(x,-13.11,9.51,.115,.21,amber)


def outfit():
    # Canvas-wrapped emergency rafts on outboard cradles.
    for s in sides:
        for x,y,z in [(3.05,3,8.9),(2.4,-24,8.9)]+([(3.35,-11,6.46)] if s<0 else []):
            box(s*x,y,z,1.32,4.18,.41,deck,.13)
            for j in (-1,0,1):
                b=y+j*1.32
                rod((s*(x-.86),b,z+.96),(s*(x+.91),b,z+.96),.56,mist,12)
                for k in sides:
                    u=x+k*.45
                    rod((s*u,b,z+.96),(s*(u+.077),b,z+.96),.584,shade,12)
                rod((s*(x+.91),b,z+.96),(s*(x+.95),b,z+.96),.32,ash,10)
                box(s*(x+.96),b,z+.79,.04,.26,.34,orange)
        # After steps and banisters.
        x=s*2.85
        for j in range(10):
            box(x,-31.72+.276*j,3.98+.264*j,1.1,.33,.105,steel,top=mist)
        for k in sides:
            a=x+k*.54
            rod((a,-31.9,3.82),(a,-29,6.46),.105,shade,4)
            rod((a,-31.9,4.74),(a,-29,7.38),.052,mist,4)
            for j in range(3):post(a,-31.9+1.45*j,3.82+1.32*j,.047,.92,ash,4)
        for x,y,z in [(4.48,11.33,7.62),(3.96,-4.03,7.62),(3.4,-22.42,7.62)]:
            for j in range(16):
                def edge(i):return (s*x,y+.47*cos(i*pi/8),z+.47*sin(i*pi/8))
                rod(edge(j),edge(j+1),.113,white if j%4==0 else orange,6)
        for y in (1.2,6.24,-25.61):
            x=s*(4.32 if y>0 else 3.91)
            box(x,y,6.46,.82,2.09,.89,steel,.1)
            box(x,y,7.35,.92,2.17,.11,pale,.09)
            for j in sides:box(x+s*.42,y+.66*j,6.68,.08,.131,.73,deck)
        post(s*3.95,-17.34,6.46,.071,8.3,shade,6,.44)
        # Painted safe paths and launch bay boundary.
        stripe(s*4.51,-15.6,6.48,s*4.51,-6.42,.091,white)
        for y in (-15.41,-6.52):
            stripe(s*2.1,y,6.48,s*4.68,y,.14,gold)
            for j in range(6):
                a=s*(2.18+.4*j)
                stripe(a,y-.071,6.49,a+.12,y+.071,.14,deck)
    # Port spotlight sweeps over the raft cradles.
    post(-3.42,-6.88,6.46,.16,2.73,shade)
    with moving('Port lookout lamp',(-3.42,-6.88,9.19),'z',68,6):
        post(-3.42,-6.88,9.19,.24,.51,ash)
        rod((-3,-6.88,9.82),(-3.89,-6.88,9.82),.37,deck,12,1.23)
        rod((-3.89,-6.88,9.82),(-3.96,-6.88,9.82),.39,gold,12)


if __name__=='__main__':
    begin('juel',84)
    shell()
    cabins()
    upperworks()
    outfit()
    rescue()
    print('moving tris',sum(len(f)-2 for p in parts for f in p[-2]))
    bake(base)
    finish((5.39,-11,8.74))
