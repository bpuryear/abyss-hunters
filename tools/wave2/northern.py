"""Northern fleet exterior studies. Metres, Z up, +Y forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

oxide='aa5440'
lip='b2bdc3'
blue='84959e'

def shell():
    # A broad, flat run and a flared, rising bow. Separate widths at rail and boot.
    last=None
    for u,w,m,d in [(-1,stern,stern-.16,.22),(-.96,stern+.056,stern-.045,.34),
                    (-.88,stern+.134,.76,.58),(-.71,.956,.911,.78),(-.55,.994,.97,.95),
                    (-.31,1,.998,1),(.06,1,.996,1),(.27,.988,.968,.99),(.44,.957,.88,.96),
                    (.56,.896,.768,.88),(.67,.79,.637,.8),(.76,.681,.518,.73),
                    (.84,.524,.36,.6),(.91,.352,.208,.45),(.964,.151,.072,.26),(1,.008,.006,.19)]:
        y=u*L
        z=sheer(u)
        rake=max(u,0)**4*Z
        q=[(w*B,y,z),(w*B-.018,y-.03*rake,z-.24),(m*B,y-rake,.93),
           (m*B*.997,y-rake-.06,.73),(m*B*.974,y-rake-.33,-.37)]
        for scale,depth in [(.908,.56),(.79,.79),(.54,.96),(.22,1)]:
            q.append((m*B*scale,y-rake-.44+max(-u,0)**8*depth*4,-D*d*depth))
        q.extend([(-x,b,c) for x,b,c in q[::-1]])
        if last:
            colors=[lip,blue,white,black,'924739','8a4033','803b32','69332e']
            join(last,q,[oxide]+colors+['632f2c']+colors[::-1])
            for s in sides:
                rail((s*last[0][0],*last[0][1:]),(s*w*B,y,z))
                def paint(a,b,width,depth,color):
                    p=[]
                    for t,h in [(a,b),(a,b+depth),(a+width,b+depth),(a+width,b)]:
                        x,r,f=V(last[1]).lerp(V(last[2]),h).lerp(V(q[1]).lerp(V(q[2]),h),t)
                        p.append((s*(x+.046),r,f))
                    add(p[::s],color)
                for i in range(5):
                    t=(i+random.uniform(.22,.56))/5
                    paint(t,.06,.031,.06,deck)
                    paint(t,.12,.015,random.uniform(.06,.42),random.choice(('76858e','898581','7d8d94')))
                if u==.91:
                    paint(.49,.22,.21,.21,shade)
                    paint(.51,.24,.17,.14,ink)
                    paint(.55,.44,.061,.42,'847a73')
        else:
            add(q[::-1],blue)
        last=q
    add(last,blue)
    oval(0,L*.836,-D*.56,B*.34,L*.103,D*.45,'713932',16)
    for s in sides:
        x=s*B*.39
        rod((x,-L*.6,-D*.44),(x,-L*.873,-D*.68),.31,red,8)
        for i in range(5):
            a=tau*i/5
            rod((x,-L*.87,-D*.68),(x+D*.31*cos(a),-L*.87-.52,-D*.68+D*.31*sin(a)),D*.087,'987856',6,.52)
        box(x,-L*.93,-D*.93,.49,3.7,D*.81,red,.14,dy=.8)
        for u in [.79,.854,.897]:
            h=sheer(u)
            x=s*B*.2
            post(x,u*L,h-.34,.49,1.3,deck)
            post(x,u*L,h+.96,.61,.19,ash)
        rod((s*B*.2,.79*L,sheer(.79)+.66),(s*.56,L*.957,sheer(.957)+.52),.134,black)
    rail((-B*stern,-L,Z),(B*stern,-L,Z))

def sheer(u):
    return Z+rise*(max(0,u-.42)/.58)**1.65

def level(a,b,z,w,h):
    house(a,b,z,w,h)
    box(0,(a+b)*.5,z+h-.045,w+.19,b-a+.19,.07,lip,.59,oxide)
    for s in sides:
        rail((s*w/2,a+.5,z+h),(s*w/2,b-.5,z+h))
        ladder(s*(w/2+.27),a+.92,z,h)

def cup(x,y,z,r):
    post(x,y,z,r*.84,.5,shade,12)
    post(x,y,z+.5,r,r*.78,ash,12,.93)
    oval(x,y,z+.5+r*.85,r*.95,r*.95,r*.84,'d5d7cd',12)

def tower(y,z,h,w,kind):
    # Flared galleries break up the long enclosed mast.
    box(0,y,z,w,w,h,shade,w*.21,dy=-1.65,t=.47)
    for t,span in [(.23,.76),(.48,1.14),(.75,.61),(.984,.47)]:
        b=y-1.65*t
        a=z+h*t
        r=span*w
        box(0,b,a-.54,r*2,w*.71,.54,shade,.61,deck,t=1.04)
        rail((-r+.64,b+w*.356,a),(r-.64,b+w*.356,a))
        for s in sides:
            rod((s*w*.19,b,a-2.65),(s*(r-.37),b,a-.38),.18,steel)
            post(s*(r-.48),b,a,.086,3.1,ash,4,.53)
            if t==.48:
                cup(s*(r-1.67),b,a,1.06)
                rod((s*r,b,a),(s*.52,y-1.65,z+h),.048,deck)
    z+=h;y-=1.65
    post(0,y,z,1.04,1.85,shade)
    if kind=='cap':
        cup(0,y,z+1.7,2.8)
    else:
        r=5.86 if kind=='wide' else 4.25
        for s in sides:
            box(0,y+s*.64,z+1.42,r*2,.27,3.94,deck,.08,dy=-s*.52,t=.89)
            for i in range(-7,8):
                x=i*r/7.1
                rod((x,y+s*.82,z+1.42),(.89*x,y+s*.24,z+5.37),.072,steel,4)
            for i in range(4):
                box(0,y+s*(.82-i*.19),z+1.42+i*1.29,r*(2-.07*i),.13,.11,steel)
    post(0,y-1.62,z,.131,8.14,ash,5,.46)
    return y

def pad(y,r):
    box(0,y,Z,2*r+1,r*2.84,.086,('b45742' if L>100 else '6b4841'),.64)
    circle(0,y,Z+.1,r-.42,.18,white)
    for s in sides:
        stripe(s*r,y-r*1.28,Z+.11,s*r,y+r*1.28,.17,white)
        stripe(s*1.22,y-1.95,Z+.11,s*1.22,y+1.95,.34,white)
        stripe(0,y+s*r*.98,Z+.11,0,y+s*r*1.39,.22,gold)
    stripe(-1.22,y,Z+.11,1.22,y,.34,white)

def shutter(y,h):
    box(0,y,Z,6.5,.28,h,ink)
    box(0,y-.13,Z,6.14,.11,h-.26,shade)
    for i in range(int((h-.3)/.42)):
        box(0,y-.23,Z+.22+i*.42,6.12,.11,.074,steel)

def block(x,y,z,w,l,h):
    box(x,y,z,w,l,h*.24,shade,.46,deck)
    box(x,y,z+h*.24,w*.93,l*.97,h*.76,ash,.71,steel,t=.74)

def rafts(y):
    for s in sides:
        x=s*(B-1.04)
        box(x,y,Z,1.64,4.94,.59,shade)
        for i in range(4):
            b=y-1.72+i*1.14
            rod((x-.82,b,Z+1.06),(x+.82,b,Z+1.06),.46,pale,8)
            rod((x-.12,b,Z+1.06),(x+.12,b,Z+1.06),.482,shade,8)

def kirov():
    # Long flush foredeck with inset painted hatch fields.
    for i in range(8):
        y=46+i*5.52
        z=sheer(y/L)
        for s in sides:
            x=s*4
            box(x,y,z-.35,7.55,5.14,.74,shade,.53,'6d4941',dy=.1)
            box(x,y,z+.39,6.81,4.58,.12,steel,.49,'835046')
            stripe(x-2.93,y-1.87,z+.52,x+2.93,y-1.87,.09,lip)
    block(0,95,Z+1,7,9,3)
    level(-67,42,Z,20,3.68)
    level(-47,36,Z+3.68,17.7,3.27)
    level(6,32,Z+6.95,16,5.92)
    level(11,29,Z+12.87,13,3.1)
    bridge(25.43,Z+15.97,15.8)
    tower(14.75,Z+15.97,19.2,9.75,'wide')
    level(-32,-6,Z+6.95,13,4.4)
    mast(-25,Z+11.35,12.52,3.5)
    for s in sides:
        stack(s*3.68,-11,Z+11.35,11.71,6.93)
        cup(s*7.73,38,Z+3.68,2.24)
        cup(s*7.46,-56,Z+3.68,2.35)
        cup(s*6.37,8.34,Z+12.87,1.82)
        for y in [-40,-1]:
            boat(s*12.24,y,Z)
        for i in range(3):
            block(s*9.75,47+i*5.83,Z,2.85,5.16,2.31)
    for y in [-58,21]:
        rafts(y)
    block(0,-56,Z+3.68,8.58,12,4)
    for y in [-74,-84]:
        block(0,y,Z,7.42,8.71,4.18)
    pad(-107,9.35)

def kresta(second):
    fore=32 if second else 35
    level(-53,fore,Z,12.11,3.06)
    level(-53,-31,Z+3.06,10.11,3.04)
    shutter(-53,5.65)
    level(-25,fore-4,Z+3.06,10.32,3.09)
    level(8,fore-5,Z+6.15,9.79,3.11)
    bridge(fore-8.61,Z+9.26,10.68)
    tower(13 if second else 15,Z+9.26,17.11 if second else 15.13,6.48,'wide' if second else 'small')
    stack(0,-3,Z+6.15,12.9,7.82)
    if second:
        tower(-18,Z+6.15,13,5.4,'small')
        cup(0,-42,Z+6.1,2.24)
    else:
        mast(-17,Z+6.15,14.8,2.91)
        cup(0,-37,Z+6.1,2.88)
    for s in sides:
        boat(s*6.91,2.15,Z)
        boat(s*6.91,-14,Z)
        box(s*5.43,fore-1,Z,2.14,7.62,3.05,steel,.46)
        block(s*5.58,fore-1,Z+3.06,3.58,10.53,3.32 if second else 2.32)
        cup(s*4.1,-22,Z+6.15,1.43)
    rafts(-32)
    rafts(17)
    block(0,fore+8,Z,6.52,8.41,3.1)
    block(0,fore+17,Z+.38,4.59,5.4,2.54)
    cup(0,fore-1,Z+3.06,2.2)
    pad(-65,5.85)

def kynda():
    level(-29,29,Z,10.72,3.05)
    level(7,24,Z+3.05,9.11,3.07)
    bridge(20.69,Z+6.12,9.81)
    for s in sides:
        y=s*14
        tower(y,Z+(6.12 if s>0 else 3.05),15.75,5.36,'small')
        stack(0,y-6.9,Z+3.05,10.8,5.71)
        boat(s*6.37,-3,Z)
        block(0,s*34,Z,7.2,8.42,4.26)
        cup(0,s*26,Z+3.05,1.95)
    rafts(-20)
    rafts(20)
    block(0,47,Z+.28,4.29,5.56,2.81)
    block(0,-43,Z,5.24,6.35,3.87)
    pad(-58,5.26)

for key,L,B,D,Z,rise,stern,draw in [
    ('kirov',126,14.25,9.1,8.25,4.28,.736,kirov),
    ('kresta1',78.25,8.5,6,5.64,3.02,.685,lambda:kresta(False)),
    ('kresta2',79.25,8.45,6,5.87,3.4,.708,lambda:kresta(True)),
    ('kynda',71.35,7.9,5.3,5.19,2.82,.639,kynda)]:
    begin(key,2*L)
    shell()
    draw()
    post(0,-L+.42,Z,.094,6.18,pale,6,.72)
    finish(0,-L+.42,Z+6.18)
