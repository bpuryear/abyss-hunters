"""Five US escorts. Dimensions in metres. Rebuild with the wave2 batch."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

# overall length, beam, moulded draft, freeboard, stern fullness, hull numerals
ships = {
    'kidd': (171.6,16.8,5.85,6.14,.76,'993'),
    'knox': (133.5,14.25,4.45,5.5,.71,'1052'),
    'garcia': (126.3,13.5,4.3,5.18,.66,'1040'),
    'brooke': (126.3,13.5,4.3,5.18,.66,'1'),
    'adams': (133.2,14.3,4.7,5.16,.61,'2'),
}


def markings(patch,s):
    # Narrow strokes, with shadow offsets on the flared shell
    glyphs = {'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg',
              '5':'acdfg','9':'abcdfg'}
    bars = [(.03,0,.94,.12),(.81,.055,.19,.445),(.81,.5,.19,.45),
            (.03,.88,.94,.12),(0,.5,.19,.45),(0,.055,.19,.445),(.03,.44,.94,.12)]
    for i,digit in enumerate(number):
        strokes=[bar for j,bar in enumerate(bars) if 'abcdefg'[j] in glyphs[digit]]
        if number=='1':
            strokes=[(.34,0,.32,1),(.07,0,.27,.18),(.02,.81,.32,.19),(.66,.81,.32,.19)]
        for x,y,w,h in strokes:
            a=(i-len(number)/2)*1.28+x+.14
            for dx,dy,c in [(-.09,.033,ink),(0,0,white)]:
                patch(.52+.157*(s*(a+dx+w/2)-w/2),.195+.46*y+dy,.157*w,.46*h,c,.065 if dx else .097)


def shell():
    stations=[(-1,stern,stern*.77,.29),(-.94,stern+.092,stern*.92,.43),
              (-.84,.872,.778,.65),(-.7,.955,.916,.86),(-.5,.995,.982,.98),
              (-.29,1,1,1),(.14,1,1,1),(.32,.994,.97,.974),(.465,.96,.90,.916),
              (.58,.889,.788,.811),(.69,.786,.655,.69),(.815,.591,.443,.475),
              (.89,.41,.282,.32),(.95,.227,.136,.2),(1,.009,.007,.11)]
    previous=None
    for u,w,m,d in stations:
        y=u*L
        sheer=Z+2.76*(max(0,u-.45)/.55)**1.6
        rake=(5.9 if key=='kidd' else 4.95)*max(0,u)**3
        water=y-rake
        half=[(w*B,y,sheer),(.995*w*B,y-.035*rake,sheer-.21),
              (m*B,water,.57),(.99*m*B,water-.022*rake,.23),
              (.968*m*B,water-.048*rake,-.42),(.94*m*B,water-.076*rake,-.78),
              (.834*m*B,water-.55,-D*d*.76),(.624*m*B,water-.79,-D*d*.94),
              (.276*m*B,water-.93,-D*d)]
        half=[(x,max(yy,-L+max(-z,0)*.64),z) for x,yy,z in half]
        row=half+[(-x,yy,z) for x,yy,z in half[::-1]]
        if previous:
            bands=[pale,'909fa5','63737b',black,'2c3438','9a5040',red,'783939']
            join(previous,row,[deck]+bands+['613638']+bands[::-1])
            for s in sides:
                a,b=[(s*q[0][0],*q[0][1:]) for q in (previous,row)]
                if u<-.5 and key!='adams':
                    rod(a,b,.106,steel,4)
                else:
                    rail(a,b)

                def patch(t,v,width,height,c,offset=.035):
                    def point(i,j):
                        a,b=[V(q[1]).lerp(V(q[2]),j) for q in (previous,row)]
                        x,yy,z=a.lerp(b,i)
                        return (s*(x+offset),yy,z)
                    add([point(t,v),point(t,v+height),point(t+width,v+height),point(t+width,v)][::s],c)
                if u==.815:
                    markings(patch,s)
                else:
                    for i in range(4):
                        t=random.uniform(.07,.89)
                        patch(t,.03,.036,.06,deck)
                        patch(t,.09,.017,random.uniform(.07,.39),random.choice(['829297','828684','868e8b']))
                for i in range(3):
                    patch(random.uniform(0,.72),random.uniform(.8,.96),.19,.026,'819195')
        else:
            add(row[::-1],steel)
        previous=row
    add(row,steel)
    loft([[(a*B*cos(i*tau/16),L*u+b*sin(i*tau/16),z) for i in range(16)]
          for a,b,u,z in [(.28,5.65,.79,-D+.16),(.346,7.57,.777,-D+1.16),
                          (.325,8.6,.752,-1.38),(.225,9.42,.746,.06)]],red)
    oval(0,.79*L,-D+.72,B*.375,7.4,2.44,'443e40',14)
    for s in (sides if key in ('kidd','adams') else [0]):
        x=s*B*.42
        rod((x,-.63*L,-D*.65),(x,-.89*L,-D*.85),.34,red)
        box(x,-.934*L,-D*1.2,.46,3.3,D,red,.15,dy=.4)
        for i in range(5):
            a=i*tau/5
            rod((x,-L*.884,-D*.85),(x+1.64*cos(a),-L*.884-.4,-D*.85+1.64*sin(a)),.46,'957446',6,.55)
    for s in sides:
        for u in (.67,-.76,-.9):
            x=s*B*.56
            box(x,L*u,Z-.08,.92,1.88,.32,shade,.15)
            for j in sides:
                post(x,L*u+j*.5,Z+.24,.2,.47,black)
        a=(s*.93,L*.706,Z+.82)
        b=(s*1.12,L*.921,Z+2.29)
        post(*a[:2],Z+.53,.55,.79,shade)
        post(*a[:2],Z+1.32,.66,.13,pale)
        rod(a,b,.135,black)
        oval(*b,.56,.72,.19,ink,7)


def shelter(y,z,k=1):
    post(0,y,z,2.34*k,.72,shade,12)
    box(0,y,z+.7,4.5*k,5.16*k,2.81*k,ash,.88*k,steel,t=.78)


def rafts(y,z,x):
    for s in sides:
        box(x*s,y,z,1.68,4.8,.48,shade)
        for j in range(4):
            yy=y-1.7+j*1.13
            rod((x*s-.85,yy,z+.97),(x*s+.85,yy,z+.97),.48,pale,8)
            rod((x*s-.11,yy,z+.97),(x*s+.11,yy,z+.97),.495,shade,8)


def landing(y,z,r):
    box(0,y,z,r*2.45,r*3.44,.16,steel,.83,'36424b')
    circle(0,y,z+.19,r,.19,white)
    stripe(0,y-r*1.7,z+.193,0,y+r*1.7,.16,white)
    for s in sides:
        stripe(s*r*.81,y-r*1.5,z+.19,s*r*.81,y+r*1.5,.14,'d7be73')
        stripe(s*r*.44,y-r*.28,z+.2,s*r*.44,y+r*.28,.27,white)
    stripe(-r*.45,y,z+.2,r*.45,y,.3,white)


def shutter(x,y,z,w,h):
    box(x,y,z,w,.31,h,ink)
    box(x,y-.17,z,w-.3,.15,h-.22,shade)
    for i in range(10):
        box(x,y-.27,z+.23+i*(h-.45)/10,w-.28,.11,.071,steel)


def tower(y,z,h,w):
    start=len(base.colors)
    mast(y,z,h,w)
    # Keep dark uprights against sky but pick out the bracing against water.
    if key in ('kidd','adams'):
        def rgb(c):
            return tuple(v/255 for v in bytes.fromhex(c))
        paint={rgb(steel):rgb(pale),rgb(ash):rgb(white),rgb(shade):rgb('526977')}
    for i in range(start,len(base.colors),4):
        c=base.colors[i:i+3]
        if key in ('kidd','adams'):
            base.colors[i:i+3]=paint.get(tuple(c),c)
        elif c[0]<.87:
            base.colors[i:i+3]=[v*.56 for v in c]
    for s in sides:
        rod((s*w,y+w*.63,z),(s*7.3,y-1.16,z+h*.58),.044,black,3)
        rod((s*5.6,y-.62,z+h*.31),(s*7.3,y-1.16,z+h*.58),.036,deck,3)
        rod((s*4,y-1.56,z+h*.78),(0,y-3.2,z+h+4.86),.036,deck,3)
        post(s*3.6,y-1.56,z+h*.78,.11,.55,ash)
    post(0,y-3.2,z+h+5.86,.17,.22,orange)


def mack(y,z,h,wide):
    # Elliptical uptake carrying a narrow lattice topmast.
    a,b=(3.2,3.74) if wide else ((2.33,2.67) if key=="brooke" else (2.82,3.23))
    def barrel(dt,r):
        return [(a*r*cos(i*tau/16),y+b*r*sin(i*tau/16)-dt*.1,z+dt) for i in range(16)]
    loft([barrel(0,1),barrel(h*.64,.86),barrel(h,.84)],ash,black)
    loft([barrel(h-.87,.862),barrel(h+.15,.852)],black,ink)
    for i in range(5):
        loft([barrel(.42+i*.51,1.01),barrel(.62+i*.51,1)],shade)
    yy=y-h*.1
    for s in sides:
        rod((s*a*.75,y+2,z),(s*a*.66,yy+1.85,z+h),.145,steel)
        post(s*a*.48,yy+.63,z+h,.73,.49,ink)
        rail((s*3.32,yy-2.75,z+h-.51),(s*3.32,yy+2.75,z+h-.51))
    box(0,yy,z+h-.76,6.96,7.24,.26,steel,.64,deck)
    if key=='brooke':
        # Splayed feet and two collars keep the single peak visible end-on.
        post(0,yy,z+h,.64,10.64,shade,8,.48)
        for s in sides:
            foot=(s*1.75,yy-1.65,z+h)
            rod(foot,(0,yy,z+h+7.7),.21,pale,6,.68)
            rod(foot,(0,yy,z+h+2.07),.12,steel)
        for dz in (2,5.88):
            box(0,yy,z+h+dz,5.32,1.72,.21,pale,.29,shade)
        box(0,yy,z+h+2.16,5,1.38,3.73,deck,.39)
        for i in range(-5,6):
            box(i*.465,yy,z+h+2.14,.11,1.49,3.76,ash)
        box(0,yy,z+h+8.25,14,.83,.29,pale,0,steel)
        for s in sides:
            rod((0,yy,z+h+5.91),(s*6.7,yy,z+h+8.42),.145,ash)
            rod((s*6.7,yy,z+h+8.42),(0,yy,z+h+13.21),.048,black)
            post(s*6.7,yy,z+h+8.41,.078,2.54,pale)
        post(0,yy,z+h+10.5,.23,5.72,pale,6,.54)
    else:
        tower(yy-1.19,z+h-.49,11.83 if wide else 10.32,1.52)
    box(0,yy+3.35,z+h-.78,4.48,4.21,.33,steel,.48,deck)
    post(0,yy+4,z+h-.46,.63,2.34,shade)
    oval(0,yy+4,z+h+2,1.91,1.12,1.2,steel)


def frigate():
    knox=key=='knox'
    brooke=key=='brooke'
    front=20 if knox else 18
    rear=-31 if knox else -28
    house(rear,front,Z,B*2-.25,2.78)
    house(-8,front-1,Z+2.78,9.79,2.81)
    bridge(front-4.45,Z+5.59,9.5)
    mack(-3 if knox else 1,Z+5.59,12.7 if knox else 11.1,knox)
    rafts(6.67,Z+2.78,5.95)
    for s in sides:
        boat((B-1.3)*s,-13.38,Z+2.78)
        rail((s*(B-.15),-8,Z+2.78),(s*(B-.15),front-.46,Z+2.78))
        post(s*4.51,-6.43,Z+5.58,.093,8.4,steel,5,.25)
        rod((s*B*.912,front-.2,Z+.15),(s*B*.694,.78*L,Z+1.37),.146,ash,4)
    box(0,26,Z,7.73,8.4,2.95,steel,.52,deck)
    shelter(39,Z+.58)
    if brooke:
        house(-28,-19,Z+2.78,9.26,2.78)
        post(0,-23,Z+5.56,1.7,1.45,shade)
        oval(0,-23,Z+7.12,2.01,1.89,1.83,pale)
        house(-42,-28,Z,9.5,3.32)
        shelter(-36,Z+3.32,.79)
        rafts(-25,Z+2.78,5.69)
    else:
        house(rear,-18,Z+2.78,9.35,3.32)
        shutter(0,rear,Z+.13,7.31,5.34)
        if knox:
            box(0,-24,Z+6.1,5.93,6.21,1.73,steel,.58,deck)
            post(0,-24,Z+7.83,.92,1.46)
            oval(0,-24,Z+9.24,1.02,1.02,1.3)
            shelter(-59,Z,.69)
        else:
            shelter(-22,Z+6.1,.84)
        landing(rear-11,Z,4.93)
        rafts(-21,Z+2.78,5.62)
    for s in sides:
        rail((s*4.61,rear+.51,Z+6.1),(s*4.61,-18.48,Z+6.1))


def destroyer():
    if key=='kidd':
        house(3,39,Z,13.71,3)
        house(7,35,Z+3,12.63,5.82)
        house(17,33,Z+8.82,10.86,2.75)
        bridge(29,Z+11.57,11.77)
        tower(21,Z+11.57,15.36,2.54)
        stack(2.21,11,Z+8.82,10.27,5.72)
        house(-31,-6,Z,13.61,6.52)
        house(-26,-9,Z+6.52,11.78,3)
        stack(-2.06,-14,Z+9.52,9.74,5.81)
        tower(-22,Z+9.52,12.83,2.19)
        for s in sides:
            shutter(s*3.08,-31,Z+.1,5.52,5.87)
            boat(s*6.68,-1,Z)
            rail((s*6.62,-30,Z+6.52),(s*6.62,-7,Z+6.52))
            rail((s*6.27,9,Z+8.82),(s*6.27,34,Z+8.82))
        landing(-44,Z,5.85)
        for y in [58,-74]:
            shelter(y,Z+(.59 if y>0 else 0))
        for y in [46,-62]:
            box(0,y,Z,6.7,7.18,2.87,steel,.58,deck)
            shelter(y,Z+2.87,.72)
        rod((0,17.8,Z+31.8),(0,-25.2,Z+27.7),.073,shade,3)
        for s in sides:
            box(s*4.13,25,Z+11.56,2.66,2.42,1.53,ash,.39,deck)
            oval(s*4.13,25,Z+13.61,.91,.91,1.09,white)
            post(s*5.18,-11.1,Z+9.52,.093,7.68,shade,4,.3)
        rafts(22,Z,7.49)
        rafts(-17,Z,7.42)
    else:
        house(6,25,Z,11.96,3)
        house(9,23,Z+3,10.16,2.9)
        bridge(19,Z+5.9,10.18)
        tower(12,Z+5.9,17.32,2.43)
        house(-10,6,Z,8.59,3)
        stack(0,4,Z+3,10.21,4.84)
        house(-32,-10,Z,10.67,3)
        stack(0,-12.96,Z+3,10,4.56)
        house(-30,-17,Z+3,8.59,2.82)
        tower(-21,Z+5.82,10.17,1.71)
        for s in sides:
            rod((s*4,10.44,Z+19.41),(s*4,-22.56,Z+13.75),.061,shade,3)
            boat(s*5.78,-4,Z)
            rail((s*5.89,7,Z+3),(s*5.89,24,Z+3))
        rafts(-24,Z,6.06)
        shelter(42,Z+.71)
        shelter(31,Z+.14,.9)
        shelter(-39,Z)
        box(0,-51,Z,5.83,7.7,2.37,steel,.57,deck)
        shelter(-51,Z+2.37,.71)
        oval(0,-27,Z+7.01,1.63,1.84,1.64,pale)


def quarterdeck():
    # Flagstaff socket and stays are close to the Deck detail camera.
    y=-L+.48
    post(0,y,Z,.27,.19,shade)
    post(0,y,Z+.19,.16,.48,steel)
    for s in sides:
        rod((0,y,Z+1.53),(s*.89,y+.59,Z),.052,ash)
        x=s*B*.269
        cy=-L*.95
        # Raised lip, waisted drum and pale wear ring above each plinth.
        box(x,cy,Z+.64,1.45,1.86,.07,shade,.21,deck)
        post(x,cy,Z+.87,.49,.09,steel,12)
        post(x,cy,Z+.96,.38,.16,black,12,.75)
        post(x,cy,Z+1.12,.285,.18,black,12,1.32)
        post(x,cy,Z+1.30,.42,.08,ash,12)
        post(x,cy,Z+1.38,.21,.06,shade,8)
        for j in sides:
            stripe(x-.54,cy+j*.78,Z+.716,x+.54,cy+j*.78,.082,'d8b772')


if __name__=='__main__':
    for key,(length,beam,D,Z,stern,number) in ships.items():
        L=length/2
        B=beam/2
        begin(key,length)
        shell()
        if key in ('kidd','adams'):
            destroyer()
        else:
            frigate()
        # Fairleads, capstans, deck lockers and stern safety rail.
        rail((-B*stern,-L,Z),(B*stern,-L,Z))
        for s in sides:
            for u in (-.95,.82):
                x=s*B*.269
                box(x,L*u,Z+(.96 if u>0 else 0),1.37,1.78,.65,steel,.19,shade)
                post(x,L*u,Z+(1.61 if u>0 else .65),.44,.28,deck)
            x=s*(B*stern-.53)
            box(x,-L+.55,Z,.46,.92,.43,shade)
            post(x,-L+.55,Z+.43,.16,.28,orange)
        post(0,-L+.48,Z,.098,4.72,pale,6,.61)
        if key in ('kidd','adams','brooke'):
            quarterdeck()
        finish(0,-L+.48,Z+4.72)
