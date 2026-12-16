"""HMS Black Swan, Atlantic 1943. Interpretive study, +Y bow in metres.
See ATLANTIC_STUDIES.md. Colours, deck outfit and motion conjectural.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

chalk='dbdfd9'
surf='87acae'
storm='496778'
teak='987251'
slate='586368'
rope='c0ad89'
verm='ad302b'

def shell():
    begin('blackswan',91.3)
    last=None
    for y,w,m,h in [(-45.65,.36,.13,2.98),(-45,2.11,.95,2.94),(-43,3.37,2.29,2.88),
        (-40,4.15,3.28,2.79),(-36,4.78,4.21,2.74),(-31,5.21,4.92,2.7),
        (-25,5.51,5.35,2.7),(-18,5.68,5.61,2.7),(-11,5.715,5.7,2.7),
        (-5,5.715,5.715,2.7),(2,5.715,5.715,2.7),(2.12,5.715,5.715,4.93),
        (8,5.715,5.66,4.93),(14,5.64,5.48,4.93),(20,5.4,5.06,4.93),
        (26,4.98,4.38,4.98),(31,4.33,3.51,5.15),(35,3.61,2.66,5.43),
        (39,2.65,1.68,5.79),(42,1.62,.84,6.08),(44,.82,.36,6.33),(45.65,.03,.02,6.56)]:
        a=max(0,-y/45.65)**9
        b=max(0,y/45.65)**5
        u=y+2*a-3.74*b
        d=3.43-2.43*a-1.64*b
        half=[(w,y,h),(w,y,h-.16),(m,u,.58),(.995*m,u,.31),(.97*m,u,-.48),
              (.94*m,u+a-b,-d*.71),(.73*m,u+2*a-b,-d*.92),(.39*m,u+3*a-b,d*-1)]
        q=half+[(-x,l,z) for x,l,z in half[::-1]]
        if last:
            tones=[pale,chalk,steel,black,'a0503a',red,'70322b']
            join(last,q,[slate]+tones+['592928']+tones[::-1])
            for s in sides:
                def pt(i,j,e):
                    x,l,z=V(last[1]).lerp(V(last[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                    return s*(x+e),l,z
                def patch(p,c,e=.03):
                    add([pt(i,j,e) for i,j in p][::s],c)
                # Western Approaches palette, angular slashes broken at sheer.
                if y==2.12:continue
                rail((s*last[0][0],*last[0][1:]),(s*w,y,h),.84)
                if y in (-40,-18,2,14,31):
                    patch([(0,1),(.77,1),(1,0),(.51,0)],surf)
                elif y in (-36,-11,20,35):
                    patch([(0,0),(0,1),(1,1),(.49,0)],storm)
                elif y in (-31,-5,26,39):
                    patch([(0,.34),(0,1),(.63,1)],surf)
                for i in range(3):
                    r=random.uniform(.08,.88)
                    patch([(r,0),(r,.074),(r+.035,.074),(r+.035,0)],shade,.065)
                    patch([(r,.074),(r+.013,random.uniform(.16,.64)),(r+.021,.074)],'a0816c',.071)
                if -43<y<=35:
                    for r in (.24,.68):
                        for radius,c,e in [(.215,steel,.081),(.155,ink,.094)]:
                            patch([(r+radius*cos(i*pi/5)/(y-last[0][1]),.25+radius*sin(i*pi/5)/(h-.74)) for i in range(10)],c,e)
                if y==31:
                    for j,points in enumerate([[(0,0),(0,1),(1,1)],[(1,0),(0,0),(0,.48),(.85,.48),(1,.59),(1,.88),(.85,1),(.12,1),(0,.9)],[(0,0),(1,0),(.23,1)]]):
                        p=None
                        for i,k in points:
                            t=V(((j-1)*1.19+(i-.5)*.91,k*1.59))
                            if p is not None:
                                v=(t-p).normalized()*.071
                                n=V((-v.y,v.x))
                                patch([(.5+s*x/5,.318+z/4.26) for x,z in [p-v+n,t+v+n,t+v-n,p-v-n]][::s],white,.122)
                            p=t
                if y==42:
                    for r,c,e in [(.28,steel,.081),(.215,ink,.094)]:
                        patch([(.41+r*cos(i*pi/6),.31+.49*r*sin(i*pi/6)) for i in range(12)],c,e)
                    for i in range(4):
                        r=.29+i*.07
                        patch([(r,.44),(r-.052,.95-.08*i),(r+.034,.44)],rust,.09)
        else:add(q[::-1],steel)
        last=q
    add(q,chalk)

def cabin(y,l,w,z,col):
    box(0,y,z,w,l,2.25,col,.51)
    box(0,y,z+2.25,w+.34,l+.32,.18,chalk,.56,slate)
    for s in sides:
        x=s*w/2
        for j in range(int((l-1)/1.64)):
            u=y-l/2+1.39+j*1.64
            if j%4==0:
                box(x,u,z+.12,.18,1,2.04,storm)
                box(x+s*.09,u,z+.21,.11,.84,1.86,pale)
                box(x+s*.19,u-.21,z+1,.16,.27,.058,black)
            else:
                rod((x,u,z+1.53),(x+.097*s,u,z+1.53),.24,steel,9)
                rod((x+.097*s,u,z+1.53),(x+.13*s,u,z+1.53),.174,ink,9)

def bridge():
    cabin(14,17,7.24,4.93,surf)
    cabin(12,8.3,6.38,7.36,chalk)
    box(0,12.58,9.79,9.81,5.98,.22,chalk,.81,slate)
    box(0,13,10.01,5.85,5.4,1.14,storm,1.1)
    box(0,13,11.15,5.85,5.4,.81,ink,1.1,dy=.16)
    box(0,13.16,11.96,6.25,5.8,.23,chalk,1.22,slate)
    for i in range(-3,4):
        box(i*.61,15.71,11.15,.09,.106,.81,pale,dy=.16)
    for s in sides:
        for j in range(5):
            box(2.93*s,11.4+j*.8,11.15,.12,.099,.81,pale,dy=.16)
        box(s*2.39,15.165,11.15,.11,.11,.81,pale,dy=.16)
        box(s*4.79,12.31,10.01,.21,5.28,1.15,chalk)
        box(s*3.81,14.89,10.01,2.11,.21,1.15,chalk)
        box(s*4.84,14.43,11.16,.28,.5,.22,'288966' if s>0 else verm)
        for y in (10,13,15):
            rod((s*3,y,7.67),(s*4.74,y,9.84),.093,steel)
        rail((s*3.69,16.31,7.36),(s*3.69,22,7.36))
        rail((s*2.99,8,9.79),(s*2.99,9.67,9.79))
        box(s*2.66,13.14,12.19,.17,3.75,.94,surf)
        rail((s*1.98,10.5,12.19),(s*2.66,11.32,12.19))
        post(s*1.82,14.26,12.19,.138,1.09,steel)
        post(s*1.82,14.26,13.28,.27,.19,teak)
    box(0,15,12.19,5.44,.19,.94,surf)
    rail((-2,10.48,12.19),(2,10.48,12.19))
    box(0,13.41,12.19,2.75,2.41,1.62,chalk,.51)
    box(0,13.41,13.81,3.04,2.73,.17,pale,.53,slate)

def funnel():
    cabin(-4.42,12.8,5.64,2.7,storm)
    def rim(z,k):
        return [(1.56*k*cos(i*pi/10),-3.7-(z-5.13)*.105+2.14*k*sin(i*pi/10),z) for i in range(20)]
    r=rim(5.13,1.21)
    for z,k,c in [(6.71,1.17,surf),(6.89,1.18,chalk),(7,1,steel),(11,1,chalk),(11.14,1.04,steel),(11.21,1,chalk),(12.88,1,chalk),(13.99,1,black),(14.11,1.05,deck),(14.27,1.05,black),(14.27,.9,slate),(13.3,.9,black)]:
        q=rim(z,k)
        join(r,q,c)
        r=q
    add(r,'131c20')
    for s in sides:
        rod((1.73*s,-3.62,6.9),(1.73*s,-4.39,14.23),.115,pale)
        for j in range(5):
            box(s*2.86,-4.23,3.24+j*.235,.21,4.28,.136,ash)

def spars():
    for y,z,h,w in [(6.39,7.36,18,5.2),(-21,7.56,11,3.41)]:
        def hub(f):return (0,y-.92*f,z+h*f)
        rod(hub(0),hub(.63),.31,steel,8,.66)
        rod(hub(.63),hub(1),.21,black,7,.47)
        for s in sides:
            rod((s*2.61,y-.63,z),hub(.52),.16,steel,6,.72)
            rod((s*2.89,y+.91,z),hub(1),.034,deck,4)
        for f,r in ((.49,w),(.79,w*.68)):
            _,u,t=hub(f)
            for s in sides:
                tip=(s*r,u,t)
                rod(hub(f),tip,.129,deck,6,.44)
                rod(hub(f+.15),tip,.029,black,3)
                rod(hub(f-.11),tip,.047,steel,4)
                for i in range(3):
                    rod((s*(r-i*.48),u,t),(s*(2.35-i*.23),y,z),.025,black,3)
        post(*hub(.535),.84,.15,deck,12)
        post(*hub(.535),.78,.87,ash,12,.89)
    rod((0,5.49,25.23),(0,-21.92,18.56),.033,black,4)
    rod((0,5.49,25.23),(0,43.5,6.39),.033,deck,4)
    post(0,-44.16,2.88,.092,5.44,pale,6,.46)
    with moving('White ensign',(0,-44.16,7.93),'z',21,3):
        def cloth(a,b):
            return (.054+.109*sin(a*.56),-44.16-a*.119,7.93-b*.121-.014*a)
        for i in range(24):
            for j in range(12):
                c=verm if i in (11,12) or j in (5,6) else white
                if i<11 and j<5:
                    d=abs(abs(i-5)-2*abs(j-2))
                    c=verm if i==5 or j==2 else white if d<=1 or abs(i-5)==1 else '183456'
                p=[cloth(i+a,j+b) for a,b in [(0,0),(0,1),(1,1),(1,0)]]
                add(p,c)
                add(p[::-1],c)

def boat(s):
    x=s*4.14
    for y in (-8.5,-3.43):
        post(s*3.07,y,2.7,.151,5.41,pale)
        rod((s*3.07,y,8.11),(x,y,8.66),.14,ash,6,.67)
        post(x,y,7.01,.042,1.65,rope)
        for a in sides:
            rod((x,y,7.01),(x+a*.74,y,5.93),.041,rope)
    last=None
    for y,w in [(-9.77,.38),(-8.5,.87),(-6,1.11),(-3.43,.79),(-2.21,.04)]:
        h=[(w,y,5.94),(w,y,5.77),(.84*w,y,5.31),(.28*w,y,4.97)]
        q=[(x+i,u,z) for i,u,z in h]+[(x-i,u,z) for i,u,z in h[::-1]]
        if last:join(last,q,[slate,teak,chalk,surf,black,surf,chalk,teak])
        else:add(q[::-1],ash)
        last=q
    add(last,ash)
    for i in range(6):
        box(x,-8.54+i,5.94,1.43,.28,.08,teak)
    for a in sides:
        rod((x+a*.57,-8.51,6.09),(x+a*.57,-4.24,6.09),.061,rope)
        for y in (-8.51,-3.89):
            rod((x+a*.89,y,5.94),(x+a*.84,y,5.37),.133,white,6)

def aft():
    cabin(-21,17,6.41,2.7,surf)
    cabin(-19,8,5.54,5.13,chalk)
    for s in sides:
        rail((s*3.28,-28.89,5.13),(s*3.28,-13.07,5.13))
        rail((s*2.83,-22.46,7.56),(s*2.83,-15.54,7.56))
        for j in range(10):
            box(s*4.22,-.49+j*.247,2.77+.221*j,.91,.28,.11,pale)
        for x in (3.85,4.59):
            for z in [2.8,3.63]:
                rod((s*x,-.49,z),(s*x,2.09,z+2.22),.051,steel)
            for y,z in [(-.49,2.8),(2,4.93)]:post(s*x,y,z,.047,.88,pale)
        for y,x,z in [(-40,3,2.79),(-34,4,2.72),(34,2.76,5.37),(40,1.56,5.89)]:
            box(s*x,y,z-.15,.72,1.51,.37,shade)
            for u in (y-.4,y+.4):
                post(s*x,u,z+.22,.19,.46,black)
                post(s*x,u,z+.68,.23,.08,steel)
    for y,z in [(-26,5.13),(19.5,7.36),(28.21,5)]:
        box(0,y,z-.09,3.92,4.31,1.99,pale,.81,slate,t=.81)
        box(0,y,z+1.9,3.32,3.61,.16,chalk,.71,slate)
    for y,z in [(-41.7,2.81),(37,5.52)]:
        post(0,y,z,.71,.81,steel,12)
        post(0,y,z+.81,.84,.17,black,12)
        with moving('Warping head '+('aft' if y<0 else 'fore'),(0,y,z),'z',360,6 if y<0 else 4):
            post(0,y,z+.98,.63,.23,pale,12)
            for i in range(3):
                a=tau*i/3
                rod((0,y,z+1.21),(.56*cos(a),y+.56*sin(a),z+1.21),.073,teak)
            post(0,y,z+1.21,.16,.14,black)
    box(0,-36,2.7,3.22,3.35,.57,storm,.28,black)
    # Hatch planks, paired cleats, mast bands and the bronze heel pin.
    for i in range(10):
        box(-1.305+.29*i,-36,3.27,.274,2.93,.066,teak if i%2 else '896844')
    for s in sides:
        box(0,-36+1.21*s,3.336,3.04,.096,.061,slate)
        for y in (-37,-35):
            box(s*1.63,y,2.99,.124,.23,.26,steel)
            box(s*1.63,y,3.25,.157,.34,.08,black)
    post(0,-31,2.7,.54,1.33,steel,12)
    for h in (4.04,4.66,8.91,9.37):
        post(0,-31,h,.27,.11,storm,12)
    post(0,-31,9.49,.29,.088,teak,12)
    post(0,-31,4.03,.23,5.46,pale)
    with moving('Stores derrick',(0,-31,4.03),'z',62,12):
        rod((0,-31,4.28),(0,-36,8.36),.17,teak,8,.71)
        rod((0,-31,9.34),(0,-36,8.36),.066,black)
        post(0,-36,6.33,.049,2.03,rope)
        rod((-.18,-36,8.36),(.18,-36,8.36),.29,deck,9)
        rod((-.39,-31,4.28),(.39,-31,4.28),.182,slate,10)
        for s in sides:
            rod((s*.39,-31,4.28),(s*.43,-31,4.28),.128,teak,8)
            rod((s*.18,-36,8.36),(s*.22,-36,8.36),.18,steel,9)
        post(0,-36,6.21,.136,.34,slate,8)
        box(0,-36,4.03,1.69,1.54,1.13,teak)
        for i in range(6):
            tint='866446' if i%2 else 'a07852'
            for s in sides:
                box(s*.855,-36,4.13+i*.18,.026,1.47,.162,tint)
                box(0,-36+s*.78,4.13+i*.18,1.61,.024,.162,tint)
        for s in sides:
            box(s*.878,-36,4.58,.033,.57,.34,chalk)
            for j in range(3):
                box(s*.897,-36,4.48+j*.086,.012,.38-j*.047,.035,slate)
        for s in sides:
            box(s*.65,-36,4, .12,1.624,1.19,rope)
            box(0,-36+s*.64,4,1.79,.12,1.19,rope)
            for a in sides:
                rod((s*.65,-36+a*.64,5.19),(0,-36,6.33),.048,rope)

def detail():
    for s in sides:
        for x,y,z in [(4.94,12.96,10.63),(3.02,-9,4.07),(3.43,-22,4.04),(3.84,17.33,6.11)]:
            def pt(i):return (x*s,y+.37*cos(i*pi/8),z+.37*sin(i*pi/8))
            for i in range(16):
                rod(pt(i),pt(i+1),.091,orange if i%4 else white,5)
        for x,y,z in [(2.89,-17,5.13),(3.29,9.59,7.36),(3.36,-27.55,2.7)]:
            for a in sides:post(s*x,y+a*.32,z,.043,3.06,pale,5)
            for i in range(9):
                u=z+.26+i*.264
                rod((s*x,y-.32,u),(s*x,y+.32,u),.044,steel,4)
        for x,y,z in [(1.88,-13.61,5.13),(2.23,-8.6,5.13),(2.42,7.78,7.36),(2.1,32,5.23)]:
            post(s*x,y,z,.31,1.17,ash,10)
            rod((s*x,y,z+1.09),(s*x,y+.34,z+1.42),.32,chalk,10,1.18)
            rod((s*x,y+.34,z+1.42),(s*x,y+.61,z+1.42),.38,chalk,10,1.16)
            rod((s*x,y+.61,z+1.42),(s*x,y+.64,z+1.42),.36,storm,10)
        for x,y,z in [(2.21,-39.44,2.83),(1.16,39.71,5.89)]:
            for i in range(4):circle(s*x,y,z,.22+.09*i,.083,rope)
        for i in range(3):
            y=-24+i*1.91
            box(s*4.11,y,2.7,1.17,1.76,.67,steel,.19)
            box(s*4.11,y,3.37,1.27,1.86,.14,pale,.23,slate)
            for a in sides:
                box(s*4.11,y+a*.51,3.51,1.24,.09,.062,ash)
        for i in range(6):
            x=s*(.39+i*.74)
            box(x,32-i*.31,5,.78,.27,1.32-i*.04,surf)
            rod((x,32-i*.31,6.32-i*.04),(x,31-i*.31,5.26),.062,steel)
    for y,z in [(-26,7.19),(19.5,9.42),(28.21,7.06)]:
        box(0,y,z,1.84,1.93,.09,steel,.22)
        for i in range(-2,3):box(.34*i,y,z+.09,.12,1.81,.08,pale)
    for j in range(8):
        rod((.87*cos(j*pi/4),-4.64+1.2*sin(j*pi/4),13.31),
            (.87*cos(j*pi/4),-4.64+1.2*sin(j*pi/4),14.35),.13,black,7)

if __name__=='__main__':
    shell()
    bridge()
    funnel()
    spars()
    for s in sides:boat(s)
    aft()
    detail()
    finish((1.2,-35.4,5))
