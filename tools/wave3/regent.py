"""Regent A486. Class silhouette from a starboard quartering view of Resource."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

timber='967957'
grey='acb9b9'
z=9

def shell():
    begin('regent',195.1)
    # Narrow counter, slab sides and a short raised forecastle.
    prev=None
    for u,w,m in [(-1,.61,.39),(-.98,.76,.52),(-.93,.88,.71),(-.83,.96,.88),
                  (-.72,1,.97),(-.54,1,1),(-.32,1,1),(0,1,1),(.22,1,1),
                  (.46,1,1),(.59,.965,.91),(.66,.91,.82),(.73,.84,.715),
                  (.83,.654,.48),(.91,.41,.25),(.963,.21,.096),(1,.012,.007)]:
        y=u*97.55
        a=max(0,u)**6*5
        b=max(0,-u)**14
        d=-7.9*(1-.69*b-.27*max(0,u)**12)
        h=z+max(0,u-.48)**2*9
        x=w*11.75
        r=m*11.75
        side=[(x,y,h),(x,y,h-.28),(r,y-a,.75),(r*.994,y-a,-.42),
              (.96*r,y-a+2*b,.67*d),(.81*r,y-a+4*b,.93*d),(.45*r,y-a+7*b,d)]
        q=side+[(-X,Y,Z) for X,Y,Z in side[::-1]]
        if prev:
            colors=[pale,grey,tar,'974437',red,'733b36']
            join(prev,q,[timber]+colors+['603234']+colors[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*x,y,h))
                if u>=.73:
                    a0=(s*prev[0][0],*prev[0][1:])
                    b0=(s*x,y,h)
                    a1=(a0[0],a0[1],a0[2]+1.21)
                    b1=(b0[0],b0[1],h+1.21)
                    add([a0,b0,b1,a1][::s],grey)
                    add([a1,b1,b0,a0][::s],steel)
                    rod(a1,b1,.13,pale)
                def patch(i,j,W,H,c,off=.05):
                    def point(t,v):
                        X,Y,Z=V(prev[1]).lerp(V(q[1]),t).lerp(V(prev[2]).lerp(V(q[2]),t),v)
                        return (s*(X+off),Y,Z)
                    add([point(i,j),point(i,j+H),point(i+W,j+H),point(i+W,j)][::s],c)
                for i in (.13,.45,.81):
                    patch(i,.045,.04,.045,shade)
                    patch(i,.09,.018,random.uniform(.11,.32),'938c7c')
                    patch(i,.09,.006,.08,rust,.07)
                if u==.46:
                    for j,glyph in enumerate(('010101111101101','101101111001001','111101111101111','111100111101111')):
                        for n,dot in enumerate(glyph):
                            if dot=='1':
                                patch(.49+s*(j*4+n%3-7)*.022,.29+n//3*.063,.022,.063,tar)
                if u==.963:
                    patch(.18,.19,.3,.16,deck,.1)
                    patch(.21,.22,.23,.1,tar,.14)
                    patch(.29,.35,.04,.4,rust,.11)
        else:add(q[::-1],steel)
        prev=q
    add(q,grey)
    for s in sides:
        for j in range(3):
            x=s*(1.8+1.8*j)
            post(x,76,9.7,.59,1.98,shade)
            post(x,76,11.68,.74,.21,tar)
        rod((2*s,76,11.5),(3.6*s,88,12.1),.13,tar)
    post(0,87,10,.25,16,pale,7,.46)
    for s in sides:rod((0,87,24),(s*5,79,11),.048,shade)

def portal(y,h):
    # Broad steel portals with a dark underside track and open pier braces.
    box(0,y,h-1.35,18,1.6,1.35,ash,0,grey)
    box(0,y,h-1.55,16,.95,.2,deck)
    for a in sides:
        box(0,y+a*.57,h-1.57,13,.19,.17,tar)
    rail((-8,y+.7,h),(8,y+.7,h))
    for s in sides:
        x=s*8.4
        box(x,y,z-.04,1.58,2.1,h-z+1.24,steel,.22)
        box(x,y,h+.75,1.74,2.23,.55,pale)
        box(x+s*.82,y,z,.12,.61,h-z,deck)
        rod((x,y,h-3),(x-3*s,y,h-.88),.36,shade,4)
        for a in sides:
            rod((x,y+4.1*a,z),(x,y+a,h-6),.21,ash)
            for j in range(5):box(x,y+1.07*a,11+j*2.75,1.52,.16,.2,pale)
        box(s*5.55,y,z,3.1,3.8,2.5,shade,.28,deck)
        for j in (-1,0,1):
            rod((s*4.28,y+j,11.8),(s*6.8,y+j,11.8),.47,steel,8)

def transfer(label,y,h,delay,canvas):
    x=-4.5
    with moving(label,(x,y,h-1.55),'tx',9,12,delay):
        box(x,y,h-2.4,2.34,1.7,.88,ochre,.14,tar)
        for s in sides:
            rod((x+s*.71,y,h-2.4),(x+s*.27,y,20),.075,tar)
            rod((x+s*.69,y-.96,h-1.99),(x+s*.69,y+.96,h-1.99),.36,deck,10)
            for a in sides:
                corner=(x+s*1.67,y+a*1.33,16.6)
                rod((x,y,19.7),corner,.085,gold)
                rod(corner,(x+s*1.67,y+a*1.33,14.3),.085,gold)
        box(x,y,19.45,.96,.87,.84,orange,.18)
        box(x,y,14,3.45,2.83,.41,timber,.11)
        if y<0:
            # Six individually banded drums in a timber cage.
            for i in (-1,0,1):
                for a in sides:
                    X,Y=x+i*1.05,y+a*.59
                    post(X,Y,14.41,.5,1.62,canvas,12)
                    for k in (14.6,15.58,16.03):
                        post(X,Y,k,.515,.09,pale if k!=16.03 else shade,12)
                    post(X+.24,Y,16.12,.09,.06,tar)
            for s in sides:
                box(x,y+1.17*s,14.56,3.27,.13,.31,ochre)
                box(x+1.6*s,y,14.56,.13,2.36,.31,ochre)
            return
        box(x,y,14.41,3.07,2.51,1.9,canvas,.18,dy=.04,t=.91)
        for s in sides:
            box(x+s*.79,y,14.41,.13,2.56,1.96,tar,t=.93)
            box(x,y+s*.72,14.41,3.12,.14,1.98,gold,t=.93)

def regent():
    shell()
    # Bridge block, overhanging wheelhouse and open promenade.
    house(28,46,z,18.6,6)
    house(29,46,15,18.6,3)
    house(31,46,18,17.5,2.9,False)
    pilot(42,20.9,16.4)
    tower(35,20.9,13)
    for s in sides:
        # Projecting bridge ends on triangular knees.
        box(s*9.49,42,20.54,3.28,6.54,.36,pale,.27,green)
        box(s*10.96,42,20.9,.33,6.11,1.23,ash)
        for y in (40,43.5):
            rod((s*9.2,y,17.4),(s*10.84,y,20.61),.24,steel)
        box(s*9.59,45.03,20.9,3.04,.25,1.24,ash)
        box(s*9.59,45.03,22.14,3.04,.25,.64,glass)
        box(s*9.59,45.03,22.78,3.16,.31,.13,pale)
        rail((s*8,39,23.68),(s*8,45,23.68))
    for s in sides:
        rail((s*8.53,31,20.9),(s*8.53,38,20.9))
        for j in range(5):
            box(s*(1.2+j*1.55),46,19.17,.64,.18,.54,glass)
        for j in range(3):
            post(s*(4+j*1.33),33,20.9,.42,1.67,ash)
    # Aft recess under broad upper decks, with boats sheltered inside.
    platform(-84,14,20.5,26,z)
    house(-71,-43,z,14,5)
    house(-71,-43,14,21,5.9)
    house(-65,-49,19.9,16,5.5)
    for s in sides:
        for y in (-64,-51):
            boat(s*9,y,z)
        for y in range(-70,-42,6):
            post(s*10.24,y,z,.18,5,steel)
        rail((s*10,-70,19.9),(s*10,-44,19.9))
        for j in range(6):
            box(s*(1+j*1.64),-71,17,.83,.19,.57,glass)
        for j in range(3):
            box(s*(4+j*1.38),-52,25.4,1.19,3,1.69,steel,.19,deck)
    for s in sides:
        rail((s*7.77,-64,25.4),(s*7.77,-50,25.4))
        rail((s*7.75,-64.6,25.4),(0,-64.6,25.4))
        for i in range(4):
            box(s*(2+i*1.5),-49,23.65,.71,.12,.48,glass)
    post(0,-59,25.4,3.48,6.48,grey,16,.84)
    post(0,-59,31.88,2.93,2.32,tar,16,.9)
    post(0,-59,34.2,2.12,.45,ink,16)
    # Vent trunks, roof walk and paired saloon skylights.
    for s in sides:
        x=5.4*s
        box(x,-59,25.4,2.26,5.48,1.81,ash,.33,green)
        for i in range(7):
            box(x+s*1.14,-59,25.66+i*.2,.08,4.53,.106,deck)
        post(x,-55,25.4,.48,3.58,steel)
        rod((x,-55,28.68),(x,-54,28.68),.51,ash,10,1.3)
        rod((x,-54,28.68),(x,-53.94,28.68),.54,tar,10)
        for i in range(3):
            box(3*s,40+i*1.75,23.68,3,1.28,.51,ash,.19,glass)
        post(6*s,40,23.68,.2,4.31,pale,6,.4)
        rod((6*s,40,27.72),(0,34,33.55),.043,deck)
        for y in (-32,-4,24,62):
            # Deck lane and coaming borders.
            stripe(s*5.8,y-3,9.032,s*5.8,y+3,.13,gold)
    for y in (-4,24,62):
        box(0,y,z,11,6,1.1,shade,.29,green)
        for i in range(-4,5):box(i*1.17,y,10.1,.12,5.78,.14,steel)
    # Aft hatch panels fold up outboard of the stacked stores.
    box(0,-32,z,10.9,6,.32,deck,.19,tar)
    for s in sides:
        x=s*5.13
        box(x,-32,z+.32,.62,5.95,.74,shade)
        box(0,-32+2.86*s,z+.32,9.61,.28,.74,shade)
        for j in (-1,0,1):
            box(s*2.27,-32+j*1.63,z+.32,4.19,1.48,.64,ochre if j else green,.09)
            for a in sides:
                box(s*2.27+a*1.34,-32+j*1.63,z+.32,.19,1.5,.68,steel)
        rod((x,-35.19,10.24),(x,-28.81,10.24),.24,tar,10)
        with moving(('Port' if s<0 else 'Starboard')+' hatch leaf',(x,-32,10.24),'y',s*74,12,2):
            box(x*.48,-32,10.08,4.89,5.97,.32,steel,.05,green)
            for j in range(-2,3):
                box(x*.48,-32+j*1.18,10.4,4.86,.17,.17,ash)
                rod((x,-32+j*1.18-.33,10.24),(x,-32+j*1.18+.33,10.24),.285,ochre,10)
    for y in (-15,14,54):portal(y,29 if y!=54 else 25)
    transfer('Forward canvas sling',14,29,0,'657f74')
    transfer('Aft drum cage',-15,29,4,'bc7542')
    for s in sides:
        for y in (-15,14):
            x=s*8.4
            rod((x,y,14),(x*.51,y-11,20),.27,pale,7,.71)
            rod((x,y,28),(x*.51,y-11,20),.07,tar)
        rod((s*8.4,54,14),(s*4.9,68,13),.28,pale,7,.74)
        rod((s*8.4,54,24),(s*4.9,68,13),.065,shade)
        for y in (-38,-23,-2,23):
            box(s*8.44,y,z,3.2,4,2.21,steel,.31,deck)
            for j in range(4):box(s*10.08,y,9.38+j*.36,.12,3.12,.16,shade)
        post(s*8.72,49,z,.66,1.52,steel)
        for y in (-30,5):
            boat(s*8.72,y,z)
    finish((0,22,19))

if __name__=='__main__':
    regent()
