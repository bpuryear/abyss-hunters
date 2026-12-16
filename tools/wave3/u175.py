"""U-175, Type IXC. 1943 surfaced silhouette study from ATLANTIC_STUDIES.md.
Contours, bridge, paint and moving deck furniture are artistic estimates.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('u175',76.76)
slate='35444a'
tar='17242a'
zinc='aab6b6'
haze='929fa3'
wet='516369'
iron='75878b'
rope='b8a079'
# station, half deck, shoulder, deck height, keel depth
frames=[(-38.38,.04,.03,.86,.16),(-38,.42,.31,.91,.34),(-37,.68,.54,1,.66),
 (-35,.87,.72,1.13,1.54),(-32,1.02,.93,1.25,2.62),(-29,1.17,1.26,1.38,3.52),
 (-26,1.33,1.83,1.47,4.1),(-22,1.54,2.45,1.54,4.42),(-18,1.7,2.91,1.59,4.58),
 (-14,1.83,3.2,1.62,4.66),(-9,1.91,3.34,1.64,4.7),(-4,1.94,3.38,1.64,4.7),
 (3,1.94,3.38,1.64,4.7),(9,1.91,3.35,1.64,4.7),(14,1.85,3.21,1.64,4.67),
 (18,1.76,2.94,1.67,4.59),(22,1.63,2.52,1.73,4.49),(26,1.46,1.97,1.84,4.28),
 (29,1.31,1.55,1.97,4.05),(32,1.09,1.08,2.14,3.74),(35,.72,.66,2.39,3.15),
 (37,.34,.31,2.61,2.32),(38.38,.038,.024,2.8,1.51)]
def skin():
    prev=None
    for y,w,b,h,d in frames:
        rake=max(y/38.38,0)**8
        aft=max(-y/38.38,0)**10
        a=w*.89+b*.11
        side=[(w,y,h),(w*1.015,y,h-.095),(a,y,h-.63),
              (a*.56+.44*b,y-.18*rake,.62*(1-aft)),(b*.94,y-.44*rake,.14*(1-aft)),
              (b*.998,y-.58*rake,-d*.12),(b,y-.76*rake,-d*.35)]
        for i,f in enumerate([.94,.82,.63,.38,.12]):
            side.append((b*f,y-rake*(1+i*.42)+aft*i*.42,-d*(.56,.75,.89,.97,1)[i]))
        q=side+[(-x,j,z) for x,j,z in side[::-1]]
        if not prev:
            add(q[::-1],iron)
            prev=q
            continue
        colors=[zinc,haze,iron,'65787d',wet,slate,'334249','303f45','2b393e','28363b','243136']
        join(prev,q,[tar]+colors+['202f36']+colors[::-1])
        x0,l,z0=prev[0]
        # Strakes clipped to the narrowing margin.
        for i in range(-11,11):
            lo,hi=i*.166+.007,(i+1)*.166-.007
            def edge(t):
                return x0+(w-x0)*t-.044
            if max(edge(0),edge(1))<=max(lo,-hi):continue
            start,end=0,1
            if min(edge(0),edge(1))<=max(lo,-hi):
                cut=(max(lo,-hi)-edge(0))/(w-x0)
                if w>x0:start=cut+.0001
                else:end=cut-.0001
            if start>=end:continue
            add([(max(-edge(t),min(edge(t),x)),l+t*(y-l),z0+t*(h-z0)+.011)
                 for x,t in [(lo,start),(hi,start),(hi,end),(lo,end)]],
                 random.choice(['5c5950','645e53','68645a','57564e','5a5a52']))
        for s in sides:
            if abs(y)<38:rod((s*x0,l,z0),(s*w,y,h),.032,zinc,4)
            def patch(t,u,width,height,c,off=.012):
                def p(t,u):
                    x,j,z=V(prev[1]).lerp(V(prev[2]),u).lerp(V(q[1]).lerp(V(q[2]),u),t)
                    return (s*(x+off),j,z)
                add([p(t,u),p(t,u+height),p(t+width,u+height),p(t+width,u)][::s],c)
            if -37<y<37:
                n=round((y-l)/(.65 if abs(y)>19 else .92))
                for i in range(n):
                    if i%6==5:continue
                    t=(i+.15)/n
                    patch(t,.27,.71/n,.35,wet)
                    patch(t+.028/n,.285,.65/n,.29,tar,.023)
                    if random.random()<.37:
                        patch(t+.07/n,.62,.12/n,.34,'868782')
                        patch(t+.09/n,.605,.038/n,.26,'866f5d',.022)
                    if y>=29 or y<=-26:patch(t+.1/n,.77,.3/n,.12,slate)
            if -14<=l and y<=14:
                x1,x2=s*(x0-.09),s*(w-.09)
                for k in (.43,.85):
                    rod((x1,l,z0+k),(x2,y,h+k),.022,zinc,4)
                n=ceil((y-l)/1.63)
                for i in range(n+(y==14)):
                    t=i/n
                    post(x1+(x2-x1)*t,l+(y-l)*t,z0+(h-z0)*t,.033,.87,haze,5)
        prev=q
    add(prev,haze)

def tower():
    # D-shaped forward screen with a flared rim. Open aft to a rounded gallery.
    outline=[(1.28,-3.4),(1.34,-1.8),(1.32,.55)]
    outline+=[(1.32*cos(i*pi/16),.55+1.75*sin(i*pi/16)) for i in range(1,17)]
    outline+=[(-1.34,-1.8),(-1.28,-3.4)]
    def path(z,k):
        return [(x*k,y*k,z) for x,y in outline]
    loft([path(1.6,1.09),path(1.85,1.035),path(4.65,1)],haze,slate)
    wall=[(4.64,1),(5.68,1),(5.81,1.093),(5.9,1.093),(5.9,.976),(4.64,.94)]
    for (z,k),(zz,kk),c in zip(wall,wall[1:],[haze,iron,zinc,zinc,wet]):
        a,b=path(z,k),path(zz,kk)
        for i in range(1,len(a)):
            add([a[i-1],a[i],b[i],b[i-1]],c)
    for i in (0,-1):add([path(z,k)[i] for z,k in wall][::1 if i else -1],iron)
    post(0,-4.13,4.42,1.64,.23,iron,24)
    post(0,-4.13,4.65,1.67,.075,slate,24)
    points=[(1.34,-2.45)]+[(1.62*cos(t),-4.13+1.62*sin(t)) for t in [pi*(.16-i*1.32/20) for i in range(21)]]+[(-1.34,-2.45)]
    for i,(x,y) in enumerate(points):
        if i%2==1:post(x,y,4.69,.033,1.09,zinc,5)
        if i:
            for z in (5.06,5.4,5.77):rod((*points[i-1],z),(x,y,z),.027 if z<5.77 else .045,haze,4)
    for s in sides:
        for i in range(6):
            y=-2.68+i*.29
            box(s*1.38,y,3.91,.079,.18,.48,slate)
            box(s*1.428,y,3.93,.025,.14,.43,tar)
            if i%2:box(s*1.39,y,3.41,.045,.047,.5,'90847a')
        for y in (-.45,.01):
            post(s*1.49,y,1.63,.038,3.96,zinc,6)
        for j in range(12):
            z=1.91+j*.305
            rod((s*1.49,-.45,z),(s*1.49,.01,z),.026,iron,5)
            if j%4==0:
                for y in (-.45,.01):rod((s*1.49,y,z),(s*1.28,y,z),.037,iron)
        # Small ring buoy lashed to gallery
        for j in range(16):
            def p(a):return (s*1.69,-4.13+.33*sin(a*pi/8),5.31+.33*cos(a*pi/8))
            rod(p(j),p(j+1),.08,'ddd8bf' if j%4==1 else 'ac5940',6)
        for x,y,z in [(1.62,-4.3,5.77),(1.32,1,5.81)]:
            forward=y>0
            a=(s*x,y,z)
            b=(s*1.39,14 if forward else -14,2.47)
            c=(s*.3,36 if forward else -36,2.63 if forward else 1.25)
            post(c[0],c[1],c[2]-.26,.048,.3,iron)
            rod(b,(s*1.69,b[1],1.6),.043,haze)
            rod(a,b,.021,slate,4)
            rod(b,c,.019,slate,4)
    post(0,-1.64,4.64,.132,3.69,iron,10,.55)
    post(0,-1.64,8.32,.1,.11,rope,8)
    rod((-.93,-1.64,7.5),(.93,-1.64,7.5),.047,haze,6)
    for s in sides:
        rod((s*.86,-1.64,7.5),(s*1.24,-2.46,5.89),.016,slate,4)
    with moving('Swallowtail',(0,-1.64,8.22),'z',19,3):
        for i in range(8):
            def tip(j,k):
                return (.19*sin(j*1.19)-.044*j,-1.68-j*.24,8.21-.047*j-k*(.79-.047*j))
            a=[tip(i,0),tip(i,1),tip(i+1,1),tip(i+1,0)]
            if i==7:a.insert(3,tip(6,.5))
            for s in sides:add(a[::s],'ddddce' if i in (2,3) else 'a44738')

def deckwork():
    for y,z in [(-30,1.32),(-19,1.55),(-10,1.63),(4,1.64),(14,1.64),(24,1.77),(32,2.14)]:
        post(0,y,z-.08,.56,.15,slate,16)
        post(0,y,z+.07,.48,.094,iron,16)
        post(0,y,z+.164,.398,.023,wet,16)
        for s in sides:
            box(.43*s,y,z+.13,.1,.31,.091,zinc)
        rod((0,y-.17,z+.22),(0,y+.17,z+.22),.034,haze)
        for i in range(10):
            a=i*pi/5
            post(.434*cos(a),y+.434*sin(a),z+.162,.026,.019,zinc,6)
        for j in sides:
            post(0,y+j*.15,z+.17,.034,.057,haze,8)
    for y,z in [(-33,1.24),(-15,1.6),(18,1.67),(34,2.33)]:
        box(0,y,z-.09,.53,1.16,.21,slate,.07)
        for s in sides:
            post(0,y+s*.32,z+.12,.134,.32,wet,10)
            post(0,y+s*.32,z+.44,.17,.063,haze,10)
    # Loose coil clear of the folding rails, with a short trailing end.
    for i in range(88):
        def turn(q):
            a=q*tau/16
            r=.09+.0046*q
            return (.62+r*cos(a),5.48+r*sin(a),1.71+.008*sin(3*a))
        rod(turn(i),turn(i+1),.036,rope,5)
    rod(turn(88),(.12,4.93,1.706),.036,rope,5)
    # Foredeck warping drum, paired folding guard rails
    post(0,8,1.62,.56,.19,slate,16,.88)
    post(0,8,1.81,.47,.061,haze,16)
    with moving('Capstan',(0,8,1.87),'z',360,4):
        post(0,8,1.87,.38,.25,wet,16,.71)
        post(0,8,2.12,.27,.19,iron,16,1.54)
        post(0,8,2.31,.44,.09,zinc,16)
        post(0,8,2.4,.37,.028,slate,16)
        post(0,8,2.42,.135,.097,rope,6)
        for j in range(6):
            a=j*pi/3
            rod((.13*cos(a),8+.13*sin(a),2.44),(.36*cos(a),8+.36*sin(a),2.44),.032,haze if j else rope,6)
        for i in range(3):post(0,8,2.04+.057*i,.324,.052,rope if i!=1 else '927859',16)
    for s in sides:
        # Full travel must clear the capstan and the fixed outer lifeline.
        x=1.65*s
        for j in sides:
            box(x,8+j*.96,1.64,.25,.29,.14,iron,.042)
            rod((x,7.82+j*.96,1.78),(x,8.18+j*.96,1.78),.081,slate,8)
        with moving(('Port' if s==-1 else 'Starboard')+' folding rail',(x,8,1.78),'y',-s*82,6,.22*s):
            for j in sides:
                post(x,8+j*.96,1.78,.044,.94,zinc,6)
                rod((x,8+j*.96,2.72),(x,8+j*.82,2.86),.045,zinc,6)
            rod((x,7.18,2.86),(x,8.82,2.86),.051,zinc,6)
            rod((x,7.04,2.31),(x,8.96,2.31),.031,iron,5)
            rod((x,7.6,2.86),(x,8.4,2.86),.066,rope,8)

def stern():
    box(0,-33.8,-3.9,.21,2.52,2.99,slate,.08,dy=.32)
    for s in sides:
        x=s*1.37
        rod((s*.92,-27,-2.23),(x,-32.9,-2.85),.18,slate,12,.78)
        rod((0,-32,-2.18),(x,-32.42,-2.85),.096,wet,8)
        with moving(('Port' if s<0 else 'Starboard')+' screw',(x,-33,-2.85),'y',s*360,2):
            rod((x,-32.74,-2.85),(x,-33.26,-2.85),.226,'926f49',12,.76)
            rod((x,-33.26,-2.85),(x,-33.49,-2.85),.171,'ac8759',12,.23)
            for j in range(3):
                sections=[]
                for r,w,twist in [(.14,.13,0),(.36,.204,.03),(.68,.255,.13),(.84,.194,.24),(.91,.079,.32)]:
                    a=tau*j/3+s*twist
                    def vertex(i):
                        v=w*cos(i*pi/4)
                        return (x+r*cos(a)-v*sin(a),-33+s*v*.48-.036*sin(i*pi/4),-2.85+r*sin(a)+v*cos(a))
                    sections.append([vertex(i) for i in range(8)])
                loft(sections,'a78353')
def trim():
    for s in sides:
        for i in range(18):
            y=-13.5+1.5*i
            for j in range(4):
                stripe(s*1.25,y+j*.32,1.659,s*1.25,y+j*.32+.25,.047,tar)
        for y in (-12,-7,6,10,12):
            x=s*1.54
            box(x,y,1.646,.31,1.64,.035,slate)
            for j in range(10):
                stripe(x-.12,y-.696+j*.152,1.689,x+.12,y-.696+j*.152,.064,iron)
        for z in (2.53,3.61):
            x=s*(1.53 if z<3 else 1.48)
            rod((x,-3.23,z),(x,-.68,z),.038,zinc,6)
            for i in range(4):
                y=-3.23+i*.85
                rod((x,y,z),(s*1.26,y,z),.029,iron,5)
        for j in range(12):
            y=-3.06+j*.26
            box(s*1.328,y,5.28,.118,.169,.088,wet)
        for j in range(6):
            y=-2.94+j*.42
            box(s*1.338,y,1.88,.118,.29,.193,iron)
            box(s*1.401,y,1.9,.023,.23,.15,slate)
        rod((s*1.12,-2.52,4.71),(s*1.12,-2.52,6.38),.065,zinc,8)
        rod((s*1.12,-2.52,6.34),(s*.8,-2.52,6.34),.054,iron,6)

skin()
tower()
trim()
stern()
deckwork()
finish((0,6.5,2.45))
