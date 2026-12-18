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
        def lettering(a,b,width,overlap,color):
            m=(b-a).normalized()*width
            n=V((-m.y,m.x))
            # Both 051 and the smaller name cross breaks in the plating.
            # Long flat strips can disappear into the hull in a grazing view.
            count=ceil((b-a).length/.35)
            for i in range(count):
                c=a.lerp(b,i/count)-m*(overlap if i==0 else 0)
                d=a.lerp(b,(i+1)/count)+m*(overlap if i+1==count else 0)
                add([face(*t,.075) for t in (c-n,d-n,d+n,c+n)][::s],color)

        for path in paths:
            for (u,v),(p,q) in zip(path,path[1:]):
                a,b=V((63+s*u,3.98+v)),V((63+s*p,3.98+q))
                lettering(a,b,.242,.48,'fffbed')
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
                lettering(a,b,.1,1,ink)
        paint_faces.update(range(first_stroke,len(base.f)))
        if s>0:
            # The high row starts clear of the raft shelf and breaks above
            # 051. The lower pairs continue aft beneath the last rack.
            for h,stations in [
                (H-2.3,(61,63,65,67,69,71,76.8,79,81.2,84.6,86.8)),
                (10.57,(53,55,57,59,61,63,65,67.6,70,72.4,74.8,77.2))]:
                for y in stations:
                    for d in (y,y+.55):
                        add([face(d+.212*cos(i*tau/8),h+.212*sin(i*tau/8),.025)
                             for i in range(8)],ink)
            for j in range(4,18):
                y=81+1.82*j
                add([face(y+d,h,.031) for d,h in [(0,13.47),(.57,13.47),(.57,13.85),(0,13.85)]][::s],ink)
            for j in range(8,13):
                y=65+1.8*j
                add([face(y+d,h,.025) for d,h in [(0,10.42),(.49,10.42),(.49,10.72),(0,10.72)]][::s],ink)
        else:
            # Port view of 051. Two lower pairs just ahead of the step,
            # then singles under the upper run. Infer spacing toward the bow.
            for h,stations in [
                (H-2.3,(59.35,60.7,62.05,63.4,64.75,66.45,67,69.1,71.2,73.3,
                        76.8,79,81.2,83.4,85.6,87.8,90,92.2,94.4,96.6,98.8,
                        101,103.2,105.4,107.6,109.8,112)),
                (10.57,(58.85,59.4,61.25,61.8,63.7,66.1,68.5,70.9,73.3,75.7,
                        78.1,80.5,82.9,85.3,87.7))]:
                for y in stations:
                    add([face(y+.212*cos(i*tau/8),h+.212*sin(i*tau/8),.025)
                         for i in reversed(range(8))],ink)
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
            if s<0 and a>=43:
                if a==.32*L:
                    # Rounded leading edge above the two port sponsons.
                    rod(e(a,0,-.72),e(b,0,-.72),.72,ash,12)
                rail(e(a,-.21,0),e(b,-.21,0),.86)
                continue
            rod(e(a,0,-.35),e(b,0,-.35),.085,pale,5)
            if s>0:rail(e(a,-.21,0),e(b,-.21,0),.8)
            if s>0 and b<70:continue
            for j in range(int((b-a)/3)):
                y=a+1.5+3*j
                box(*e(y,0,-1.13),.32,1.51,.44,shade)
                box(*e(y,.18,-1.06),.11,1.04,.26,gold if j%7==0 else pale)
    # Deep sheltered galleries behind the triangular port sponson webs.
    for y in range(-117,44,4):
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
    starboard(H,L,flight)
    return paint_faces


def starboard(H,L,flight):
    # USN starboard quarter (NARA 6406991) and 051 (DN-SN-86-06146).
    # Fit the two stacked boat bays between the stern and the 1987 gun
    # platform. Retain the continuous shell behind the dark reveals.
    for i,y in enumerate((-109.6,-97.35)):
        x=15.42+i*.28
        box(x,y,6.2,.22,12.32,7.03,'1c313b')
        box(x+.57,y,6.12,1.4,12.3,.21,steel,top=deck)
        box(x+.49,y,9.53,1.2,12.25,.21,shade,top=deck)
        for a in (-1,1):
            # Inboard sloping davits carry the upper launch.
            rod((x+.86,y+4.47*a,9.78),(x+1.32,y+4.47*a,13.2),.105,ash)
            rod((x+1.32,y+4.47*a,13.2),(x-.1,y+4.47*a,13.2),.1,ash)
            rod((x+1.09,y+4.47*a,11.29),(x+1.09,y+4.47*a,13.2),.034,pale,4)
        def ring_at(z,w,length,lift):
            return [(x+.47+u*w,y+v*length,z+lift*max(0,v)**3) for u,v in
                    [(1,-1),(1,.42),(.64,.78),(0,1),(-.64,.78),(-1,.42),(-1,-1)]]
        # Taper the covered boat into its cradle. A band under the
        # canvas and the shadow under the keel keep the two boats legible.
        for a in (-1,1):
            d=y+2.95*a
            for h in (6.31,9.73):
                box(x+.78,d,h,1.53,.24,.21,shade)
                rod((x+1.46,d,h+.12),(x+1.29,d,h+.81),.11,ash,4)
                box(x+1.29,d,h+.74,.29,.35,.17,'434842')
            rod((x+1.47,d,9.6),(x+.1,d,8.88),.091,steel,5)
            rod((x+1.28,d,9.69),(x+1.28,d,10.34),.064,'604f45',5)
        loft([ring_at(6.51,.41,4.16,.87),ring_at(7.45,.92,5.07,.36)],'7b929b')
        loft([ring_at(7.45,.97,5.09,.36),ring_at(7.62,.97,5.09,.36)],deck)
        loft([ring_at(7.62,.96,5.08,.36),ring_at(7.99,.87,4.99,.32),
              ring_at(8.48,.19,4.29,.15)],'bbbcb1','cfcec1')
        for d in (-3.6,-1.4,.8,2.65):
            q=(x+1.34,y+d,8)
            rod((x+1.45,y+d,7.58),q,.046,shade,4)
            rod(q,(x+.68,y+d*.86,8.5),.046,shade,4)
        # Upper motor launches with a rising sheer and short wheelhouse.
        loft([ring_at(9.86,.44,4.42,.97),ring_at(10.85,.96,5.48,.5)],'ccd2c9',deck)
        loft([ring_at(10.86,.99,5.48,.5),ring_at(11.,.99,5.48,.5)],'495c61',ash)
        cabin=y+.34-i*1.06
        box(x+.5,cabin,11,1.33,5.75,1.19,'d2d6ce',.23,dy=-.22,t=.9)
        box(x+.5,cabin-.22,12.19,1.51,5.65,.14,pale,.19)
        for j in range(5):
            box(x+1.14,cabin-2.29+j,11.48,.085,.79,.52,glass)
        for d in (-3.5,-2.2,2.21):
            box(x+1.35,y+d,10.62,.044,.18,.18,ink)
    for y in (-115.65,-103.5,-91.28):
        box(15.53,y,6.18,2.49,.41,7.03,steel,.14)
    box(15.62,-103.46,13.16,2.15,24.78,1.42,steel)

    # Raft banks run directly below the flight deck. Keep service gaps
    # at the two aft platforms and vary the lengths between uprights.
    for start,count in [(-114.6,6),(-103.1,6),(-73,5),(-53,8),(-38,6),
                        (-26.2,7),(-12.7,5),(-2.6,9),(14,5),(24,7),(37,6),(49,7)]:
        mid=start+(count-1)*.84
        x=flight(mid/L,1)
        span=count*1.68
        box(x-.46,mid,H-2.38,1.38,span,.24,shade,top=deck)
        box(x-.76,mid,H-2.16,.5,span,.75,'354851')
        for j in range(count):
            y=start+j*1.68
            rod((x-.12,y-.725,H-1.82),(x-.12,y+.725,H-1.82),.346,'cdd1c6',6)
            box(x+.215,y,H-2.14,.063,.106,.61,'707e80')
        for j in range(0,count+1,2):
            y=mid-span/2+j*1.68
            rod((x-1.49,y,H-2.88),(x+.12,y,H-2.31),.061,steel,4)

    # Grouped louvres and paired ports in the upper strake.
    for y,n in [(-72,2),(-49,3),(-35,4),(-19,2),(-5,5),(12,3),(24,6),(46,3)]:
        for j in range(n):
            d=y+j*2.14
            box(15.495,d,11.42,.14,1.71,1.24,'536873')
            for h in (11.69,11.96,12.23,12.5):
                add([(15.58,d+a,h+b) for a,b in [(-.75,0),(.75,0),(.75,.1),(-.75,.1)]],ink)
    for y in (-68,-53,-41,-25,-13,-10,6,9,20,39,42):
        for d in (y,y+1.15):
            rod((15.44,d,12.49),(15.58,d,12.49),.245,ink,6)
    for y in (-39,-9,15,45):
        box(15.52,y,5.6,.21,1.05,1.88,shade)
        box(15.64,y,5.7,.08,.91,1.69,steel)
        rod((15.68,y-.62,5.56),(15.68,y+.62,5.56),.089,pale,5)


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
