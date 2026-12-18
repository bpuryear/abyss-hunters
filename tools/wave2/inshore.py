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
    if step:
        stations[6:6]=[(-.462,.991),(-.46,.9911)]
    for u,f in stations:
        bow=max(0,u)**3
        aft=max(0,-u)**5
        h=Z+rise*max(0,(u-.48)/.52)**1.76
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
                for i in range(1 if royal else 3):
                    t=.07+i*.32+random.uniform(0,.17)
                    if royal:
                        if u not in (-.46,-.462,.32,.16) and u<.85:
                            stain(t,.04,.041,.055,shade)
                            stain(t,.095,.021,random.uniform(.04,.28),'8a9292')
                    else:
                        stain(t,.04,.054,.057,deck)
                        stain(t,.097,.028,random.uniform(.04,.48),random.choice(grime))
                if -.85<u<.78 and u not in (-.34,.16,-.46) and (not royal or u in (-.64,-.17,.46)):
                    for t in ((.28,.46) if royal else (.23,.48,.73)):
                        a1,b1,c1=p(t,.33)
                        rod((a1-s*.34,b1,c1),(a1+s*.02,b1,c1),.132 if royal else .145,ink,7)
                if royal and u==.91:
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
    oval(0,L*.795,-draft*.68,B*.31,L*.142,draft*.61,'5f3737',14)
    for s in sides:
        x=s*B*.45
        rod((x*.71,-L*.53,-draft*.58),(x,-L*.85,-draft*.91),.22,red)
        rod((x,-L*.81,-draft*.24),(x,-L*.84,-draft*.91),.15,red)
        for i in range(5):
            angle=tau*i/5
            rod((x,-L*.85,-draft*.91),(x+draft*.36*cos(angle),-L*.85-.28,
                draft*(.36*sin(angle)-.91)),.32,'957557',6,.5)
        box(x,-L*.914,-draft*1.1,.34,2.5,draft*.97,red,.1,dy=.41)
        fore=(.815,.879) if step else (.705,.775)
        for r in fore:
            y=r*L
            z=Z+rise*((r-.48)/.52)**1.76
            post(s*1.39,y,z-.29,.45,1.04,shade)
            post(s*1.39,y,z+.75,.54,.14,black)
        rod((s*1.39,L*fore[1],Z+rise*(.63 if step else .4)+.63),(s*.65,L*.94,Z+rise*.95),.096,black)
        moorings=(-.94,-.61,.44,.77) if step else (-.94,-.61,.44,.81)
        for r in moorings:
            x=s*B*(.39 if r>.75 else .63)
            z=Z+rise*max(0,(r-.48)/.52)**1.76
            if r<-.46:z-=step
            box(x,L*r,z-.15,.69,1.5,.31,shade)
            for d in sides:
                post(x,L*r+.41*d,z+.16,.2,.47,black)
                post(x,L*r+.41*d,z+.63,.24,.08,ash)


def block(a,b,z,w,h):
    house(a,b,z,w,h)
    box(0,(a+b)/2,z+h-.02,w-.18,b-a-.18,.042,floor,.46)
    for s in sides:
        x=s*(w/2-.14)
        rail((x,a+.52,z+h),(x,b-.52,z+h))
        if b-a>=8:
            # Ladders, guard hoops and buoy
            y=b-1.13
            for t in sides:
                post(x+s*.35,y+t*.3,z,.055,h+.64,pale,4)
            for j in range(int(h/.37)):
                box(x+s*.35,y,z+j*.37,.1,.61,.067,ash)
            y=a+3.14
            rod((x,y,z+1.4),(x+s*.32,y,z+1.4),.47,orange,12)
            rod((x+s*.32,y,z+1.4),(x+s*.33,y,z+1.4),.26,steel,10)


def pilot(y,z,w,depth):
    def step(h,g,d):
        return ring(0,y+d,z+h,w*g,depth*g,w*.153*g)
    rings=[step(0,.91,0),step(1.21,1,.14),step(1.29,1.02,.14),
           step(2.36,1.07,.36),step(2.43,1.1,.36),step(2.61,1.1,.36)]
    for a,b,c in zip(rings,rings[1:],[ash,pale,glass,black,pale]):
        join(a,b,c)
    add(rings[-1],floor)
    add(rings[0][::-1],steel)
    for i in range(8):
        count=ceil((V(rings[2][i])-V(rings[2][i-1])).length/1.12)
        for n in range(count):
            rod(*[V(r[i]).lerp(V(r[i-1]),n/count) for r in rings[2:4]],.084,pale,4)
    for s in sides:
        x=s*w*.54
        box(x,y,z,2.1,depth*.74,.2,pale,.29,floor)
        box(x+s*.9,y,z,.25,depth*.74,1.14,ash)
        box(x,y+depth*.35,z,2,.24,1.24,ash)
        post(x,y+.65,z,.22,1.67,shade)
        post(x,y+.65,z+1.67,.27,.41,orange if s<0 else '57ba88')
        rail((0,y+depth*.54+.36,z+2.61),(s*w*.36,y+depth*.54+.36,z+2.61))
        post(s*w*.32,y,z+2.6,.078,4.5,black,4,.32)
        # Binnacle and the open upper bridge, with curved corners on smaller ships
        box(s*w*.36,y-1.11,z+2.61,.52,1.14,.43,shade,.14)
        post(s*w*.36,y-1.11,z+3.04,.19,.43,steel)
        rod((s*w*.36,y-1.34,z+3.52),(s*w*.36,y-.88,z+3.52),.22,white)
    post(0,y+.61,z+2.61,.62,.82,ash)
    oval(0,y+.61,z+3.53,.83,.83,.75,white)


def chimney(x,y,z,w,l,h,sweep,round_stack=False):
    def rim(t,g):
        a,b=w*g*.5,l*g*.5
        yy=y-sweep*t
        zz=z+h*t
        if round_stack:
            return [(x+a*cos(i*pi/8),yy+b*sin(i*pi/8),zz) for i in range(16)]
        return ring(x,yy,zz,2*a,2*b,a*.49)
    levels=[(0,1),(.56,.89),(.595,.895),(.79,.843),(.81,.86),(1,.81)]
    for a,b,c in zip(levels,levels[1:],[ash,shade,steel,black,'253039']):
        join(rim(*a),rim(*b),c)
    join(rim(1,.81),rim(1,.67),shade)
    add(rim(1,.67),ink)
    for s in sides:
        rod((x+s*w*.41,y+l*.28,z),(x+s*w*.33,y+l*.21-sweep,z+h+.49),.132,steel)
        for j in range(6):
            t=.15+.051*j
            box(x+s*w*(.5-.09*t),y-sweep*t,z+h*t,.18,l*.49,.19,shade)
        post(x+s*w*.19,y-sweep,z+h-.1,w*.122,.32,black)


def rafts(y,z,x,n=3):
    for s in sides:
        box(s*x,y,z,1.42,n*1.08,.49,shade)
        for j in range(n):
            r=y+1.08*(j-(n-1)/2)
            for dx,width,radius,c in [(0,1.7,.42,white),(.52,.106,.44,shade),(-.52,.106,.44,shade)]:
                rod((s*x+dx-width/2,r,z+.88),(s*x+dx+width/2,r,z+.88),radius,c,8)


def shroud(y,z,w,h):
    post(0,y,z-.62,w*.48,1.22,shade,12)
    box(0,y,z+.59,w,w*1.14,h*.74,ash,w*.27,t=.76)
    box(0,y,z+.59+h*.74,w*.78,w*.89,h*.26,pale,w*.24,deck,t=.64)


def tower(y,z,w,h,sweep,globe=False):
    def xy(t):
        return y-t*sweep,z+h*t
    box(0,y,z,w,w*1.18,h,steel,w*.15,deck,dy=-sweep,t=.31)
    for t in (.33,.5,.66):
        a=w*(1-.69*t)
        b,c=xy(t)
        box(0,b,c,a+.31,a*1.18+.31,.16,pale,a*.14,deck)
    for s in sides:
        rod((s*w*.4,y-w*.45,z),(s*w*.14,y-sweep-w*.12,z+h),.097,ash,5)
        rod((s*w*.32,y-w*.58,z+h*.13),(s*w*.12,y-sweep-w*.18,z+h),.054,black,4)
    for t,d in [(.31,4),(.58,5),(.77,2.65)]:
        b,c=xy(t)
        box(0,b,c,d*2,1.3,.25,shade,.19,deck)
        for s in sides:
            rod((s*w*(1-t)*.47,*xy(t-.14)),(s*d,b,c),.13,steel)
            post(s*d,b,c,.074,2.12,black,4,.55)
            rod((s*d,b,c),(0,*xy(1)),.036,shade,3)
            if d==5:
                oval(s*d*.72,b,c+.76,.55,.55,.74,white,8)
    b,c=xy(1)
    post(0,b,c,1.77,.38,ash,12)
    post(0,b,c+.38,.6,1.41,shade)
    if globe:
        oval(0,b,c+2.76,2.22,2.22,2.1,white,16)
    else:
        box(0,b,c+1.65,5,.83,1.5,shade,.32)
        for n in range(-5,6):
            box(n*.42,b,c+1.66,.078,.9,1.53,pale)
    post(0,b-1.43,c,.115,5.5,black,5,.47)


def landing(end,start,r,hangar=False):
    y=(end+start)/2
    z=Z+.057
    circle(0,y,z,r,.23,white)
    stripe(0,end,z,0,start,.18,pale)
    for s in sides:
        stripe(s*r*.42,y-r*.56,z+.02,s*r*.42,y+r*.56,.28,white)
        stripe(s*r*1.16,end,z,s*r*1.16,start,.14,gold)
    stripe(-r*.42,y,z+.02,r*.42,y,.28,white)
    if hangar:
        box(0,start,Z,6.4,.36,4.72,ink)
        box(0,start-.22,Z,5.86,.16,4.44,shade)
        for i in range(13):
            box(0,start-.32,Z+.26+.33*i,5.7,.08,.075,ash)


def colors(east=False,landing_pad=False):
    global floor,plates,grime,pad
    floor='934f38' if east else '455c61'
    plates=['7c8e99','7e909b','7e919c'] if east else ['94a6af','95a6ad','93a5ad']
    grime=['827975','776d65','75858a'] if east else ['8b8882','839499','8d979b']
    pad=landing_pad


def ensign(x,y,z):
    post(x,y,z,.113,5,steel,6,.64)
    oval(x,y,z+5,.14,.14,.14,gold,6)
    finish(x,y,z+5)


def stays(a,b):
    # Standing rigging and insulators
    for s in sides:
        for d in (1,1.65):
            p=(s*d,*a)
            q=(s*d,*b)
            rod(p,q,.042,black,3)
            for t in (.07,.88):
                rod(V(p).lerp(V(q),t),V(p).lerp(V(q),t+.037),.103,pale)
        for r in (a,b):
            rod((0,*r),(s*1.72,*r),.11,shade)


def lookout(y,z,w,l):
    box(0,y,z,w,l,.28,shade,.65,floor)
    for s in sides:
        rail((s*(w/2-.13),y-l/2+.55,z+.28),(s*(w/2-.13),y+l/2-.55,z+.28))
        for a in sides:
            rod((s*w*.23,y+a*l*.24,z-1.63),(s*w*.46,y+a*l*.24,z),.14,ash,4)
        box(s*w*.39,y,z+.28,.74,1.17,.9,steel,.17)
        post(s*w*.39,y,z+1.18,.28,.38,white)


def leander():
    colors(landing_pad=True)
    shell(113.4,13.1,4.25,4.21,2.03,.74,4.8)
    block(5,28,Z,9.63,2.65)
    block(9,24,Z+2.65,8.28,2.56)
    pilot(20.4,Z+5.21,8.55,5.93)
    tower(12,Z+5.21,3.02,12.97,.63)
    stays((11.44,21.87),(-14.62,18.74))
    lookout(12.32,17.13,6.36,6.1)
    block(-10,5,Z,6.59,2.91)
    chimney(0,.4,Z+2.91,4.82,6.31,9.12,1.07,True)
    post(0,-.39,Z+9.18,2.17,.39,black,16)
    post(0,-.44,Z+9.62,2.14,.11,pale,16)
    block(-34,-10,Z,9.34,5.37)
    tower(-14,Z+5.37,2.97,9.87,.76)
    for s in sides:
        boat(s*5,-2,Z)
        post(s*3.73,-31,Z+5.37,.09,6,pale)
    rafts(6.98,Z+2.65,3.72)
    rafts(-23,Z,5.54)
    shroud(36,Z+.06,4.32,2.34)
    shroud(-26,Z+5.37,3.71,1.84)
    landing(-53,-34,4.1,True)
    ensign(3.37,-17,Z+5.37)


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
    block(6,32,Z,11.36,3.11)
    block(12,26,Z+3.11,8.53,2.64)
    pilot(21.1,Z+5.75,8.59,5.97)
    block(-38,-10,Z,11.12,3.14)
    block(-31,-17,Z+3.14,8.76,2.87)
    for y,z in [(13,Z+5.75),(-23,Z+6.01)]:
        mast(y,z,16.94 if y>0 else 18.14,2.36)
    for s in sides:
        chimney(s*3.71,9,Z+3.11,3.67,5.36,9.13,1.31,True)
        chimney(s*3.71,-13,Z+3.14,3.67,5.36,9.13,1.31,True)
        boat(s*5.62,-3,Z+.31)
    stays((11.4,23.83),(-24.57,25.32))
    for y,z in [(12.23,16.13),(-23.72,17.11)]:
        lookout(y,z,7.41,5.19)
        box(0,y-.32,z+.28,2.14,2.9,7.91,black,.38,dy=-.87,t=.54)
    for s in sides:
        box(s*5.47,-1,Z,.78,11.82,.42,ash,.19,deck)
        rod((s*4.37,-7,Z),(s*3.58,-13,14.43),.23,ash)
    for y in [17,-26]:rafts(y,Z,6.63,4)
    for y,z,h in [(51,Z+.38,2.5),(38,Z,2),(29,Z+3.11,3.74),(-34,Z+3.14,3.6),(-44,Z,2.72)]:
        shroud(y,z,4.1,h)
    landing(-68,-51,4.15)
    ensign(3.66,-29,Z+6.01)


def grisha():
    colors(True)
    shell(71.2,10.15,3.22,3.13,1.92,.82,3.87)
    block(-4,17,Z,8,2.48)
    block(1,13,Z+2.48,6.58,2.4)
    pilot(9.37,Z+4.88,6.48,5.32)
    mast(3,Z+4.88,10.81,1.63)
    lookout(2.38,11.21,5.41,4.24)
    for s in sides:
        box(s*3.74,8.6,Z+2.48,1.19,7.13,1.09,steel,.34,deck)
        rod((s*3.65,4.71,6.18),(s*3.65,2.11,14.13),.091,white)
        for y in (6,8,10,12):
            box(s*4.33,y,Z+2.86,.12,.61,.31,ink)
    chimney(0,-1,Z+2.48,4.32,4.71,5.12,1.22)
    block(-20,-9,Z,5.75,2.64)
    post(0,-15,Z+2.64,1.34,2.21,steel,12)
    oval(0,-15,Z+5.39,1.64,1.64,1.49,pale)
    boat(-3.97,-8,Z)
    rafts(-15,Z,3.94)
    shroud(22,Z+.29,3.23,1.65)
    shroud(-25,Z,3.4,2.12)
    ensign(2.31,-18,Z+2.64)


def petya():
    colors(True)
    shell(81.8,9.2,2.84,2.93,1.86,.57,3.62)
    block(-2,19,Z,7.35,2.56)
    block(4,14,Z+2.56,5.37,2.25)
    pilot(11,Z+4.81,5.79,4.53)
    mast(6,Z+4.81,11.19,1.32)
    chimney(0,-.32,Z+2.56,3.34,4.26,5.91,1.5,True)
    block(-24,-12,Z,6.12,2.44)
    # Aft deckhouse and boat handling derrick
    post(0,-15,Z+2.44,1.24,1.48,steel,12)
    box(0,-15,Z+3.92,2.24,2.36,.75,ash,.44,deck)
    post(0,-12.86,Z+2.44,.21,6.86,shade)
    rod((0,-12.86,6.41),(0,-6.14,9.73),.21,steel)
    rod((0,-12.86,12.18),(0,-6.14,9.73),.058,black)
    rod((0,-6.14,9.73),(0,-6.14,6.64),.055,black)
    rod((0,-12.86,12.18),(0,4.41,17.13),.049,black)
    box(0,12.12,10.31,5.37,2.47,.82,ash,.48,floor)
    for s in sides:
        boat(s*3.26,-7,Z)
        post(s*2.37,-19,Z+2.44,.086,6.26,ash)
    rafts(1,Z+2.56,2.69)
    shroud(26,Z+.21,3.47,2.09)
    shroud(-30,Z,3.47,2.09)
    ensign(0,-22,Z+2.44)


selected=sys.argv[sys.argv.index('--')+2:]
for draw,length in [(leander,113.4),(type21,117),(bristol,154.5),(kashin,144),(grisha,71.2),(petya,81.8)]:
    if selected and draw.__name__ not in selected:continue
    begin(draw.__name__,length)
    draw()
