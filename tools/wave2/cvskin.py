"""Carrier shell plating. Bow +Y. Outboard camouflage coordinates run
0..100 stern to stem and 0..10 waterline to hangar deck."""
from slip import *


def scheme(big,s):
    if big:
        # Hornet, Ms 33/3a. March and September 1944 views. Far side inferred.
        d,m,l='394e61','768891','b7c3c6'
        if s>0:
            return l,[
                (m,[(0,12),(11,12),(9,0),(4,0)]),
                (d,[(10,13),(24,13),(33,-1),(8,-1)]),
                (m,[(22,11),(34,12),(28,4),(22,1)]),
                (m,[(45,12),(53,13),(60,0),(50,-1)]),
                (d,[(43,13),(49,13),(54,0),(50,0)]),
                (m,[(60,13),(75,13),(75,7),(66,4)]),
                (d,[(68,13),(76,13),(80,-1),(73,-1)]),
                (m,[(80,-1),(99,12),(101,12),(101,0)]),
                (d,[(89,-1),(87,6),(102,12),(102,9)])]
        return l,[
            (d,[(-1,13),(14,13),(5,-1),(-1,-1)]),
            (m,[(12,12),(21,12),(33,-1),(24,-1)]),
            (d,[(18,12),(25,12),(33,0),(30,0)]),
            (m,[(37,-1),(45,13),(57,13),(45,-1)]),
            (d,[(51,12),(61,12),(66,-1),(61,-1)]),
            (m,[(66,-1),(79,13),(89,13),(78,-1)]),
            (d,[(77,-1),(87,13),(91,13),(84,-1)]),
            (m,[(95,13),(102,13),(102,6),(89,3)])]
    # Astoria 15 August 1944. Ms 32/12A, 80-G-245595 / 596.
    d,m,l='202933','627581','a3afb1'
    if s>0:
        return m,[
            (l,[(0,0),(3,3),(15,10),(17,0)]),
            (d,[(10,5),(17,10),(30,12),(32,9),(31,5),(30,3),(27,0),(12,0),(11,2)]),
            (l,[(30,12),(44,12),(64,0),(58,0)]),
            (d,[(55,12),(71,12),(70,5),(65,0),(63,0)]),
            (l,[(63,6),(71,5),(92,0),(79,0),(69,3)]),
            (l,[(67,12),(74,12),(98,0),(91,0)]),
            (l,[(80,12),(87,12),(102,5),(102,-1)]),
            (m,[(90,12),(102,12),(102,8)])]
    return m,[
        (d,[(-1,12),(3,12),(3,0),(-1,0)]),
        (d,[(2,0),(2,7),(3,7),(4,4),(4,0)]),
        (d,[(3,0),(3,4),(4,4),(7,2),(7,0)]),
        (d,[(6,0),(6,2),(7,2),(13,0)]),
        (l,[(21,10),(51,12),(66,10),(64,0),(31,0)]),
        (d,[(24,0),(26,5),(30,5),(29,2),(28,0)]),
        (d,[(26,5),(26,10),(30,10),(30,5)]),
        (d,[(33,0),(34.6,5),(38,5),(41,0)]),
        (d,[(34.6,5),(34.6,10),(38,10),(38,5)]),
        (d,[(63,-1),(60,4),(60,7),(67,11),(81,12),(88,9),(90,7),(91,3),(90,-1)]),
        (l,[(90,4),(92,6),(93,0),(90,0)]),
        (d,[(92,6),(102,1),(102,0),(93,2)]),
        (l,[(95,11),(102,7),(102,2),(92,7)])]


def paint(poly,ground,patches,L,H,axis=1):
    # Clip convex paint masks directly against each plating triangle.
    # Discard empty fragments, including on coincident waterline edges.
    parts=[(poly,ground)]
    for color,outline in patches:
        new=[]
        for face,old in parts:
            original=face
            if old==color:
                new.append((face,old))
                continue
            rem=[]
            for (y,z),(u,w) in zip(outline[-1:]+outline,outline):
                def test(p):
                    return (50+50*p[axis]/L-y)*(w-z)-(p[2]*10/H-z)*(u-y)
                a,b=[],[]
                p=face[-1]
                v=test(p)
                for q in face:
                    t=test(q)
                    if v*t<0:
                        hit=p.lerp(q,v/(v-t))
                        a.append(hit)
                        b.append(hit)
                    if t>=0:a.append(q)
                    if t<=0:b.append(q)
                    p,v=q,t
                if len(b)>=3:rem.append(b)
                if len(a)<3:break
                face=a
            else:
                new.extend((f,old) for f in rem)
                old=color
            if len(a)<3:
                # Mask missed. Keep the original uncut face.
                face=original
            new.append((face,old))
        parts=new
    for face,c in parts:
        for i in range(1,len(face)-1):
            a,b,e=face[0],face[i],face[i+1]
            if (b-a).cross(e-a).length>.00001:add([a,b,e],c)


def hull(big):
    L,B,D,H=(133,14.2,8.7,9.1) if big else (78.05,9.95,6.3,6.8)
    frames=[
        (-1,.46,.09,.1),(-.985,.54,.23,.14),(-.96,.60,.39,.21),
        (-.87,.76,.63,.46),(-.71,.89,.81,.83),(-.45,.98,.96,.99),
        (-.21,1,1,1),(.24,1,1,1),(.48,.963,.91,.96),(.68,.83,.71,.82),
        (.81,.66,.48,.72),(.91,.42,.234,.58),(.97,.17,.081,.39),(1,.005,.004,.17)
    ] if big else [
        (-1,.58,.1,.11),(-.985,.65,.22,.15),(-.96,.71,.36,.19),
        (-.87,.81,.63,.46),(-.72,.93,.84,.87),(-.53,1,.98,1),
        (-.22,1,1,1),(.27,1,1,1),(.55,.96,.92,.99),(.73,.81,.675,.89),
        (.86,.55,.41,.7),(.95,.24,.16,.47),(1,.01,.005,.15)]
    rng=random.Random('plating')
    for s in sides:
        ground,patches=scheme(big,s)
        last=None
        for u,g,b,d in frames:
            y=u*L
            h=H+max(0,u-.8)*6
            w,m=B*g,B*b
            rake=max(u,0)**6*L*.038
            aft=max(-u,0)**11*L*.076
            k=D*d
            p=[V((s*x,y+dy,z)) for x,dy,z in [
                (w,0,h),(w,0,h-.18),(.35*w+.65*m,-.68*rake,h*.39),
                (m,-rake,.58),(m*.999,-rake,.35),(m*.99,-rake+.05*aft,-.12),
                (m*.979,-rake+.22*aft,-k*.39),(m*.953,-rake+.48*aft,-k*.68),
                (m*.87,-rake+.68*aft,-k*.87),(m*.71,-rake+.85*aft,-k*.97),
                (m*.54,-rake+aft,-k)]]
            mirror=[V((-x,y,z)) for x,y,z in p]
            if s==1:
                if abs(u)==1:
                    for j in range(len(p)-1):
                        end=[p[j],p[j+1],mirror[j+1],mirror[j]][::int(u)]
                        if u<0 and j<3:
                            stern=[('394e61',[(14,0),(37,12),(63,12),(49,0)])] if big else [
                                ('202933',[(0,12),(81,12),(51,0),(0,0)]),
                                ('a3afb1',[(12,0),(24,12),(41,12),(30,0)]),
                                ('a3afb1',[(55,0),(65,6),(100,10),(100,0)])]
                            paint(end,ground,stern,w,H,0)
                        else:add(end,ground if j<3 else black if j<5 else red)
                if last:
                    add([prevMirror[0],last[0],p[0],mirror[0]],deck)
                    add([last[-1],prevMirror[-1],mirror[-1],p[-1]],'692f30')
                prevMirror=mirror
            if last:
                for j,c in enumerate(['88979d',None,None,'394249','202b31','a45446','98483c',red,'773934','703634']):
                    q=[last[j],last[j+1],p[j+1],p[j]][::s]
                    if c:add(q,c)
                    else:
                        paint(q[:3],ground,patches,L,H)
                        paint([q[0],q[2],q[3]],ground,patches,L,H)
                # Uneven salt line and scuffed upper edge of the boot topping.
                for j in (3,5):
                    for i in range(max(1,round((p[j].y-last[j].y)/1.8))):
                        t=rng.uniform(.02,.88)
                        dt=rng.uniform(.4,2.1)/(p[j]-last[j]).length
                        a=last[j].lerp(p[j],t)
                        b=last[j].lerp(p[j],min(.99,t+dt))
                        shift=V((s*.026,0,0))
                        col=rng.choice(['495254','485157','575857']) if j==3 else '6b4c44'
                        add([a+shift,a.lerp(b,.34)+shift-V((0,0,rng.uniform(.03,.13))),b+shift][::s],col)
                n=max(1,round((p[0].y-last[0].y)/3.6))
                normal=(last[2]-last[1]).cross(p[1]-last[1]).normalized()*s
                def point(t,f,off=.05):
                    # Barycentric coordinates follow the actual plating diagonal.
                    if s<0:
                        return last[1].lerp(last[2],f)+t*(p[1]-last[1])+normal*off if t+f<=1 else p[2]+(1-t)*(last[2]-p[2])+(1-f)*(p[1]-p[2])+normal*off
                    return last[1]+f*(last[2]-last[1])+t*(p[2]-last[2])+normal*off if t<=f else last[1]+t*(p[1]-last[1])+f*(p[2]-p[1])+normal*off
                dy=(p[1]-last[1]).length
                for i in range(n):
                    t=(i+.5)/n
                    scale=.18/dy
                    if u==1:continue
                    f=.14 if i%4 else .23
                    for r,col,off in [(1.35,'707d82',.037),(1,ink,.066)]:
                        add([point(t+r*scale*cos(a*tau/8),f-r*.032*sin(a*tau/8),off) for a in range(8)][::s],col)
                    if rng.random()<.54:
                        add([point(t-scale*.7,f+.033),point(t-scale*.3,rng.uniform(.33,.86)),point(t+.5*scale,f+.033)][::s],rng.choice(['71635a','646966','7c8078']))
                if u==1:
                    anchor(point,normal,s,dy,big)
                if -.46<u<.5:
                    rod(last[8],p[8],.18,red,4)
            last=p
    running_gear(L,B,D,big)


def anchor(point,normal,s,dy,big):
    # Cast hawse lip and stockless anchor, arms canted out from the shell.
    along=(point(.7,.4)-point(.25,.4)).normalized()
    up=normal.cross(along)*s
    k=1.18 if big else .94
    center=point(.34,.42,.02)
    def local(y,z,d):
        return center+k*(y*along+z*up+d*normal)
    for r,c,a,b in [(.65,steel,-.14,.14),(.51,black,.13,.16),(.39,ink,.15,.18)]:
        rod(local(0,0,a),local(0,0,b),k*r,c,16)
    rod(local(0,.04,.2),local(0,-1.26,.55),.17*k,shade,6,1.3)
    rod(local(-.78,-1.23,.55),local(.78,-1.23,.55),.22*k,ash,8)
    for i in sides:
        rod(local(i*.6,-1.26,.55),local(i*.9,-.52,.4),.21*k,steel,5,1.28)
        rod(local(i*.9,-.52,.4),local(i*1.05,-.14,.3),.27*k,ash,5,.06)
    for j in range(3):
        t=.27+j*.58/dy
        a=point(t,.115,.01)
        rod(a-.1*normal,a+.09*normal,.23,steel,8)
        rod(a+.08*normal,a+.12*normal,.178,ink,8)


def running_gear(L,B,D,big):
    for s in sides:
        for offset,station in ([(.235,.878),(.54,.806)] if big else [(.39,.853)]):
            x=s*B*offset
            y=-L*station
            z=-D*.725
            r=D*(.258 if big else .27)
            rod((x,-.53*L,-D*.48),(x,y,z),.32,red,10)
            rod((x,y,z),(x,y+2,z+.12),.48,'773737',12)
            for i in sides:
                rod((x,y+1,z),(x+B*.16*i,y+L*.055,-D*.17),.21,red,6,1.45)
            rod((x,y+.24,z),(x,y-1,z),r*.216,'997245',12,.78)
            rod((x,y-1,z),(x,y-1.35,z),r*.163,'bd9764',12,.12)
            for j in range(4 if big else 3):
                angle=tau*j/(4 if big else 3)+.23
                radial=V((cos(angle),0,sin(angle)))
                tangent=V((-sin(angle),0,cos(angle)))
                rings=[]
                for f,w in [(.13,.10),(.45,.21),(.72,.235),(.93,.149),(1,.034)]:
                    o=V((x,y-.37,z))+r*(radial*f+tangent*s*f*f*.14)
                    rings.append([o+r*w*(tangent*cos(a*tau/8)+V((0,1,0))*(.16*sin(a*tau/8)+s*(.9-f*.54)*cos(a*tau/8))) for a in reversed(range(8))])
                loft(rings,'ae8653','d1a975')
    post(0,-L*.92,-D*.96,.4,D*.74,red,12)
    box(0,-L*.925,-D*.98,.66,D*.75,D*.64,red,.23,dy=D*.14,t=1.17)
