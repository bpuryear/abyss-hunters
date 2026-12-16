"""Jeanne d'Arc R97, stylised 1987 exterior. +Y bow, metres.
An imagined utility helicopter and tow tractor share a rolling deck cycle.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

fog='afbfc5'
rim='ced8d9'
asphalt='414c55'
navy='305269'
saffron='ffb52f'
rescue='f05529'
blue='235284'
cream='e7dfc7'
height=10.2

def tow():
    y=-61
    z=height
    travel=14
    def rolling(label,p,r=None):
        return moving(label,p,'ty',travel,12,radius=r)
    with rolling('Tracteur et hélicoptère',(0,y,z)):
        # High visibility rescue livery on a dark blue monocoque.
        last=None
        for u,w,k,h in [(-4,.34,2.23,.44),(-3,.78,2.08,.88),(-1.96,1.14,1.99,1.18),
                        (1.79,1.14,1.99,1.18),(2.88,1.03,1.9,1.04),
                        (3.77,.77,1.61,.75),(4.23,.44,1.47,.41),(4.34,.17,1.43,.2)]:
            half=[(w*a,y+u,z+k+h*b) for a,b in [(.51,1),(.91,.79),(1,.46),(1,-.21),
                                                        (.98,-.36),(.84,-.73),(.48,-1)]]
            q=half+[(-x,l,d) for x,l,d in half[::-1]]
            if last:
                c=[navy,blue,navy,cream,navy,navy]
                if 1.79<u<4.23:
                    c=['416d83',glass,ink,cream,rescue,rescue]
                    for j in range(-3,4):rod(q[j-1],q[j],.042,navy,4)
                    rod(last[0],q[0],.04,navy,4)
                    rod(last[-1],q[-1],.04,navy,4)
                join(last,q,[navy if u<4.23 else rescue]+c+[black]+c[::-1])
            else:add(q[::-1],navy)
            last=q
        add(q,black)
        rod((0,y-3.55,z+2.29),(0,y-9.9,z+2.75),.51,navy,10,.45)
        box(0,y-9.64,z+2.63,.33,1.2,1.57,navy,.13,dy=-.69,t=.65)
        box(0,y-10.33,z+4.2,.23,.81,.22,rescue,dy=-.1)
        box(0,y-8.59,z+2.73,3.54,.63,.12,rescue,.21)
        for i,c in enumerate((rescue,white,rescue)):
            u=6.7+i*.4
            def p(t):return (0,y-t,z+2.29+.072*(t-3.55))
            rod(p(u),p(u+.4),.54-.044*(u-3.55),c,10,.96)
        rod((0,y-10,z+3.44),(.41,y-10,z+3.44),.135,steel)
        for j in range(3):
            a=tau*j/3+.3
            def tip(r):return (.4,y-10+r*cos(a),z+3.44+r*sin(a))
            rod(tip(0),tip(.99),.1,black,4)
            rod(tip(.99),tip(1.18),.1,saffron,4)
        post(0,y,z+3.08,.19,1.33,steel)
        post(0,y,z+4.32,.49,.27,black,10)
        for s in sides:
            oval(.55*s,y-.29,z+3.18,.52,2.12,.63,navy,7)
            rod((.55*s,y+1.1,z+3.39),(.55*s,y+1.53,z+3.39),.34,black,8)
            rod((.55*s,y-1.67,z+3.39),(.55*s,y-2.48,z+3.41),.31,shade,8)
            box(1.15*s,y-.1,z+1.32,.05,2.23,1.55,steel)
            box(1.18*s,y-.1,z+1.38,.05,2.11,1.43,navy)
            for u in (-1.58,-.59,.38,1.48):
                box(s*1.21,y+u,z+1.94,.06,.77,.66,ink)
                box(s*1.25,y+u,z+2,.04,.65,.54,'42738d')
            box(s*1.23,y-.1,z+1.45,.05,2.09,.23,rescue)
            box(s*1.24,y+.72,z+1.78,.06,.28,.06,cream)
            for r,c in [(.39,rescue),(.26,white),(.14,blue)]:
                x=1.12-r*.26
                rod((s*x,y-2.17,z+1.97),(s*(x+.06),y-2.17,z+1.97),r,c,12)
            for i in (0,1):
                # Folded blades in pairs, bound to a cradle above the boom.
                x=s*(.53+.52*i)
                rod((0,y,z+4.46),(x,y-.38,z+4.46),.097,steel)
                for a,b,c in [(.38,6.95,black),(6.95,7.31,saffron)]:
                    box(x,y-(a+b)*.5,z+4.4,.39,b-a,.104,c)
            rod((0,y-6,z+2.64),(s*1.22,y-6,z+4.33),.07,rescue)
            box(.65*s,y-6,z+4.32,1.3,.16,.08,rescue)
            rod((s*.73,y-1.48,z+1.56),(s*1.45,y-1.48,z+.38),.114,pale)
            rod((s*.91,y-.42,z+1.19),(s*1.45,y-1.48,z+.38),.074,steel)
        post(0,y+2.97,z+.32,.11,.69,steel)
        rod((0,y+2.97,z+.41),(0,y+6.57,z+.56),.115,saffron)
        # Low apron tug, open seat and striped rear bumper.
        a=y+8.1
        box(0,a,z+.29,1.5,3.25,.48,'d67821',.16)
        box(0,a,z+.77,2.21,3.43,.21,saffron,.18)
        box(0,a-.73,z+.98,1.85,1.76,.54,saffron,.16)
        for i in range(6):box(.934,a-1.31+i*.22,z+1.09,.055,.114,.33,black)
        for s in sides:
            box(s*.58,a+.46,z+.98,.69,.69,.24,black)
            box(s*.58,a+.16,z+1.22,.69,.13,.57,black,dy=-.13)
            box(s*.76,a+1.62,z+.98,.4,.17,.23,cream)
            post(s*.97,a-.09,z+.98,.049,1.37,steel)
        box(0,a-.09,z+2.35,2.19,1.07,.14,cream,.09)
        post(0,a-.09,z+2.49,.14,.19,rescue)
        box(0,a-1.65,z+.39,1.52,.11,.35,black)
        for i in range(5):
            x=-.73+.29*i
            add([(x,a-1.716,z+.39),(x+.15,a-1.716,z+.39),
                 (x+.28,a-1.716,z+.74),(x+.13,a-1.716,z+.74)],saffron)
        # Starboard driver leans into the wheel under the short canopy.
        x=.58
        box(x,a+.39,z+1.24,.42,.32,.59,'ff6027',dy=.075,t=1.14)
        box(x,a+.425,z+1.47,.471,.365,.079,'e7f193',dy=.01)
        post(x,a+.5,z+1.81,.148,.29,'bc7e5b',6)
        box(x,a+.62,z+1.94,.275,.1,.089,ink)
        post(x,a+.5,z+2.045,.195,.145,white,7,.76)
        box(x,a+.65,z+2.044,.31,.156,.042,white)
        rod((x,a+1.15,z+.98),(x,a+.941,z+1.61),.05,steel,4)
        rod((x,a+.947,z+1.58),(x,a+.93,z+1.63),.209,black,8)
        for side in sides:
            knee=(x+side*.124,a+.855,z+1.32)
            rod((x+side*.11,a+.39,z+1.31),knee,.114,navy,4)
            rod(knee,(x+side*.126,a+.997,z+1),.106,navy,4)
            elbow=(x+side*.284,a+.605,z+1.503)
            hand=(x+side*.182,a+.91,z+1.634)
            rod((x+side*.21,a+.449,z+1.739),elbow,.1,rescue,4)
            rod(elbow,hand,.083,navy,4)
            box(*hand,.118,.118,.103,cream)
        bake(base,.85)
    for label,u,x,r in [('Train principal',-1.48,1.7,.38),('Train avant',2.97,.272,.32),
                        ('Essieu arrière',6.99,.98,.36),('Essieu avant',9.21,.98,.36)]:
        with rolling(label,(0,y+u,z+r),r):
            for s in sides:
                def point(d):return (s*(x+d),y+u,z+r)
                rod(point(-.14),point(.14),r,black,10)
                rod(point(.14),point(.17),r*.64,steel,7)
                rod(point(.17),point(.2),r*.35,deck,5)
                box(s*(x+.18),y+u,z+r*1.4,.031,.081,r*.43,saffron)

def guard(a,b):
    a,b=V(a),V(b)
    n=ceil((b-a).length/4.8)
    for j in range(n):
        p=a.lerp(b,j/n)
        rod(p,p+V((0,0,.96)),.055,ash,3)
    for h in (.47,.96):
        delta=V((0,0,h))
        rod(a+delta,b+delta,.049,rim,3)

def hull_skin():
    last=None
    for y,w,m,z in [(-90.69,.24,.17,4.6),(-90,3.51,2.3,4.6),(-88,6.47,4.84,4.6),
        (-85,8.31,6.58,4.6),(-80,9.44,7.7,4.6),(-72,10.01,8.61,4.6),
        (-60,10.32,9.42,4.6),(-44,10.69,10.27,4.6),(-27,10.9,10.69,4.6),
        (-10,11,10.93,4.6),(10,11,10.98,4.6),(30,10.96,10.8,4.6),
        (44,10.6,10.24,4.6),(55,9.91,9.11,4.6),(64,8.86,7.37,4.6),
        (73,6.84,5.26,4.6),(80,4.63,3.21,4.6),(86,2.28,1.21,4.6),(90.69,.05,.03,4.6)]:
        bow=max(0,(y-34)/56.69)**2
        aft=max(0,-y/90.69)**11
        h=height+bow*2.46
        d=6.52-5.27*aft-3.88*bow
        u=y-6.8*bow+2.31*aft
        b=y if y<=-72 else y-3.4*bow
        half=[(w,b,z),(m,u,.88),(.99*m,u,.47),(.98*m,u,-.59),(.89*m,u+aft,-.62*d),
              (.71*m,u+2*aft,-.88*d),(.39*m,u+3*aft,-d)]
        q=half+[(-x,l,k) for x,l,k in half[::-1]]
        if last:
            tones=['95a8b2',shade,black,'ad5041',red,'73302e']
            join(last,q,[asphalt]+tones+['60292b']+tones[::-1])
            for s in sides:
                if y<=-72:guard((s*last[0][0],*last[0][1:]),(s*w,b,z))
        else:add(q[::-1],steel)
        last=q
        if y < -72:continue
        width=10.62 if y==-72 else 11.46 if y==-60 else 11.84 if -44<=y<=30 else w
        g=[(width,y,h),(width,y-.14*bow,h-.26),(w,b,z)]
        p=g+[(-x,l,k) for x,l,k in g[::-1]]
        if y==-72:
            add(p[::-1],ash)
            box(0,-72.09,4.6,9.1,.19,5.24,ink)
            for i in range(17):
                add([(x,-72.24,4.71+.29*i+h) for x,h in [(-4.4,0),(4.4,0),(4.4,.23),(-4.4,.23)]],shade)
            for s in sides:
                box(s*6.35,-72.12,4.6,1.31,.31,2.37,pale)
                for k in range(7):box(s*4.81,-72.19,4.61+k*.75,.44,.19,.36,gold if k%2 else black)
        else:
            join(prev,p,[asphalt,rim,ash,shade,ash,rim])
            for s in sides:
                a=prev[0]
                if y>10:guard((s*a[0],*a[1:]),(s*width,y,h))
                else:
                    rod((s*a[0],*a[1:]),(s*width,y,h),.107,rim,5)
                def paint(poly,c,o=.048):
                    def point(t,r):
                        x,l,k=V(prev[1]).lerp(V(prev[2]),r).lerp(V(p[1]).lerp(V(p[2]),r),t)
                        return (s*(x+o),l,k)
                    add([point(t,r) for t,r in poly][::s],c)
                def panel(l,r,b,t,c,o):
                    paint([(l,b),(l,t),(r,t),(r,b)],c,o)
                for j in range(5):
                    t=.081+.19*j
                    panel(t,t+.032,0,.047,shade,.041)
                    paint([(t,.047),(t+.011,random.uniform(.15,.44)),(t+.022,.047)],'918c81')
                if -44<=y<=10:
                    for r in (.19,.61):
                        panel(.013,.987,r,r+.31,deck,.079)
                        panel(.034,.966,r+.034,r+.26,ink,.098)
                        panel(.018,.981,r+.197,r+.212,steel,.115)
                    for j in range(11):
                        t=.053+j*.088
                        panel(t,t+.009,.18,.92,rim,.131)
                if y==86:
                    for r,c in ((.17,shade),(.132,ink)):
                        paint([(.54+r*cos(i*pi/6),.34+r*.69*sin(i*pi/6)) for i in range(12)],c,.16-r*.46)

        prev=p
    add(p,steel)

def lettering(paint,s,t,b,w,h):
    for j,path in enumerate([[(0,1),(0,0),(.83,0),(1,.14),(1,.34),(.83,.48),(0,.48),(.51,.48),(1,1)],
                             [(0,.9),(.16,1),(.83,1),(1,.87),(1,.13),(.83,0),(.16,0),(0,.13),(0,.42),(.16,.55),(1,.55)],
                             [(0,0),(1,0),(.29,1)]]):
        for i,(a,d) in enumerate(zip(path,path[1:])):
            v=(V(d)-V(a)).normalized()
            n=V((-v.y*.094,v.x*.062))
            paint([(t+s*(x-.5+(j-1)*1.43)*w,b+y*h) for x,y in
                   [V(a)-v*.044+n,V(d)+v*.044+n,V(d)+v*.044-n,V(a)-v*.044-n]],ink,.132+i*.002)

def landing():
    z=height+.035
    for s in sides:
        stripe(s*7.32,-52,z,s*7.32,6,.18,cream)
        stripe(s*5,-71,z,s*5,-53,.36,gold)
        for y in range(-64,9,6):
            x=11.12 if y<-60 else 11.52
            rod((s*x,y-1.54,z-.13),(s*x,y+1.54,z-.13),.41,white,5)
            for a in sides:
                u=y+a*.99
                stripe(s*(x-.39),u,z+.296,s*(x+.39),u,.14,shade)
        for y in (-52,6):stripe(0,y,z,s*7.32,y,.18,cream)
        for y in (-71,-53):stripe(0,y,z,s*5,y,.36,gold)
    stripe(0,-71,z,0,6,.22,cream)
    segments=['ab','acdeg','abcdg','abfg','bcdfg','bcdefg']
    for i,y in enumerate((1,-6,-20,-34,-41,-62)):
        circle(0,y,z+.014,4.06,.31,white)
        for k,(a,b,c,d) in zip('abcdefg',[(1,1,1,0),(1,0,1,-1),(-1,1,1,1),
                        (-1,-1,1,-1),(-1,0,-1,-1),(-1,1,-1,0),(-1,0,1,0)]):
            if k in segments[i]:stripe(a*.74,y+b*1.36,z+.031,c*.74,y+d*1.36,.32,white)

def tier(y,l,w,z,h,c=ash,k=1):
    box(0,y,z,w,l,h-.25,c,k)
    box(0,y,z+h-.25,w+.37,l+.37,.25,rim,k+.12,deck)

def windows(y,l,w,z,h,k):
    a=ring(0,y,z,w,l,k)
    b=ring(0,y,z+h,w+.49,l+.49,k+.16)
    join(a,b,glass)
    for j in range(8):
        n=ceil((V(a[j])-V(a[j-1])).length/1.32)
        for i in range(n):
            def at(q):return V(q[j]).lerp(V(q[j-1]),i/n)
            axis=(V(a[j])-V(a[j-1])).normalized()
            edge=axis.cross(V((0,0,1)))*.05
            add([at(q)+edge+axis*t for q,t in [(a,-.09),(a,.09),(b,.09),(b,-.09)]],pale)
    box(0,y,z+h,w+.81,l+.81,.29,rim,k+.21,deck)

def forecastle():
    def level(y):
        return height+2.46*((y-34)/56.69)**2
    for s in sides:
        for y,x in [(65,4.76),(76,2.11)]:
            h=level(y)
            post(s*x,y,h-.13,.85,.61,shade,8)
            post(s*x,y,h+.48,.61,.57,black,8)
            post(s*x,y,h+1.05,.79,.13,pale,8)
        for a,b in [(65,76),(76,85)]:
            def end(y):
                return (s*(4.76-.164*(y-65)),y,level(y)+.33)
            rod(end(a),end(b),.169,black,5)
        for i in range(4):
            box(s*2.64,52+1.44*i,13.2,4.06,1.16,.66,fog,.16,deck)
        rod((s*7.29,59,level(59)+.14),(0,63,level(63)+.19),.24,shade,4)
        for j in range(3):
            box(s*(1.11+j*1.68),48.54,16.62,1.12,.17,.79,glass)

def island():
    tier(34,51,12.84,height,3,steel,2.8)
    tier(28,38,11.7,13.2,3,fog,2.3)
    tier(32,26,11.1,16.2,4.7,fog,1.53)
    tier(43,11,15,13.2,5.91,fog,2.41)
    windows(43,11,15,19.11,1.5,2.41)
    tier(36,10,8.51,20.9,2.76)
    tier(13.4,8.9,11,16.2,1.03)
    windows(13.4,8.9,11,17.23,1.18,2.49)
    for s in sides:
        def paint(poly,c,o):
            add([(s*(5.55+o),29+10*t,20.9-4.7*r) for t,r in poly],c)
        lettering(paint,s,.38,.21,.167,.52)
        for j in range(11):
            box(5.88*s,18+j*2.22,14.61,.18,1.21,.62,glass)
        for j in range(5):
            box(7.53*s,40+j*1.53,15.36,.17,.92,.56,deck)
        for a,b,w,z in [(39.6,46.2,7.67,20.9),(20,37,5.72,20.9),(11,16,5.69,18.7)]:
            rail((s*w,a,z),(s*w,b,z))
        post(6.71*s,43,20.9,.31,1.53,steel)
        post(6.71*s,43,22.43,.37,.34,orange if s<0 else '4b9e89')
        # Boats slung alongside the tall narrow house.
        for y in (16,30):
            x=s*8.87
            last=None
            for u,w in [(-5,.84),(-4,1.24),(1.9,1.32),(4,.81),(5,.04)]:
                q=[(x+a*w,y+u,12.6+b) for a,b in [(1,0),(.99,-.32),(.66,-1.29),
                                                   (-.66,-1.29),(-.99,-.32),(-1,0)]]
                if last:join(last,q,['956a46',rim,navy,black,navy,rim])
                else:add(q[::-1],navy)
                last=q
            add(q,navy)
            box(x,y+.5,12.6,1.95,4.6,.8,white,.38)
            box(x,y+.5,13.4,1.88,4.48,.68,glass,.38,t=.81)
            box(x,y+.5,14.08,1.87,4.1,.16,rescue if y==16 else rim,.42)
            for a in sides:
                u=y+3.61*a
                rod((s*6.57,u,10.2),(s*7.16,u,16.14),.21,ash,5)
                rod((s*7.16,u,16.14),(x,u,16.14),.21,pale,5)
                rod((x,u,16.14),(x,u,12.51),.049,ink,4)
                rod((s*7.25,u,10.2),(x,u,11.41),.19,steel,5)
        for y,z,x in [(-76.51,4.6,6.43),(51,10.32,8.29)]:
            post(s*x,y,z-.15,2.14,.78,shade,12)
            box(s*x,y,z+.63,4.31,4.61,2.94,fog,1.04,dy=-.33,t=.72)
        for y in (22,36):
            for a in sides:post(s*6.74,y+a*.49,10.2,.07,3.5,pale,4)
            for j in range(10):
                z=10.41+j*.31
                add([(s*6.74,y+a,z+b) for a,b in [(-.49,0),(.49,0),(.49,.082),(-.49,.082)]][::s],ash)
    # Oval funnel with swept black lip and recessed throat.
    last=None
    for z,r,c in [(18.7,3.52,steel),(19.16,3.62,steel),(27.92,2.68,fog),
                  (28.22,2.76,rim),(29.48,2.69,black),(29.48,2.21,deck),(27.86,2.16,ink)]:
        q=[(r*cos(i*pi/10),17-.17*(z-18.7)+1.38*r*sin(i*pi/10),z) for i in range(20)]
        if last:join(last,q,c)
        last=q
    add(q,black)
    post(0,25,20.9,1.53,19.1,ash,12,.38)
    post(0,25,40,.49,4.6,pale,8)
    oval(0,25,44.87,1.19,1.19,1.29,white,8)
    for z,w in [(28,6.31),(34,7.95),(39,4.72)]:
        for s in sides:
            rod((0,25,z),(s*w,25,z),.21,steel,5,.49)
            rod((0,25,z-2.46),(s*w,25,z),.12,shade,4)
            rod((0,25,z+4.5),(s*w,25,z),.044,deck,3)
            rod((s*w,25,z),(s*5.43,32,20.9),.037,deck,3)
            post(s*w,25,z,.08,1.22,pale,4)
            post(s*w,25,z+1.22,.17,.22,white)
    for s in sides:
        for y in (22,28):
            rod((s*2.63,y,20.9),(s*.64,25,37),.17,pale,5)
        post(s*3.87,41,20.9,.12,6.64,ash)
        oval(s*3.87,41,27.54,.54,.54,.62,white,6)
    post(0,36,23.66,.61,4.4,steel)
    with moving('Veille panoramique',(0,36,28.19),'z',360,6):
        box(0,36,28.06,5.27,.53,.41,cream)
        post(0,36,28.47,.28,.32,pale)
    post(0,-88,4.6,.106,7.86,steel)
    with moving('Pavillon national',(0,-88,12.34),'z',26,2):
        for i in range(18):
            def pt(j,d):return (.21*sin(j*.46),-88-.23*j,12.34-d-.036*j+.13*cos(j*.5))
            for s in sides:add([pt(i,0),pt(i,2.68),pt(i+1,2.68),pt(i+1,0)][::s],(blue,white,'ce3936')[i//6])

if __name__=='__main__':
    begin('jeanne',181.38)
    hull_skin()
    landing()
    island()
    forecastle()
    tow()
    bake(base)
    finish((0,-53,height+1.67))
    print('Total',sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
