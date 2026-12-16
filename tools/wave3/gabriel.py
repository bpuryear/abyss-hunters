"""NRP São Gabriel (A5206), 1987 silhouette study, metres. Bow along +Y."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *
from durance import rail, cabins
from deck_paint import bake, soft_patch

fog='b2bebd'
teak='586663'
ivory='d4d6cc'
rope='e6b966'
smooth=[]

def number(point,s):
    # Chamfered strokes laid along the flare, readable from either side.
    for i,path in enumerate([
        [(0,5),(1.75,0),(2.25,0),(4,5),(3.35,3),(0.7,3)],
        [(4,0),(0,0),(0,2.25),(3.4,2.25),(4,2.85),(4,4.4),(3.4,5),(0,5)],
        [(0,.7),(.7,0),(3.3,0),(4,.7),(4,1.7),(0,4.6),(0,5),(4,5)],
        [(.7,0),(3.3,0),(4,.7),(4,4.3),(3.3,5),(.7,5),(0,4.3),(0,.7),(.7,0)],
        [(4,.4),(3.4,0),(.8,0),(0,.8),(0,4.25),(.75,5),(3.3,5),(4,4.3),(4,3),(3.3,2.3),(0,2.3)]
    ]):
        def pos(p):
            return point(.53+s*(i*5.6+p.x-13.2)*.031,.235+p.y*.066,.12)
        for a,b in zip(path,path[1:]):
            a,b=V(a),V(b)
            d=(b-a).normalized()*.285
            n=V((-d.y,d.x))
            add([pos(v) for v in (a-d+n,b+d+n,b+d-n,a-d-n)],ink)

def hull():
    last=None
    for y,w,m,z in [
        (-73,.55,.15,7.4),(-72,4.3,1.5,7.35),(-69,6.7,4.8,7.11),
        (-63,8.1,6.9,6.8),(-54,8.9,8.45,6.5),(-44,9.15,9.02,6.4),
        (-34,9.15,9.15,6.4),(-28,9.15,9.15,6.4),
        *[(i,9.15,9.15,3.6) for i in (-28,-18,-8,2,15)],
        (15,9.15,9.15,6.4),(26,9.15,9.15,6.4),(35,9.15,9.13,6.4),
        (43,9.05,8.87,6.6),(51,8.52,7.89,7.1),(64,5.25,3.83,8.24),
        (70,2.18,1.43,9.21),(73,.08,.04,9.85)]:
        a=max(0,-y/73)**12
        b=max(0,y/73)**7
        u=y+4*a-3.6*b
        d=8.1-6*a-3*b
        half=[(w,y,z),(w,y,z-.24),(m,u,.78),(m,u,.45),(m*.996,u,-.57),
              (m*.97,u+2*a,-d*.69),(m*.88,u+3*a,-d*.91),(m*.59,u+4*a,-d)]
        q=half+[(-x,l,h) for x,l,h in half[::-1]]
        if not last:
            add(q[::-1],steel)
        elif y==last[0][1]:
            add([last[0],q[0],q[-1],last[-1]],steel)
        else:
            tones=[ivory,fog,shade,black,'a64d35',red,'793937']
            smooth.extend(len(base.f)+i for i in (2,5,6,7,9,10,11,14))
            join(last,q,[teak]+tones+['623332']+tones[::-1])
            for s in sides:
                rail((s*last[0][0],*last[0][1:]),(s*w,y,z))
                def point(i,j,e):
                    x,l,h=V(last[1]).lerp(V(q[1]),i).lerp(V(last[2]).lerp(V(q[2]),i),j)
                    return s*(x+e),l,h
                def patch(i,j,l,h,c,e=.066):
                    add([point(x,t,e) for x,t in [(i,j),(i,j+h),(i+l,j+h),(i+l,j)]][::s],c)
                for i in (.14,.48,.79):
                    patch(i,0,.053,.074,shade)
                    add([point(i,.074,.08),point(i+.01,random.uniform(.2,.68),.08),
                         point(i+.04,.074,.08)][::s],random.choice([rust,'938878','889596']))
                if y==64:number(point,s)
                if y==70:
                    patch(.23,.22,.4,.19,shade,.13)
                    patch(.27,.24,.32,.15,black,.16)
                    patch(.35,.41,.071,.49,rust,.14)
                    rod(point(.44,.28,.25),point(.44,.59,.25),.16,ink)
                    rod(point(.17,.55,.26),point(.68,.55,.26),.16,black)
                if y in (-63,-54,-44,-34,-28,26,35,43):
                    for j in range(4):
                        patch(.08+.23*j,.27,.05,.079,glass)
        last=q
    add(q,steel)
    for s in sides:
        for x in (2,4.8):
            post(s*x,54,7.26,.55,1.23,steel)
            post(s*x,54,8.49,.72,.18,black)
        rod((s*2,54,8.37),(s*2.22,68,9.06),.13,black)
        rod((s*.4,43,19.7),(s*1.8,69,9.3),.046,shade,3)
    post(0,70,9,.115,4,ash)
    box(0,39,6.4,7,5,.65,steel,.43,ash)
    box(0,39,7.05,6.32,4.45,.18,shade,.28)
    for i in range(-2,3):
        box(i*1.24,39,7.23,.11,4.39,.11,pale)
    for s in sides:
        x=s*3.68
        box(x,49,6.89,3.32,2.6,.28,shade,.18)
        rod((x-1,49,8.03),(x+1,49,8.03),.68,black,10)
        for j in sides:
            a=x+j*1.04
            rod((a-.07,49,8.03),(a+.07,49,8.03),.9,steel,10)
            box(a,49,7.17,.31,1.43,1,ash,t=.66)
        rail((s*6.61,16.2,9.31),(s*6.61,33.5,9.31))
        rail((s*5.14,-54,12.22),(s*5.14,-31,12.22))
        rod((s*3.34,43,19.73),(s*3.45,47,11.2),.052,black,3)
        rod((s*3.45,47,11.2),(s*3.45,47,7),.14,steel)
        for y in (-50,-40,-30):
            box(s*6.72,y,9.31,1.6,2.72,.33,shade,.12)
            rod((s*6.72,y-.94,10.19),(s*6.72,y+.94,10.19),.57,ivory,9)
            for d in sides:
                rod((s*6.72,y+d*.6,10.19),(s*6.72,y+d*.73,10.19),.59,deck,9)

def houses():
    cabins(16,34,6.4,13,1)
    cabins(23,34,9.31,12,1)
    pilot(30,12.22,12.72)
    tower(28,15,13)
    post(0,43,6.5,.46,18,ash,8,.43)
    box(0,43,19.6,7,.55,.35,steel)
    rod((0,43,24),(0,27,26.8),.047,shade,3)
    cabins(-53,-28,6.4,14,1)
    cabins(-55,-30,9.31,10,1)
    box(0,-36,12.22,5.2,6.5,5.66,fog,1.6,dy=-.93)
    box(0,-36.93,17.88,5.27,6.57,1.22,black,1.63,ink,dy=-.2)
    post(0,-46,12.22,.26,10.3,ash,6,.45)
    box(0,-46,20,6,.38,.19,pale)
    for s in sides:
        rod((s*3.42,43,19.8),(0,43,23),.055,deck,3)
        rod((s*3.34,43,19.73),(s*4,43,7),.067,deck,3)
        post(s*1.2,-37.23,19.1,.92,.41,ink)
        for j in range(5):box(s*2.65,-36.3,13+j*.49,.15,3,.22,deck)
        for y in (19.8,-34,-44):
            boat(7.63*s,y,6.4 if y>0 else 9.31)
        box(s*7.65,-39,9.05,3,26,.26,pale,0,teak)
        rail((s*8.96,-52,9.31),(s*8.96,-26,9.31))
        for j in range(8):post(s*8.87,-51+j*3.52,6.4,.11,2.65,ash,4)
        for j in range(3):
            x=s*(2+j*1.68)
            post(x,-60,6.52,.61,1.45,steel)
            post(x,-60,7.97,.68,.16,black)
    box(0,-56,6.49,8,5,2.82,fog,.55,teak)
    post(0,-70,7.05,.095,5,ash)
    box(0,-70.48,10.5,.07,.96,1.5,'176443')
    box(0,-71.67,10.5,.07,1.42,1.5,'ca3324')
    rod((-.06,-71,11.25),(.06,-71,11.25),.4,gold,10)

def waist():
    box(0,-6.5,5.94,18.3,43,.46,ash,0,teak)
    for s in sides:
        rail((9*s,-28,6.4),(9*s,15,6.4))
        for i in range(13):
            y=-27+i*3.4
            post(s*8.98,y,3.6,.145,2.34,pale,4)
            rod((s*8.98,y,5.02),(s*8.98,y+1,6),.089,steel,4)
        for j in range(3):
            x=s*(1.34+j*.72)
            rod((x,-28,7),(x,15,7),.29,steel if j else shade,7)
            for y in range(-25,15,8):
                rod((x,y,7),(x,y+.29,7),.36,ochre if j==1 else ash,7)
        for y in range(-25,15,8):
            box(s*2,y,6.4,2.45,.45,.43,black)
            post(s*3.84,y,6.4,.53,.95,steel)
            post(s*3.84,y,7.35,.64,.17,pale)
        for y in (-20,13):
            x=s*6.81
            box(x,y,6.4,3.6,3.54,2.13,ash,.35,deck)
            post(x,y,8.53,.73,18.4,fog,8,.68)
            post(x,y,26.93,.13,3.47,shade,5)
            box(x,y,20.4,2.65,1.95,.35,pale,.23,deck)
            rod((x,y,17),(s*3,y,20.63),.19,steel)
            for z in (9,16,23,26):
                post(x,y,z,.81,.35,shade)
            for z in (23,24,25):post(x,y,z+.35,.61,.49,ochre)
            # Black flexible risers hung alongside the pale kingposts.
            for d in sides:
                a=x+.86*s
                rod((a,y+d*.49,8.46),(a,y+d*.49,26.24),.17,black,6)
                rod((x,y,26.26),(a,y+d*.49,26.24),.18,deck)
                if (s,y,d)!=(1,13,1):rod((x,y,24),(s*8.67,y-d*6.11,6.45),.052,deck,3)
            rod((x,y,28),(s*2,y,20.64),.065,deck,3)
            rod((x,y,8.7),(s*8.5,y,18.97),.24,pale,5)
            box(s*8.5,y,18.56,.75,1.14,.83,ochre,.17)
        rod((s*6.81,-20,27.74),(s*6.81,13,27.74),.055,shade,3)
    for y in (-20,13):
        box(0,y,20.3,14,1.17,.41,ash,0,deck)
        rail((-6.6,y,20.71),(6.6,y,20.71))
    for y in (-13,-7,0,7):
        box(-6.25,y,6.4,3.42,3.96,.41,shade,.32,ash)
        for j in sides:box(-6.25+j,y,6.81,.14,3.9,.09,deck)
    for y in (-13,-10):
        for x in (5.4,7.2):
            post(x,y,6.4,.77,1.79,deck,10)
            for z in (6.63,7.78):post(x,y,z,.81,.17,orange,10)

def transfer():
    x,y=6.35,8
    soft_patch(base,x,y,6.418,2.39,2.41,'26363a',teak)
    post(x,y,6.4,1.22,3.7,steel,10,.78)
    post(x,y,9.84,1.12,.29,black,10)
    circle(x,-1,6.43,2.11,.12,rope)
    with moving('Swing the cargo net',(x,y,10.1),'z',67,12):
        box(x,y,10.09,2.51,3,1.8,fog,.19,deck)
        box(x,y+1.51,10.52,2.81,1.24,1.41,shade,.18)
        box(x+1.05,y,11.89,1.37,1.87,.46,steel,.12)
        box(x+1.05,y,12.35,1.38,1.89,1.08,glass,.12)
        box(x+1.05,y,13.43,1.52,2.05,.19,ivory,.17)
        for j in (-.76,0,.76):
            box(x+1.75,y+j,12.35,.09,.09,1.08,pale)
        for j in range(4):
            box(x+1.42,y+1.54,10.78+j*.26,.06,.7,.1,deck)
        for s in sides:
            rod((x+s*.91,y,11.64),(x+s*.29,-1,17.93),.32,fog,6,.72)
            rod((x+s*.91,y+1,11.64),(x+s*.48,y,17.2),.19,steel)
            rod((x+s*.48,y,17.2),(x+s*.28,-1,18),.065,black)
            rod((x+s*.28,-1,17.85),(x+s*.14,-1,12.04),.069,black)
        box(x,-1,17.54,1.19,.92,.84,gold,.17)
        box(x,-1,11.76,.64,.71,.74,orange,.13)
        box(x,-1,7.96,3,3,.25,'8b502e',.12)
        for i in sides:
            for j in sides:
                a,b=x+i*.71,-1+j*.71
                box(a,b,8.21,1.39,1.39,1.36,'ac683c',.08)
                box(a,b,9.57,1.4,1.4,.14,'ce9151')
                box(a+i*.69,b,8.64,.08,.61,.39,white)
                rod((x+i*1.51,-1+j*1.51,9.8),(x,-1,11.86),.071,rope)
            for k in range(5):
                u=-1.5+.6*k
                for p,q in ((u,u+.6),(u+.6,u)):
                    rod((x+i*1.5,-1+p,8),(x+i*1.5,-1+q,9.8),.043,rope,3)
                    rod((x+p,-1+i*1.5,8),(x+q,-1+i*1.5,9.8),.043,rope,3)
            for h in (8,9.8):
                rod((x+i*1.5,-2.5,h),(x+i*1.5,.5,h),.063,rope)
                rod((x-1.5,-1+i*1.5,h),(x+1.5,-1+i*1.5,h),.063,rope)
    # Guide gesturing from the after edge of the painted landing circle.
    x,y=7,-5
    soft_patch(base,x,y,6.42,.73,.58,'263338',teak)
    for s in sides:
        box(x+.03,y+s*.19,6.4,.42,.22,.14,black)
        rod((x,y+s*.19,6.53),(x,y+s*.11,7.34),.125,ink,6)
        a=y+s*.24
        with moving('Signal glove '+str(s),(x,a,7.77),'x',s*72,4,s*.12):
            rod((x,a,7.77),(x,a+s*.46,7.77),.107,ink,6)
            rod((x,a+s*.46,7.77),(x+.12,a+s*.67,7.79),.097,white,6)
            rod((x+.1,a+s*.65,7.79),(x+.24,a+s*1.04,7.86),.109,'ff6421',6)
    box(x,y,7.21,.41,.56,.64,orange,.08)
    box(x,y,7.52,.43,.58,.1,rope,.08)
    post(x,y,7.85,.155,.33,'ad7655')
    post(x,y,8.12,.226,.18,gold,8,.67)

if __name__=='__main__':
    begin('gabriel',146)
    hull()
    houses()
    waist()
    transfer()
    bake(base)
    finish((8,0,11),smooth)
