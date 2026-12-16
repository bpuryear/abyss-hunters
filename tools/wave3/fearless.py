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
    box(x,y-4.62,11.1,2.74,2.93,.16,'a5a28c',.28)
    box(x,y+7.24,8.39,3.48,.26,1.85,pine,dy=.31)
    for i in range(-4,5):box(x+i*.357,y+7.39,8.44,.096,.078,1.76,soot,dy=.3)
    for s in sides:
        u=x+s*1.88
        box(u,y+.17,8.39,.35,13.56,1.27,pine)
        box(u,y+.17,9.66,.4,13.61,.095,'a49d7f')
        box(u+s*.19,y+.17,9.12,.089,13.46,.15,black)
        for i in range(12):
            v=y-2.2+.79*i
            add([(u-s*.242,v+d,z) for d,z in [(-.052,8.39),(.052,8.39),
                 (.052,9.65),(-.052,9.65)]][::-s],shade)
            for b in (-.052,.052):
                add([(u-s*k,v+b,z) for k,z in [(.175,8.39),(.242,8.39),
                     (.242,9.65),(.175,9.65)]][::s if b>0 else -s],steel)
        for i in range(-1,2):
            box(x+s*1.29,y-4.62+i*.93,10.32,.056,.09,.78,pine)
            box(x+i*.94,y-4.62+s*1.39,10.32,.09,.049,.78,pine)
        for j in (-5.6,-1,2.1,5.6):
            rod((u+s*.26,y+j,9.71),(u+s*.32,y+j-.27,8.49),.147,ink,6)
        for j in (-2.11,5.15):
            rod((u,y+j,9.72),(x,y+j,12.22),.076,'dfba7a',6)
    for j in (-2.11,5.15):
        box(x,y+j,12.12,.42,.36,.53,orange,.06)
        post(x,y+j,12.65,.077,4.01,black,5)
    for j in range(9):stripe(x-1.51,y-2+j,8.405,x+1.51,y-2+j,.081,deck)
    for j in range(3):
        for i in range(14):
            add([(x+r*cos(a*pi/7),y+.6+r*sin(a*pi/7),8.42)
                 for a,b in [(i,0),(i,1),(i+1,1),(i+1,0)]
                 for r in [.23+.136*j+.118*b]],sand)
    # A locker, life ring and weathered cleats put the empty well in scale.
    box(x+.71,y+3.14,8.405,1.08,1.41,.84,'886449',.06)
    for j in (-.39,.39):box(x+.71+j,y+3.14,8.41,.078,1.45,.86,sand)
    if x>0 and y>0:
        # Bundled canvas beside the locker, held down by two webbing straps.
        for i in range(3):
            a=x-.79+.55*(i%2)+.27*(i//2)
            z=8.68+.48*(i//2)
            rod((a,y+1.84,z),(a,y+4.12,z),.275,'74745c',9)
            for b in (2.17,3.71):
                rod((a,y+b,z),(a,y+b+.105,z),.289,sand,9)
        box(x+.71,y+3.14,9.25,1.13,1.46,.095,'b58f67')
        for j in (-.39,.39):box(x+.71+j,y+3.14,9.34,.078,1.46,.028,soot)
        for j in (-5.64,-3.6):
            post(x+1.21,y+j,11.26,.041,.17,steel,5)
        rod((x+1.21,y-5.64,11.43),(x+1.21,y-3.6,11.43),.038,ash)
        # Gate stays and a contrasting lip.
        box(x,y+7.55,10.24,3.52,.29,.068,'a29972')
        for s in sides:
            rod((x+s*1.68,y+5.96,9.71),(x+s*1.68,y+7.5,10.05),.042,black)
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

def boat_deck():
    box(0,0,9,17.8,40,5.77,steel,.44,deck)
    box(0,0,14.67,18.07,40.27,.23,pale,.55,deck)
    for s in sides:
        def panel(y,z,w,h,c,offset=.03,lean=0):
            add([(s*(8.9+offset),y+a,z+b) for a,b in
                 [(0,0),(w,0),(w+lean,h),(lean,h)]][::s],c)
        # Plate joints, rubbed skirting and streaks under the scuppers.
        panel(-19.5,9,39,.28,shade)
        panel(-19.5,11.85,39,.037,shade)
        for i in range(11):
            y=-19+i*3.73
            panel(y,9,.024,5.63,'74878e')
            panel(y+.08,14.35,.32,.18,deck)
            panel(y+.12,13.46,.14,.89,'8a8a7f',.04)
            panel(y+.19,13.15+.17*(i%6),.043,1.2-.17*(i%6),rust,.053)
        for y in (-16,-8.5,7.6,16.8):
            box(s*8.97,y,9.13,.19,1.13,2.18,deck)
            box(s*9.08,y,9.19,.13,1.01,2.05,pale)
            rod((s*9.13,y,10.67),(s*9.19,y,10.67),.21,glass,8)
            box(s*9.17,y+.27,10.1,.1,.31,.062,black)
            box(s*9.08,y,11.32,.47,1.44,.083,ash)
            for h in (9.55,10.91):box(s*9.16,y-.46,h,.09,.23,.11,shade)
        for y,z,w in [(-17,12.29,3.9),(-11.3,9.77,2.57),(-5,12.5,2.8),(11,9.78,2.26)]:
            box(s*8.97,y,z,.22,w,1.46,deck)
            for j in range(5):box(s*9.11,y,z+.12+j*.28,.15,w-.13,.1,ash)
        for y in (-13,-7,4.2,12.9,17.8):
            for j in (-.46,.46):
                panel(y+j-.28,12.52,.56,.48,glass)
                box(s*9,y+j,13,.24,.72,.078,pale)
        # Open tread companionway with two continuous handrails.
        for i in range(19):
            box(s*9.71,-2.56+i*.275,9.24+i*.295,1.11,.32,.078,ash,top=steel)
        box(s*9.65,3.22,14.7,1.51,1.33,.2,ash,top=deck)
        for x in (9.18,10.24):
            box(s*x,-2.83,9,.108,.29,5.82,'75858c',dy=5.43)
            rod((s*x,-2.83,10.05),(s*x,2.6,15.83),.052,pale)
            for i in range(5):
                post(s*x,-2.83+1.3575*i,9+i*1.445,.043,1.05,pale,4)
        rail((s*10.24,2.6,14.9),(s*10.24,3.85,14.9))
        rail((s*10.24,3.85,14.9),(s*8.71,3.85,14.9))
        # Forward escape ladder with yellow grip ends.
        for y in (14.6,15.2):
            box(s*9.28,y,9,.09,.072,5.9,deck)
            box(s*9.28,y,14.9,.09,.072,.92,gold)
            for z in (9.5,11.9,14.61):box(s*9.07,y,z,.45,.08,.11,ash)
        for i in range(19):
            box(s*9.28,14.9,9.27+.3*i,.064,.62,.055,pale)
        for a,b in [(-19,2.6),(3.85,14.44),(15.36,16.98)]:
            rail((s*8.71,a,14.9),(s*8.71,b,14.9))
        # Twin mains run high above the door and turn down at unequal heights.
        for i,c in enumerate((pale,shade)):
            z=14.08-.31*i
            y=9.65-.37*i
            rod((s*9.1,3.39,z),(s*9.1,y,z),.101,c,6)
            post(s*9.1,y,9,.101,z-9,c,6)
            for j in (4.88,6.81,8.59):
                box(s*9.08,j,z-.13,.33,.094,.26,deck)
            for h in (9.67,11.76,13.11):post(s*9.1,y,h,.131,.11,ash,6)
        panel(7.02,11.48,1.16,.34,black)
        for i in range(4):panel(7.05+i*.27,11.48,.13,.34,gold,.06,.14)
        for y in (-5.85,5.89,13.15):
            stripe(s*11.99,y-1.1,9.026,s*11.99,y+1.1,.26,black)
            for i in range(6):
                stripe(s*11.87,y-1+i*.35,9.041,s*12.11,y-.84+i*.35,.13,gold)

def spars():
    boat_deck()
    house(-13,17,14.9,12,3.1)
    house(4,20,18,9,3)
    for s in sides:
        x=s*4.43
        box(x,-12.1,17.8,3.69,5.3,9.34,fog,.91,dy=-.69,t=.83)
        box(x,-12.79,27.14,3.13,4.49,.57,pale,.78,soot)
        for j in sides:post(x,-12.79+j,27.71,.85,.29,black,12)
        for j in range(4):box(x+s*1.57,-12.6,24+.38*j,.24,2.34,.17,deck)
        for j in range(6):
            if j==3:continue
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
