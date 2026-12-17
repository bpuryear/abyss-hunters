"""Näcken class, 1987. Imagined Baltic harbour vignette, before lengthening."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *
from deck_paint import bake, soft_patch

begin('nacken', 49.5)
smooth = []
Z, D = -1.63, 1.54
tar, wet, pine, dry, rim = '111e22', '1d2b2e', '2c3e3d', '415150', '697773'
chalk, brass, flax = 'dadcca', 'b79053', 'b29d78'


def skin(rows, paint):
    """Keep one normal at each shared vertex across differently painted panels."""
    n = len(rows[0])
    for j, row in enumerate(rows):
        first = len(base.v)-n
        base.v.extend(row)
        if j == 0:
            continue
        for i in range(n):
            a, b = first+i, first+(i+1)%n
            smooth.append(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c = paint(i,j)
            base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
    add(rows[0][::-1], wet)
    add(rows[-1], dry)


def hull():
    # Full, high shoulders at the bow and a long, fine run aft.
    frames = [(-23.55,.31),(-23,.43),(-22,.64),(-21,.88),(-20,1.16),
              (-19,1.46),(-18,1.75),(-17,2.02),(-16,2.26),(-15,2.46),
              (-14,2.61),(-13,2.72),(-12,2.79),(-11,2.83)]
    frames += [(y,2.85) for y in range(-10,17)]
    frames += [(17,2.84),(18,2.81),(19,2.76),(20,2.69),(21,2.59),
               (22,2.45),(23,2.23),(23.6,2.01),(24,1.75),(24.32,1.41),
               (24.55,1.02),(24.7,.55),(24.75,.055)]
    rows = []
    for y,r in frames:
        a,b = (acos(h/max(1.96,r)) for h in (1.71,1.42))
        angles = [a*i/10 for i in range(10)]+[a,a+.022,b]
        angles += [b+(pi/2-b)*i/8 for i in range(1,9)]
        angles += [pi/2+pi*i/32 for i in range(1,17)]
        half = [(r*sin(q),y,Z+r*cos(q)) for q in angles]
        rows.append(half+[(-x,y,z) for x,y,z in half[-2:0:-1]])

    def color(i,j):
        k = min(i,71-i)
        if min(frames[j-1][1],frames[j][1]) < 1.96:
            return wet
        if k < 10:
            return random.choice([pine,'2c3d3c','2e403f'])
        if k == 10:
            return random.choice(['596158','686d5e','495750'])
        return tar if k == 11 else ('233335' if k < 22 else wet)
    skin(rows,color)

    # Pairs of worn draught ladders follow the curved shoulder.
    for y in (-12,19):
        j = next(j for j,p in enumerate(frames) if p[0] == y)
        for s in sides:
            for k in range(5,13):
                def point(u,v):
                    def edge(row):
                        return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z = edge(rows[j]).lerp(edge(rows[j+1]),v)
                    return s*(x+.009),y,z+.008
                end = .44 if k%2 else .53
                add([point(.1,.28),point(.43,.28),point(.43,end),point(.1,end)][::s],chalk)


def stern():
    for i in range(4):
        t = pi/4+i*pi/2
        def plane(r,y,l,w):
            return [(r*cos(t)-w*sin(t)*cos(q),y+l*sin(q),Z+r*sin(t)+w*cos(t)*cos(q))
                    for q in [-j*tau/24 for j in range(24)]]
        skin([plane(*p) for p in [(.39,-20,2.54,.29),(1.5,-20.38,2,.21),
              (3.74,-21.11,1.14,.105),(3.82,-21.14,1.06,.079)]],
             lambda i,j: rim if j == 3 else pine)
    rod((0,-23.51,Z),(0,-24.75,Z),.31,'856343',24,.43)
    for i in range(5):
        t = i*tau/5
        def petal(r,offset,w):
            return [(r*cos(t)-(offset+w*cos(q))*sin(t),
                     -24+.075*sin(q)+.52*w*cos(q),Z+r*sin(t)+(offset+w*cos(q))*cos(t))
                    for q in [-j*tau/16 for j in range(16)]]
        loft([petal(*p) for p in [(.18,0,.14),(.64,.09,.32),(1.18,.29,.32),
                                   (1.37,.5,.21),(1.39,.64,.04)]],brass)


def deck():
    last = None
    for y,w,z in [(-18,.12,.14),(-16,.58,.72),(-14,.89,1.24),(-12,1.1,1.48)]+[
            (y,1.16,D) for y in range(-10,18)]+[(19,1.14,1.47),(21,1.04,1.28),
            (22,.93,1.07),(23,.67,.79),(23.7,.32,.4),(24,.09,.19)]:
        a = [(.84*w,y,z),(.96*w,y,z-.045),(w,y,z-.14),(w,y,z-.38),(.94*w,y,z-.74)]
        row = a+[(-x,y,z) for x,y,z in reversed(a)]
        if last:
            join(last,row,[pine,dry,rim,pine,wet,tar,wet,pine,rim,dry])
        else:
            add(row[::-1],wet)
        last = row
        if -10 < y <= 17:
            for s in sides:
                for i in range(3):
                    x = s*(.14+.28*i)
                    stripe(x,y-.993,D+.004,x,y-.007,.269,random.choice(['394b49','344644','374847']))
                stripe(s*.89,y-1,D+.007,s*.89,y,.031,'b5baac')
                for j in range(3):
                    box(s*1.16,y-.83+.29*j,D-.34,.016,.213,.109,tar,.006,rim)
                post(.94*s,y-.17,D,.022,.018,rim)
    add(last,wet)
    for y in (-8.2,-2.7,9.1,15.8):
        circle(0,y,D+.009,.51,.042,'b8a069')
        for i,(r,c) in enumerate([(.473,tar),(.43,rim),(.372,dry)]):
            post(0,y,D+.006+i*.028,r,.028,c,32)
        for i in range(12):
            t = i*tau/12
            post(.32*cos(t),y+.32*sin(t),D+.09,.02,.014,steel,6)
        for s in sides:
            post(0,y+.093*s,D+.09,.017,.061,wet)
        rod((0,y-.113,D+.15),(0,y+.113,D+.15),.018,rim)
    for y in (-6,14):
        for s in sides:
            x = s*.59
            box(x,y,D+.004,.36,.8,.054,wet,.052)
            for k in sides:
                post(x,y+k*.2,D+.058,.118,.21,wet,16,.76)
                post(x,y+k*.2,D+.268,.127,.038,rim,16)


def sail():
    # A broad brow with a slim trailing edge, deep coaming and inset glass.
    def contour(z,y,l,w):
        return [(w*cos(q)*(1+.32*sin(q)),y+l*sin(q),z) for q in [i*tau/56 for i in range(56)]]
    rows = [contour(*p) for p in [(1.18,3.47,4.68,1.21),(1.61,3.53,4.24,1.08),
            (1.93,3.61,3.95,.98),(2.25,3.69,3.78,.94),(5.1,3.87,3.35,.89),
            (5.18,3.88,3.32,.91),(5.56,3.88,3.31,.92),(5.66,3.88,3.27,.88),
            (5.71,3.88,3.22,.83)]]
    skin(rows,lambda i,j: [None,wet,pine,'324543','334745',rim,wet,dry,rim][j])
    for s in sides:
        def panel(i,u,v,d):
            def edge(j):
                return V(rows[j][i%56]).lerp(V(rows[j][(i+1)%56]),u)
            x,y,z = edge(3).lerp(edge(4),v)
            return s*(x+d),y,z
        for i in range(-9,9):
            p = panel(i,0,.94,.075)
            rod(p,panel(i,1,.94,.075),.018,rim,7)
            rod(panel(i,0,.94,-.01),p,.021,rim,7)
            for k in range(3):
                u,w = random.uniform(.02,.17),random.uniform(.018,.083)
                b = random.uniform(.48,.88)
                add([panel(i,a,v,.008) for a,v in [(u,b),(u+w,b),(u+w,.94),(u,.94)]][::s],
                    random.choice(['414f49','2d4140','394a45']))
        # Small enamelled three-crown roundel.
        for x,r,c in [(.972,.326,brass),(.984,.301,'174a66')]:
            rod((s*.86,4.86,4.14),(s*x,4.86,4.14),r,c,32)
        for y,z in [(4.75,4.19),(4.97,4.19),(4.86,4.026)]:
            for i in (-1,0,1):
                rod((s*.991,y+i*.042,z),(s*.991,y+i*.061,z+.075),.022,'e8be56',6,.61)
            rod((s*.991,y-.071,z),(s*.991,y+.071,z),.024,'e8be56',6)
    for i in range(5,23):
        def pane(u,v):
            def edge(j):
                return V(rows[j][i]).lerp(V(rows[j][i+1]),u)
            x,y,z = edge(5).lerp(edge(6),v)
            return x*1.019,y+.01,z
        for a,b,c in [(.1,.77,'385e65'),(.77,.87,'82a3a2')]:
            add([pane(.08,a),pane(.92,a),pane(.92,b),pane(.08,b)],c)
    box(0,5.94,5.706,1.02,1.22,.071,rim,.31,tar)
    for x,y,h,r in [(0,1.79,1.33,.102),(-.19,2.79,2.15,.111),(.23,3.35,1.67,.087),(0,4.42,3.01,.078)]:
        post(x,y,5.7,r*1.74,.18,rim,16)
        post(x,y,5.88,r,h,wet,16,.8)
        post(x,y,5.88+h,r,.083,rim,16)


def deckhand():
    # Looking out to starboard, waving to someone on the quay.
    x,y = .21,11.3
    def p(a,b,h):
        return x+a,y+b,D+h
    wool,cloth,oilskin,skin = '243844','35505e','d96a29','be805b'
    soft_patch(base,x,y,D+.009,.44,.61,wet,'374847')
    for s in sides:
        a,b = s*.088,s*.21
        soft_patch(base,x+a+.03,y+b,D+.011,.23,.142,tar,'2e4240')
        box(x+a+.064,y+b,D+.012,.314,.134,.091,tar,.035)
        oval(*p(a+.106,b,.098),.106,.072,.069,wet)
        post(*p(a,b,.081),.08,.211,wet,12,1.11)
        rod(p(a,b,.253),p(a+.036,s*.178,.53),.091,wool,12,1.18)
        oval(*p(a+.036,s*.178,.53),.106,.102,.101,cloth)
        rod(p(a+.036,s*.178,.54),p(0,s*.112,.936),.108,cloth,12,1.15)
    oval(*p(0,0,.931),.159,.23,.163,wool,16)
    loft([[(x+.145*r*cos(t),y+.22*r*sin(t),D+h) for t in [i*tau/16 for i in range(16)]]
          for h,r in [(.941,1.05),(1.13,.9),(1.36,1.11),(1.45,.97),(1.5,.4)]],cloth)
    oval(*p(0,0,1.02),.161,.236,.062,tar,14)
    box(x+.156,y,D+.996,.014,.092,.049,brass)
    for s in sides:
        oval(*p(.12,s*.105,1.31),.092,.111,.226,oilskin,14)
        rod(p(.191,s*.065,1.296),p(.191,s*.154,1.296),.024,chalk,8)
        rod(p(.166,s*.069,1.225),p(.166,s*.152,1.225),.029,wet,8)
        oval(*p(-.061,s*.1,1.427),.124,.119,.077,'bd5225')
    post(*p(0,0,1.46),.096,.127,wool,16)
    with moving('Turning watchkeeper',p(0,0,1.55),'z',-56,6,.76):
        oval(*p(.02,.025,1.656),.115,.107,.139,skin,16)
        oval(*p(-.033,.021,1.689),.101,.112,.111,'693f2d',14)
        for s in sides:
            oval(*p(.011,.025+s*.102,1.642),.026,.018,.037,skin)
            oval(*p(.124,.025+s*.044,1.658),.009,.009,.01,tar,8)
            rod(p(.119,.025+s*.024,1.68),p(.109,.025+s*.065,1.682),.008,'50322a',7)
        oval(*p(.129,.025,1.636),.025,.019,.022,skin)
        rod(p(.122,.001,1.597),p(.122,.049,1.597),.005,'754230',6)
        oval(*p(.009,.023,1.753),.14,.134,.083,'d6a343',16)
        post(*p(.008,.023,1.69),.144,.052,'edba54',20,.98)
        for i in range(24):
            a = i*tau/24
            post(*p(.008+.143*cos(a),.023+.143*sin(a),1.694),.006,.042,'ca8e34',5)
    # One hand on hip. The other swings from a fixed elbow.
    rod(p(0,-.187,1.39),p(-.032,-.372,1.131),.098,cloth,12,.78)
    oval(*p(-.032,-.372,1.131),.078,.078,.078,wool)
    rod(p(-.032,-.372,1.131),p(.132,-.231,1.052),.074,cloth,12,.73)
    oval(*p(.136,-.179,1.059),.056,.078,.051,'ac8754')
    rod(p(0,.19,1.389),p(.04,.498,1.42),.101,cloth,12,.76)
    elbow = p(.04,.498,1.42)
    oval(*elbow,.082,.082,.082,wool)
    with moving('Waving mitten',elbow,'x',48,2,.13):
        rod(elbow,p(.086,.629,1.684),.078,cloth,12,.74)
        rod(p(.08,.61,1.647),p(.09,.635,1.693),.063,rim,12)
        oval(*p(.096,.659,1.742),.043,.057,.087,'c69e62',12)
        oval(*p(.093,.605,1.742),.03,.029,.047,'be8f51',10)


def fender():
    y,z = 10.41,D+1.31
    soft_patch(base,.68,y,D+.009,.24,.34,tar,'374847')
    box(.68,y,D+.01,.31,.33,.057,wet,.054)
    for s in sides:
        for k in sides:
            post(.68+s*.094,y+k*.106,D+.067,.02,.018,brass,6)
    post(.68,y,D+.067,.061,1.272,rim,12)
    rod((.68,y,z),(1.88,y,z),.052,dry,12)
    rod((.68,y,z-.59),(1.38,y,z),.031,rim,10)
    rod((1.72,y,z),(1.854,y,z),.071,brass,14)
    with moving('Laced cork fender',(1.79,y,z),'x',26,3,.55):
        def p(x,a,h):
            return 1.79+x,y+a*cos(.227)+h*sin(.227),z+h*cos(.227)-a*sin(.227)
        rod(p(0,0,0),p(0,0,-.42),.023,flax,9)
        for s in sides:
            rod(p(0,0,-.38),p(.162*s,0,-.552),.018,flax,8)
        levels = [(-1.04,.112),(-.991,.184),(-.946,.21),(-.58,.21),(-.53,.186),(-.49,.125)]
        loft([[p(r*cos(t),r*sin(t),h) for t in [i*tau/20 for i in range(20)]]
              for h,r in levels],'b77640','dfa55e')
        for i in range(10):
            t = i*tau/10
            for (a,r),(b,w) in zip(levels,levels[1:]):
                rod(p(r*cos(t),r*sin(t),a),p(w*cos(t),w*sin(t),b),.013,flax,6)
        for h in (-.932,-.622):
            rod(p(0,0,h),p(0,0,h+.054),.226,wet,20)
            rod(p(0,0,h+.021),p(0,0,h+.032),.229,chalk,20)


hull()
stern()
deck()
sail()
deckhand()
fender()
bake(base,.68)
finish((.74,10.99,D+.97),smooth)
