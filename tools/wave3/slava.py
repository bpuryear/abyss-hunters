"""Slava, 1987 silhouette study. Fictional weather party on the quarterdeck."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

oxide='994f39'
lip='bf7257'
mist='a3b3be'
storm='778e9d'
cream='e8debc'
cherry='bd322a'
navy='203552'
flare='ff7928'
D=6

def shell():
    prev=None
    for y,w,b in [(-93.2,6.8,5.4),(-91,7.8,6.1),(-82,8.6,7.4),(-70,9.24,8.5),
                  (-54,9.88,9.5),(-32,10.3,10.1),(-12,10.4,10.36),(18,10.4,10.33),
                  (37,10.25,9.95),(51,9.84,9.1),(63,8.75,7.65),(74,6.77,5.47),
                  (82,4.46,3.24),(89,1.99,1.22),(93.2,.055,.034)]:
        u=max(0,(y-43)/50.2)**2
        a=max(0,-y/93.2)**10
        z=D+u*3.21
        r=y-u*6.4+1.3*a
        d=6.5-4.8*a-3*u
        q=[(w,y,z),(w,y-.17*u,z-.23),(b,r,1.07),(b,r,.84),
           (.992*b,r,.64),(.98*b,r,-.61),(.91*b,r+a,-d*.61),(.74*b,r+2*a,-d*.91),(.32*b,r+3*a,-d)]
        q+=[(-x,l,h) for x,l,h in q[::-1]]
        if prev:
            palette=[pale,'879ba9',storm,white,black,'ad5038',red,'823637']
            join(prev,q,[oxide]+palette+['682e28']+palette[::-1])
            for s in sides:
                def point(i,j,k=.035):
                    x,l,h=V(prev[1]).lerp(V(prev[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                    return (s*(x+k),l,h)
                def panel(i,j,width,height,c,k=.035):
                    add([point(i+x,j+h,k) for x,h in [(0,0),(0,height),(width,height),(width,0)]][::s],c)
                for i in range(1,int(y-prev[0][1]),3):
                    t=i/(y-prev[0][1])
                    panel(t,.022,.024,.071,deck)
                    panel(t,.093,.013,random.uniform(.09,.42),'819197')
                if y<=63:
                    for j in range(0,int(y-prev[0][1]),2):
                        t=(j+.5)/(y-prev[0][1])
                        for h in [.24,.62]:
                            if h>.5 and (y<30 or y>63):continue
                            add([point(t+.116*cos(k*pi/3)/(y-prev[0][1]),h-.026*sin(k*pi/3),.049)
                                 for k in range(6)][::s],glass)
                if y==74:
                    for j,glyph in enumerate(['111101101101111','111100111001111','111100111001111']):
                        for n,v in enumerate(glyph):
                            if v=='1':
                                t=.475+s*((j-1)*4+n%3-1)*.056
                                panel(t-s*.012,.24+n//3*.1,.056,.1,black,.055)
                                panel(t,.22+n//3*.1,.056,.1,white,.095)
                if y==89:
                    for i in range(10):
                        def star(j):
                            phi=pi*.5+j*pi/5
                            k=.46 if j%2 else 1
                            return point(.48+.18*k*cos(phi),.41-.18*k*sin(phi),.06)
                        add([point(.48,.41,.06),star(i),star(i+1)][::s],cherry)
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,z),.76 if y<=-70 else 1)
        else:add(q[::-1],storm)
        prev=q
    add(q,steel)
    for s in sides:
        for y in [66,70,75,80]:
            post(s*2,y,D+max(0,(y-43)/50.2)**2*3.21-.17,.46,.84,shade)
            post(s*2,y,D+max(0,(y-43)/50.2)**2*3.21+.67,.51,.14,pale)
        rod((2*s,66,7.26),(2*s,86,8.57),.16,black)
    post(0,90,8.75,.09,4.22,pale)

def terrace(y,z,w,l,h,k=1,c=mist):
    box(0,y,z,w,l,h-.13,c,k)
    box(0,y,z+h-.19,w+.24,l+.24,.19,pale,k,oxide)
    for s in sides:
        if h<1:continue
        for i in range(ceil((l-2*k-1)/2)):
            box(s*w/2,y-l/2+k+.56+i*2,z+h-.99,.076,.54,.36,glass)

def bridge():
    terrace(4.63,6,12.4,67.74,3,2,storm)
    terrace(17,9,10.2,35,3)
    terrace(21,12,9.56,20,3)
    terrace(22,15,11.47,14,2.8)
    terrace(23,17.8,15.8,9.3,1.66)
    box(0,23,19.46,13,8,1.42,glass,1.5,dy=.38,t=1.05)
    terrace(23.38,20.88,14,9,.39)
    for i in range(-5,6):
        rod((i,27,19.46),(i*1.05,27.58,20.88),.08,ash,4)
    for s in sides:
        for i in range(-2,3):
            rod((6.5*s,23+i,19.46),(6.825*s,23.38+1.05*i,20.88),.085,pale,4)
        rail((7.8*s,19.5,19.46),(7.8*s,26.35,19.46))
        for y in [-27,-22,-17,-12,-7,-2,3]:
            box(6.23*s,y,6.46,.13,3.45,2.26,shade)
            for i in range(5):box(6.34*s,y,6.59+.41*i,.22,3.45,.117,ash)
        boat(8*s,-16,6)
        # Repeating canted shoulders along the forward galleries.
        for y in [10,21,32,43]:
            x=8*s
            box(x,y,6,3.23,10,1.22,storm,.38,deck)
            box(x,y+2.86,7.2,2.65,2.12,3.56,steel,t=.68)
            for j in sides:
                rod((x+1.21*j,y-2.6,7.22),(x+.76*j,y+3,10.54),.246,storm,5)
            for j in sides:
                a=V((x+j*.82,y-4.7,7.91))
                d=V((0,9.58,4.26))
                rod(a,a+d,.788,mist,10)
                for u in [.09,.57,.93]:
                    rod(a+d*u,a+d*(u+.037),.841,shade,10)
                rod(a+d,a+d*1.023,.793,pale,10,.87)
                rod(a+d*1.023,a+d*1.03,.61,storm,10)
    for s in sides:
        x=7.48*s
        post(x,23.5,19.46,.093,4.2,ash)
        oval(x,23.5,23.68,.42,.42,.54,cream,8)
        for i in range(4):
            rod((x,23.5,21+i*.51),(1.5*s,14,28+i*.47),.029,deck,3)
        for y in [32.6]:
            post(3.68*s,y,12,.22,1.01,shade)
            oval(3.68*s,y,13.44,.58,.58,.66,white,8)
        for y in [-23,-9]:
            for j in range(3):
                a=y+.93*j
                box(7.21*s,a,6,1.68,.65,1.11,shade)
                rod((6.68*s,a,7.31),(8.16*s,a,7.31),.46,cream,8)
                for k in [6.9,7.84]:
                    rod((k*s,a,7.31),((k+.1)*s,a,7.31),.471,steel,8)
    for y,r in [(56,3.87),(42,2.86)]:
        post(0,y,6,r,2.18,storm,12)
        box(0,y,8.18,1.82*r,2*r,3.71,mist,1.66,steel,dy=-.58,t=.7)
    for y,z,w,h in [(15,15,7,17),(-13,9,7.52,17)]:
        box(0,y,z,w,7,h,steel,.96,dy=-1.67,t=.42)
        for i in range(3):
            v=z+h-9+4.5*i
            width=15-i*2
            box(0,y-1.67,v,width,5,.42,ash,.78,oxide)
            for s in sides:
                rod((s*1.42,y-1.67,v-3),(s*(width/2-.5),y-1.67,v),.125,shade)
                post(s*(width/2-.5),y-1.67,v+.42,.13,1.47,pale)
                rod((s*(width/2-.5),y-1.67,v+1.47),(0,y-1.67,z+h+4),.041,deck,3)
        post(0,y-1.67,z+h,.86,3.84,shade)
        post(0,y-1.67,z+h+3.84,.19,4.3,pale)
        box(0,y-1.67,z+h+3.4,8,1.31,3.32,deck,.42,steel)
        post(0,y-1.67,z+h+6.72,.088,3.27 if y>0 else 1.22,black)
        for i in range(-5,6):
            box(i*.68,y-1.67,z+h+3.44,.087,1.42,3.17,storm)
    for s in sides:
        x=3.24*s
        box(x,1,9,5.85,10,11.5,ash,1.34,dy=-2,t=.85)
        box(x,-1,20.5,5.02,8.68,2.16,black,1.22,ink,dy=-.44)
        for y in [-3.45,.56]:
            post(x,y,22.66,1.83,.47,deck,10)
            post(x,y,23.13,1.52,.06,ink,10)
        for i in range(7):box(6*s,.12,11+.52*i,.43,6,.21,deck)

def aft():
    terrace(-47,6,14.4,35,3)
    terrace(-55,9,12.8,17,4.15)
    box(0,-63.58,6.1,8,.23,6.7,deck)
    for i in range(17):box(0,-63.74,6.2+i*.37,7.59,.18,.31,storm)
    for s in sides:
        for i in range(10):box(4.28*s,-63.7,6.12+.63*i,.47,.42,.64,gold if i%2 else black)
        rail((6.34*s,-62,13.15),(6.34*s,-48,13.15))
        for y in [-61,-52,-44,-36]:
            box(7.25*s,y,6.28,.16,1.31,2.04,shade)
            box(7.35*s,y,6.35,.13,1.17,1.87,pale)
            rod((7.44*s,y,7.61),(7.48*s,y,7.61),.244,glass,8)
        for y in [-40,-34]:
            post(3.3*s,y,9,2.63,.41,shade,12)
            post(3.3*s,y,9.41,2.37,.14,steel,12)
    post(0,-52,13.15,2.81,3.84,mist,12,.79)
    oval(0,-52,19,3.97,3.97,3.77,white,14)
    post(0,-26,9,1.68,8.42,steel,10,.51)
    rod((0,-26,16.31),(0,-42,14),.55,gold,6,.54)
    rod((0,-26,17.38),(0,-42,14),.079,deck)

def weather():
    circle(0,-78,6.028,6.63,.21,cream)
    circle(0,-78,6.028,3.61,.16,gold)
    stripe(-2,-78,6.028,2,-78,.32,white)
    for s in sides:
        stripe(s*2,-80,6.028,s*2,-76,.37,white)
        stripe(s*7.35,-89,6.028,s*7.35,-67,.16,cream)
    # Wheeled instrument chest with lashings, bottles and tether cleat.
    soft_patch(base,0,-78,6.04,1.51,1.9,'512e2a',oxide)
    box(0,-78,6.27,1.12,1.86,.74,flare,.08)
    box(0,-78,7.01,1.19,1.93,.09,cream)
    for s in sides:
        for y in [-78.61,-77.39]:
            rod((.44*s,y,6.24),(.68*s,y,6.24),.24,black,10)
            rod((.68*s,y,6.24),(.71*s,y,6.24),.13,steel,8)
            box(0,y,6.52,1.17,.09,.51,navy)
        post(.34*s,-77.43,7.1,.146,.52,steel)
        post(.34*s,-77.43,7.62,.092,.08,cherry)
    post(0,-78,7.1,.14,.28,black)
    with moving('Weather balloon',(0,-78,7.35),'y',-29,6):
        rod((0,-78,7.35),(1.63,-79,11.3),.034,cream)
        box(1.63,-79,11.18,.45,.32,.54,gold)
        for s in sides:rod((1.63,-79,11.68),(1.95+s*.55,-79.2,12.69),.034,cream)
        oval(2,-79.2,13.84,1.47,1.47,1.64,'ffbe59',16)
        for i in range(8):
            a=i*pi/4
            pts=[(2+1.47*cos(a)*cos(k),-79.2+1.47*sin(a)*cos(k),13.84+1.64*sin(k))
                 for k in [-1.41,-.84,-.32,.32,.84,1.41]]
            for p,q in zip(pts,pts[1:]):rod(p,q,.022,cream,3)
    post(-5,-74,6,.09,4.09,pale)
    with moving('Striped windsock',(-5,-74,10),'z',37,3,.3):
        for s in sides:rod((-5,-74,10),(-5,-74.8,10+s*.46),.035,navy)
        for i in range(7):
            def tip(k):return (-5+.12*sin(k),-74.8-.51*k,10-.052*k+.078*sin(k))
            rod(tip(i),tip(i+1),.48-i*.041,cherry if i%2==0 else white,12,.93)
    for x,y,c in [(2.41,-77,flare),(-2,-79,cream),(3,-73,gold)]:
        for s in sides:
            box(x+s*.163,y+.08*s,6,.157,.36,.16,black)
            rod((x+s*.163,y+.013+.08*s,6.12),(x+s*.117,y,6.91),.108,navy,6)
        box(x,y,6.81,.47,.36,.69,c,.078)
        box(x,y,7.04,.49,.39,.076,white,.078)
        oval(x,y,7.66,.172,.16,.214,'b77e56',6)
        oval(x,y,7.79,.191,.2,.133,white,6)
        for s in sides:
            with moving('Deck signal %s %s'%(x,s),(x+s*.204,y,7.39),'y',-66*s,4,x*.36+1):
                rod((x+s*.204,y,7.39),(x+s*.81,y,7.28),.089,c,6)
                rod((x+s*.8,y,7.28),(x+s*.91,y,7.26),.092,navy,6)
                if x==3:rod((x+s*.91,y,7.26),(x+s*1.45,y,7.2),.064,flare,6)

if __name__=='__main__':
    begin('slava',186.4)
    shell()
    bridge()
    aft()
    weather()
    bake(base)
    finish((0,-77,9.35))
