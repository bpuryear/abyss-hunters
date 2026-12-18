"""1987 crossings. Dimensions in metres, longitudinal stations measured from midships."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *


def shell(length,beam,draft,freeboard,rise,stern,rake):
    global L,B,Z
    L,B,Z=length/2,beam/2,freeboard
    prev=None
    rows=[]
    stations=[(-1,stern),(-.94,.67*stern+.33),(-.86,.41*stern+.59),
                (-.76,.23*stern+.77),(-.64,.1*stern+.9),(-.5,.988),
                (-.34,1),(-.17,1),(0,1),(.16,.999),(.32,.983),(.46,.945),
                (.58,.879),(.68,.788),(.77,.661),(.85,.504),(.91,.341),
                (.96,.17),(1,.013)]
    # Bristol's low quarterdeck begins aft of the after Type 909.
    step=2.35 if base.name=='bristol' else 0
    amazon=base.name=='type21'
    royal=amazon or bool(step)
    coastal=base.name in ("grisha","petya")
    leander=base.name=='leander'
    escorts=leander or base.name=='kashin'
    # The Leander forecastle sweeps up in front of the pennant.
    def sheer(u):
        ledge=.52*min(1,max(0,(u-.46)/.075)) if leander else 0
        return Z+rise*max(0,(u-.48)/.52)**1.76+ledge
    if leander:
        stations.insert(12,(.535,.907))
    if step:
        stations[6:6]=[(-.462,.991),(-.46,.9911)]
    for u,f in stations:
        bow=max(0,u)**3
        aft=max(0,-u)**5
        h=sheer(u)
        if u<-.46:h-=step
        y=u*L
        a=f*B
        b=a*(.992-.16*aft-.56*bow)
        m=y-rake*bow+.56*aft
        d=draft*(1-.79*aft-.49*bow**2)
        q=[(a,y,h),(a,y,h-.17),(b,m,.54),(.984*b,m,-.29),(.93*b,m,-.45*d),
           (.82*b,m,-.72*d),(.59*b,m,-.92*d),(.27*b,m,-d)]
        q += [(-x,r,z) for x,r,z in q[::-1]]
        if prev is None:
            add(q[::-1],steel)
        else:
            cs=[pale,random.choice(plates),black,red,'874139','773530','713533']
            if amazon:
                # Hard chine rising from the waterline to the anchor pocket.
                def knuckle(row):
                    a,b=map(V,row[1:3])
                    t=max(0,(a.y/L-.32)/.68)
                    p=b.lerp(a,.14+.45*t)
                    p.x+=min(t*1.57,p.x*.33)*min(1,(1-t)*5)
                    return row[:2]+[p]+row[2:-2]+[(-p.x,p.y,p.z)]+row[-2:]
                cs.insert(2,'81949f')
                join(knuckle(prev),knuckle(q),[floor]+cs+['64302c']+cs[::-1])
            elif coastal or escorts:
                from coastal import planking
                planking(prev,q,[floor]+cs+['64302c']+cs[::-1])
            else:
                join(prev,q,[floor]+cs+['64302c']+cs[::-1])
            for s in sides:
                def p(t,r):
                    v=V(prev[1]).lerp(V(q[1]),t).lerp(V(prev[2]).lerp(V(q[2]),t),r)
                    if amazon:
                        k=V(knuckle(prev)[2]).lerp(V(knuckle(q)[2]),t)
                        a,b=[V(prev[i]).lerp(V(q[i]),t) for i in (1,2)]
                        v=a.lerp(k,(a.z-v.z)/(a.z-k.z)) if v.z>=k.z else k.lerp(b,(k.z-v.z)/(k.z-b.z))
                    return (s*(v.x+.055),v.y,v.z)
                def stain(t,r,w,h,c):
                    add([p(t,r),p(t,r+h),p(t+w,r+h),p(t+w,r)][::s],c)
                digits=(coastal or escorts) and .16<u<=.58
                for i in range(0 if digits else 1 if royal or escorts else 3):
                    t=.07+i*.32+random.uniform(0,.17)
                    if royal or escorts:
                        if u not in (-.46,-.462,.32,.16) and u<.85:
                            stain(t,.04,.041,.055,shade)
                            stain(t,.095,.021,random.uniform(.04,.28),'8a9292')
                    else:
                        stain(t,.04,.054,.057,deck)
                        stain(t,.097,.028,random.uniform(.04,.48),random.choice(grime))
                if not escorts and not digits and -.85<u<.78 and u not in (-.34,.16,-.46) and (not royal or u in (-.64,-.17,.46)):
                    for t in ((.28,.46) if royal else (.23,.48,.73)):
                        a1,b1,c1=p(t,.33)
                        rod((a1-s*.34,b1,c1),(a1+s*.02,b1,c1),.132 if royal else .145,ink,7)
                if escorts:
                    if u==.91:
                        stockless(p,stain,s,leander)
                    if not leander:
                        stain(0,.976,1,.024,'d9d7c9')
                    if -.50<=u<=.46:
                        # Rolled bilge keel follows the turn of the plating.
                        def bilge(row):
                            x,y,z=row[5]
                            return (s*(x-.12),y,z+.09),(s*(x+.27),y,z-.25)
                        a0,a1=bilge(prev)
                        b0,b1=bilge(q)
                        add([a0,a1,b1,b0][::s],'723732')
                        rod(a1,b1,.041,red,4)
                elif royal and u==.91:
                    stain(.18,.17,.58,.235,deck)
                    stain(.34,.41,.106,.43,rust)
                    rod(p(.45,.26),p(.46,.49),.21,shade,7)
                    for t in (.09,.83):
                        rod(p(.46,.47),p(t,.34),.133,steel,6)
                        rod(p(t,.34),p(t,.24),.172,pale,5,.18)
                elif not royal and u>.87:
                    stain(.38,.21,.23,.12,black)
                    stain(.43,.33,.075,.53,rust)
                i=(s*prev[0][0],*prev[0][1:])
                j=(s*a,y,h)
                if pad and u<=-.64:
                    rod(i,j,.12,ash)
                else:
                    rail(i,j)
        rows.append(q)
        prev=q
    add(q,steel)
    if royal:
        from royal_names import markings
        markings(rows,base.name=='bristol')
    if coastal or escorts:
        from coastal import shafts
        shafts(L,B,draft,twin=escorts)
    if leander:
        from ariadne import markings
        markings(rows)
    if base.name=='petya':
        from petya import markings
        markings(rows)
    oval(0,L*.795,-draft*.68,B*.31,L*.142,draft*.61,'5f3737',14)
    for s in sides:
        if not (coastal or escorts):
            x=s*B*.45
            rod((x*.71,-L*.53,-draft*.58),(x,-L*.85,-draft*.91),.22,red)
            rod((x,-L*.81,-draft*.24),(x,-L*.84,-draft*.91),.15,red)
            for i in range(5):
                angle=tau*i/5
                rod((x,-L*.85,-draft*.91),(x+draft*.36*cos(angle),-L*.85-.28,
                    draft*(.36*sin(angle)-.91)),.32,'957557',6,.5)
            box(x,-L*.914,-draft*1.1,.34,2.5,draft*.97,red,.1,dy=.41)
        if base.name=='petya':
            from petya import moorings as petya_moorings
            petya_moorings(s,sheer)
            continue
        fore=(.815,.879) if step or coastal or escorts else (.705,.775)
        for r in fore:
            y=r*L
            z=sheer(r)
            post(s*1.39,y,z-.29,.45,1.04,shade)
            post(s*1.39,y,z+.75,.54,.14,black)
        rod((s*1.39,L*fore[1],Z+(.52 if leander else 0)+rise*(.63 if step or coastal or escorts else .4)+.63),(s*.65,L*.94,Z+(.52 if leander else 0)+rise*.95),.096,black)
        moorings=(-.94,-.61,.44,.77) if step else (-.94,-.61,.44,.81)
        if escorts:
            moorings=(-.94,.44,.77) if leander else (-.94,-.61,.49,.77)
        for r in moorings:
            x=s*B*(.39 if r>.75 else .63)
            if escorts and r==.49:
                x=s*6.1
            z=sheer(r)
            if r<-.46:z-=step
            box(x,L*r,z-.15,.69,1.5,.31,shade)
            for d in sides:
                post(x,L*r+.41*d,z+.16,.2,.47,black)
                post(x,L*r+.41*d,z+.63,.24,.08,ash)


def stockless(p,stain,s,british):
    # Stockless anchor, hawse recess and alternating draught ticks.
    iron='5a646b' if british else '26343b'
    lip='9ea8ac' if british else '434f56'
    stain(.23,.205,.47,.121,ink)
    stain(.414,.318,.042,.39,'8c796b')
    rod(p(.47,.27),p(.46,.422),.164,iron,8)
    for t in (.19,.75):
        rod(p(.46,.422),p(t,.33),.126,iron,6)
        rod(p(t,.338),p(t,.242),.196,lip,6,.28)
    if british:
        return  # The numbered Leander scales are painted separately.
    for i in range(7):
        stain(.86,.63+.051*i,.10 if i%2==0 else .06,.014,ink)


def colors(east=False,landing_pad=False):
    global floor,plates,grime,pad
    floor='934f38' if east else '455c61'
    plates=['7c8e99','7e909b','7e919c'] if east else ['94a6af','95a6ad','93a5ad']
    grime=['827975','776d65','75858a'] if east else ['8b8882','839499','8d979b']
    pad=landing_pad


def leander():
    colors(landing_pad=True)
    shell(113.4,13.1,4.25,4.21,2.03,.74,4.8)
    from coastal import equip
    equip('leander',Z)


def type21():
    colors(landing_pad=True)
    shell(117,12.7,4.18,4.61,3.04,.69,6.87)
    from royal import draw
    draw('type21',Z)


def bristol():
    colors(landing_pad=True)
    shell(154.5,16.8,5.74,5.83,2.44,.75,7.02)
    from royal import draw
    draw('bristol',Z)


def kashin():
    colors(True,True)
    shell(144,15.8,4.82,4.41,2.13,.69,5.1)
    from coastal import equip
    equip('kashin',Z)


def grisha():
    colors(True)
    shell(71.2,10.15,3.22,3.13,1.92,.82,3.87)
    from coastal import equip
    equip('grisha',Z)


def petya():
    colors(True)
    shell(81.8,9.2,2.84,2.93,1.86,.57,3.62)
    from coastal import equip
    equip('petya',Z)


selected=sys.argv[sys.argv.index('--')+2:]
base.empty_volna='--empty-volna' in selected
if base.empty_volna:selected.remove('--empty-volna')
for draw,length in [(leander,113.4),(type21,117),(bristol,154.5),(kashin,144),(grisha,71.2),(petya,81.8)]:
    if selected and draw.__name__ not in selected:continue
    base.escort_726=draw.__name__ in ('kashin','petya')
    begin(draw.__name__,length)
    draw()
