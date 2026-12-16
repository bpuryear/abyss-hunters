"""F304 Narvik. Oslo-class silhouette study, nominal 1987.
See docs/NORWEGIAN_PAIR.md for the undated starboard view. Scale, mast,
deck layout and paint are artistic estimates. Local axes in metres, bow +Y.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

fog='b0b9bd'
sea='455865'
coal='26343c'
linen='e5e1cd'
bronze='ac8054'

def shell():
    begin('narvik',96.6)
    prev=None
    for y,w,m,h in [(-48.3,2.9,1.8,3.35),(-47.4,3.57,2.52,3.35),
            (-44,4,3.22,3.35),(-39,4.52,4,3.37),(-33,4.98,4.69,3.4),
            (-26,5.32,5.18,3.43),(-20,5.46,5.39,3.45),(-10,5.5,5.5,3.45),
            (0,5.5,5.5,3.45),(10,5.49,5.44,3.46),(17,5.4,5.15,3.56),
            (23,5.17,4.69,3.85),(29,4.69,3.96,4.33),(33,4.18,3.25,4.74),
            (37,3.52,2.53,5.18),(40,2.84,1.91,5.55),(43,1.98,1.22,5.93),
            (46,.96,.54,6.31),(48.3,.045,.024,6.6)]:
        r=max(0,y/48.3)**5*3.42
        aft=max(0,-y/48.3)**11
        d=3.5-aft*2.74-r*.31
        half=[(w,y,h),(w,y,h-.14),(m,y-r,.54),(m*.997,y-r,.23),
              (m*.97,y-r,-.46),(m*.89,y-r+aft*3,-d*.72),
              (m*.71,y-r+aft*4,-d*.93),(m*.39,y-r+aft*5,-d)]
        q=half+[(-x,l,z) for x,l,z in half[::-1]]
        if prev:
            tones=[pale,'99a9b2',shade,coal,'a34e3a',red,'703831']
            join(prev,q,[sea]+tones+['583330']+tones[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,h),.85)
                def face(a,b,e=.035):
                    p=V(prev[1]).lerp(V(prev[2]),b)
                    x,l,z=p.lerp(V(q[1]).lerp(V(q[2]),b),a)
                    return (s*(x+e),l,z)
                def mark(a,b,c,d,color,e=.035):
                    add([face(a,b,e),face(a,b+d,e),face(a+c,b+d,e),face(a+c,b,e)][::s],color)
                for i in range(3):
                    a=i*.31+random.uniform(.04,.27)
                    mark(a,.028,.041,.046,deck)
                    mark(a+.01,.074,.016,random.uniform(.06,.23),'8e8e89')
                    mark(a+.013,.074,.006,.066,'8a7263',.047)
                if -45<y<-26:
                    for a in (.21,.68):
                        mark(a,.134,.094,.135,shade)
                        mark(a+.011,.15,.072,.103,coal,.054)
                if y==43:
                    mark(.1,.21,.49,.21,shade,.065)
                    mark(.16,.236,.37,.158,black,.09)
                    for j in range(3):
                        mark(.19+j*.092,.42,.046,.36-j*.062,rust,.073)
                if y in (33,37):
                    # Stroke lettering, painted along the flared plating.
                    glyphs=['F3','04'] if s==1 else ['04','F3']
                    paths={'F':[(0,1),(0,0),(1,0),None,(0,.45),(.77,.45)],
                           '3':[(0,.12),(.19,0),(.81,0),(1,.12),(1,.37),(.81,.47),(.38,.47),None,
                                (.81,.47),(1,.57),(1,.88),(.81,1),(.19,1),(0,.88)],
                           '0':[(0,.13),(.19,0),(.81,0),(1,.13),(1,.87),(.81,1),(.19,1),(0,.87),(0,.13)],
                           '4':[(.79,1),(.79,0),(0,.68),(1,.68)]}
                    for i,ch in enumerate(glyphs[y==37]):
                        p=None
                        for point in paths[ch]:
                            if point is None:
                                p=None
                                continue
                            a,b=point
                            t=V(((.5+s*((i-.5)*.5+a*.32-.16))*4,b*1.67))
                            if p is not None:
                                v=(t-p).normalized()*.064
                                n=V((-v.y,v.x))
                                add([face(x/4,.219+z/4,.073) for x,z in
                                     (p-v+n,t+v+n,t+v-n,p-v-n)],'192430')
                            p=t
        else:add(q[::-1],steel)
        prev=q
    add(prev,fog)
    rail((-2.84,-48.29,3.35),(2.84,-48.29,3.35))

def buoy(x,y,z):
    def pt(i):
        return (x,y+.313*cos(i*pi/8),z+.313*sin(i*pi/8))
    for i in range(16):
        rod(pt(i),pt(i+1),.087,white if i%4==0 else orange,5)

def cabin(a,b,w,z,h):
    y=(a+b)*.5
    box(0,y,z,w,b-a,h,fog,.52)
    box(0,y,z+h,w+.34,b-a+.36,.17,pale,.55,sea)
    for s in sides:
        x=s*w*.5
        for j in range(int((b-a-1)/1.46)):
            u=a+1.36+j*1.46
            if j%5==0:
                box(x,u,z+.13,.145,.92,2.02,shade)
                box(x+.086*s,u,z+.21,.109,.8,1.86,pale)
                box(x+.15*s,u,z+1.55,.05,.45,.34,glass)
                box(x+.17*s,u-.22,z+1,.07,.24,.062,coal)
                for k in range(3):
                    box(x+.165*s,u+.39,z+.38+.69*k,.093,.13,.16,steel)
            elif j%5==2:
                box(x,u,z+.69,.16,1.19,1.38,shade)
                for k in range(7):
                    box(x+.092*s,u,z+.78+k*.18,.13,1.12,.063,ash)
            else:
                rod((x,u,z+1.68),(x+.096*s,u,z+1.68),.236,steel,10)
                rod((x+.096*s,u,z+1.68),(x+.124*s,u,z+1.68),.178,ink,10)
        rod((x+.2*s,a+.61,z+.82),(x+.2*s,b-.61,z+.82),.04,steel)
        for i in range(ceil((b-a)/2)):
            u=a+.61+i*(b-a-1.22)/(ceil((b-a)/2)-1)
            rod((x,u,z+.82),(x+.2*s,u,z+.82),.04,shade)

def bridge():
    cabin(-19,18.9,7.52,3.44,2.49)
    cabin(1.2,17.6,6.48,6.1,2.44)
    box(0,13.73,8.71,7.05,6.41,1.14,ash,1.22)
    box(0,13.73,9.85,7.08,6.44,.96,'183646',1.23,dy=.21,t=1.031)
    box(0,13.94,10.81,7.83,7.13,.23,pale,1.37,sea)
    for i in range(-3,4):
        x=i*.647
        box(x,16.97,9.84,.091,.12,.99,fog,dy=.3)
        box(x,10.5,9.84,.091,.12,.99,fog,dy=.11)
    for s in sides:
        for j in range(5):
            box(s*3.59,11.74+j*.99,9.84,.19,.114,.99,fog,dy=.21)
        box(s*2.975,16.38,9.84,.19,.15,.99,fog,dy=.28)
        box(s*4.12,12.93,8.49,1.97,4.76,.24,pale,.33,deck)
        box(s*4.12,15.19,8.73,1.86,.22,1.16,fog)
        box(s*5,13.59,8.73,.21,3.4,1.16,fog)
        box(s*5,14.87,9.89,.26,.55,.19,'168063' if s>0 else 'be3428')
        rail((s*5,10.7,8.73),(s*5,11.86,8.73))
        for y in (11.5,14.3):
            rod((s*3.15,y,6.54),(s*4.91,y,8.58),.113,steel)
        buoy(s*5.17,13.82,9.28)
        rail((s*3.74,15.54,6.1),(s*3.74,18.48,6.1))
        rail((s*3.74,-18.39,6.1),(s*3.74,-10,6.1))
        post(s*3.41,13.46,11.04,.072,4.42,ash,5,.35)
        for i in range(4):
            y=1.66+i*1.39
            box(s*4.38,y,5.67,1.34,.88,.33,shade)
            rod((s*3.65,y,6.22),(s*5.13,y,6.22),.436,linen,12)
            for x in (3.89,4.77):
                rod((s*x,y,6.22),(s*(x+.085),y,6.22),.452,steel,12)
        buoy(s*4.01,.31,4.81)
    rail((-3.24,18.86,6.1),(3.24,18.86,6.1))
    box(0,13.64,11.04,4.99,4.33,1.63,steel,.59,dy=-.27)
    box(0,13.37,12.67,5.45,4.8,.24,pale,.69,sea)
    for s in sides:
        rail((s*2.58,11.76,12.91),(s*2.58,14.98,12.91))
        post(s*1.51,14.72,12.91,.15,.84,shade)
        rod((s*1.51,14.4,13.76),(s*1.51,15.15,13.76),.31,fog,10,1.23)
        rod((s*1.51,15.15,13.76),(s*1.51,15.22,13.76),.34,linen,10)

def davit(s):
    x=4.39*s
    for y in (-7.4,-2.6):
        # Open cantilever below the suspended cutter. Leave a clear gap
        # under the keel even when the davit is inboard.
        box(s*3.63,y,6.1,1.81,.37,.15,coal)
        box(s*3.73,y,6.25,1.72,.26,.11,bronze)
        rod((s*3.78,y,5.54),(s*4.44,y,6.11),.079,steel,6)
        box(s*2.91,y,6.1,.46,.54,4.36,fog)
        rod((s*2.91,y,8.49),(s*3.98,y,10.34),.12,steel)
        box(s*3.49,y,10.22,2.07,.51,.45,ash)
        box(s*4.49,y,10.18,.16,.59,.54,coal)
    with moving('Cutter '+('starboard' if s>0 else 'port'),(x,-5,7),'tx',s*1.96,12 if s>0 else 6):
        for y in (-7.4,-2.6):
            box(s*3.54,y,10.29,2.56,.28,.29,pale)
            box(x,y,9.98,.34,.34,.39,bronze)
            post(x,y,8.89,.041,1.17,coal)
            for a in sides:
                rod((x,y,8.89),(x+a*.72,y,7.65),.043,coal)
        prev=None
        for y,w in [(-8.65,.61),(-7.4,.88),(-5,1),(-2.6,.83),(-1.9,.52),(-1.31,.035)]:
            half=[(w,y,7.68),(w,y,7.49),(.77*w,y-.17,6.94),(.4*w,y-.25,6.74)]
            q=[(x+a,b,c) for a,b,c in half]+[(x-a,b,c) for a,b,c in half[::-1]]
            if prev:join(prev,q,[sea,coal,white,steel,coal,steel,white,coal])
            else:add(q[::-1],ash)
            prev=q
        add(prev,ash)
        for j in range(6):
            box(x,-7.75+j,7.69,1.49,.28,.09,bronze)
        box(x,-4.94,7.69,1.59,2.94,.34,linen,.24)
        box(x,-4.94,8.03,1.54,2.89,.59,glass,.24,dy=-.16)
        box(x,-5.1,8.62,1.68,3,.13,orange,.26)
        for a in sides:
            for j in range(4):
                box(x+a*.77,-6.09+j*.75,8.03,.082,.082,.59,linen,dy=-.16)
            for y in (-6.27,-4.8,-3.44):
                rod((x+a*.97,y,7.69),(x+a*.95,y-.14,7.09),.115,linen,7)
        # Roof rim, grab rails and a recessed roof hatch.
        box(x,-5.1,8.75,.77,.86,.047,coal,.11)
        box(x,-5.1,8.797,.67,.76,.043,orange,.09)
        for a in sides:
            u=x+a*.62
            for y in (-6.2,-5.1,-4):
                post(u,y,8.75,.027,.112,linen,5)
            rod((u,-6.2,8.86),(u,-4,8.86),.029,linen,5)
        for i in range(3):circle(x,-7.06,7.81,.19+i*.085,.073,linen)

def spars():
    box(0,-5,6.1,4.59,8.77,2.07,steel,.57,deck)
    box(0,-5,8.17,3.64,5.26,4.78,ash,1.37,dy=-.84,t=.88)
    box(0,-5.84,12.95,3.21,4.63,1.17,coal,1.2,dy=-.18)
    for s in sides:
        post(s*.69,-6,14.1,.55,.32,black,12)
        for j in range(6):box(s*2.31,-5,6.42+j*.24,.06,4.51,.136,deck)
    for y,z,h,w in [(7,8.71,17,4.38),(-16,8.71,9,3)]:
        top=(0,y-1.21,z+h)
        rod((0,y,z),top,.41,coal,8,.34)
        for s in sides:
            rod((s*2.38,y+.43,z),(0,y-.72,z+h*.6),.197,steel,6,.47)
            rod((s*3,y+1.4,z),top,.029,coal,4)
        for k,a in ((.38,1),(.71,.76),(.91,.51)):
            b=y-1.21*k
            l=z+h*k
            box(0,b,l,2*w*a,.45,.17,coal)
            box(0,b,l+.17,2*w*a,.45,.065,fog)
            for s in sides:
                rod((0,b,l-1.34),(s*w*a,b,l),.061,coal)
                post(s*w*a,b,l,.052,.94,shade)
                rod((s*w*a,b,l),(s*2.12,y,z),.026,black,3)
        post(0,y-1.21,z+h,.064,1.27,pale)
    x,y,z=0,5.9,23.61
    post(x,y,z-2,.12,2.32,coal)
    with moving('Norwegian ensign',(x,y,z),'z',18,3):
        def cloth(u,v):
            return (.046+u*.047,y-u*.112,z-v*.111-u*.014+.101*sin(u*.63))
        for u in range(26):
            for a,b in [(0,6),(6,7),(7,9),(9,10),(10,16)]:
                c='123661' if a==7 or u in (7,8) else white if a in (6,9) or u in (6,9) else 'bf2435'
                if u>=18 and a in (6,9):continue
                def limits(i):
                    d=max(0,i-18)*.73
                    return (a,b-d) if a==0 else (a+d,b) if a==10 else (a,b)
                p,q=limits(u)
                r,t=limits(u+1)
                quad=[cloth(u,p),cloth(u,q),cloth(u+1,t),cloth(u+1,r)]
                add(quad,c)
                add(quad[::-1],c)

def deckwork():
    cabin(-23,-10,5.42,6.1,2.44)
    cabin(-29,-19,6,3.43,2.49)
    for s in sides:
        for i in range(12):
            box(s*3.63,-26+i*.241,3.49+.216*i,.89,.28,.15,ash)
        for x in (3.23,4.03):
            for h in (0,.88):
                rod((s*x,-26,3.54+h),(s*x,-23.19,6.1+h),.057,steel)
            for y,z in [(-26,3.54),(-23.19,6.1)]:post(s*x,y,z,.047,.91,pale)
        for y,z,x in [(-43,3.35,2.79),(-36,3.38,3.55),(34,4.8,2.81),(40,5.46,1.33)]:
            box(s*x,y,z-.09,.78,1.48,.28,shade)
            for j in (-.41,.41):
                post(s*x,y+j,z+.16,.215,.52,black)
                post(s*x,y+j,z+.68,.27,.084,steel)
        rod((0,23,4.96),(s*4.61,21,4.78),.086,pale)
        for i in range(6):
            box(s*(.39+i*.768),22.83-i*.33,3.56,.79,.41,1.41-.035*i,steel)
        for y in (-38,-34):
            box(s*2.47,y,3.36,1.51,2.35,.68,ash,.24)
            box(s*2.47,y,4.04,1.62,2.41,.14,pale,.27,deck)
        buoy(s*3.33,-34,3.83)
    for y,z in ((27,3.96),(-32,3.39),(-41,3.33)):
        box(0,y,z,3.21,3.45,1.26,fog,.49,t=.87)
        box(0,y,z+1.26,2.94,3.12,.17,pale,.51,sea)
        for i in range(-2,3):box(.49*i,y,z+1.43,.14,2.63,.07,steel)
    for y,z in [(-45,3.34),(37,5.01)]:
        post(0,y,z,.71,1.04,shade,12)
        post(0,y,z+1.04,.78,.14,pale,12)
        for i in range(4):circle(0,y,z+1.19,.21+i*.117,.103,bronze)
    post(0,46.29,6.29,.067,2.22,steel)
    post(0,-47.29,3.33,.084,5.36,ash,5,.56)

if __name__=='__main__':
    shell()
    bridge()
    deckwork()
    spars()
    for s in sides:davit(s)
    finish((4.4,-5,8))
