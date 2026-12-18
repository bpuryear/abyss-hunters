"""Kiev 051 in January 1987. Blender metres, forward +Y.
US Navy DN-SN-87-07363r for planform, DN-SN-86-06146 for the bow
and DN-SC-88-02554r for the flight-deck palette. Hidden details inferred.
"""
from slip import *
import kiev_lines, kiev_park, kiev_island, kiev_mounts
from frigate_pair import bake_recesses


def plating(H,L,flight,plan):
    # Hangar projects to port, but the steel hull has a much narrower beam.
    # Keep the boot topping level through the flare.
    widths=[(-136.5,8.6,6),(-129,12,9),(-114,14.8,13.5),(-85,15.45,15.1),
            (-60,15.45,15.5),(36,15.45,15.5),(63,15.45,14.6),(90,13,10),
            (106,11.42,7.1),(120,7.86,4.4),(130,3.41,1.72),(136.5,.19,.12)]
    last=None
    for y,w,b in widths:
        rake=max(0,y/136.5)**5*10
        depth=9.5*(1-.64*abs(y/L)**8)
        # The run rises to clear the four shaft lines and propeller discs.
        if y<0:depth=min(depth,max(1.65,2.25+.21*(y+108)))
        half=[(w,y,H-1.25),(w,y,H-4.8),(.55*w+.45*b,y-rake*.37,6),
              (b,y-rake,1.18),(b,y-rake,.88),(b*.997,y-rake,-.6)]
        for t,f in [(.95,.45),(.83,.76),(.6,.94),(.35,1)]:
            half.append((b*t,y-rake+4*f*(y/L)**8,-depth*f))
        row=half+[(-x,v,h) for x,v,h in reversed(half)]
        sideskin=[steel,'8499a4','7a909d','e1e6de','1c282e','a44539','943b32','7f332e','632e31']
        if last:
            for i,c in enumerate([deck]+sideskin+['50292a']+sideskin[::-1]):
                start=len(base.f)
                add([last[i-1],last[i],row[i]],c)
                add([last[i-1],row[i],row[i-1]],c)
                if i not in (0,4,5,15,16):smooth.extend([start,start+1])
        else:add(row[::-1],steel)
        last=row
    for i,c in enumerate(sideskin):
        add([row[i],row[-1-i],row[-2-i],row[i+1]],c)
    from mathutils.bvhtree import BVHTree
    paint_faces=set()
    plating=BVHTree.FromPolygons(base.v,base.f)
    rounded(0,125,-4.42,3.68,9.8,3.95,'943b32')
    for s in sides:
        for j in (1,2):
            x,y=s*j*4.33,-116+8*(j-1)
            rod((x,y,-6),(x*.87,y+29,-3.75),.56,red,9)
            rod((x,y+3,-6),(x*.78,y+4,-2),.34,red,6)
            rod((x,y-1.6,-6),(x,y,-6),.57,'846944',10,1.24)
            for k in range(5):
                a=tau*k/5
                def blade(r,d,v):return (x+r*cos(a+d),y+v,-6+r*sin(a+d))
                loft([[blade(r,d,h+b) for r,d,h in [(.45,0,0),(2.44,.03,-.1),(2.94,.34,-.4),
                     (2.71,.64,-.6),(1.74,.71,-.5),(.45,.59,-.28)]] for b in (-.12,0)],'98764d')
        box(s*5,-123,-8.24,.69,6.73,5.7,red,.22,dy=1)
        # Project both sides onto the flare below the paired gun platform.
        def face(v,h,offset):
            hit=plating.ray_cast(V((s*24,v,h)),V((-s,0,0)))[0]
            return (hit.x+s*offset,v,h)
        first_stroke=len(base.f)
        # Narrow figures with clipped curves and a short flag on the one.
        paths=[ [(-4,1),(-4,3.6),(-3.83,4.05),(-3.38,4.45),(-2.3,4.45),
                 (-1.84,4.05),(-1.65,3.6),(-1.65,.85),(-1.84,.4),(-2.3,0),
                 (-3.38,0),(-3.84,.4),(-4,1)],
                [(1.68,4.45),(-.27,4.45),(-.58,2.41),(-.03,2.65),(.96,2.65),
                 (1.56,2.36),(1.77,1.98),(1.77,.72),(1.47,.27),(.96,0),
                 (.12,0),(-.42,.28),(-.62,.85)],
                [(2.89,3.71),(3.69,4.45),(3.69,0)] ]
        for path in paths:
            for (u,v),(p,q) in zip(path,path[1:]):
                a,b=V((63+s*u,3.98+v)),V((63+s*p,3.98+q))
                m=(b-a).normalized()*.242
                n=V((-m.y,m.x))
                # Subdivide long strokes before projection. A single plane
                # between the endpoints cuts into the knuckle at z=6.
                count=ceil((b-a).length/.35)
                for i in range(count):
                    c=a.lerp(b,i/count)-m*(.48 if i==0 else 0)
                    d=a.lerp(b,(i+1)/count)+m*(.48 if i+1==count else 0)
                    add([face(*t,.075) for t in (c-n,d-n,d+n,c+n)][::s],'fffbed')
        # Dark Cyrillic ship name КИЕВ on the forward shoulder.
        strokes=[[(0,0,0,1),(0,.42,.77,1),(.25,.61,.8,0)],
                 [(0,0,0,1),(0,0,.76,1),(.76,0,.76,1)],
                 [(0,0,0,1),(0,0,.78,0),(0,1,.78,1),(0,.5,.62,.5)],
                 [(0,0,0,1),(0,0,.65,0),(0,1,.65,1),(0,.5,.65,.5),
                  (.65,0,.65,.45),(.65,.55,.65,1)]]
        for j,letter in enumerate(strokes):
            for u,v,p,q in letter:
                y=100+s*(j-1.9)*1.75
                a,b=V((y+s*u*1.58,10+v*1.81)),V((y+s*p*1.58,10+q*1.81))
                m=(b-a).normalized()*.1
                n=V((-m.y,m.x))
                add([face(*t,.062) for t in (a-m-n,b+m-n,b+m+n,a-m+n)][::s],ink)
        paint_faces.update(range(first_stroke,len(base.f)))
        for j in range(18):
            y=81+1.82*j
            add([face(y+d,h,.031) for d,h in [(0,13.47),(.57,13.47),(.57,13.85),(0,13.85)]][::s],ink)
        for j in range(13):
            y=65+1.8*j
            add([face(y+d,h,.025) for d,h in [(0,10.42),(.49,10.42),(.49,10.72),(0,10.72)]][::s],ink)
        for y in (-99,-72,-33,-9,9,29,46):
            x=s*15.52
            for i in range(3):
                d=y+i*.33
                add([(x,d,8.5),(x,d+.29,8.5),(x,d+.3,6.71+i*.42)][::s],'738990')
        # Anchor pocket and exposed flukes
        for a,r,c in [(0,1.21,shade),(.12,1,ink)]:
            oval(s*(8.9+a),116,11.97,.65,r,r*1.36,c)
        rod((s*9.62,116,12),(s*9.83,116,10),.24,black,7)
        for t in sides:rod((s*9.83,116,10),(s*9.82,116+t,10.76),.26,black,6,.63)

    cuts=sorted([a*L for a,*_ in plan]+[43])
    for a,b in zip(cuts,cuts[1:]):
        p=[(flight(y/L,s),y,H) for y,s in [(a,1),(b,1),(b,-1),(a,-1)]]
        q=[(x,y,H-1.45) for x,y,h in p]
        add(p,'555d61' if a<43 else '985747')
        add(q[::-1],shade)
        for i in (1,3):
            add([q[i-1],q[i],p[i],p[i-1]],steel)
        if a==-L:add([q[3],q[0],p[0],p[3]],ash)
        if b==L:add([q[1],q[2],p[2],p[1]],ash)
        for s in sides:
            def e(y,k,h):return (flight(y/L,s)+s*k,y,H+h)
            if b>L-1:
                for h in (.35,.72):rod(e(a,0,h),e(b,0,h),.046,ash,4)
                continue
            rod(e(a,0,-.35),e(b,0,-.35),.085,pale,5)
            if a>=43 or s>0:rail(e(a,-.21,0),e(b,-.21,0),.8)
            for j in range(int((b-a)/3)):
                y=a+1.5+3*j
                box(*e(y,0,-1.13),.32,1.51,.44,shade)
                box(*e(y,.18,-1.06),.11,1.04,.26,gold if j%7==0 else pale)
    # Deep sheltered galleries behind the triangular port sponson webs.
    for y in range(-117,57,4):
        x=-flight(y/L,-1)
        if x<17:continue
        for d in (-.12,.12):
            pts=[(-15,y+d,4),(-x+.35,y+d,12.17),(-x+.32,y+d,14.64),(-15,y+d,14.64)]
            if d<0:low=pts
            else:loft([low,pts],shade)
        rod((-15,y,4),(-x+.35,y,12.17),.23,steel,4)
        if y<43:
            p=[(flight(t/L,-1)+.26,t,12.23) for t in (y,y+4)]
            add(p+[(-15,y+4,12.23),(-15,y,12.23)],deck)
            rod(*p,.14,steel,4)
            for h in (.42,.86):rod(*[(u,v,w+h) for u,v,w in p],.047,pale,3)
            box(-15.8,y+2,12.3,.8,3.6,1.9,ink)
    for y in range(-111,60,6):
        if y in (-93,-87,-69,-45,-39,-33,-15,-9,3,9,15,21,39,45,51,57):
            for j in range(3):
                if (y+j)%5==0:continue
                box(15.47,y+1.47*(j-1),11.92,.1,.73,.49,deck)
                box(15.53,y+1.47*(j-1),11.98,.05,.66,.36,ink)
            if y in (-39,-9,15,45):
                box(15.52,y,5.6,.21,1.05,1.88,shade)
                box(15.64,y,5.7,.08,.91,1.69,steel)
                rod((15.68,y-.62,5.56),(15.68,y+.62,5.56),.089,pale,5)
            continue
        box(15.48,y,9,.38,5.5,2.97,shade,.08)
        box(15.72,y,9.4,.12,4.67,2.35,ink)
        box(16.03,y,8.7,1.6,5.83,.35,steel)
        rail((16.8,y-2.7,9.04),(16.8,y+2.7,9.04),.82)
        for t in (-1.7,0,1.7):
            rod((16.12,y+t-.62,9.55),(16.12,y+t+.62,9.55),.42,ash,8)
    return paint_faces


def foredeck(H):
    # Four pairs of closed, inclined Bazalt housings with dark collars.
    rng=random.Random('Kiev forecastle')
    for y in range(46,122,5):
        span=9.5 if y<102 else 5.86
        stripe(-span,y,H+.012,span,y,.038,'784637')
        for i in range(7):
            x=rng.uniform(-span,span)
            stripe(x,y,H+.019,x+.13,y+rng.uniform(.18,3.5),rng.uniform(.06,.24),
                   rng.choice(['8e503e','a76250','935044']))
    for y,r in [(110,2.86),(94,3.68)]:
        for i in range(24):
            a=tau*i/24
            stripe(r*cos(a),y+r*sin(a),H+.026,(r+.51)*cos(a),y+(r+.51)*sin(a),.12,'d6b692')
        circle(0,y,H+.024,r+.23,.072,'d6b692')
    for s in sides:
        for y in (54.8,71):
            x=s*5.25
            box(x,y,H,6.78,13.6,1.02,steel,.64,deck)
            for j in (-1,1):
                X=x+1.39*j
                def line(t):return (X,y+t,H+3.7+t*.249)
                for a,b,r,c in [(-6.6,6.4,1.195,'9aaab0'),(-6.62,-6.4,1.26,shade),
                                (6.31,6.65,1.28,deck),(6.65,6.72,1.15,steel),(6.72,6.76,.94,shade)]:
                    rod(line(a),line(b),r,c,14)
                for t in (-5,-1,1.6,4.8):
                    rod(line(t),line(t+.17),1.25,ash,14)
                    box(X,y+t,H+1,1.6,.63,2.11+t*.249,shade)
                for t in sides:
                    rod((X+t*.67,y-6,H+3.24),(X+t*.67,y+6,H+6.23),.068,pale,4)
            box(x,y-6,H+1.02,5.55,.33,1.03,shade,.08)
        for y in (48,63,80,86):
            x=s*10.62
            box(x,y,H,1.2,1.55,1.43,steel,.1,ash)
            box(x,y,H+1.44,1.1,1.21,.09,shade)
        for j in range(2):
            post(s*(2.1+j),123,H,.36,1.1,deck,8)
            post(s*(2.1+j),123,H+1.1,.49,.1,black,8)
        rod((s*1.3,118,H+.18),(s*2.4,128,H+.18),.15,ink,7)
    post(0,134,H,.11,4.92,pale)
    for x in (-1,1):
        rod((0,134,H+3.9),(x,131,H),.038,steel,4)


def build(H,L,flight,plan):
    paint_faces=plating(H,L,flight,plan)
    foredeck(H)
    kiev_lines.draw(H,L,flight)
    pin=kiev_island.draw(H)
    kiev_park.draw(H,L,flight)
    rig=kiev_mounts.draw(H,L,flight)
    # Forward lattice on a separate bearing. A single turn over the loop.
    kiev_island.array(16,H+32.3,-.28,7.3,5.3,12,6)
    bake_recesses(strength=.57,reach=1.53,deck_height=H,freeboard=True,paint_faces=paint_faces)
    finish(*pin,rig,scanner=dict(base=[8,H+25,-16],turns=-1))
