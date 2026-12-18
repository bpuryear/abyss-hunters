"""Atlantic tenders AS-39 and AD-41. +Y forward, metres, Z=0 at the boot."""
from slip import *
from coastal import planking
from frigate_pair import bake_recesses
from guided import paint
from royal_names import _beam

Z=14.15
B=12.95
D=8.1


def stern_gear():
    # The underwater shape is an estimate. Leave the single screw parked.
    y,h=-89,-5.98
    rod((0,-71,-4.83),(0,y+.63,h),1.27,red,12,.47)
    rod((0,y+1,h),(0,y-.8,h),.58,'937244',14,.66)
    for j in range(5):
        rings=[]
        for r,chord,sweep in [(.39,.275,0),(.89,.56,.12),(1.85,.69,.31),(2.8,.45,.64),(3.12,.11,.83)]:
            t=j*tau/5
            row=[]
            for k in range(8):
                a=k*tau/8
                b=chord*cos(a)
                u=sweep+b
                row.append((r*cos(t)-u*sin(t),y-.61*b+.092*sin(a),h+r*sin(t)+u*cos(t)))
            rings.append(row)
        loft(rings,'a07d4a','af925d')
    box(0,-93,-8.96,.57,4.15,6.81,red,.19,dy=1.1)
    post(0,-92,-4.36,.44,3.6,shade)


def hull(frames):
    # The cut down quarterdeck leaves open air under the landing spot.
    rows=[]
    for u,w,m in frames:
        y=u*base.L
        z=Z if y>-66 else Z-4.95
        rake=5.58*max(u,0)**4
        h=-D*(1-.82*abs(u)**8)
        # The shaft exits beneath the counter ahead of the propeller disc.
        h+=3.58*max(0,(-u-.73)/.27)**.9 if u<-.73 else 0
        h=min(h,-.8)
        q=[(B*w,y,z),(B*w,y-.03*rake,z-.25),(B*m,y-rake,.76),
           (B*m*.994,y-rake,.18),(B*m*.977,y-rake,-.39)]
        q+=[(B*m*a,y-rake+.86*b*max(-u,0)**5,h*b) for a,b in
            [(.94,.42),(.85,.75),(.67,.92),(.36,1)]]
        q+=[(-x,b,c) for x,b,c in q[::-1]]
        if rows:
            last=rows[-1]
            bands=[pale,'8c9da4',shade,black,'984938',red,'783936','693434']
            planking(last,q,[deck]+bands+['5c312a']+bands[::-1])
            for s in sides:
                a=V((s*last[0][0],*last[0][1:]))
                b=V((s*q[0][0],y,z))
                if y>=-63:
                    if u<.67:
                        rail(a,b)
                    else:
                        # The broad curved bow has a steel bulwark and internal knees.
                        up=V((0,0,1.32))
                        add([a,b,b+up,a+up][::s],steel)
                        rod(a+up,b+up,.092,ash,5)
                        for i in range(ceil((b-a).length/1.78)):
                            p=a.lerp(b,i/ceil((b-a).length/1.78))
                            rod(p+V((-s*.43,-.14,0)),p+up,.084,pale,4)
                if -.77<u<-.4 or .39<u<.68:
                    for z0,c,r in [(5.31,steel,.112)]:
                        def edge(row):
                            t=(z0-.76)/(row[1][2]-.76)
                            p=V(row[2]).lerp(V(row[1]),t)
                            return (s*(p.x+.066),p.y,z0)
                        rod(edge(last),edge(q),r,c,6)
        else:
            # A single n-gon across the raked counter shades like a black
            # wedge when triangulated. Follow each waterline across the stern.
            for i,c in enumerate((pale,steel,shade,black,'984938',red,red,'783936')):
                add([q[-1-i],q[-2-i],q[i+1],q[i]],c)
            rod((0,y-.09,7.7),(0,y+.12,7.7),.64,ash,12)
            rod((0,y-.13,7.7),(0,y,7.7),.43,black,12)
        rows.append(q)
    add(q,steel)
    return rows


def dockside(rows):
    # Most of the shell is uninterrupted plating. Short rubbing strakes
    # and the small chocks are visible on the 1981 and 1988 quarter views.
    for s in sides:
        for y in (-36,-8,23):
            for h,r,color in [(6.91,.12,shade),(7.03,.072,pale)]:
                rod((s*(B+.03),y-4.29,h),(s*(B+.03),y+4.29,h),r,color,6)
            for i in (-1,1):
                box(s*(B+.032),y+4.35*i,6.82,.19,.25,.36,steel,.056)
        for i in range(48):
            y=-63+i*2.69
            h=Z-.81
            x=_beam(rows,y,h)
            box(s*(x+.042),y,h,.111,1.05,.29,deck)
            box(s*(x+.105),y,h+.23,.097,1.21,.094,ash)
            if i%4==0:
                low=h-random.uniform(.52,2.13)
                add([(s*(_beam(rows,y+t,a)+.056),y+t,a)
                    for t,a in [(-.13,h),(-.054,low),(.047,low),(.17,h)]][::s],'837d74')


def foredeck(rows):
    for s in sides:
        for y in (66,74,82):
            x=s*(_beam(rows,y,Z-.8)-1.36)
            box(x,y,Z,1.26,2.42,.097,shade,.19)
            for t in (-.61,.61):
                post(x,y+t,Z+.08,.34,.78,black)
                post(x,y+t,Z+.86,.41,.094,ash)
        x=s*3.47
        post(x,75,Z,1.23,.46,shade,12)
        post(x,75,Z+.46,.92,1.09,steel,14,.85)
        post(x,75,Z+1.44,.99,.21,ash,14)
        post(x,75,Z+1.65,.47,.11,deck,10)
        for side in sides:
            stripe(x+side*.61,75,Z+.036,s*2.17+side*.61,91,.19,pale)
        for i in range(26):
            p=V((x-s*i*.052,75+i*.626,Z+.18+max(0,.64-i*.15)))
            if i:
                rod(last,p,.141,ink,6)
                axis=V((.22,0,0)) if i%2 else V((0,0,.18))
                rod(p-axis,p+axis,.093,shade,6)
            last=p
        post(p.x,p.y,Z,.61,.32,steel,12)
        post(p.x,p.y,Z+.3,.49,.04,black,12)
        # Recessed anchor pockets on the flared bow.
        a=V((s*_beam(rows,88,9.36),88,9.36))
        normal=V((s,.56,-.14)).normalized()
        rod(a-normal*.43,a+normal*.12,1.18,shade,14)
        rod(a+normal*.11,a+normal*.19,.88,black,14)
        b=a+normal*.55-V((0,0,1.31))
        rod(a+normal*.28+V((0,0,.32)),b,.29,deck,8)
        for j in sides:
            tip=b+V((-.53*s*j,.91*j,.21))
            rod(b,tip,.26,shade,6)
            rod(tip,tip+V((.14*s,0,.76)),.34,steel,5,.14)
    box(0,66,Z,6.4,4.97,.74,steel,.31,deck)
    for j in range(-3,4):
        box(j*.83,66,Z+.74,.13,4.62,.096,ash)
    # Closed stem with a centre fairlead and raised rim on the face.
    y=base.L-.28
    for h,r,c in [(Z+.58,.44,ash),(Z+.58,.315,black)]:
        rod((0,y-.64,h),(0,y+(.52 if c==ash else .55),h),r,c,12)
    post(0,96,Z,.086,4.85,pale,6,.64)


def build(frames,land):
    from tender_sterns import draw as stern
    from tender_radar import finish_tender
    if land:
        from land import draw
    else:
        from yellowstone import draw
    # Additional frames keep the open galleries level on the shared parent hull.
    frames=frames+[(y/base.L,w,m) for y,w,m in
                   [(-66.01,.989,.957),(-65.99,.989,.957),(-63,.994,.97)]]
    rows=hull(sorted(frames))
    stern_gear()
    dockside(rows)
    foredeck(rows)
    paint(rows,'39' if land else '41',Z-2.91)
    stern(Z,land)
    pin,center=draw(Z)
    bake_recesses(strength=.86,reach=2.93,deck_height=Z,freeboard=True)
    finish_tender(pin,center,-2 if land else -1)
