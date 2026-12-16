"""Suffren D602, nominal 1987. Stylised exterior in metres, bow +Y.
Sheer, colour, deck fittings and the orange harbour launch are interpretations.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='acbac0'
chalk='d6dcd8'
slate='435866'
night='182c38'
line='dac391'
tangerine='f16a2c'
teak='a5754a'
smooth=[]

def shell():
    prev=None
    for y,w,m,z in [
        (-79,3.88,2.85,4.7),(-78,4.66,3.51,4.64),(-75,5.04,4.04,4.56),
        (-69,5.65,4.97,4.51),(-61,6.27,5.97,4.5),(-52,6.89,6.71,4.5),
        (-42,7.37,7.28,4.5),(-32,7.63,7.59,4.5),(-22,7.75,7.73,4.5),
        (-11,7.75,7.75,4.5),(0,7.75,7.75,4.5),(12,7.75,7.75,4.5),
        (23,7.69,7.55,4.5),(32,7.51,7.13,4.56),(40,7.14,6.47,4.86),
        (46,6.66,5.76,5.26),(56,5.44,4.18,6.14),(63,4.24,2.91,6.84),
        (69,2.95,1.78,7.47),(74,1.63,.89,8.03),(77,.72,.35,8.38),(79,.04,.025,8.62)]:
        a=max(0,-y/79)**11
        b=max(0,y/79)**4
        u=y-5.9*b+1.4*a
        d=5.45-4.38*a-2.29*b
        half=[(w,y,z),(w,y-.12*b,z-.19),(m,u,.79),(.998*m,u,.48),
              (.981*m,u,-.51),(.92*m,u+a-.5*b,-d*.59),(.83*m,u+2*a-.6*b,-d*.79),
              (.64*m,u+3*a-.7*b,-d*.94),(.36*m,u+4*a-.8*b,-d)]
        q=half+[(-x,l,h) for x,l,h in half[::-1]]
        if prev:
            tones=[chalk,'9aadb7',shade,black,'a84f3c',red,'78352d','68312d']
            join(prev,q,[slate]+tones+['56292a']+tones[::-1])
            for s in sides:
                rail((s*prev[0][0],*prev[0][1:]),(s*w,y,z))
                def paint(poly,c,e=.036):
                    def point(i,j):
                        x,l,h=V(prev[1]).lerp(V(prev[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        return (s*(x+e),l,h)
                    add([point(i,j) for i,j in poly][::s],c)
                for i in (.18,.47,.77):
                    paint([(i,0),(i,.06),(i+.032,.06),(i+.032,0)],slate)
                    paint([(i,.06),(i+.008,random.uniform(.15,.44)),(i+.021,.06)],'8b8982')
                if y in (-69,-61,-52):
                    for i in (.17,.47,.77):
                        paint([(i,.15),(i,.33),(i+.14,.33),(i+.14,.15)],shade)
                        paint([(i+.015,.172),(i+.015,.31),(i+.125,.31),(i+.125,.172)],night,.054)
                if y==74:
                    for r,c in [(.188,shade),(.143,night)]:
                        paint([(.57+r*cos(i*pi/7),.21+r*.67*sin(i*pi/7)) for i in range(14)],c,.134-r*.4)
                if y==56:
                    # Painted characters track the changing flare on each side.
                    paths=[[(0,0),(0,1),(.66,1),(1,.79),(1,.2),(.66,0),(0,0)],
                           [(1,.13),(.83,0),(.24,0),(0,.19),(0,.86),(.19,1),(.81,1),(1,.86),(1,.58),(.81,.45),(0,.45)],
                           [(0,.14),(0,.86),(.19,1),(.81,1),(1,.86),(1,.14),(.81,0),(.19,0),(0,.14)],
                           [(0,.16),(.19,0),(.8,0),(1,.14),(1,.34),(0,.91),(0,1),(1,1)]]
                    for k,path in enumerate(paths):
                        def pt(v):return V((s*((k-1.5)*2.03+(v[0]-.5)*1.41),2.31*v[1]))
                        for i,(p,r) in enumerate(zip(path,path[1:])):
                            A,B=pt(p),pt(r)
                            t=(B-A).normalized()*.126
                            n=V((-t.y,t.x))
                            paint([(.5+x/10,.192+h/4.72) for x,h in (A-t+n,B+t+n,B+t-n,A-t-n)],night,.11+i*.001)
        else:add(q[::-1],steel)
        prev=q
    add(q,mist)
    rail((-3.88,-79,4.7),(3.88,-79,4.7))

def level(y,l,w,z,h,c=mist):
    box(0,y,z,w,l,h-.23,c,.72)
    box(0,y,z+h-.23,w+.46,l+.46,.23,pale,.85,slate)
    for s in sides:
        x=s*w/2
        rail((x+s*.19,y-l/2+.67,z+h),(x+s*.19,y+l/2-.67,z+h))
        for i in range(int((l-1.1)/2.85)):
            u=y-l/2+2+i*2.85
            if i%5==0:
                box(x,u,z+.15,.18,1.12,2.11,shade)
                box(x+s*.1,u,z+.25,.1,.96,1.9,pale)
                box(x+s*.18,u+.24,z+1,.1,.32,.11,night)
                box(x+s*.15,u,z+1.58,.061,.48,.33,glass)
            elif i%5 in (2,3):
                box(x,u,z+.64,.19,2.38,1.56,slate)
                for j in range(5):box(x+s*.12,u,z+.8+j*.29,.12,2.31,.104,steel)
            else:
                for a in sides:
                    rod((x,u+a*.58,z+1.68),(x+s*.13,u+a*.58,z+1.68),.267,shade,8)
                    rod((x+s*.13,u+a*.58,z+1.68),(x+s*.16,u+a*.58,z+1.68),.192,ink,8)

def skyline():
    level(22,31,11.4,4.5,3.3,ash)
    level(23,24,10,7.8,3.1)
    level(18,13,8.3,10.9,2.85)
    # Bridge with faceted projecting windows and a deep shaded brow.
    box(0,30,10.9,12.72,8,1.46,mist,1.61)
    a=ring(0,30,12.36,12.72,8,1.61)
    b=ring(0,30,13.45,13.43,8.71,1.76)
    join(a,b,glass)
    for i in range(8):
        n=ceil((V(a[i])-V(a[i-1])).length/1.21)
        for j in range(n):
            def at(r):return V(r[i]).lerp(V(r[i-1]),j/n)
            rod(at(a),at(b),.083,pale,4)
    box(0,30,13.45,13.77,9.07,.26,chalk,1.87,slate)
    rail((-5,34.4,13.71),(5,34.4,13.71))
    for s in sides:
        for y in (28,30,32):rod((s*4.97,y,8.26),(s*6.34,y,10.93),.16,steel)
        rail((s*6.74,28,13.71),(s*6.74,32,13.71))
        post(5.97*s,30,13.71,.28,1.19,steel)
        post(5.97*s,30,14.9,.34,.27,'5ba893' if s>0 else orange)
        post(s*4.8,20,10.9,.96,4.73,ash,12)
        oval(s*4.8,20,15.75,1,1,1,chalk,12)
    post(0,16,13.75,4.05,5.09,mist,24,.84)
    post(0,16,18.84,5.02,.46,pale,32)
    post(0,16,19.3,4.39,.53,ash,32)
    start=len(base.f)
    # Ivory skyline with cool undershade.
    last=None
    for i in range(-5,10):
        a=i*pi/20
        r=6.03*cos(a)
        q=[(r*cos(j*pi/16),16+r*sin(j*pi/16),24.03+6.03*sin(a)) for j in range(32)]
        if last:join(last,q,['b5bfc5','c3cbcd','ced5d6','dae0df'][i+4] if i<0 else 'e7e9e3')
        last=q
    add(q,'e7e9e3')
    smooth.extend(range(start,len(base.f)))
    level(-2,17,7.36,4.5,3.3)
    level(-17,13,10.3,4.5,3.3,ash)
    level(-39,31,11.58,4.5,3.3,steel)
    level(-39,23,8.78,7.8,3)
    level(-35,11,6.94,10.8,2.64)
    last=None
    for z,r,c in [(7.8,4,ash),(10,3.91,ash),(10.18,4,pale),(20,2.32,mist),(20.3,2.39,pale),
                  (22,2.22,ash),(24.53,3.79,black),(25,3.86,night),(25,2.62,slate),(23.6,2,ink)]:
        q=[(r*cos(i*pi/12),-16-(z-8)*.082+1.24*r*sin(i*pi/12),z) for i in range(24)]
        if last:join(last,q,c)
        last=q
    add(q,black)
    for y,z,h,m in [(-17.4,23.6,39,1),(-43,10.8,22,.64)]:
        post(0,y,z,.49*m,h-z,steel,8,.41)
        for s in sides:
            rod((s*3.36*m,y,z+1.23),(0,y,h-4),.174*m,deck,6,.42)
            rod((s*4.93,y+3,7.8),(0,y,h-2),.033,night,3)
        for k,w in [(3,4.7),(7,7.9),(9,3.8)]:
            u=h-k*m
            for s in sides:
                tip=(s*w*m,y,u)
                rod((0,y,u),tip,.145*m,slate,5,.49)
                rod((0,y,u-1.86*m),tip,.088*m,shade,4)
                rod((0,y,h),tip,.035,night,3)
                if k==7:
                    for j in range(4):rod((s*(w-j*.62)*m,y,u),(s*(4.91-j*.31),y-3,7.8),.036,deck,3)
        post(0,y,h,.11,2.35,pale)
    rod((0,-43,21),(0,-17.4,36),.034,slate,3)

def launch():
    # Flanged runways. The forward bridle clears the cabin brow.
    stations=((-5,1.11),(1.37,.94))
    for y,_ in stations:
        post(4.1,y,4.5,.23,8.72,pale)
        for z,r,h,c in [(4.5,.43,.28,slate),(4.78,.34,.67,steel),
                        (8.18,.28,.34,slate),(10.59,.32,.76,steel),
                        (12.91,.28,.32,shade),(13.23,.29,.09,gold)]:
            post(4.1,y,z,r,h,c)
        box(6.66,y,10.78,5.26,.16,.39,steel)
        box(6.66,y,11.17,5.26,.43,.08,pale)
        box(6.66,y,10.68,5.26,.48,.1,slate)
        for u in (4.52,5.12,6.43,7.74,9):
            box(u,y,10.78,.065,.4,.39,ash)
        rod((4.1,y,8.34),(5.24,y,10.74),.155,shade)
        rod((4.1,y,13.11),(9.08,y,11.2),.077,slate)
        rod((7.62,y,11.76),(8.35,y,11.48),.121,steel)
        for s in sides:
            rod((4.12,y+s*1.06,4.5),(4.1,y,8.36),.14,ash)
            box(4.16,y+s*1.06,4.5,.54,.53,.17,slate)
        box(9.2,y,10.58,.2,.56,.71,gold)
        for h in (10.69,11.05):
            rod((9.28,y,h),(9.35,y,h),.083,night,6)
        box(9.31,y,10.83,.05,.56,.15,slate)
    x=6.07
    with moving('Canot de servitude',(x,-2,7),'tx',2.51,12):
        lift=.44
        for y,w in stations:
            box(x,y,10.31,.79,.52,.38,night)
            box(x,y,10.39,.56,.62,.31,gold)
            rod((x-.32,y,10.52),(x+.32,y,10.52),.193,slate,8)
            rod((x-.34,y,10.52),(x+.34,y,10.52),.087,pale,6)
            z=8.74+lift
            for s in sides:
                post(x,y+s*.143,z,.039,10.35-z,line,5)
                rod((x,y,z-.18),(x+s*w,y,7.04+lift),.064,'e7c589')
                post(x+s*w,y,6.76+lift,.099,.35,night,6)
                post(x+s*w,y,7.01+lift,.11,.07,gold,6)
            rod((x-.13,y,z),(x+.13,y,z),.208,slate,8)
            rod((x-.15,y,z),(x+.15,y,z),.115,gold,6)
            post(x,y,z-.32,.094,.2,night,6)
        first=len(base.v)
        last=None
        for y,w,rise in [(-6.66,.76,.09),(-5,1.11,0),(-3,1.24,0),(-1,1.24,0),
                         (1,1.11,0),(2.1,.62,.14),(2.8,.028,.32)]:
            half=[(w,y,6.89+rise),(w*1.014,y,6.83+rise),(w*1.014,y,6.7+rise),
                  (w,y,6.65+rise),(.974*w,y,6.32+rise*.75),(.918*w,y,6.04+rise*.5),
                  (.841*w,y,5.91+rise*.4),(.61*w,y,5.68+rise*.35),(.28*w,y,5.51+rise*.3)]
            q=[(x+i,u,z) for i,u,z in half]+[(x-i,u,z) for i,u,z in half[::-1]]
            tones=['e7b676',night,'934525',tangerine,'da5224',chalk,'304858',black]
            if last:
                join(last,q,[teak]+tones+[ink]+tones[::-1])
                # Rub marks below the gunwale and broken, sun-faded edges.
                for s in sides:
                    def mark(i,t,d):
                        def edge(k):
                            j=k if s>0 else -1-k
                            return V(last[j]).lerp(V(q[j]),t)
                        return edge(i).lerp(edge(i+1),d)+V((s*.017,0,0))
                    for t in (.18,.66):
                        add([mark(3,t,.01),mark(3,t+.022,.56 if t<.5 else .36),
                             mark(3,t+.047,.01)][::s],'b04c29')
                        add([mark(4,t,.89),mark(4,t+.08,.98),
                             mark(4,t+.23,.96)][::s],'f09455')
            else:add(q[::-1],orange)
            last=q
        add(q,tangerine)
        box(x,-3.94,6.89,1.74,4.29,.08,shade,.32,deck)
        for j in range(5):box(x,-5.8+j*.75,6.97,1.73,.34,.12,'99623b',top=line)
        box(x,-.51,6.89,1.73,3.26,.54,white,.29)
        box(x,-.51,7.43,1.69,3.21,.68,glass,.29,t=.85)
        box(x,-.51,8.03,1.79,3.03,.08,slate,.29)
        box(x,-.51,8.11,1.81,3.08,.14,white,.29)
        for s in sides:
            for y in (-1.71,-.52,.69):
                rod((x+s*.849,y,7.43),(x+s*.73,y-.14*(y+.51),8.11),.062,white,4)
            for y in (-1.48,-.53,.42):
                u=x+s*.866
                rod((u,y,7.17),(u+s*.043,y,7.17),.167,'a97c47',8)
                rod((u+s*.043,y,7.17),(u+s*.065,y,7.17),.117,ink,8)
            # Polished grab rail and short boarding ladder below the aft benches.
            u=x+s*.69
            for y in (-1.62,.56):post(u,y,8.25,.035,.14,steel,4)
            rod((u,-1.62,8.39),(u,.56,8.39),.035,chalk,4)
            u=x+s*1.31
            for y in (-3.93,-3.39):
                rod((u,y,5.95),(u,y,7.14),.042,pale,4)
                rod((u,y,7.14),(x+s*1.12,y,6.88),.042,pale,4)
            for z in (6.01,6.33,6.65):box(u,-3.66,z,.14,.54,.065,teak,top=line)
            for y,w in ((-4.48,1.15),(-2.56,1.24),(-.22,1.19)):
                u=x+s*(w+.105)
                post(u,y,6.09,.085,.12,mist,6,1.84)
                post(u,y,6.21,.157,.48,white,6)
                post(u,y,6.69,.158,.12,'346492',6,.48)
                rod((u,y,6.8),(x+s*(w-.09),y,6.91),.029,line,4)
        circle(x,-.55,8.26,.42,.19,orange)
        for i in range(first,len(base.v)):
            base.v[i]=V(base.v[i])+V((0,0,lift))
        # Self-occlusion remains local to the assembly throughout its travel.
        bake(base,radius=.78)
    post(0,-77,4.62,.107,7.48,steel)
    with moving('Tricolore',(0,-77,11.93),'z',24,2):
        for i in range(21):
            def col(j,d):return (.24*sin(j*.5),-77-j*.193,11.93-d-j*.029+.091*cos(j*.53))
            q=[col(i,0),col(i,2.53),col(i+1,2.53),col(i+1,0)]
            for s in sides:add(q[::s],('173e70',white,'cb3936')[i//7])

def details():
    for y,z in [(49,5.41),(39,4.77),(-58,4.5),(-69,4.51)]:
        post(0,y,z-.32,2.65,.81,shade,20)
        box(0,y,z+.49,4.9,5.37,2.5,mist,.78,dy=-.32,t=.84)
        box(0,y-.32,z+2.99,3.61,3.87,.26,pale,.5,slate)
    for y,z in [(62,6.73),(-74,4.54)]:
        post(0,y,z-.19,.76,.97,steel,12)
        with moving('Guindeau '+str(y),(0,y,z+.78),'z',360,6):
            post(0,y,z+.78,.59,.55,night,12)
            post(0,y,z+1.33,.85,.16,ash,12)
            for i in range(3):rod((0,y,z+1.49),(.74*cos(i*tau/3),y+.74*sin(i*tau/3),z+1.49),.085,line)
    # Inflatable liferaft racks, access ladders and quarterdeck mooring fittings.
    for s in sides:
        for y in (10,12,14,16,18,-31,-33):
            x=s*6.04
            rod((x,y-.81,7.17),(x,y+.81,7.17),.469,white,9)
            for a in sides:
                u=y+a*.49
                rod((x,u-.067,7.17),(x,u+.067,7.17),.494,shade,8)
                rod((s*5.38,u,5.91),(s*6.38,u,6.99),.069,pale,4)
        for x,y,z in [(4.59,-39,7.8),(5.19,24,7.8),(4.03,-8,4.5),(6.04,-49,4.5)]:
            for a in sides:post(x*s,y+a*.34,z,.051,3.41,pale,4)
            for i in range(10):rod((x*s,y-.34,z+.31*i+.22),(x*s,y+.34,z+.31*i+.22),.049,ash,4)
        for x,y,z in [(6.44,29,11.61),(4,-6.52,6.37),(6.02,-43,6.2),(5.88,27,6.21)]:
            def point(i):return (x*s,y+.436*cos(i*pi/6),z+.436*sin(i*pi/6))
            for i in range(12):rod(point(i),point(i+1),.106,white if i%3==0 else orange,4)
        for x,y,z in [(3,-75,4.58),(4,-65,4.5),(4.94,-57,4.5),(4.13,54,5.96),(2.37,67,7.26)]:
            box(s*x,y,z-.17,.82,1.74,.32,shade)
            for a in sides:
                post(s*x,y+a*.43,z+.15,.21,.58,black,6)
                post(s*x,y+a*.43,z+.73,.25,.12,steel,6)
        for x,y,z in [(3.42,-29.8,10.8),(2.62,-49,10.8),(2,29,13.71)]:
            post(s*x,y,z,.43,1.12,steel)
            rod((s*x,y,z+1),(s*x,y+.61,z+1.5),.44,ash,8,1.27)
            rod((s*x,y+.61,z+1.5),(s*x,y+.85,z+1.5),.57,pale,8)
            rod((s*x,y+.85,z+1.5),(s*x,y+.87,z+1.5),.48,slate,8)
        for y,z in [(-69,8.01),(-58,8),(49,8.91),(39,8.27)]:
            box(s*.85,y,z,.96,1.82,.14,steel,.12)
            for j in range(4):box(s*.85,y-.64+.4*j,z+.14,.88,.18,.09,pale)
    for i in range(3):
        circle(-5.75,-3,4.53,.49+i*.117,.099,line)
    for y,z in [(-35,13.44),(1.7,7.8)]:
        box(0,y,z,2.71,2.21,.56,steel,.21)
        box(0,y,z+.56,2.78,2.28,.17,pale,.23,slate)
        for i in range(8):box(-1.12+.32*i,y,z+.73,.097,1.97,.08,ash)

if __name__=='__main__':
    begin('suffren',158)
    shell()
    skyline()
    launch()
    details()
    bake(base)
    finish((6.95,-2,7.54),smooth)
    print(sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
