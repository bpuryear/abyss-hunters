"""HMS Fearless L10, nominal 1987. Interpretation of the undated starboard
bow family photograph. Galleries, paint, boat handling and rigging imagined.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

fog='b6bfc4'
sea='566368'
soot='313b40'
pine='44514a'
sand='d3b684'
chalk='e2dfd3'

def shell():
    begin('fearless',158.5)
    last=None
    for y,w,m,z in [(-79,11,9.8,9),(-76,11.55,10.21,9),(-71,11.96,10.97,9),
            (-62,12.16,11.67,9),(-51,12.2,12.12,9),(-39,12.2,12.2,9),
            (-27,12.2,12.2,9),(-15,12.2,12.2,9),(-3,12.2,12.2,9),
            (9,12.2,12.2,9),(21,12.2,12.2,9),(31,12.2,12.12,9),
            (42,12.12,11.63,9),(51,11.77,10.37,9),(58,10.92,8.43,9.46),
            (64,9.33,6.41,10.06),(70,6.71,4,10.8),(75,3.52,1.87,11.5),
            (79.25,.07,.026,12.2)]:
        r=max(0,y/79.25)**6*6.2
        d=6.2-max(0,-y/79)**9*3.66-r*.53
        a=[(w,y,z),(w,y,z-.19),(.63*w+.37*m,y-.39*r,z*.59),
           (m,y-r,.65),(.998*m,y-r,.26),(.98*m,y-r,-.53),
           (.91*m,y-r,-.71*d),(.73*m,y-r,-.94*d),(.45*m,y-r,-d)]
        q=a+[(-u,v,h) for u,v,h in a[::-1]]
        if last:
            c=[pale,'a8b6bc','98a8af',shade,black,'9c5141',red,'763831']
            join(last,q,[sea]+c+['653333']+c[::-1])
            for s in sides:
                def edge(f):return (s*f[0][0],*f[0][1:])
                if y>51 or -24<y<35:rail(edge(last),edge(q))
                if y<-20:rod(edge(last),edge(q),.124,ash)
                def paint(u,v,l,h,color,e=.04,i=1):
                    def p(j,k):
                        x,b,t=V(last[i]).lerp(V(q[i]),j).lerp(V(last[i+1]).lerp(V(q[i+1]),j),k)
                        return (s*(x+e),b,t)
                    add([p(u,v),p(u,v+h),p(u+l,v+h),p(u+l,v)][::s],color)
                for j in range(4):
                    u=j*.24+random.uniform(.03,.17)
                    paint(u,.055,.044,.084,sea)
                    paint(u+.008,.139,.022,random.uniform(.1,.76),'918f86')
                    paint(u+.013,.139,.008,.12,'977967',.056)
                    paint(u,.87,.022,.13,'818e89',i=2)
                if y==42:
                    for u,v,l,h in [(-.24,0,.02,.68),(-.22,.62,.098,.06),
                            (-.037,0,.02,.68),(-.074,.085,.037,.06),(.096,0,.106,.06),
                            (.096,.62,.106,.06),(.077,.048,.019,.585),(.202,.048,.019,.585)]:
                        paint(.5+s*(u+l/2)-l/2,.169+v,l,h,ink,.074)
                if y==75:
                    paint(.13,.44,.55,.53,shade,.12)
                    paint(.19,.5,.43,.42,ink,.15)
                    for j in range(4):paint(.16+.092*j,0,.035,.82-.147*j,rust,.15,2)
        else:add(q[::-1],steel)
        last=q
    add(q,fog)
    box(0,-79.04,.47,17.6,.13,7.95,soot)
    box(0,-79.13,.58,17.1,.08,7.64,shade)
    for j in range(-7,8):box(j*1.17,-79.19,.61,.18,.09,7.59,steel)
    for h in (.86,4,7.86):box(0,-79.2,h,17.2,.1,.23,ash)
    for s in sides:
        for x,y,h in [(9,55,9.2),(7,64,10),(3,72,11)]:
            box(s*x,y,h-.25,1.36,2.64,.46,steel)
            for b in sides:
                post(s*x,y+b*.62,h+.21,.32,.65,black)
                post(s*x,y+b*.62,h+.86,.38,.09,ash)
        post(s*3,61,9.65,1.21,1.44,ash,12)
        post(s*3,61,11.09,1.28,.22,pale,12)
        for i in range(4):circle(s*3,61,11.32,.26+i*.24,.211,sand)
        rod((s*3,62,10.8),(s*4,71,11.43),.17,black)
    post(0,77,11.73,.088,4.22,pale)

def launch(x,y):
    # Deep olive open lighter with ribbed bow gate and raised wheelhouse.
    box(x,y,7.32,3.69,12.86,.88,soot,.47,sea,.25,1.12)
    box(x,y+.25,8.2,4.17,14.47,.19,black,.52,'747369')
    box(x,y-4.6,8.39,3.72,4.34,1.1,pine,.23,sea)
    box(x,y-4.62,9.49,2.49,2.71,.83,pine,.23)
    box(x,y-4.62,10.32,2.55,2.77,.78,glass,.26)
    box(x,y-4.62,11.1,2.74,2.93,.16,'838676',.28)
    box(x,y+7.24,8.39,3.48,.26,1.85,pine,dy=.31)
    for i in range(-4,5):box(x+i*.357,y+7.39,8.44,.096,.078,1.76,soot,dy=.3)
    for s in sides:
        u=x+s*1.88
        box(u,y+.17,8.39,.35,13.56,1.27,pine)
        box(u,y+.17,9.66,.4,13.61,.095,'798071')
        box(u+s*.19,y+.17,9.12,.089,13.46,.15,black)
        for i in range(12):
            box(u-s*.195,y-2.2+.79*i,8.39,.093,.103,1.26,shade)
        for i in range(-1,2):
            box(x+s*1.29,y-4.62+i*.93,10.32,.056,.09,.78,pine)
            box(x+i*.94,y-4.62+s*1.39,10.32,.09,.049,.78,pine)
        for j in (-5.6,-1,2.1,5.6):
            rod((u+s*.26,y+j,9.71),(u+s*.32,y+j-.27,8.49),.147,ink,6)
        for j in (-2.11,5.15):
            rod((u,y+j,9.72),(x,y+j,12.22),.054,sand,4)
    for j in (-2.11,5.15):
        box(x,y+j,12.12,.42,.36,.53,orange,.06)
        post(x,y+j,12.65,.059,4.01,black,5)
    for j in range(9):stripe(x-1.51,y-2+j,8.405,x+1.51,y-2+j,.081,deck)
    for j in range(3):circle(x,y+.6,8.42,.23+.136*j,.118,sand)
    # A locker, life ring and weathered cleats put the empty well in scale.
    box(x+.71,y+3.14,8.405,1.08,1.41,.84,'886449',.06)
    for j in (-.39,.39):box(x+.71+j,y+3.14,8.41,.078,1.45,.86,sand)
    for j in (-5.8,5.8):post(x+1.87,y+j,9.74,.102,.24,soot,6)
    for j in range(12):
        def p(i):return x+1.36,y-4.55+.36*cos(i*pi/6),9.77+.36*sin(i*pi/6)
        rod(p(j),p(j+1),.091,white if j%3==1 else orange,5)

def davits():
    for s in sides:
        for y in (-11,8):
            x=s*14.77
            for j in (-2.11,5.15):
                v=y+j
                box(s*11,v,9,1.72,1.74,7.91,steel,.21,t=.62)
                box(s*12.66,v,16.46,5.32,.86,.81,fog)
                rod((s*11,v,12.2),(s*13.44,v,16.55),.22,ash)
                rod((s*11,v-1.71,9),(s*11,v,15),.14,shade)
                post(x,v,13.84,.145,2.71,steel)
                rod((x,v-.54,16.85),(x,v+.54,16.85),.47,shade,10)
                rod((s*11,v,17.33),(x,v,17.33),.059,black)
            if s==1 and y==8:
                with moving('Starboard forward lighter',(x,y,8),'tz',-2.69,12):
                    launch(x,y)
            else:launch(x,y)

def terraces():
    # Radiused forward corners and a narrow recessed walk around each level.
    for a,b,w,z in [(20,51,22.4,9),(21,47.8,20.8,12),(19,44,18.9,15),
                    (15,41,17,18),(20,37,13.3,21)]:
        def rim(r,t,h):
            return [(s*(w/2-3+(3+r)*cos(i*pi/12)),b-3+(3+r)*sin(i*pi/12),h)
                    for s in sides[::-1] for i in (range(7) if s>0 else range(6,-1,-1))]+[
                    (-w/2-r,a-t,h),(w/2+r,a-t,h)]
        loft([rim(0,0,z),rim(0,0,z+2.76)],fog,sea)
        loft([rim(.57,.35,z+2.76),rim(.57,.35,z+3)],pale,sea)
        for s in sides:
            x=s*w/2
            rail((x,a+.5,z+3),(x,b-3,z+3))
            for i in range(int((b-a-4)/3)):
                y=a+2+i*3
                if i%3:
                    box(x,y,z+.71,.14,2.28,1.46,deck)
                    for j in range(5):box(x+s*.084,y,z+.82+.28*j,.081,2.22,.117,ash)
                else:
                    box(x,y,z+.12,.18,1.23,2.26,shade)
                    box(x+s*.11,y,z+.2,.102,1.01,2.1,pale)
                    box(x+s*.18,y,z+1.56,.053,.47,.41,glass)
            for i in range(3):
                box(s*(w/2-4-i*1.62),b,z+1.68,.51,.13,.46,glass)
        rail((-w/2+3,b+.36,z+3),(w/2-3,b+.36,z+3))
    bridge(32,24,12.8)
    for s in sides:
        for y in (20,28):
            x=s*10.97
            box(x,y,15,2.37,7.21,.32,ash,0,sea)
            rail((s*12,y-3.5,15.32),(s*12,y+3.5,15.32))
            for i in range(5):
                v=y-2.64+1.32*i
                rod((s*9.97,v,16),(s*11.89,v,16),.52,chalk,8)
                for k in (10.27,11.38):rod((s*k,v,16),(s*(k+.12),v,16),.547,steel,8)

def spars():
    house(-20,20,9,17.8,5.9)
    house(-13,17,14.9,12,3.1)
    house(4,20,18,9,3)
    for s in sides:
        x=s*4.43
        box(x,-12.1,17.8,3.69,5.3,9.34,fog,.91,dy=-.69,t=.83)
        box(x,-12.79,27.14,3.13,4.49,.57,pale,.78,soot)
        for j in sides:post(x,-12.79+j,27.71,.85,.29,black,12)
        for j in range(4):box(x+s*1.57,-12.6,24+.38*j,.24,2.34,.17,deck)
        rail((s*8.71,-19,14.9),(s*8.71,16,14.9))
        for j in range(6):
            y=-11+j*4.6
            box(s*7.32,y,14.9,1.88,3.96,.96,shade,.21)
            box(s*7.32,y,15.86,2,4.11,.14,ash,.22,sea)
        rod((s*8,-9,14.9),(0,10,40),.048,deck,3)
        rod((s*8,28,24),(0,10,40),.048,deck,3)
    post(0,10,21,1.97,17.3,fog,12,.29)
    post(0,10,38.3,.21,9.45,pale,6,.49)
    for z,w in ((28,6.7),(33,5.6),(38,4.8),(42,3.1)):
        box(0,10,z,w*2,1.39,.29,pale,.31,sea)
        for s in sides:
            rod((0,10,z-3.5),(s*w,10,z),.123,steel)
            rod((s*w,10,z),(0,10,46),.045,deck,3)
            post(s*w,10,z,.082,1.53,pale)
    post(0,31,26.61,.65,5.1,ash,8,.68)
    post(0,31,31.71,.102,4.66,pale)
    box(0,31,31.4,6,3,.41,pale,.63,sea)
    rail((-2.34,32.5,31.81),(2.34,32.5,31.81))
    with moving('White ensign',(0,10,47),'z',27,3):
        def p(i,j):return (.18*sin(i*.61),9.85-.19*i,47-.19*j-.013*i)
        for i in range(21):
            for j in range(11):
                c='bf3837' if j==5 or i==10 else chalk
                if j<5 and i<10:
                    c='233c62'
                    if abs(i-2*j-1)<2 or abs(i+2*j-9)<2:c=white
                    if j==2 or i in (4,5):c='bf3837'
                f=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)]
                add(f,c)
                add(f[::-1],c)

def apron():
    for s in sides:
        stripe(s*10.54,-78,9.03,s*10.54,-21,.22,chalk)
        for j in range(15):
            y=-76+j*3.77
            for k in range(5):
                x=s*(1.05+2.08*k)
                stripe(x-.13,y,9.02,x+.13,y,.21,soot)
            box(s*11.16,y,8.96,.38,.6,.19,sand)
        for y in (-63,-36):
            stripe(s*9.81,y,9.05,s*5.96,y,.22,sand)
            stripe(s*1.21,y-1.82,9.06,s*1.21,y+1.82,.46,chalk)
        for y in (-57,-48,-39,-30):
            box(s*11.54,y,8.36,1.84,5.63,.23,steel)
            for j in range(4):
                v=y-2+j*1.33
                rod((s*11.21,v,9.39),(s*12.34,v,9.39),.47,chalk,8)
    for y in (-63,-36):
        circle(0,y,9.04,8,.245,chalk)
        circle(0,y,9.04,5.5,.191,sand)
        stripe(-1.1,y,9.05,1.1,y,.46,chalk)
    for y in (-77.6,-49.5,-22):stripe(-10.47,y,9.04,10.47,y,.19,chalk)
    for j in range(12):
        y=-77+j*4.6
        stripe(0,y,9.038,0,y+1,.18,sand)

if __name__=='__main__':
    shell()
    terraces()
    spars()
    apron()
    davits()
    print('animated triangles',sum(len(f)-2 for p in parts for f in p[-2]))
    bake(base)
    finish((14.77,8,10))
