"""US cruiser silhouette studies. Metres, bow +Y, sea at z=0."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

# LOA, beam, moulded depth below sea, freeboard, transom ratio, sheer, rake, pennant
lines = {
    'ticonderoga': (173,16.8,6.1,6.18,.76,2.7,5.6,'47'),
    'longbeach': (219.8,22.3,7.8,6.72,.46,3.7,7.4,'9'),
    'belknap': (166.7,16.8,5.8,5.32,.62,3.6,5.1,'26'),
    'leahy': (162.5,16.2,5.55,5.64,.60,3.1,5.3,'16'),
    'virginia': (178,19.2,6.9,6.52,.73,2.86,5.7,'38'),
    'california': (181.7,18.6,6.7,6.05,.68,3.4,6.25,'36'),
}

def sheer(u):
    if key=='ticonderoga' and u<-.747:
        # One deck down aft of the after launcher, with a curved break.
        return Z-2.53*min(1,(-u-.747)/.047)**.54
    return Z+rise*max(0,(u-.43)/.57)**1.85

def shell():
    paint_faces=set()
    rows=[]
    frames=[(-1,stern),(-.987,stern+.049),(-.94,.55*stern+.434),
            (-.83,.41*stern+.58),(-.68,.19*stern+.8),(-.53,.09*stern+.91),
            (-.25,1),(.08,1),(.26,.995),(.4,.975),(.53,.921),
            (.66,.814),(.745,.705),(.85,.505),(.91,.347),(.962,.174),(1,.009)]
    if key=='ticonderoga':
        frames[4:4]=[(u,.907+(u+.83)*.51) for u in (-.794,-.78,-.76,-.75,-.747)]
    last=None
    for u,w in frames:
        y=L*u
        z=sheer(u)
        rake0=rake*max(u,0)**3
        d=D*(1-.8*max(-u,0)**5-.78*max(u,0)**5)
        b=B*w
        m=b*(1-.23*max(-u,0)**5-.58*max(u,0)**3)
        q=[(b,y,z),(b-.016,y-rake0*.03,z-.22),
           (m,y-rake0,.72),(.996*m,y-rake0-.13,.4),(.97*m,y-rake0-.32,-.49),
           (.94*m,y-rake0-.49,-.77),(.86*m,y-rake0-.6,-d*.74),
           (.72*m,y-rake0-.7,-d*.92),(.49*m,y-rake0-.8,-d*.99),
           (.21*m,y-rake0-.85,-d)]
        q=[(x,yy+max(-u,0)**9*max(-zz,0),zz) for x,yy,zz in q]
        q+= [(-x,yy,zz) for x,yy,zz in q[::-1]]
        rows.append(q)
        if last:
            palette=[pale,random.choice(['86979f','85969e','889aa2']),shade,black,'303740','a35446',red,'813e37','763937']
            join(last,q,['586267' if nuclear else '455c61' if guided else deck]+palette+['623233']+palette[::-1])
            for s in sides:
                a,b0=[(s*r[0][0],*r[0][1:]) for r in (last,q)]
                rail(a,b0,.83 if u>-.65 else .49)
                def mark(i,j,w,h,c,gap=.025):
                    p=[]
                    for t,r in [(i,j),(i,j+h),(i+w,j+h),(i+w,j)]:
                        x,yy,zz=V(last[1]).lerp(V(last[2]),r).lerp(V(q[1]).lerp(V(q[2]),r),t)
                        p.append((s*(x+gap),yy,zz))
                    if nuclear:paint_faces.add(len(base.f))
                    add(p[::s],c)
                for i in range(max(1,int((y-a[1])/3.25))):
                    t=random.uniform(.03,.94)
                    ww=.29/(y-a[1])
                    mark(t,0,ww,.053,deck)
                    mark(t,.053,ww*.73,random.uniform(.06,.46),random.choice(['79898d','827f79','788993']))
                if u==.85 and not guided:
                    for n,ch in enumerate(number):
                        for row,digit in enumerate({'1':[2,6,2,2,7],'2':[7,1,7,4,7],'3':[7,1,7,1,7],
                            '4':[5,5,7,1,1],'6':[7,4,7,5,7],'7':[7,1,1,2,2],'8':[7,5,7,5,7],'9':[7,5,7,1,7]}[ch]):
                            for col in range(3):
                                if digit & (4>>col):
                                    t=.47+s*((n-(len(number)-1)/2)*4+col-1)*.065
                                    # Join the digit strokes so each numeral survives
                                    # the disconnected-fitting cutoff at distance.
                                    w,h=(.065,.094) if key=='ticonderoga' else (.066,.095)
                                    mark(t-.022*s,.229+row*.094,w,h,ink,.075)
                                    mark(t,.202+row*.094,w,h,white,.11)
        else:
            add(q[::-1],steel)
            rail((-B*w,y,z),(B*w,y,z))
        last=q
    add(q,steel)
    # Blend the swept forefoot into the rising keel.
    loft([[(B*w*cos(i*tau/16),L*(u+r*sin(i*tau/16)),z) for i in range(16)]
          for w,u,r,z in [(.28,.828,.084,-D+.71),(.31,.822,.096,-D+1.67),
                          (.26,.808,.112,-1.3),(.15,.797,.114,-.59)]],red)
    oval(0,L*.831,-D+.96,B*.34,L*.097,2.39,'503f40',14)
    for s in sides:
        x=s*B*.39
        rod((x*.64,-.53*L,-D*.68),(x,-L*.87,-D*.71),.33,red,8)
        for i in range(5):
            a=tau*i/5
            rod((x,-L*.87,-D*.71),(x+cos(a)*1.86,-L*.87-.33,-D*.71+sin(a)*1.86),.46,'927d59',6,.54)
        box(x*.85,-L*.916,-D*.96,.55,4.26,D*.83,red,.21,dy=-.74)
        # Leave both landing rectangles and Virginia's transfer lane clear.
        stations=(.84,) if nuclear else (-.91,-.84,.67,.84)
        for u in stations:
            y=L*u
            z=sheer(u)
            x=s*B*(.32 if u>.8 else .48)
            box(x,y,z-.09,1.1,2.37,.28,shade)
            for j in sides:
                post(x,y+j*.61,z+.18,.28,.54,black)
                post(x,y+j*.61,z+.71,.32,.11,steel)
    if guided:
        from guided import ends
        ends(rows,number,Z,sheer,paint_faces if nuclear else None)
    return paint_faces

def ticonderoga():
    import cg47
    return cg47.draw(sheer(55/L),Z)

selected=sys.argv[sys.argv.index('--')+2:]
for key in lines:
    if selected and key not in selected:continue
    nuclear=key in ('longbeach','california','virginia')
    guided=key!='ticonderoga'
    length,beam,D,Z,stern,rise,rake,number=lines[key]
    L,B=length/2,beam/2
    begin(key,length)
    paint_faces=shell()
    if nuclear:
        from nuclear_mounts import finish_ship
        if key=='longbeach':
            from cgn9 import draw
        elif key=='california':
            from cgn36 import draw
        else:
            from cgn38 import draw
        finish_ship(draw,Z,sheer,paint_faces)
        continue
    if guided:
        from guided import finish_ship
        if key=='belknap':
            from belknap import draw
        else:
            from leahy import draw
        finish_ship(draw,Z)
        continue
    if key=='ticonderoga':
        limits,mounts=ticonderoga()
        finish(-6.78,19,30.24,(limits,mounts))
        continue
