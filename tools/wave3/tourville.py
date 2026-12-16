"""Tourville D610, nominal 1987. Stylised exterior with imagined deck work."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='acbbc2'
chalk='ced8da'
coal='182431'
ocean='3d5363'
ochre='ffb328'
dusk='b16329'
Z=5.1

def lifeline(start,end):
    # Continuous runs share the end stanchion at each frame.
    a,b=V(start),V(end)
    n=ceil((b-a).length/3.3)
    for i in range(n):
        p=a.lerp(b,i/n)
        add([p+V((0,j,k)) for j,k in [(-.05,0),(.05,0),(.05,.93),(-.05,.93)]][::1 if a.x>0 else -1],ash)
    for z in (.45,.93):
        rod(a+V((0,0,z)),b+V((0,0,z)),.045,pale,3)

def shell():
    last=None
    for y,w,m,z in [
        (-76.375,5.05,3.88,Z),(-73,5.75,4.73,Z),(-66,6.26,5.58,Z),
        (-57,6.79,6.39,Z),(-46,7.26,7.04,Z),(-34,7.71,7.62,Z),
        (-20,7.9,7.9,Z),(2,7.9,7.9,Z),(19,7.9,7.83,Z),
        (31,7.7,7.4,Z),(40,7.24,6.61,5.28),(45,6.85,5.95,5.61),
        (56,5.55,4.03,6.54),(63,4.11,2.71,7.26),(69,2.7,1.51,7.92),
        (74,1.03,.49,8.5),(76.375,.037,.018,8.83)]:
        stern=max(-y/76.375,0)**9
        rake=5.76*max(y/76.375,0)**4
        a=y-rake+stern*.97
        d=5.61-stern*4.38-rake*.51
        f=[(w,y,z),(w,y-rake*.03,z-.19),(m,a,.68),(m*.995,a,.34),
           (.983*m,a,-.52),(.94*m,a+.76*stern,-.58*d),
           (.78*m,a+2*stern,-.86*d),(.43*m,a+3*stern,-d)]
        q=f+[(-x,u,h) for x,u,h in f[::-1]]
        if last:
            tones=[chalk,'98abb5',shade,coal,'aa503c',red,'6a3633']
            join(last,q,[ocean]+tones+['522d2e']+tones[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                if y<=-46:rod(p,(s*w,y,z),.11,pale,4)
                else:lifeline(p,(s*w,y,z))
                def paint(poly,c,e=.045):
                    def at(i,j):
                        def edge(k):return V(last[k]).lerp(V(q[k]),i)
                        x,u,h=edge(1).lerp(edge(2),j)
                        return (s*(x+e),u,h)
                    add([at(i,j) for i,j in poly][::s],c)
                n=ceil((y-last[0][1])/3)
                for j in range(n):
                    t=(j+.47)/n
                    paint([(t,.01),(t,.078),(t+.12/n,.078),(t+.12/n,.01)],deck)
                    paint([(t,.077),(t+.034/n,random.uniform(.16,.43)),(t+.075/n,.077)],'8c8981')
                    if y<=-46:
                        paint([(t-.18/n,.16),(t-.18/n,.47),(t+.29/n,.47),(t+.29/n,.16)],coal)
                        paint([(t-.18/n,.31),(t-.18/n,.34),(t+.29/n,.34),(t+.29/n,.31)],steel,.07)
                if y==74:
                    for r,c in [(.184,shade),(.135,ink)]:
                        paint([(.46+r*cos(i*pi/6),.23-.6*r*sin(i*pi/6)) for i in range(12)],c,.14-r*.51)
                if y==56:letters(s,paint)
        else:add(q[::-1],steel)
        last=q
    add(q,mist)

def letters(s,paint):
    paths=[[(0,0),(0,10),(3.64,10),(5.5,8.41),(5.5,1.59),(3.64,0),(0,0)],
           [(5.5,1),(4.4,0),(1.18,0),(0,1.16),(0,8.79),(1.18,10),
            (4.31,10),(5.5,8.9),(5.5,5.9),(4.31,4.8),(0,4.8)],
           [(1.3,1.97),(3.31,0),(3.31,10)],
           [(0,1.25),(1.2,0),(4.31,0),(5.5,1.25),(5.5,8.75),
            (4.31,10),(1.2,10),(0,8.75),(0,1.25)]]
    for j,path in enumerate(paths):
        for i,(a,b) in enumerate(zip(path,path[1:])):
            a,b=V(a),V(b)
            d=(b-a).normalized()
            n=V((-d.y,d.x))*.61
            paint([(.5+s*((j-1.5)*8.1+x-2.75)*.025,.154+h*.051)
                   for x,h in (a-d*.38+n,b+d*.38+n,b+d*.38-n,a-d*.38-n)][::s],coal,.105+i*.002)

def driver(x,y,z):
    # Navy coveralls, reflective vest, visor and ear protection under a deck helmet.
    suit='294767'
    signal='fc5021'
    tape='fff2b5'
    def profile(rows):
        last=None
        for h,u,w,d,c in rows:
            q=ring(x,y+u,z+h,w,d,min(w,d)*.21)
            if last:join(last,q,c)
            else:add(q[::-1],c)
            last=q
        add(last,c)
    profile([(1.23,.20,.36,.29,suit),(1.39,.21,.39,.32,suit),
             (1.53,.23,.38,.32,signal),(1.58,.24,.39,.33,tape),
             (1.78,.27,.47,.32,signal),(1.87,.28,.27,.21,signal)])
    profile([(1.85,.3,.15,.14,suit),(1.93,.34,.17,.21,'b57652'),
             (2.01,.33,.22,.24,'d29569'),(2.08,.33,.24,.27,ink),
             (2.10,.34,.28,.36,white),(2.16,.30,.27,.28,white),
             (2.2,.30,.16,.17,chalk)])
    for s in sides:
        def p(a,u,h):return (x+s*a,y+u,z+h)
        rod(p(.098,.30,2.035),p(.149,.30,2.035),.069,coal,7)
        rod(p(.149,.30,2.035),p(.156,.30,2.035),.049,ochre,7)
        rod(p(.132,.397,1.58),p(.134,.415,1.79),.033,tape,4)
        rod(p(.134,.415,1.79),p(.123,.31,1.86),.033,tape,4)
        rod(p(.196,.265,1.77),p(.284,.46,1.54),.104,suit,7,.8)
        rod(p(.28,.42,1.54),p(.221,.735,1.665),.086,suit,7,.68)
        rod(p(.224,.711,1.658),p(.213,.854,1.72),.064,'ead0a1',7,.86)
        rod(p(.10,.19,1.326),p(.159,.675,1.35),.114,suit,7,.82)
        rod(p(.159,.62,1.36),p(.16,.82,1.085),.092,suit,7,.81)
        rod(p(.16,.75,1.1),p(.16,1.02,1.089),.097,black,6,.81)

def tractor():
    # A low-profile deck tug returns from the landing circle with a tarp-covered cart.
    y=-63
    z=Z
    with moving('Tracteur et remorque',(0,y,z),'ty',9,12):
        box(0,y,z+.29,1.28,3.41,.51,dusk,.16)
        box(0,y,z+.82,2.16,3.74,.19,ochre,.14)
        box(0,y-.98,z+1,1.88,1.55,.47,ochre,.09)
        box(0,y-.98,z+1.47,1.7,1.42,.058,white)
        box(0,y+1.51,z+1,2.04,.42,.59,ochre,.12)
        for s in sides:
            box(0,y+s*1.88,z+.41,2,.22,.35,coal)
            for j in range(7):
                a=-.96+j*.268
                add([(x,y+s*2,z+h) for x,h in
                     [(a,.426),(a+.144,.426),(a+.249,.74),(a+.105,.74)]][:: -s],gold)
            box(s*.75,y+1.73,z+1.21,.28,.07,.22,white)
            box(s*.68,y-1.775,z+1.25,.42,.08,.13,'bf3930')
            for j in range(6):box(s*.95,y-1.54+.18*j,z+1.08,.05,.108,.28,deck)
            box(s*.97,y+.57,z+1,.14,1.56,.19,ochre)
            post(s*.93,y-.23,z+1,.059,1.38,deck,5)
            rod((s*.93,y+.93,z+1),(s*.93,y+1.18,z+2.38),.059,deck)
        box(0,y+.48,z+2.34,2.12,1.67,.11,white,.1)
        post(.75,y-.05,z+2.45,.123,.1,coal)
        post(.75,y-.05,z+2.55,.11,.18,'ff6727',8,.8)
        box(.23,y+.2,z+1,.7,.66,.22,coal,.12)
        box(.23,y-.067,z+1.21,.71,.17,.6,deck)
        rod((.23,y+1.37,z+1.23),(.23,y+.85,z+1.63),.06,coal)
        rod((.23,y+.85,z+1.63),(.23,y+.82,z+1.66),.24,black,9)
        driver(.23,y,z)
        # Drawbar and recessed timber bed.
        a=y-4.97
        for s in sides:rod((0,y-1.9,z+.54),(s*.68,a+1.01,z+.54),.091,ash)
        box(0,a,z+.39,1.18,2.9,.25,shade)
        box(0,a,z+.68,2.07,3,.22,ochre,top='b48456')
        box(0,a,z+.91,1.81,2.67,.57,'59766d',.22,t=.91)
        box(0,a,z+1.48,1.65,2.43,.17,'829989',.21,t=.81)
        for u in (-.85,0,.85):
            box(0,a+u,z+1.65,1.39,.096,.032,'f2d097')
            for s in sides:
                rod((s*.934,a+u,z+.85),(s*.85,a+u,z+1.48),.064,'f2d097',4)
                rod((s*.85,a+u,z+1.48),(s*.678,a+u,z+1.67),.064,'f2d097',4)
        bake(base,.55)
    for n,u in enumerate((y-1.18,y+1.18,y-4.97)):
        r=.392 if n<2 else .323
        with moving('Essieu '+str(n+1),(0,u,z+r),'ty',9,12,radius=r):
            for s in sides:
                for x,b,k,c,m in [(.68,1.03,1,coal,12),
                                   (1.03,1.07,.58,white,10),(1.07,1.11,.31,dusk,6)]:
                    rod((s*x,u,z+r),(s*b,u,z+r),r*k,c,m)
                rod((s*1.07,u+.42*r,z+r),(s*1.09,u+.42*r,z+r),.043,black,5)
            bake(base,.39)

def flight():
    for s in sides:
        stripe(s*5.25,-73,Z+.022,s*5.25,-46,.17,white)
        for i in range(13):
            u=-72+i*2
            stripe(s*5.25,u,Z+.035,s*5.67,u+.49,.19,ochre)
        stripe(s*1.38,-62.5,Z+.04,s*1.38,-59.5,.36,white)
        stripe(s*3.57,-53,Z+.03,s*3.57,-46,.14,gold)
    stripe(-1.42,-61,Z+.037,1.42,-61,.38,white)
    stripe(-5.25,-73,Z+.03,5.25,-73,.17,white)
    circle(0,-61,Z+.023,4.45,.29,white)
    circle(0,-61,Z+.026,4.18,.081,gold)
    for i in range(8):stripe(0,-72+3*i,Z+.021,0,-70.5+3*i,.12,white)
    box(0,-46,Z,11.87,1,6.09,mist,.24)
    for s in sides:
        x=s*2.41
        box(x,-46.55,Z,4.68,.19,5.43,deck)
        for j in range(13):
            add([(x+i,-46.71,Z+.12+j*.403+k) for i,k in [(-2.24,0),(2.24,0),(2.24,.36),(-2.24,.36)]],shade if j<6 else steel)
        for j in range(4):box(x-1.54+j*1.02,-46.73,Z+3.4,.76,.07,.24,glass)
        box(x,-46.69,Z+.12,4.46,.12,.17,gold)
        box(s*5.38,-46.62,Z+.14,.87,.24,2.08,pale)
        box(s*5.38,-46.75,Z+1.5,.51,.06,.39,glass)
        post(s*5.62,-46.42,Z+5.91,.129,.77,orange)
    box(0,-46.61,Z+5.54,10.39,.73,.27,pale)

def house(a,b,w,z,h,c=mist):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.19,c,.52)
    box(0,y,z+h-.19,w+.39,b-a+.39,.19,chalk,.65,ocean)
    for s in sides:
        x=s*w/2
        for j in range(int((b-a-1)/3)):
            u=a+2+j*3
            if j%4==0:
                box(x,u,z+.09,.11,1.24,2.23,shade)
                box(x+s*.071,u,z+.17,.09,1.04,2.02,pale)
                add([(x+s*.13,u+i,z+k) for i,k in
                     [(-.28,1.53),(.28,1.53),(.28,1.95),(-.28,1.95)]][::s],glass)
            else:
                def panel(v,t,l,d,col,e=.042):
                    add([(x+s*e,u+i,z+k) for i,k in
                        [(v,t),(v+l,t),(v+l,t+d),(v,t+d)]][::s],col)
                if j%4==2:
                    panel(-1.19,.64,2.38,1.41,deck)
                    for k in range(5):panel(-1.19,.8+k*.26,2.38,.09,ash,.062)
                else:
                    for r in sides:
                        panel(r*.59-.31,1.46,.62,.58,shade)
                        panel(r*.59-.24,1.52,.48,.45,ink,.065)

def bridge():
    house(8,37,11.64,Z,3.1,ash)
    house(15,34,9.49,8.2,2.87)
    house(16,24,8.1,11.07,4.6)
    box(0,29,11.07,12.86,8,1.21,mist,1.87)
    a=ring(0,29,12.28,12.86,8,1.87)
    b=ring(0,29,13.4,13.61,8.75,2)
    join(a,b,glass)
    for i in range(8):
        n=ceil((V(a[i])-V(a[i-1])).length/1.26)
        for j in range(n):
            def at(q):return V(q[i]).lerp(V(q[i-1]),j/n)
            rod(at(a),at(b),.078,chalk,4)
    box(0,29,13.4,14.11,9.23,.23,chalk,2.18,ocean)
    box(0,27.6,13.63,7.81,5.45,1.66,mist,.74,ocean)
    rail((-4.76,33.53,13.63),(4.76,33.53,13.63))
    for s in sides:
        for u in (27,29,31):rod((4.6*s,u,8.51),(6.38*s,u,11.13),.164,steel)
        post(s*5.93,29,13.63,.28,1.23,pale)
        post(s*5.93,29,14.86,.33,.23,'428679' if s==1 else orange)
        post(s*2.26,26,15.29,.82,1.42,ash,8)
        oval(s*2.26,26,17.14,.98,.98,.99,white,8)
        for u in (10,12,14,16,18):
            rod((s*6.11,u-.79,7.73),(s*6.11,u+.79,7.73),.484,white,7)
            for r in sides:
                v=u+r*.53
                add([(s*6.61,v+i,7.73+k) for i,k in [(-.08,-.29),(.08,-.29),(.08,.29),(-.08,.29)]][::s],shade)
    for y,z in ((40,5.17),(51,5.78)):
        post(0,y,z,2.44,.87,shade,12)
        box(0,y,z+.87,4.92,5.01,2.68,pale,.99,t=.76,dy=-.46)
        box(0,y-.46,z+3.55,3.84,3.86,.21,mist,.67,ocean)

def tower():
    house(-46,-20,11.76,Z,6.09,ash)
    house(-36,-23,9.11,11.19,3.14)
    house(-20,-9,9.54,Z,3.1)
    house(-9,8,6.22,Z,3.1)
    for s in sides:
        rail((s*6,-45,11.19),(s*6,-21,11.19))
        post(4.96*s,-22,11.19,.93,3.74,steel)
        oval(4.96*s,-22,15.42,1.11,1.11,1.11,chalk,8)
        post(s*4,-33,14.32,.091,6.64,steel,5)
        x=s*5.65
        for y in (-17.68,-11.29):
            post(x,y,Z,.23,6.64,mist)
            rod((x,y,11.63),(x+s*1.14,y,11.35),.21,ash)
            rod((x+s*1.14,y,11.35),(x+s*.82,y,8.01),.048,deck)
        box(x+s*.82,-14.48,6.55,1.26,6.52,1.17,steel,.54,t=1.31)
        box(x+s*.82,-14.48,7.72,1.77,8.64,.26,coal,.81,top='b3845e')
        box(x+s*.82,-13.29,7.98,1.54,3.51,.73,mist,.34)
        box(x+s*.82,-13.29,8.71,1.54,3.51,.49,glass,.34,t=.83)
        box(x+s*.82,-13.29,9.2,1.47,3.18,.14,white,.32)
    # Streamlined central tower. A dark cowl projects out over the passage.
    last=None
    for z,w,l,c in [(8.2,7.21,8.77,ash),(10,6.8,8.37,ash),(10.33,6.79,8.32,pale),
                    (19,4.92,6, mist),(19.23,5.05,6.14,pale),(23.27,4.16,4.91,mist),
                    (23.62,4.41,5.22,steel)]:
        q=[(w*.5*cos(i*pi/8),-3.5-(z-8)*.094+l*.5*sin(i*pi/8),z) for i in range(16)]
        if last:join(last,q,c)
        last=q
    add(q,deck)
    box(0,-8.04,17.33,3.63,3.88,3.58,steel,.78,t=1.31,dy=-1.75)
    box(0,-9.79,20.91,4.94,5.24,.56,black,.91,ink)
    for y,z,h,k in [(-5,23.62,38,1),(19,15.67,24.8,.61)]:
        post(0,y,z,.43*k,h-z,steel,7,.28)
        for s in sides:
            rod((s*1.66*k,y,z),(0,y,h-3*k),.15*k,shade,5)
            for j,r in enumerate([3.1,7.1,3.5]):
                u=z+(3+j*3.81)*k
                p=(s*k*r,y,u)
                rod((0,y,u),p,.18*k,steel,5,.56)
                rod((0,y,u-2.61*k),p,.107*k,pale,4)
                rod(p,(0,y,h),.036,deck,3)
                if j==1:
                    for i in range(1,5):
                        x=s*r*k*i/5
                        rod((x,y,u),(x,y,u-2.61*k*(1-i/5)),.078*k,pale,4)
                    for i in range(3):rod((s*(r-i)*k,y,u),(s*4,y+4,z-6),.036,deck,3)
        post(0,y,z+6.66*k,2.37*k,.26,ash,10)
        post(0,y,h,.26,.68,pale,6)
        box(0,y,h+.68,3.63*k,.96*k,.87*k,shade,top=pale)
        post(0,y,h+.68,.091,1.96,ash,5)
    rod((0,-5,37),(0,19,24),.037,deck,3)

def fittings():
    # Mooring bitts, capstan and paired cable runs up the sheer.
    post(0,60,6.44,1.24,.73,shade,10)
    post(0,60,7.17,.81,.83,coal,10)
    post(0,60,8,1.03,.19,steel,10)
    for s in sides:
        for x,y,z in [(3.91,57,6.65),(2.72,65,7.49),(3.86,-74.32,Z)]:
            box(s*x,y,z-.14,.83,1.68,.29,shade)
            for d in sides:post(s*x,y+d*.43,z+.15,.21,.61,coal,6)
        rod((s*.85,60,7.36),(s*1.39,70,8.26),.124,black,5)
        post(1.39*s,70,7.9,.33,.5,shade,6)
        for x,y,z in [(5.945,23.5,6.57),(5.99,-28,7.32)]:
            def point(i,r):return (x*s,y+r*cos(i*pi/6),z+r*sin(i*pi/6))
            for i in range(12):
                add([point(i,.34),point(i,.58),point(i+1,.58),point(i+1,.34)][::s],
                    white if i%3==0 else orange)

if __name__=='__main__':
    begin('tourville',152.75)
    for work in (shell,flight,tractor,bridge,tower,fittings):
        work()
    bake(base)
    finish((0,-61,6.24))
    print(sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
