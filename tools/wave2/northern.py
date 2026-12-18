"""Northern fleet exterior studies. Metres, Z up, +Y forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

oxide='aa5440'
lip='b2bdc3'
blue='84959e'

def shell(step=None):
    rows=[]
    from coastal import planking, shafts
    orlan=key=='kirov'
    plate=None
    if orlan:
        from orlan_skin import plating
        plate=plating()
    # A broad, flat run and a flared, rising bow. Separate widths at rail and boot.
    last=None
    for u,w,m,d in [(-1,stern,stern-.16,.22),(-.96,stern+.056,stern-.045,.34),
                    (-.88,stern+.134,.76,.58),(-.71,.956,.911,.78),(-.55,.994,.97,.95),
                    (-.31,1,.998,1),(.06,1,.996,1),(.27,.988,.968,.99),(.44,.957,.88,.96),
                    (.56,.896,.768,.88),(.67,.79,.637,.8),(.76,.681,.518,.73),
                    (.84,.524,.36,.6),(.91,.352,.208,.45),(.964,.151,.072,.26),(1,.008,.006,.19)]:
        y=u*L
        z=sheer(u)
        if step and y < step[0]:
            z=step[1]
            if orlan:d=min(d,.22+max(0,y+110)*.021)
            else:d=min(d,.23+max(0,y+62)*.043)
        rake=max(u,0)**4*Z
        q=[(w*B,y,z),(w*B-.018,y-.03*rake,z-.24),(m*B,y-rake,.93),
           (m*B*.997,y-rake-.06,.73),(m*B*.974,y-rake-.33,-.37)]
        for scale,depth in [(.908,.56),(.79,.79),(.54,.96),(.22,1)]:
            q.append((m*B*scale,y-rake-.44+max(-u,0)**8*depth*4,-D*d*depth))
        q.extend([(-x,b,c) for x,b,c in q[::-1]])
        colors=[lip,blue,white,black,'924739','8a4033','803b32','69332e']
        if step and last and last[0][1]<step[0]<=y:
            # Recess the flight or after gun deck without breaking the boot topping.
            for h,station in [(step[1],step[0]-.08),(Z,step[0])]:
                section=[V(a).lerp(V(b),(station-last[0][1])/(y-last[0][1]))
                         for a,b in zip(last,q)]
                for j in (0,1,-2,-1):
                    section[j].z=h-(.24 if j in (1,-2) else 0)
                planking(last,section,[oxide if h<Z else blue]+colors+['632f2c']+colors[::-1],side_plate=plate)
                if h<Z:
                    for s in sides:
                        rail((s*last[0][0],*last[0][1:]),(s*section[0].x,station,h))
                last=section
        rows.append(q)
        if last:
            palette=['974735' if key=='kynda' else oxide]+colors+['632f2c']+colors[::-1]
            numbered=key=='kynda' and .27<=u<=.44
            planking(last,q,palette,split_flare=numbered,side_plate=plate)
            for s in sides:
                # Groznyy's gallery wall interrupts the main-deck rail.
                start,end=(s*last[0][0],*last[0][1:]),(s*w*B,y,z)
                if key=='kynda' and u in (.27,.44):
                    start,end=V(start),V(end)
                    limit=12.22 if u==.27 else 19.48
                    corner=start.lerp(end,(limit-start.y)/(end.y-start.y))
                    if u==.27:end=corner
                    else:start=corner
                if orlan and u==.44:
                    # Terminate both lifelines at the gallery walls.
                    a,b=V(start),V(end)
                    rail(start,a.lerp(b,(37.06-a.y)/(b.y-a.y)))
                    start=a.lerp(b,(52.12-a.y)/(b.y-a.y))
                rail(start,end)
                if orlan:continue
                def paint(a,b,width,depth,color):
                    p=[]
                    for t,h in [(a,b),(a,b+depth),(a+width,b+depth),(a+width,b)]:
                        x,r,f=V(last[1]).lerp(V(last[2]),h).lerp(V(q[1]).lerp(V(q[2]),h),t)
                        p.append((s*(x+.046),r,f))
                    add(p[::s],color)
                for i in range(5):
                    t=(i+random.uniform(.22,.56))/5
                    if numbered:continue
                    paint(t,.06,.031,.06,deck)
                    paint(t,.12,.015,random.uniform(.06,.42),random.choice(('76858e','898581','7d8d94')))
                if u==.91:
                    paint(.49,.22,.21,.21,shade)
                    paint(.51,.24,.17,.14,ink)
                    paint(.55,.44,.061,.42,'847a73')
        else:
            add(q[::-1],blue)
        last=q
    add(last,blue)
    oval(0,L*.836,-D*.56,B*.34,L*.103,D*.45,'713932',16)
    shafts(L,B,D,True)
    h=rows[0][0][2]
    rail((-B*stern,-L,h),(B*stern,-L,h))
    return rows


def sheer(u):
    return Z+rise*(max(0,u-.42)/.58)**1.65

def forecastle(rows,number):
    from royal_names import _beam, _glyphs, _stroke
    # 688 in DN-SN-86-01477 has round bowls and a short, rising hook.
    # Each 8 shares a single middle stroke between the two lobes.
    bowl=[(2.5,5),(1.29,4.71),(.41,3.94),(0,2.65),(.18,1.55),
          (.64,.72),(1.49,.17),(2.5,0),(3.51,.17),(4.36,.72),
          (4.82,1.55),(5,2.65),(4.59,3.94),(3.71,4.71),(2.5,5)]
    rounded={'8':[bowl+[(x,10-y) for x,y in bowl[1:]]],
             '6':[[(3.08,9.94),(1.59,8.54),(.62,6.56),(.14,4.61)]+
                  bowl[3:]+[(1.29,4.71),(.41,3.94)]]}
    broad=number=='688'
    for s in sides:
        # Inclined white pennants with a narrow trailing shadow on the flare.
        for j,c in enumerate(number):
            for offset,color,shift in [(.052,ink,-.096),(.092,white,0)]:
                def project(p):
                    h=1.46+.274*p.y+shift
                    y=.37*L+s*((j-1)*2.36+(p.x-2.5)*.27-shift)-(.35 if broad else .22)*(h-2.8)
                    return (s*(_beam(rows,y,h)+offset),y,h)
                for path in (rounded if broad else _glyphs)[c]:
                    _stroke(path,.68 if broad else .53,project,color)

        # Paired capstans, black lead plates and chain from wildcat to hawse.
        x=s*1.52
        y=L*.795
        h=sheer(.795)
        post(x,y,h-.21,.86,.49,shade,12)
        post(x,y,h+.27,.56,.73,steel,12,.87)
        post(x,y,h+.42,.64,.16,black,12)
        post(x,y,h+.94,.65,.14,ash,12)
        post(x,y,h+1.07,.28,.085,steel)
        for i in range(2):
            px=x+s*2.47
            py=y+.81*i
            post(px,py,h-.18,.21,.91,deck)
            post(px,py,h+.71,.26,.09,ash)
        for i in range(21):
            t=i/20
            u=.795+.127*t
            p=V((x+s*(.51-.77*t),u*L,sheer(u)+.21+max(0,.29-1.72*t)))
            if i:
                rod(last,p,.114,black,6)
                axis=V((.18,0,0)) if i%2 else V((0,0,.16))
                rod(p-axis,p+axis,.075,shade,5)
            last=p
        post(p.x,p.y,p.z-.36,.39,.42,shade,10)
        post(p.x,p.y,p.z+.045,.26,.03,ink)
    post(0,.974*L,sheer(.974)-.11,.062,2.84,pale,6,.69)


selected=sys.argv[sys.argv.index("--")+2:]
base.empty_volna='--empty-volna' in selected
if base.empty_volna:selected.remove('--empty-volna')
for key,L,B,D,Z,rise,stern in [
    ('kirov',126,14.25,9.1,8.25,4.28,.736),
    ('kresta1',78.25,8.5,6,5.64,3.02,.685),
    ('kresta2',79.25,8.45,6,5.87,3.4,.708),
    ('kynda',71.35,7.9,5.3,6.05,2,.639)]:
    if selected and key not in selected:continue
    begin(key,2*L)
    if key=='kirov':
        import orlan
        shell((-86,5.15))
        orlan.build(sheer)
    elif key=='kynda':
        import grozny
        shell((-24,3.65))
        grozny.build(sheer)
    else:
        from coastal import equip
        forecastle(shell(),'097' if key=='kresta1' else '688')
        equip(key,Z)
