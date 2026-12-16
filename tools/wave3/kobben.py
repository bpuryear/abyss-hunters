"""Kobben, 1987. A painted portrait after Utstein, with a quay-side work loop.
Sections, paint wear and fittings are artistic estimates. Metres, bow +Y.
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

begin('kobben',45.2)
smooth=[]
tar='111a20'
wet='233139'
slate='37464b'
paint='445458'
edge='617275'
metal='90a19e'
bone='dbdbc9'
copper='ad8255'
D=1.53


def fair(rows, shade_at):
    """Share vertices for continuous normals across paint boundaries."""
    start=len(base.v)
    n=len(rows[0])
    for j,row in enumerate(rows):
        base.v.extend(row)
        if j:
            for i in range(n):
                a=start+(j-1)*n+i
                b=start+(j-1)*n+(i+1)%n
                smooth.append(len(base.f))
                base.f.append((a,b,b+n,a+n))
                c=shade_at(i,j)
                base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
    add(rows[0][::-1],wet)
    add(rows[-1],slate)


def shell():
    rows=[]
    # Raised forefoot and a long, pinched afterbody.
    stations=[(-21.78,.23),(-21.45,.34),(-21,.43),(-20,.56),(-19,.72),
              (-18,.91),(-17,1.13),(-16,1.36),(-15,1.56),(-14,1.75),
              (-13,1.91),(-12,2.04),(-11,2.15),(-10,2.23),(-9,2.29),
              (-8,2.33),(-7,2.345)]+[(y,2.35) for y in range(-6,14)]
    stations.extend([(14,2.343),(15,2.33),(16,2.31),(17,2.28),(18,2.24),
                     (19,2.18),(20,2.08),(20.7,1.95),(21.2,1.78),(21.6,1.57),
                     (21.95,1.32),(22.21,1.05),(22.4,.78),(22.55,.4),(22.6,.046)])
    for y,r in stations:
        z=-1.25+.43*max(0,(y-16)/6.6)**2
        high=acos(min(cos(.11),(.17-z)/r))
        low=max(high+.09,acos(min(1,(-.16-z)/r)))
        angles=[u+(v-u)*i/m for u,v,m in [(0,high,10),(high,low,3),(low,pi,19)]
                for i in range(m)]+[pi]
        half=[(r*sin(t),y,z+r*cos(t)) for t in angles]
        rows.append(half+[(-x,u,h) for x,u,h in half[-2:0:-1]])
    def color(i,j):
        k=min(i,63-i)
        if stations[j][1]<1.49 and stations[j][0]<0:return wet
        if k<8:return random.choice(['39494e','39484c','39474c'])
        if k<10:return '334247'
        if k==10:return '4c5d5b'
        if k<13:return '1c292d'
        return ['303d40','2c383d','263237','222f35'][min(3,(k-13)//5)]
    fair(rows,color)
    for s in sides:
        for j in (10,40):
            for k in range(3,10):
                for i in range(2):
                    def point(t,u):
                        def at(row):
                            return V(row[k]).lerp(V(row[k+1]),u)
                        x,y,z=at(rows[j]).lerp(at(rows[j+1]),t)
                        return (s*(x+.012),y,z+.008)
                    t=.41+.27*i
                    add([point(t,.14),point(t,.32),point(t+.13,.32),point(t+.13,.14)][::s],bone if not i else edge)


def walkway():
    # Variable-width casing with a rolled deck edge.
    path=[(-17.9,.05,-.31),(-16,.46,.39),(-14,.73,.95),(-12,.89,1.31),
          (-10,1,D)]+[(y,1,D) for y in range(-8,19,2)]+[(19,.94,1.51),
          (20,.82,1.4),(21,.65,1.1),(21.9,.38,.6),(22.32,.09,-.23)]
    prev=None
    for y,w,h in path:
        a=[(.88*w,y,h),(.97*w,y,h-.033),(w,y,h-.123),(w,y,h-.49),(.83*w,y,h-.88)]
        row=a+[(-x,u,z) for x,u,z in reversed(a)]
        if prev:
            cs=[edge,paint,slate,wet]
            join(prev,row,[slate]+cs+[wet]+cs[::-1])
            x0,y0,h0=prev[2]
            for s in sides:
                n=round((y-y0)/.4)
                if -14<y<=21:
                    for i in range(n):
                        def patch(t,z,width,depth,c,off):
                            def p(a,b):
                                return (s*(x0+(w-x0)*a+off),y0+(y-y0)*a,h0+(h-.123-h0)*a-b)
                            add([p(t,z),p(t,z+depth),p(t+width,z+depth),p(t+width,z)][::s],c)
                        t=(i+.16)/n
                        patch(t,.051,.69/n,.157,edge,.006)
                        patch(t+.026/n,.048,.633/n,.139,tar,.013)
                        if random.random()<.36:
                            patch(t,.212,.12/n,random.uniform(.055,.146),'615448',.012)
                if -10<y<=18:
                    for i in range(5):
                        x=s*(.08+i*.164)
                        stripe(x,y0+.023,D+.008,x,y-.023,.145,random.choice(['404f53','435257','415156']))
                    stripe(.812*s,y0,D+.012,.812*s,y,.026,metal)
                    for i in range(2):
                        x=.79*s
                        post(x,y0+.11+i,D+.008,.025,.014,wet,5)
        else:add(row[::-1],wet)
        prev=row
    add(prev,wet)


def lettering(s):
    # Hand-drawn condensed shipyard lettering, units on a 4 x 8 grid.
    glyphs={'S':'473818070504344341301001', '3':'0838474534143443413000', '0':'103041473818070110',
            '2':'0718384745010040','U':'080110304148','T':'0848 2820',
            'E':'48080040 0434','I':'0838 1810 0030','N':'00084048'}
    for name,y,z,k in [('S302',-.75,4.76,.078),('UTSTEIN',-2.19,4.76,.022)]:
        for j,ch in enumerate(name):
            for segment in glyphs[ch].split():
                pts=[(s*.808,y+s*((j-(len(name)-1)*.5)*6+int(a)-2)*k,z+int(b)*k)
                     for a,b in zip(segment[::2],segment[1::2])]
                for a,b in zip(pts,pts[1:]):
                    rod(a,b,k*.58,bone,5)


def sail():
    def section(z,a,b,w):
        return [(w*cos(i*pi/16),b+w*sin(i*pi/16),z) for i in range(17)]+[
                (-w*cos(i*pi/16),a-w*sin(i*pi/16),z) for i in range(17)]
    # The low forward step rises from the casing in a continuous arc.
    rows=[section(*r) for r in [(1.44,2.3,9.12,.878),(1.69,2.3,9.01,.87),
          (2,2.3,8.8,.855),(2.42,2.3,8.42,.84),(2.75,2.3,7.98,.827),
          (3.01,2.3,7.37,.82),(3.14,2.3,6.83,.817),(3.18,2.3,6.39,.81)]]
    fair(rows,lambda i,j:'29373d' if j<7 else paint)
    # Keep the sides parallel above the flared foot for painted letters.
    rows=[section(*r) for r in [(1.455,-3.15,4.52,.94),(1.78,-3.08,4.49,.873),
          (2.65,-2.93,4.43,.806),(3.23,-2.84,4.42,.8),(4.2,-2.72,4.42,.8),
          (5.94,-2.67,4.42,.8),(6.17,-2.66,4.42,.79),(6.26,-2.62,4.4,.75),
          (6.3,-2.59,4.38,.69)]]
    fair(rows,lambda i,j:['','233138','29373c','2b393e','2e3c41','303d43','2c393e',paint,edge][j])
    for s in sides:
        lettering(s)
        for y in (-2.63,.31,3.46):
            box(s*.801,y,3.24,.01,.02,2.7,wet)
        rod((s*.823,-1.91,5.94),(s*.823,3.38,5.94),.028,edge)
        for i in range(10):
            y=-1.91+i*.58
            rod((s*.78,y,5.94),(s*.845,y,5.94),.031,paint)
            length=random.uniform(.1,.53)
            box(s*.802,y,5.92-length,.008,.028,length,'41494a')
        for j in range(10):
            z=3.37+j*.294
            rod((s*.866,3.79,z),(s*.866,4.16,z),.026,metal)
            for y in [3.79,4.16]:rod((s*.79,y,z),(s*.877,y,z),.024,edge)
        for j in range(7):
            box(s*.825,4.68+j*.31,2.91,.036,.21,.073,tar)
        for y in (-1.98,-.45,1.28):
            x=.51*s
            post(x,y,6.29,.025,.226,metal)
            if y> -1.98:rod((x,y,6.5),(x,-1.98 if y<0 else -.45,6.5),.021,edge)
    for w,z,c in [(1.16,6.303,edge),(1,6.334,tar)]:
        box(0,3.55,z,w,1.93,.031,c,.37)
    for x,y,h,r in [(0,2.07,2.86,.123),(-.27,.96,1.77,.094),(.23,.29,2.25,.102),(0,-1.04,1.03,.188)]:
        post(x,y,6.3,r*1.54,.26,paint,12)
        post(x,y,6.51,r,h,wet,12,.85)
        post(x,y,6.51+h,r*.86,.23,edge,12)
        post(x,y,6.74+h,r*.89,.09,tar,12)
    # Small Norwegian colours at the after corner.
    post(0,-2.42,6.29,.029,1.98,metal)
    for s in sides:
        for u,v,c in [(0,.32,'b83c3a'),(.32,.38,bone),(.38,.49,'253754'),(.49,.55,bone),(.55,1.27,'b83c3a')]:
            for a,b,col in [(0,.28,c),(.28,.34,bone),(.34,.45,'253754'),(.45,.51,bone),(.51,.79,c)]:
                def p(t,h):
                    return (.088*sin(6*t),-2.42-t,7.38+h-.11*t)
                add([p(u,a),p(u,b),p(v,b),p(v,a)][::s],'253754' if u==.38 else col)


def tail():
    rod((0,-21.74,-1.25),(0,-22.6,-1.25),.252,'796443',16,.28)
    for i in range(5):
        def point(r,u,v):
            t=i*tau/5
            return (r*cos(t)-u*sin(t),-22.06+v,-1.25+r*sin(t)+u*cos(t))
        loft([[point(r,u+w*cos(t),.065*sin(t)+w*.42*cos(t)) for t in [j*tau/12 for j in range(12)]]
              for r,u,w in [(.16,0,.09),(.62,.07,.22),(.89,.18,.24),(1.09,.33,.15),(1.13,.39,.05)]],copper)
    for i in range(4):
        t=i*pi/2
        def section(r,a,b,w):
            return [(r*cos(t)-sin(t)*w*cos(q),a+b*sin(q),-1.25+r*sin(t)+cos(t)*w*cos(q))
                    for q in [-tau*j/16 for j in range(16)]]
        length=[2.33,2.71,2.33,2.18][i]
        loft([section(.34,-19.47,1.58,.155),section(length-.1,-20.07,1.01,.087),
              section(length,-20.07,.97,.049)],slate,paint)


def moorings():
    # Lay a single continuous spiral, then sweep a bundle of hanging bights
    # over the deck lip. Carry the section frame along each curved line.
    def line(path):
        pts=[V((x,y,D+z)) for x,y,z in path]
        up=V((0,0,1))
        rows=[]
        for i,p in enumerate(pts):
            axis=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            a=axis.cross(up).normalized()
            up=a.cross(axis)
            rows.append([p+.031*(cos(t)*up+sin(t)*a) for t in [j*tau/6 for j in range(6)]])
        def yarn(i,j):
            if j<=2 or j>=len(path)-2:return 'd5be8c'
            return ['327875','449d8b','53a999','469487'][(i+j)%4]
        fair(rows,yarn)

    spiral=[]
    for j in range(89):
        t=j*tau/22
        r=.083+.069*j/22
        spiral.append((1.53*r*cos(t),12.01+r*sin(t),.047))
    spiral.extend([(.546,12.17,.047),(.59,12.23,.047),(.678,12.28,.047),(.79,12.31,.047)])
    # Paint an occlusion patch into each turn. Follow the coil instead of
    # darkening the clean deck outside the rope or the gap at its centre.
    for (x,y,_),(u,v,_) in zip(spiral,spiral[1:]):
        stripe(x,y,D+.007,u,v,.082,'202e31')
    line(spiral)
    for i in range(3):
        x=.45+.08*i
        y=15.08
        w=.277-.076*i
        r=1.1+.036*i
        h=(-.28,-.16,-.11)[i]
        for end in (y-w,y+w):
            stripe(x,end,D+.007,.87,end,.079,'263336')
        path=[(x,y-w,.049),(.89,y-w,.049),(r-.07,y-w,.02),(r,y-w,-.059)]
        path.extend((r+.038*sin(t),y-w*cos(t),h-w*sin(t)) for t in [j*pi/9 for j in range(10)])
        path.extend([(r,y+w,-.059),(r-.07,y+w,.02),(.89,y+w,.049),(x,y+w,.049)])
        line(path)
    box(.35,15.08,D+.01,.17,.46,.088,wet,.03)
    for s in sides:
        post(.35,15.08+.13*s,D+.09,.047,.088,metal)
    rod((.35,14.75,D+.205),(.35,15.41,D+.205),.05,edge,8)
    # Chipped safety paint, streaks left by wet lines and worn deck panels.
    circle(0,13.57,D+.014,.48,.032,'ba8847')
    for i in range(112):
        x=random.uniform(-.805,.805)
        y=random.uniform(9.88,17.63)
        stripe(x,y,D+.017,x+random.uniform(-.03,.03),y+random.uniform(.033,.32),
               random.uniform(.006,.024),random.choice(['5a6666','66594d','233238','344247']))
    for y in (10.02,16.95):
        for s in sides:
            box(s*.41,y,D+.012,.53,.47,.022,wet,.05)
            for i in range(7):
                x=s*(.2+.07*i)
                stripe(x,y-.186,D+.04,x,y+.186,.034,edge)


def workdeck():
    for y in (-7,11,16):
        post(0,y,D+.014,.56,.049,tar,24)
        post(0,y,D+.06,.49,.036,edge,24)
        post(0,y,D+.094,.44,.043,paint,24)
        for j in range(10):
            a=j*tau/10
            post(.392*cos(a),y+.392*sin(a),D+.134,.025,.024,metal,6)
        box(0,y,D+.137,.082,.47,.043,wet)
        box(0,y,D+.176,.277,.045,.035,metal)
    y=13.57
    post(0,y,D+.004,.413,.01,'192629',32)
    post(0,y,D+.014,.378,.072,edge,24)
    with moving('Foredeck warping drum',(0,y,D+.086),'z',360,4):
        post(0,y,D+.09,.33,.17,slate,18,.71)
        post(0,y,D+.26,.235,.22,slate,18,1.38)
        for j in range(4):
            post(0,y,D+.197+j*.047,.27,.042,'a88d68',18)
        post(0,y,D+.48,.342,.06,metal,18)
        post(0,y,D+.54,.297,.05,wet,18)
        for j in range(5):
            a=j*tau/5
            rod((0,y,D+.59),(.267*cos(a),y+.267*sin(a),D+.59),.04,bone if not j else edge)
        post(0,y,D+.59,.087,.076,copper)
    for s,name in [(-1,'Port'),(1,'Starboard')]:
        x=s*.693
        for yy in (y-1,y+1):
            box(x,yy,D+.012,.163,.28,.136,slate,.035)
            rod((x,yy-.16,D+.16),(x,yy+.16,D+.16),.069,copper,8)
        with moving(name+' folding guard',(x,y,D+.16),'y',s*78,6 if s>0 else 12,.85+s*.6):
            for yy in (y-1,y+1):
                post(x,yy,D+.16,.034,.82,metal)
                rod((x,yy,D+.98),(x,yy+(y-yy)*.11,D+1.09),.037,metal)
            rod((x,y-.89,D+1.09),(x,y+.89,D+1.09),.039,metal)
            rod((x,y-1,D+.55),(x,y+1,D+.55),.028,paint)
            for j in sides:
                rod((x,y+j*.43,D+1.09),(x,y+j*.77,D+1.09),.043,'be8351',8)


shell()
walkway()
sail()
tail()
moorings()
workdeck()
# Include the outboard line above the photo toolbar in rough water.
finish((0,13.72,1.18),smooth)
