"""HMCS Preserver, 510. Approximate late-eighties exterior in metres.
Paint, station furniture and choreography are artist interpretations."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from deck_paint import bake, soft_patch

fog='abbcbf'
snow='d4ded9'
water='405762'
leaf='cd392e'
rope='d5ac69'
smooth=[]

def shell():
    begin('protecteur',171.9)
    prev=None
    for y,w,m,z in [
        (-85.95,6.5,4,7),(-84,8.2,5.9,7),(-80,9.6,7.2,7),(-73,10.6,9,7),
        (-63,11.2,10.6,7),(-52,11.5,11.3,7),(-39,11.6,11.6,7),
        (-26,11.6,11.6,7),(-13,11.6,11.6,7),(0,11.6,11.6,7),(14,11.6,11.6,7),
        (27,11.6,11.6,7),(41,11.6,11.55,7),(50,11.53,11.13,7),
        (56,11.2,10.3,7.33),(68,9.2,7.15,8.22),(74,7,4.7,8.9),
        (79,4.58,2.65,9.6),(83,2.21,1.03,10.2),(85.95,.07,.045,10.74)]:
        a=max(0,-y/85.95)**12
        b=max(0,y/85.95)**6
        u=y-7*b+1.36*a
        d=8.6-6.5*a-3.5*b
        p=[(w,y,z),(w,y-.16*b,z-.29),(m,u,.91),(m*.997,u,.5),
           (m*.99,u,-.78),(m*.96,u+2*a,-d*.62),(m*.81,u+3*a,-d*.9),(m*.52,u+4*a,-d)]
        q=p+[(-x,l,h) for x,l,h in p[::-1]]
        if prev:
            tones=[snow,'9fb1b7',shade,ink,'ae513e',red,'733b32']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(prev,q,[water]+tones+['62312e']+tones[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,z))
                def patch(u,v,W,H,c,e=.055):
                    def pt(i,j):
                        A=V(prev[1]).lerp(V(prev[2]),j)
                        B=V(q[1]).lerp(V(q[2]),j)
                        x,l,h=A.lerp(B,i)
                        return (s*(x+e),l,h)
                    add([pt(u,v),pt(u,v+H),pt(u+W,v+H),pt(u+W,v)][::s],c)
                for i in (.12,.46,.81):
                    patch(i,.015,.049,.051,water)
                    patch(i,.066,.023,random.uniform(.09,.29),'898c85')
                    patch(i,.066,.008,.086,rust,.067)
                if y==68:
                    for j,g in enumerate(('111100111001111','010110010010111','111101101101111')):
                        for i,t in enumerate(g):
                            if t=='1':
                                patch(.51+s*(4*j+i%3-5.5)*.046,.23+i//3*.074,.046,.074,ink,.12)
                if y==83:
                    patch(.15,.19,.48,.17,shade,.12)
                    patch(.21,.215,.37,.12,ink,.14)
                    patch(.32,.36,.052,.34,rust,.13)
                if y in (-63,-52,-39,41,50):
                    for i in range(6):patch(.12+.144*i,.22,.041,.069,glass)
        else:add(q[::-1],steel)
        prev=q
    add(q,steel)

def houses(a,b,z,w,n):
    for i in range(n):
        h=z+i*2.94
        box(0,(a+b)/2,h,w,b-a,2.74,fog,1.1)
        box(0,(a+b)/2,h+2.74,w+.49,b-a+.49,.2,pale,1.1,water)
        for s in sides:
            for j in range(2,int(b-a)-1,2):
                box(s*w/2,a+j,h+1.43,.11,.73,.56,glass)
                box(s*w/2,a+j,h+2,.22,.89,.08,snow)
            for j in range(1,int(w*.5)-1,2):
                box(j*s,b,h+1.42,.69,.15,.54,ink)

def islands():
    houses(26,49,7,20,2)
    houses(31,47,12.88,16,2)
    pilot(43,18.76,17)
    tower(35,18.76,13)
    houses(-57,-33,7,20,1)
    houses(-47,-34,9.94,14,2)
    box(0,-52,9.94,17,10,6.38,fog,.5)
    box(0,-52,16.32,17.5,10.5,.28,pale,.6,water)
    box(0,-57.03,9.94,13,.18,5.95,ink)
    for i in range(11):
        box(0,-57.16,10+i*.51,12.6,.15,.45,steel)
    platform(-71.4,9.94,20,28.8,7)
    for s in sides:
        rail((s*9.9,-56,9.94),(s*9.9,-34,9.94))
        boat(s*8.8,-40.6,9.94)
        boat(s*9.4,33,12.88)
        rail((s*10.2,27,12.88),(s*10.2,48,12.88))
        for i in range(5):
            box(s*8.55,-55+i*1.6,10,.19,.27,6.3,pale)
        for j in range(7):
            box(s*8,-57.22,10.1+j*.78,.42,.17,.52,orange if j%2 else white)
        post(s*7,-56,16.6,.1,1,pale)
        post(s*7,-56,17.6,.23,.25,orange)
        stripe(s*9,-83,9.98,s*4,-83,.23,white)
    # Raked funnel, soot band, and a maple leaf on each flank.
    box(0,-41,15.82,6.6,8.2,6.48,snow,1.16,dy=-1)
    box(0,-42,22.3,6.8,8.4,2.52,tar,1.2,ink,dy=-.4)
    for s in sides:
        post(1.56*s,-42.4,24.82,1.2,.54,black,12)
        for i,row in enumerate(['0001000','0011100','1011101','1111111','0111110','0001000']):
            for j,t in enumerate(row):
                if t=='1':box(s*3.31,-43+j*.5,20.6-i*.52,.07,.5,.52,leaf)
    tower(-36,15.82,12)
    for s in sides:
        for x in (2,5):
            post(s*x,55,7,.68,1.8,steel)
            post(s*x,55,8.8,.82,.21,tar)
            rod((s*x,55,8.5),(s*3,77,9.55),.11,black)
        for y in (60,66,72):
            post(s*2,y,7.51+(y-60)*.087,.52,.9,fog)
            post(s*2,y,8.41+(y-60)*.087,.64,.12,shade)
    post(0,79,9.49,.145,7.3,pale)
    rod((-2.2,79,15),(2.2,79,15),.092,steel)

def trolley(name,y,s,delay):
    x=3.3*s
    with moving(name+' travelling stores',(x,y,19.4),'tx',s*5.65,12,delay):
        box(x,y,19.24,2.6,1.6,.48,ochre,.17)
        for k in sides:
            a=x+k*.93
            box(a,y,18.94,.41,1.17,.32,tar)
            for d in sides:
                b=y+d*.53
                rod((a,b,19),(a,b,13.9),.064,black)
                post(a,b,13.72,.13,.49,gold)
            box(a,y,11.43,.18,2.31,2.46,rope)
        box(x,y,11.35,3.28,2.37,.24,deck)
        box(x,y,11.59,3.08,2.13,2.09,'a95633',.16)
        box(x,y,13.68,3.18,2.26,.18,orange)
        for k in sides:
            box(x+k*1.55,y,12.28,.07,1.18,.54,white)
            box(x,y+k*1.07,12.21,1,.1,.71,white)
            for i in range(3):box(x,y+k*1.13,12.32+i*.18,.71,.04,.065,ink)

def station(name,y,s,delay):
    h=24 if y==-7 else 22
    box(0,y,h-1,16,1.43,1.1,fog,.2,water)
    rail((-7.9,y,h+.1),(7.9,y,h+.1))
    box(0,y+2.5,19.74,22,1.1,.67,steel,0,pale)
    box(0,y+2.5,19.72,22,1.29,.17,deck)
    for k in sides:
        x=k*7.3
        box(x,y,7,3.35,3.56,2.5,shade,.36)
        post(x,y,9.5,.97,h-8.3,fog,10,.76)
        for z in (10,14,18,h):
            post(x,y,z,1,.32,tar if z==h else steel)
        post(x,y,h+.96,.86,.38,ink)
        rod((x,y,h-4.8),(x*.46,y,h-.61),.23,pale)
        rod((x,y,h),(x,y+2.5,20.14),.22,ash)
        rod((x,y,h),(k*10.63,y+2.5,20.14),.12,deck)
        rod((x,y,h),(k*9,y-4,7),.106,black)
        box(k*10.58,y+2.5,19.55,.37,1.39,1.09,orange)
        for j in range(6):box(k*8.99,y,7.42+j*.29,.1,2.43,.16,ink)
        for d in sides:
            post(x+d*.39,y-1,9.5,.063,h-9,pale,4)
        for j in range(27):
            z=9.7+j*.45
            rod((x-.4,y-1,z),(x+.4,y-1,z),.045,ash,4)
        # Dark festoons along the outboard edge of each bay.
        rod((x,y,11),(k*10,y-5.6,18.7),.33,steel,7)
        rod((x,y,h),(k*10,y-5.6,18.7),.085,tar)
        def bight(t):
            return (k*(7.3+2.7*t),y-5.6*t,11+7.7*t-4.8*sin(pi*t))
        for j in range(10):rod(bight(j/10),bight((j+1)/10),.205,black,6)
        post(k*10,y-5.6,17.52,.29,1.21,ochre)
        post(k*10,y-5.6,16.84,.34,.69,tar)
    trolley(name,y+2.5,s,delay)

def deckwork():
    box(0,-3.5,9.04,3.16,59,.31,steel,0,water)
    for k in sides:
        rail((k*1.54,-33,9.35),(k*1.54,26,9.35))
        for y in range(-32,26,5):post(k*1.3,y,7,.16,2.05,shade)
        for j in range(3):
            x=k*(2.22+j*.62)
            rod((x,-33,7.59),(x,26,7.59),.247,[ash,ochre,steel][j],8)
            for y in range(-32,26,6):
                rod((x,y,7.59),(x,y+.24,7.59),.31,deck)
        for y in (-17,3,21):
            x=7.66*k
            soft_patch(base,x,y,7.026,3.12,3.24,'293a40',water)
            box(x,y,7.05,4.61,3.74,.3,shade,.32)
            for d in sides:
                box(x+1.84*d,y,7.35,.31,2.9,1.72,fog,t=.6)
                stripe(x-2.42,y+d*2.1,7.06,x+2.42,y+d*2.1,.18,rope)
            with moving('Cable reel %d %d'%(k,y),(x,y,8.95),'x',k*303,6,y*.17+k):
                rod((x-1.99,y,8.95),(x+1.99,y,8.95),.23,tar)
                for i in range(10):
                    a=x-1.43+.29*i
                    rod((a,y,8.95),(a+.266,y,8.95),1.04,black,10)
                for d in sides:
                    a=x+d*1.5
                    rod((a,y,8.95),(a+.12*d,y,8.95),1.31,steel,12)
                    for i in range(5):
                        t=i*tau/5
                        rod((a+.14*d,y,8.95),(a+.14*d,y+1.27*cos(t),8.95+1.27*sin(t)),.073,gold if i==0 else deck)

def outfit():
    # Outboard access galleries with inset doors and flotation rings.
    for s in sides:
        for y,z in ((29,10),(44,10),(-51,7)):
            x=s*10.08
            box(x,y,z,.12,1.29,2.31,shade)
            box(x+s*.067,y,z+.08,.11,1.09,2.13,pale,.04)
            box(x+s*.13,y,z+1.39,.12,.54,.42,ink)
            box(x+s*.18,y+.24,z+.92,.14,.32,.09,deck)
            box(x,y,z,2.12,4.6,.15,steel,0,water)
            rail((s*11.12,y-2.3,z+.15),(s*11.12,y+2.3,z+.15))
            def buoy(i):
                return (s*11.16,y+1+.49*cos(i*pi/6),z+.81+.49*sin(i*pi/6))
            for i in range(12):
                rod(buoy(i),buoy(i+1),.132,white if i%3==0 else orange,5)
        for y in (-22,-3,17):
            x=s*6.75
            for k in sides:
                stripe(x-2.21,y+1.67*k,7.05,x+2.21,y+1.67*k,.11,rope)
            box(x,y,7,3.82,2.86,.16,black)
            for j in sides:
                a=x+j*.94
                box(a,y,7.16,1.81,2.66,1.72,'947352',.09)
                box(a,y,8.88,1.84,2.71,.1,'b1906b')
                for k in sides:
                    box(a+k*.54,y,7.16,.084,2.77,1.87,deck)
                box(a+s*.91,y,7.75,.08,.74,.48,snow)
        for y in (51,64,71):
            z={51:7.04,64:7.85,71:8.5}[y]
            x=s*(9 if y==51 else 6)
            box(x,y,z-.16,1.42,2.71,.47,steel,.24)
            for d in sides:
                post(x,y+.71*d,z+.31,.36,.81,black)
                post(x,y+.71*d,z+1.12,.46,.1,shade)
        for j in range(6):
            y=-80.5+j*3.5
            box(s*9.89,y,9.94,.21,.34,.12,gold)
        for j in range(3):
            y=-55+j*1.56
            rod((s*9.51,y,10.61),(s*9.51,y+1.25,10.61),.51,snow,8)
            for d in (.19,.95):
                rod((s*9.51,y+d,10.61),(s*9.51,y+d+.12,10.61),.54,deck,8)
    for i in range(7):
        stripe(-3.1,-61+i*.46,9.98,3.1,-61+i*.46,.21,rope)

if __name__=='__main__':
    shell()
    islands()
    deckwork()
    station('Forward',13,-1,4)
    station('Waist',-7,1,0)
    station('After',-26,-1,8)
    outfit()
    bake(base)
    finish((6.3,-4.5,15.9),smooth)
