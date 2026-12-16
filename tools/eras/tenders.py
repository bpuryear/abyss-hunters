"""Four support ships. Blender -b -t 1 -P tools/eras/tenders.py -- output"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yard import *

# Each station defines the deck edge and waterline as fractions of half beam.
# The two US tenders share the same parent form with different deck arrangements.
us=[(-1,.63,.42),(-.98,.78,.55),(-.91,.9,.75),(-.78,.98,.91),
    (-.59,1,.99),(-.41,1,1),(.36,1,1),(.53,.98,.94),(.67,.89,.79),
    (.78,.74,.59),(.87,.54,.37),(.94,.29,.18),(1,.009,.006)]
soviet=[(-1,.13,.06),(-.988,.48,.27),(-.96,.69,.46),(-.89,.85,.68),
        (-.74,.96,.88),(-.53,1,.99),(-.29,1,1),(.27,1,1),(.48,.96,.91),
        (.65,.82,.71),(.78,.64,.49),(.88,.43,.27),(.95,.22,.11),(1,.01,.007)]
tug=[(-1,.71,.49),(-.973,.85,.67),(-.88,.94,.82),(-.67,1,.96),
     (-.4,1,1),(.31,1,1),(.56,.97,.92),(.68,.88,.79),(.79,.73,.61),
     (.9,.47,.35),(.97,.18,.11),(1,.015,.01)]

def shell(frames,L,B,D,Z,rise,paint,walking):
    last=None
    for u,w,m in frames:
        y=u*L
        z=Z+rise*(max(0,u-.53)/.47)**1.65
        rake=L*.057*max(0,u)**4
        keel=-D*(1-.69*abs(u)**8)
        q=[(B*w,y,z),(B*w,y-.03*rake,z-.28),
           (B*m,y-rake,.54),(B*m*.994,y-rake,.15),
           (B*m*.979,y-rake,-.58)]
        for i,j in [(.93,.54),(.82,.83),(.63,.95),(.34,1)]:
            q.append((B*m*i,y-rake+L*.056*j*max(-u,0)**9,keel*j))
        q+=[(-x,y,z) for x,y,z in q[::-1]]
        if last:
            bands=[pale,paint,shade,black,'a45343',red,'783936','693434']
            join(last,q,[walking]+bands+['593033']+bands[::-1])
            for s in sides:
                a,b=[(s*p[0][0],*p[0][1:]) for p in (last,q)]
                rail(a,b)
                # Painted scuppers with rain and rust tracks, following the flare.
                def point(t,d):
                    x,y,z=V(last[1]).lerp(V(last[2]),d).lerp(
                        V(q[1]).lerp(V(q[2]),d),t)
                    return (s*(x+.034),y,z)
                count=max(1,int((b[1]-a[1])/3))
                for k in range(count):
                    t=(k+.34)/count
                    for width,h,end,col in [(.14,.035,.096,deck),
                                            (.076,.096,random.uniform(.14,.5),
                                             random.choice(['7b898a','877f76','768a94']))]:
                        add([point(i,j) for i,j in [(t,h),(t,end),
                            (t+width/count,end),(t+width/count,h)]][::s],col)
                if frames is tug or abs(u)<.62:
                    rod(point(0,.67),point(1,.67),.17,black,6)
        else:
            add(q[::-1],paint)
        last=q
    add(q,paint)
    for s in sides:
        x=s*B*.36
        rod((x,-L*.62,-D*.59),(x,-L*.876,-D*.72),.34,red,8)
        for j in range(5):
            t=j*tau/5
            rod((x,-L*.87,-D*.72),(x+D*.26*cos(t),-L*.87-.3,-D*.72+D*.26*sin(t)),.43,'ad8855',6,.46)
        box(x,-L*.91,-D,.48,L*.053,D*.79,red,.13,dy=.49)
        for a in [-.69,-.5,.44,.67]:
            x=s*B*(.78 if abs(a)>.6 else .88)
            for dy in [-.5,.5]:
                post(x,L*a+dy,Z,.25,.69,black)
                post(x,L*a+dy,Z+.69,.33,.1,shade)
        x=s*B*.24
        post(x,.74*L,Z,.87,1.34,shade,10)
        post(x,.74*L,Z+1.34,.93,.24,black,10)
        rod((x,.74*L,Z+1.44),(x,.866*L,Z+rise*.66),.14,black)

def crane(x,y,z,reach,lift,paint):
    # Trussed jib with fall, pulley cheeks, open backstays and operator cabin.
    sign=copysign(1,reach)
    post(x,y,z,2.05,4.1,steel,12,.76)
    post(x,y,z+4,1.95,.69,black,12)
    box(x,y,z+4.6,4.25,5.6,2.34,paint,.38,shade)
    box(x,y+sign*1.8,z+6.92,3.56,2,1.34,glass,.35)
    box(x,y+sign*1.8,z+8.26,3.85,2.25,.23,pale,.35)
    def node(t,s,h):
        return (x+s*(1.26-.74*t),y+sign*2+reach*t,z+5.4+t*lift+h*(2.1-1.17*t))
    for s in sides:
        for h in [0,1]:
            rod(node(0,s,h),node(1,s,h),.17,paint,5,.61)
        for i in range(10):
            p=node(i/10,s,i%2)
            rod(p,node((i+1)/10,s,1-i%2),.094,paint,4)
            if s==1:rod(p,node(i/10,-s,i%2),.085,shade,4)
        high=(x+s*.9,y-sign*2,z+14)
        rod((x+s*1.6,y+sign,z+6.5),high,.19,paint)
        rod((x+s*1.6,y-sign*2.6,z+6.5),high,.19,paint)
        rod(high,node(1,s,1),.066,ink,4)
        rod(node(1,s,0),(x,y+reach+sign*2,z+lift+1),.063,black,4)
    box(x,y-sign*2,z+13.8,2.37,.54,.59,shade)
    box(x,y+reach+sign*2,z+lift+.26,.79,.76,1,gold,.18,black)
    rod(node(1,-1,1),node(1,1,1),.43,shade,8)

def apron(y,z,width,length):
    box(0,y,z,width,length,.3,ash,1.4,deck)
    for s in sides:
        x=s*(width/2-.8)
        stripe(x,y-length/2+1.5,z+.32,x,y+length/2-1.5,.22,white)
        stripe(-width/2+1.3,y+s*(length/2-1),z+.32,width/2-1.3,y+s*(length/2-1),.2,white)
        stripe(2*s,y-3,z+.33,2*s,y+3,.59,white)
    circle(0,y,z+.32,width*.34,.32,'e0c27e')
    stripe(-2,y,z+.34,2,y,.53,white)

def hatch(y,z,w,l):
    box(0,y,z,w,l,.62,shade,.42,black)
    for j in range(5):
        box(0,y+(j-2)*l/5,z+.61,w-.32,l/5-.095,.19,steel,.1,'687c84')

def gallery(a,b,z,w,h):
    if h<5:house(a,b,z,w,h)
    else:
        box(0,(a+b)/2,z,w,b-a,h-.2,steel,.62)
        box(0,(a+b)/2,z+h-.22,w+.3,b-a+.3,.22,pale,.76,deck)
        for s in sides:
            for y in range(round(a)+2,round(b)-1,3):
                box(s*w/2,y,z+4.69,.18,.79,.56,glass)
                box(s*w/2,y,z+1.84,.18,1.04,.82,shade)
    for s in sides:
        x=s*(w/2+.61)
        box(x,(a+b)/2,z-.04,1.36,b-a,.22,ash,top=deck)
        rail((x+.62*s,a,z+.18),(x+.62*s,b,z+.18))
        for j in range(round(a)+2,round(b),5):
            rod((x-.61*s,j,z-1.4),(x+.58*s,j,z),.105,shade,4)
    for x in range(-int(w/2)+2,int(w/2)-1,2):
        box(x,b,z+1.39,1.13,.15,.64,glass)

def ventilator(x,y,z):
    box(x,y,z,2.8,4.4,1.72,steel,.32,black)
    for i in range(7):
        box(x,y+(i-3)*.51,z+1.7,2.5,.26,.14,ash)
    for i in range(4):
        box(x,y+2.24,z+.38+i*.31,2.2,.16,.15,deck)

def tender(land):
    z=10.6 if land else 10.1
    shell(us,98.15,12.95,8.1,z,2.15,steel,deck)
    # Full breadth workshops and dark roll-up openings under boat deck.
    start,end=(-57,48) if land else (-52,41)
    gallery(start,end,z,22,5.8)
    for s in sides:
        for y in range(start+6,end-5,17):
            box(11.27*s,y,z+.35,.24,6,4.4,shade)
            box(11.41*s,y,z+.49,.08,5.48,4.12,ink)
            for i in range(3):
                box(11.49*s,y,z+3.61+i*.37,.13,5.31,.25,steel)
            box(11.46*s,y,z+.45,.53,5.71,.18,gold)
    z+=5.8
    front=end-3
    house(-25,front,z,16,5.8)
    gallery(-7,front-1,z+5.8,17,2.91)
    house(7,front-2,z+8.71,13,2.95)
    bridge(front-5,z+11.66,19.6)
    mast(front-15,z+11.66,14.4,2.75)
    for s in sides:
        for y in [-17,-5,8,20]:
            boat(s*10.2,y,z)
        rail((s*10.85,start,z),(s*10.85,-22,z))
        rail((s*10.85,25,z),(s*10.85,end,z))
        ventilator(4.5*s,11,z+11.66)
        ventilator(5*s,-3,z+8.71)
        if land:
            stack(s*4,-16,z+5.8,10,5.13)
        crane(s*6.4,-34 if land else -30,z,-23 if land else -20,9 if land else 13,ash)
        rod((s*4,front-15,z+20),(s*4,-16,z+14),.048,black,3)
    if not land:
        stack(0,-16,z+5.8,11,9.51)
        for s in sides:
            post(s*4.4,17,z+11.66,.98,1.48,shade)
            oval(s*4.4,17,z+14,1.54,1.54,1.68)
    hatch(start+7,z,7,10)
    apron(-76,z-5.8,20.4,29)
    hatch(64,z-5.8,11,13)
    if land:
        crane(0,52,z-5.8,21,9,steel)
    else:
        for s in sides:
            post(s*7.7,49,z-5.8,.87,19,ash)
            rod((s*7.7,49,z-2),(s*5,73,z+8),.45,steel,8,.55)
            rod((s*7.7,49,z+13),(s*5,73,z+8),.071,black)
        box(0,49,z+11,17,1,.86,ash)

def ugra():
    shell(soviet,94.3,12.4,6.9,8.7,2.83,'80939e','895346')
    gallery(-64,49,8.7,20,5.8)
    house(-54,43,14.5,14,3)
    gallery(7,41,17.5,16,3)
    house(16,39,20.5,12,3)
    bridge(36,23.5,16)
    mast(23,23.5,13,2.34)
    stack(0,-3,17.5,12,7)
    house(-51,-25,17.5,12,3)
    for s in sides:
        rail((s*9.88,-64,14.5),(s*9.88,-48,14.5))
        rail((s*9.88,21,14.5),(s*9.88,49,14.5))
        ventilator(s*4,-15,17.5)
        ventilator(s*4,11,20.5)
        for y in (-43,-31,-17,1,16):
            boat(s*9,y,14.5)
        for y,r in [(-56,-19),(52,18)]:
            post(4*s,y,14.5 if y<0 else 8.7,.71,17,ash)
            z=14.5 if y<0 else 8.7
            rod((4*s,y,z+3),(5*s,y+r,z+11),.38,'b6ac88',7,.49)
            rod((4*s,y,z+16),(5*s,y+r,z+11),.07,ink,4)
            rod((5*s,y+r,z+6),(5*s,y+r,z+11),.07,ink,4)
            post(5*s,y+r,z+5.3,.32,.8,gold)
        rod((4*s,-56,30),(4*s,23,33),.037,black,3)
        oval(s*3,-34,22,1.7,1.7,1.94,white)
    hatch(65,8.7,10,12)
    hatch(-74,8.7,11,13)

def edenton():
    shell(tug,43,7.6,4.7,3.55,3.3,'657983','554b44')
    gallery(-8,22,3.55,12,3)
    house(-6,19,6.55,9,3)
    house(4,17,9.55,8,2.8)
    bridge(14,12.35,9)
    stack(0,-1,9.55,7,4.48)
    post(0,6,12.35,.43,13,ash,8,.29)
    for h in [19,22]:
        box(0,6,h,8,.31,.23,shade)
    for s in sides:
        rod((s*2,6,12.35),(0,6,21),.17,steel)
        rod((s*4,6,19),(0,6,25),.049,ink)
        boat(s*5.77,1,6.55)
        # Salvage shears on the forecastle and towing frame aft.
        for y,r,z in [(26,6,24),(-27,-7,14)]:
            high=(s*2,y+r,z)
            rod((s*5,y,3.7),high,.54,ash,8,.68)
            rod((s*5,y-r*.82,3.7),high,.21,shade)
            rod(high,(0,y+r,z-6),.085,black)
            post(s*5,y,3.55,.82,1.5,steel)
            rod((s*4,y-r,4),high,.089,black)
        # Suspended rubber fenders and their retaining chains.
        for y in (-23,-12,0,9,17):
            def rim(i):
                a=i*tau/12
                return (s*7.76,y+.91*cos(a),2.14+.91*sin(a))
            for i in range(12):
                rod(rim(i),rim(i+1),.28,black,7)
            for i in (1,5):
                rod(rim(i),(s*7.57,y+1.5*cos(i*tau/12),3.69),.067,shade)
    for y,z in [(32,24),(-34,14)]:
        rod((-2.3,y,z),(2.3,y,z),.46,steel,8)
        post(0,y,z-6.5,.5,1,gold)
    for y in [-14,-21]:
        box(0,y,3.55,8,4,.54,shade)
        rod((-3,y,5.57),(3,y,5.57),1.53,black,12)
        for s in sides:
            rod((s*2.53,y,5.57),(s*2.89,y,5.57),1.86,steel,12)
            box(s*3,y,4,.61,2.85,1.97,ash)
        for i in range(-6,7):
            rod((i*.36,y,5.57),(i*.36+.09,y,5.57),1.56,shade,12)
    rod((-5,-41,3.64),(5,-41,3.64),.61,black,12)

if __name__=='__main__':
    for key,length,draw in [('emory',196.3,lambda:tender(True)),
                            ('yellowstone',196.3,lambda:tender(False)),
                            ('ugra',188.6,ugra),('edenton',86,edenton)]:
        begin(key,length)
        draw()
        save()
