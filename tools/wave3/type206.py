"""U 13, Bundesmarine, 1987. Original exterior study with imagined port motions."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('type206',48.6)
smooth=[]
tar, coal, slate, zinc = '10191b','202c30','425054','778582'
cream, bronze, brick = 'd5d6c6','bc945c','af4d36'
D=1.21

def shell():
    # Flatten the crown at the ends. Keep the tide stain level along the barrel.
    stations=[(-23.53,.24),(-22,.43),(-20,.72),(-18,1.11),(-16,1.51),
              (-14,1.84),(-12,2.09),(-10,2.23),(-8,2.29),(-6,2.3),
              (0,2.3),(6,2.3),(11,2.3),(15,2.29),(18,2.24),(20,2.14),
              (21.5,1.99),(22.5,1.76),(23.2,1.45),(23.7,1.12),
              (24,.825),(24.19,.54),(24.28,.264),(24.3,.063)]
    n=64
    for j,(y,r) in enumerate(stations):
        mid=-1.49+.22*max(y/24.3,0)**6
        h=1.038*r
        a=acos(min(.94,(.16-mid)/h))
        b=acos(min(.96,(-.13-mid)/h))
        b=max(a+.065,b)
        c=max(b+.09,acos(min(.97,(-.46-mid)/h)))
        half=[lo+(hi-lo)*i/k for lo,hi,k in ((0,a,9),(a,b,2),(b,c,2),(c,pi,19)) for i in range(k)]
        angles=half+[pi]+[-t for t in half[:0:-1]]
        start=len(base.v)
        row=[(r*sin(t),y,mid+h*cos(t)) for t in angles]
        base.v.extend(row)
        if not j:
            add(row[::-1],coal)
        else:
            for i in range(n):
                k=min(i,n-i-1)
                color=['3a494b','3b4a4b','3e4c4d','414f4f','435254','465555',
                       '485856','495855','55635e','59655e','465550','203237','233336'][k] if k<13 else ('293538' if k<19 else '242f32')
                if r<1.48:color='263337'
                p,q=i,(i+1)%n
                smooth.append(len(base.f))
                base.f.append((previous+p,previous+q,start+q,start+p))
                base.colors.extend(([int(color[t:t+2],16)/255 for t in (0,2,4)]+[1.])*4)
        previous=start
    add(row,coal)


def casing():
    prev=None
    for y,w,h in [(-20,.09,-.61),(-18,.44,.15),(-16,.68,.7),(-14,.82,1.04),
                  (-12,.93,D),(-8,1,D),(0,1,D),(8,1,D),(14,.97,D),(18,.91,D),
                  (20,1.16,1.62),(22,1.12,1.65),(23,.92,1.58),(23.73,.46,.91),(24.08,.1,-.28)]:
        flank=[(w,y,h),(w+.06,y,h-.064),(w+.11,y,h-.335),
               (w+.27,y,h-.58),(w+.39,y,h-.89),(w*.76,y,min(-1.41,h-1.03))]
        row=flank+[(-x,l,z) for x,l,z in reversed(flank)]
        if prev is None:
            add(row[::-1],slate)
        else:
            colors=['788581','4f5e5c','414f50','394749','344246']
            join(prev,row,['283537']+colors+[coal]+colors[::-1])
            l=prev[0][1]
            for s in sides:
                if l< -16 or y>18:continue
                count=round((y-l)*2.7)
                for i in range(count):
                    if i%7==6:continue
                    def patch(a,b,m,n,offset,paint):
                        def point(t,u):
                            x,j,z=V(prev[1]).lerp(V(prev[2]),u).lerp(V(row[1]).lerp(V(row[2]),u),(i+t)/count)
                            return (s*(x+offset),j,z)
                        add([point(a,m),point(a,n),point(b,n),point(b,m)][::s],paint)
                    patch(.08,.92,.18,.76,.009,'697571')
                    patch(.1,.9,.18,.66,.016,tar)
                    if random.random()<.31:
                        patch(.18,.3,.75,1,.01,'756754')
        prev=row
    add(row,slate)
    for s in sides:
        for i in range(-12,18):
            x=.764*s
            stripe(x,i+.05,D+.012,x,i+.96,.051,'61706b')
            if -2<=i<=6:continue
            for j in range(5):
                y=i+.1+.19*j
                stripe(x-.088,y,D+.022,x+.088,y,.084,tar)
        for y in (-10,-4,13,16):
            box(s*.47,y,D,.313,1.02,.025,slate,.048)
            for i in range(9):
                stripe(s*.47-.121,y-.4+i*.1,D+.035,s*.47+.121,y-.4+i*.1,.049,tar)


def sail():
    # Faceted flanks, long swept heel, rolled edge around the open bridge.
    # Low tapered dorsal fairing behind the main fin.
    rows=[]
    for y,w,h in [(-6.72,.23,1.24),(-6.19,.55,1.59),(-5.32,.714,2.04),
                  (-4.18,.787,2.29),(-3,.845,2.39),(-.84,.89,2.4),(.67,.875,2.4)]:
        half=[(w*.79,y,h),(w*.96,y,h-.081),(w,y,h-.19),(w+.032,y,1.02)]
        rows.append(half+[(-x,j,z) for x,j,z in reversed(half)])
    loft(rows,'364549')
    for s in sides:
        for i in range(9):
            box(s*.9,-1.96+.24*i,1.57,.053,.139,.157,tar)
    side=[(.12,-2.14),(.52,-1.24),(.865,.36),(.865,4.97),(.773,5.46),(.52,5.78),(.21,5.94)]
    def row(z,w=1,l=1):
        return [(s*x*w,(y-3)*l+3,z) for s in (1,-1) for x,y in side[::s]]
    layers=[(1.05,1.24,1.25),(1.4,1.12,1.08),(1.74,1,1),(4.73,1,1),
            (4.82,1.035,1.01),(4.94,1.035,1.01),(4.99,.99,1)]
    for u,v,c in zip(layers,layers[1:],['334244','425052','2e3c40','596765','384649','6f7b76']):
        join(row(*u),row(*v),c)
    add(row(*layers[-1]),coal)
    for s in sides:
        for j in range(9):
            z=1.91+.29*j
            box(.885*s,.84,z,.072,.354,.089,tar)
            rod((.95*s,.68,z),(.95*s,1,z),.024,zinc,6)
            for y in (.68,1):
                rod((s*.86,y,z),(s*.95,y,z),.022,slate,5)
        for j in range(7):
            box(.869*s,1.43+j*.213,1.93,.021,.12,.31,tar)
        for j in range(4):
            box(.875*s,3.45+j*.397,4.39,.045,.342,.271,zinc,.018)
            box(.903*s,3.45+j*.397,4.42,.021,.301,.22,'13262d')
        # Individual strokes of the pennant number in faded ivory.
        # The curved S needs a different silhouette from the angular digits.
        points=[(.5,.84),(.43,.97),(.31,1),(.16,1),(.028,.92),(.006,.75),
                (.05,.63),(.16,.55),(.39,.45),(.48,.37),(.5,.2),(.45,.071),
                (.34,0),(.15,0),(.035,.055),(0,.16)]
        for a,b in zip(points,points[1:]):
            def mapped(p):
                return (.876*s,3.17+s*(p[0]-1.425),2.68+p[1])
            rod(mapped(a),mapped(b),.056,cream,6)
        glyphs={'1':'bc','9':'abcdfg','2':'abdeg'}
        lines=[(0,1,.51,1),(.51,1,.51,.5),(.51,.5,.51,0),(0,0,.51,0),
               (0,0,0,.5),(0,.5,0,1),(0,.5,.51,.5)]
        for i,ch in enumerate('192',1):
            for mark in glyphs[ch]:
                a,b,c,d=lines[ord(mark)-97]
                y=3.17+s*((i-1.5)*.78+(a+c-.51)*.5-(.2 if i==1 else 0))
                box((.873+.003*(ord(mark)-97))*s,y,2.68+min(b,d)-.05,.022,abs(c-a)+.097,abs(d-b)+.1,cream)
    box(0,4.39,4.99,1.45,2.07,.184,slate,.31,zinc)
    box(0,4.39,5.174,1.29,1.91,.018,tar,.27)
    for s in sides:
        for y in (3.69,4.91):
            post(s*.646,y,5.17,.034,.39,zinc)
        rod((s*.646,3.69,5.56),(s*.646,4.91,5.56),.034,zinc,6)
    for x,y,h in [(0,2.76,2.95),(.23,1.52,2.16),(-.28,.53,1.76)]:
        post(x,y,4.99,.237,.23,slate,12,.77)
        post(x,y,5.22,.116,h,coal,12,.74)
        for offset in (.04,.17,.28):
            post(x,y,5.22+h-offset,.099,.044,zinc,10)
    post(0,-.83,4.99,.043,2.51,zinc,8)
    with moving('Harbour pennant',(0,-.83,7.4),'z',28,3):
        for i in range(12):
            def point(j,k):
                return (.11*sin(j*.83)+.033*j,-.853-.126*j,7.4-.019*j-.24*k*(1-j*.036))
            for k,color in enumerate((tar,brick,'e0b452')):
                for s in sides:
                    add([point(i,k),point(i,k+1),point(i+1,k+1),point(i+1,k)][::s],color)


def appendages():
    for angle in (0,pi/2,pi,3*pi/2):
        sections=[]
        for r,y,l,t in [(.33,-20.54,1.85,.164),(1.7,-20.93,1.39,.12),(2.28,-21.13,1.09,.072)]:
            sections.append([(r*cos(angle)-t*sin(angle)*sin(a),y+l*cos(a),-1.49+r*sin(angle)+t*cos(angle)*sin(a))
                             for a in [tau*i/16 for i in range(16)]])
        loft(sections,coal)
    with moving('Bronze screw',(0,-23.83,-1.49),'y',360,2):
        rod((0,-23.53,-1.49),(0,-24.3,-1.49),.234,bronze,16,.36)
        for j in range(5):
            sections=[]
            for r,w,sweep in [(.15,.123,0),(.48,.227,.07),(.86,.273,.19),(1.12,.218,.36),(1.21,.064,.49)]:
                a=tau*j/5+sweep
                def point(t):
                    v=w*cos(t)
                    return (r*cos(a)-v*sin(a),-23.84+v*.49-.042*sin(t),-1.49+r*sin(a)+v*cos(a))
                sections.append([point(i*pi/6) for i in range(12)])
            loft(sections,'a47d4c',bronze)


def fittings():
    # Segmented inspection ring on the raised foredeck.
    for j in range(24):
        a=tau*j/24
        add([(r*cos(t),21+r*sin(t),1.65+.015*r*sin(t)) for t,r in
             [(a,.608),(a,.7),(a+tau/24,.7),(a+tau/24,.608)]],cream if j%6<3 else brick)
    post(0,21,1.59,.547,.087,coal,32)
    post(0,21,1.677,.466,.034,slate,24)
    for i in range(10):
        stripe(-.307,20.73+.06*i,1.72,.307,20.73+.06*i,.033,coal)
    # Stippled tread panels with worn edges and an interrupted ochre guide.
    for i in range(8):
        y=6.84+i*.784
        if abs(y-9)<1.1:continue
        box(0,y,D,1.263,.736,.022,coal,.067)
        for s in sides:
            for j in range(6):
                l=y-.316+.113*j
                stripe(s*.052,l,D+.031,s*.534,l+.073,.05,'57605c')
            for t in sides:
                post(s*.567,y+t*.29,D+.022,.022,.012,zinc,5)
            stripe(s*.688,y-.31,D+.015,s*.688,y+.31,.036,'caa76a')
    for y in (-8,9,14.7):
        post(0,y,D,.667,.048,tar,32,.96)
        post(0,y,D+.048,.614,.062,'758584',32)
        post(0,y,D+.11,.542,.008,'090f12',32)
        circle(0,y,D+.12,.473,.055,'b79663')
        circle(0,y,D+.123,.443,.026,'4c5c59')
        for j in range(12):
            a=tau*j/12
            post(.578*cos(a),y+.578*sin(a),D+.11,.022,.027,zinc,6)
        if y==9:
            for s in sides:
                box(.248*s,y-.554,D+.04,.118,.191,.157,slate,.025)
                rod((s*.212,y-.538,D+.194),(s*.326,y-.538,D+.194),.081,bronze,12)
            rod((-.21,y-.538,D+.194),(.21,y-.538,D+.194),.068,zinc,10)
            for j in range(24):
                a=tau*j/24
                add([(r*cos(t),y+r*sin(t),D+.014) for t,r in
                     [(a,.688),(a,.762),(a+tau/24,.762),(a+tau/24,.688)]],'adb2a1' if j%6<3 else 'a64932')
        with moving({9:'Foredeck cover',-8:'After handwheel',14.7:'Forward handwheel'}[y],(0,y-.538,D+.194) if y==9 else (0,y,D+.17),
                    'x' if y==9 else 'z',92 if y==9 else 153,12 if y==9 else 6,y*.125):
            post(0,y,D+.16,.521,.062,slate,24,.91)
            circle(0,y,D+.231,.417,.046,'b39867')
            circle(0,y,D+.264,.321,.03,'93a09c')
            post(0,y,D+.139,.087,.021,bronze,10)
            for i in range(8):
                a=tau*i/8
                post(.38*cos(a),y+.38*sin(a),D+.253,.022,.021,cream,6)
            post(0,y,D+.222,.413,.031,coal,20)
            post(0,y,D+.253,.071,.15,bronze)
            for j in range(16):
                def end(i):
                    return (.245*cos(i*pi/8),y+.245*sin(i*pi/8),D+.4)
                rod(end(j),end(j+1),.032,'dc5329' if j%4 else cream,8)
                if not j%4:
                    rod((0,y,D+.4),end(j),.022,zinc,6)
                    rod((0,y,D+.153),(.41*cos(j*pi/8),y+.41*sin(j*pi/8),D+.153),.019,zinc,5)
    for y in (-11,17):
        box(0,y,D,.5,1.09,.082,slate,.076)
        for s in sides:
            post(0,y+s*.27,D+.082,.122,.201,coal,10)
            post(0,y+s*.27,D+.283,.158,.047,zinc,10)
    for s in sides:
        x=s*.842
        for y in (7.94,10.06):
            box(x,y,D,.214,.267,.055,coal,.032)
            box(x,y,D+.055,.162,.211,.055,zinc,.04)
            rod((x,y-.088,D+.119),(x,y+.088,D+.119),.05,bronze,8)
        with moving(('Port' if s<0 else 'Starboard')+' safety rail',(x,9,D+.107),'y',s*84,6,.37*s):
            for y in (7.94,10.06):
                post(x,y,D+.107,.034,.87,zinc)
            for h in (.52,.977):
                rod((x,7.94,D+h),(x,10.06,D+h),.031,zinc,6)
            rod((x,8.63,D+.977),(x,9.37,D+.977),.044,bronze,8)


shell()
casing()
sail()
appendages()
fittings()
finish((0,5.66,2.36),smooth)
