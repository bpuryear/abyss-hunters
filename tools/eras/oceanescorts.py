"""1943 Atlantic escort class studies. Metres, stern to bow, z=0 waterline."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from yard import *

# LOA, half beam, draft, after deck height, raised deck height, break, stem rise,
# transom fullness, forward rake, base finish, disruptive paint, weather deck
designs = {
    'flower': (62.5,5.05,3.5,2.12,4.08,-6,1.14,.085,1.6,'d6ded8','629598','66675e'),
    'river': (91.8,5.6,3.7,2.42,4.58,-9,1.22,.31,1.48,'c8d7d7','7394a7','506164'),
    'tribal': (115,5.565,3.43,2.89,5.19,12,1.55,.27,3.43,'acbfc4','465e6e','444d52'),
    'z36': (127,6,4.65,3.23,5.64,10,1.95,.63,4.98,'94a0a7','59616a','50585d')
}

def shell():
    # Deck edge rails follow longitudinal sheer. The narrower waterline leaves
    # room under the counter stern and a pronounced flare at the bow.
    knuckles=[(-1,stern),(-.993,stern+.14),(-.97,stern+.30),(-.93,stern+.405),
              (-.86,.75),(-.75,.85),(-.6,.935),(-.45,.977),(-.3,.997),(-.15,1),
              (0,1),(.15,1),(.3,.985),(.45,.94),(.56,.88),(.67,.78),
              (.76,.66),(.84,.509),(.905,.34),(.96,.155),(1,.012)]
    if key=='z36':
        knuckles[:5]=[(-1,.63),(-.978,.687),(-.94,.735),(-.9,.78),(-.86,.81)]
    if key=='flower':
        knuckles[4:8]=[(-.86,.738),(-.75,.903),(-.6,.982),(-.45,.997)]
    if key=='river':
        knuckles[4]=(-.86,.798)
    cut=step/L
    for i,((u,w),(v,a)) in enumerate(zip(knuckles,knuckles[1:])):
        if u<cut<v:
            knuckles.insert(i+1,(cut,w+(a-w)*(cut-u)/(v-u)))
            break

    # Preserve the historic end stations for the projection of the bow fittings.
    refit=key in ('tribal','river')
    if refit:
        sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'wave2'))
        import north_atlantic
    rows=[]
    prev=None
    for u,w in knuckles:
        y=u*L
        h=(high if u>=cut else low)+rise*max(0,(u-.55)/.45)**1.6
        x=B*w
        run=max(0,-u)**5
        m=x*(1-.33*max(u,0)**3-.37*run)
        waterY=y-rake*max(u,0)**3.85+1.6*run
        dz=D*(1-.73*run-.38*max(0,u)**6)
        half=[(x,y,h),(x*.998,y-.02,h-.15),(m,waterY,.45),
              (m*.994,waterY,-.32),(m*.95,waterY+.28*run,-dz*.52),
              (m*.85,waterY+.55*run,-dz*.78),(m*.61,waterY+run,-dz*.94),
              (m*.31,waterY+1.4*run,-dz)]
        q=half+[(-x1,y1,z1) for x1,y1,z1 in reversed(half)]
        rows.append(q)
        if not prev:
            if refit:
                for i,c in enumerate([pale,paint,black,'9d5244',red,'793c39','683637']):
                    add([q[-1-i],q[-2-i],q[i+1],q[i]],c)
            else:
                add(q[::-1],paint)
            prev=q
            continue
        if u==cut:
            aft=q.copy()
            for i in [0,1,-1,-2]:
                aft[i]=(*q[i][:2],low-(.15 if i in [1,-2] else 0))
            add([aft[0],q[0],q[-1],aft[-1]],shade)
        else:
            aft=q
        colors=[pale,paint,black,'9d5244',red,'793c39','683637']
        if refit:
            # Split the hull skin at the paint line. Offset quads cut into
            # the changing flare near the stem and leave triangular gaps.
            def split(r):
                u=r[0][1]/L
                t=north_atlantic.paint_edge(key,u)
                p=V(r[1]).lerp(V(r[2]),t)
                return r[:2]+[p]+r[2:-2]+[(-p.x,p.y,p.z)]+r[-2:]
            colors.insert(2,'8ca5ab' if key=='river' else '536b77')
            join(split(prev),split(aft),[floor]+colors+['552e30']+colors[::-1])
        else:
            join(prev,aft,[floor]+colors+['552e30']+colors[::-1])
        span=aft[0][1]-prev[0][1]
        for s in sides:
            def point(a,b,offset=.038):
                def p(r):
                    return V(r[1]).lerp(V(r[2]),b)
                xx,yy,zz=p(prev).lerp(p(aft),a)
                return (s*(xx+offset),yy,zz)
            def patch(poly,c,d=.038):
                add([point(a,b,d) for a,b in poly][::s],c)
            # Discontinuous diagonal panels break up the flank without decals.
            if -.92<u<.97:
                k=(round(u*10)+len(key))%5
                if key=='z36':
                    if -.86<u<-.3 or .3<u<.67:
                        patch([(0,.61),(0,1),(1,1),(1,.61)],accent)
                    elif u<-.86 or u>.84:
                        patch([(0,0),(0,1),(1,1),(1,0)],shade)
                elif not refit and k in (0,1,3):
                    patch([(0,0),(0,1),(.38,1),(.94,0)] if k==0 else
                          [(.32,0),(0,1),(1,1),(.73,0)] if k==1 else
                          [(0,.55),(0,1),(1,1),(1,.28)],accent)
                count=round(span/2.2)
                for i in range(count):
                    a=(i+.5)/count
                    b=.83/(h-.6)
                    dx=.118/span
                    dy=.118/(h-.6)
                    patch([(a+dx*cos(j*tau/8),b-dy*sin(j*tau/8)) for j in range(8)],ink,.076)
                    if random.random()<.37:
                        length=random.uniform(.12,.42)
                        if refit:
                            dx*=random.uniform(.29,.78)
                            length*=random.uniform(.55,1.16)
                        if key=="river" and 22.6<point(a,b)[1]<27.4:
                            continue
                        patch([(a-dx,b+dy),(a,b+dy+length),(a+dx,b+dy)],'94887a' if refit else '877c70',.079)
            def edge(r):
                return (r[0][0]*s,r[0][1],r[0][2])
            rail(edge(prev),edge(aft),.83)
            rod(edge(prev),edge(aft),.069,ash,4)
        prev=q
    add(q,paint)
    if refit:
        north_atlantic.build(key,rows,low,high,rise,D)
        return
    for s in ([0] if key=='flower' else sides):
        x=s*B*.35
        rod((x,-.54*L,-D*.59),(x,-.846*L,-D*.76),.22,red,8)
        for i in range(3):
            a=i*tau/3
            rod((x,-.846*L,-D*.76),(x+.98*cos(a),-.854*L,-D*.76+.98*sin(a)),.28,'9f865d',7,.61)
        box(x,-.906*L,-D,.28,2.45,D-.42,red,.095,dy=.53)

def cabin(y,z,w,l,h=2.24,c=None):
    box(0,y,z,w,l,h-.07,c or paint,.49)
    box(0,y,z+h-.16,w+.24,l+.24,.16,pale,.58,floor)
    for s in sides:
        x=s*w/2
        box(x,y-l/2+1.4,z+.12,.12,.89,1.89,shade)
        box(x+s*.063,y-l/2+1.4,z+.23,.098,.73,1.68,ash)
        box(x+s*.132,y-l/2+1.4,z+1,.075,.34,.064,black)
        for j in range(int(l)-3):
            rod((x,y+l/2-1-j,z+1.52),(x+s*.068,y+l/2-1-j,z+1.52),.157,glass,8)
        rod((x,y-l/2+.56,z+h-.32),(x,y+l/2-.56,z+h-.32),.056,shade,4)

def wheelhouse(y,z,w,depth):
    # Recessed wheelhouse under a projecting open bridge with canvas screens.
    box(0,y,z,w,depth,1.32,ash,.71)
    box(0,y,z+1.32,w,depth,.82,glass,.71)
    front=y+depth/2
    for i in range(-3,4):
        x=i*(w-1.42)/6
        box(x,front,z+1.32,.112,.15,.82,pale)
    for s in sides:
        for i in range(5):
            box(s*w/2,y+(depth-1.42)*(i/4-.5),z+1.32,.14,.13,.82,pale)
    span=B-.52
    box(0,y,z+2.14,span*2,depth+.6,.24,pale,.94,floor)
    top=z+2.38
    box(0,front+.22,top,2*span-1.81,.17,1.02,paint)
    for s in sides:
        x=s*span
        box(x,y,top,.15,depth-1.28,1.02,paint)
        box(x-s*.4,y,top,.43,1,.62,'938a75')
        rod((x,y,top+.72),(x+s*.19,y,top+.72),.18,'a63830' if s<0 else '3b8867',8)
        a=(x,front-.64,top)
        b=(x-s*.94,front+.24,top)
        for j in range(7):
            rod(V(a)+V((0,0,j*.15)),V(b)+V((0,0,j*.15)),.117,paint,4)
        rail((x,y-depth*.5+.61,top),(x*.47,y-depth*.5+.61,top))
        rod((x*.95,y,z+2.1),(s*w/2,y,z+.25),.11,shade)
        for j in range(4):
            box(s*(w/2+.25),y-depth*.5+.38,z+.47*j,.45,.15,.11,shade)
    post(0,y+.44,top,.37,1.48,shade)
    post(0,y+.44,top+1.47,.44,.21,'b89c66')
    if key in ('river','flower'):
        post(0,y-.83,top,.96,1.57,steel,12)
        oval(0,y-.83,top+1.61,1.02,1.02,.74,pale,12)
    else:
        box(0,y-1,top,3,2.28,1.54,ash,.43,floor,t=.9)
        box(0,y-1,top+1.54,2.77,2.11,.55,glass,.36)
        box(0,y-1,top+2.09,2.95,2.32,.14,pale,.44,floor)

def chimney(y,z,h,a,b,sweep):
    def band(t,k):
        return [(a*k*cos(j*tau/20),y-sweep*t+b*k*sin(j*tau/20),z+t*h) for j in range(20)]
    rings=[(0,1.15),(.12,1),(.49,1),(.51,1.028),(.525,1),(.814,1),(.838,1.01),(.98,1),(1,1.038),(1,.853),(.86,.85)]
    for ((t,k),(u,l)),c in zip(zip(rings,rings[1:]),[shade,paint,ash,shade,paint,shade,black,deck,black,ink]):
        join(band(t,k),band(u,l),c)
    add(band(.86,.85),ink)
    for s in sides:
        rod((s*a*.75,y+b*.72,z),(s*a*.75,y+b*.72-sweep,z+h+.23),.11,shade,7)
        rod((0,y-b*.81-sweep,z+h),(s*a*.56,y+b*.58-sweep,z+h+.09),.052,shade,4)
    for j in range(int(h/.4)):
        yy=y-j*.4/h*sweep-b
        rod((-.24,yy,z+j*.4),(.24,yy,z+j*.4),.049,ash,4)

def spar(y,z,h,width,tripod=True):
    def pin(t,x=0):
        return (x,y-t*h*.061,z+t*h)
    rod(pin(0),pin(1),.22,shade,8,.41)
    if tripod:
        for s in sides:
            rod(pin(.68),(s*2.02,y-2,z),.134,steel)
        post(0,y-h*.041,z+h*.66,.78,.73,ash,10)
    for t,d in ((.59,width),(.81,width*.63)):
        rod(pin(t,-d),pin(t,d),.09,shade)
        for s in sides:
            rod(pin(t,d*s),pin(t+.16),.033,black,3)
            rod(pin(t,d*s*.8),pin(0,s*2.25),.024,black,3)
            rod(pin(t,d*s*.65),pin(t-.106),.063,steel,4)
    rod(pin(1),pin(1.04),.097,pale)
    return V(pin(.94))

def launch(x,y,z):
    for s in sides:
        a=y+s*1.96
        start=(x*.77,a,z)
        bend=(x*.77,a,z+2.96)
        end=(x,a,z+3.37)
        rod(start,bend,.128,ash)
        rod(bend,end,.118,pale)
        rod(end,(x,a,z+1.28),.046,black,4)
    def frame(w,l,h):
        return [(x+w*sin(j*tau/16)*(1+.21*sin(j*tau/16))*.88,
                 y+l*cos(j*tau/16),z+h+.24*cos(j*tau/16)**2) for j in range(16)]
    rows=[frame(.28,2.48,.45),frame(.99,3.15,1.2),frame(1,3.21,1.32),
          frame(.82,3.01,1.33),frame(.63,2.68,.89)]
    for a,b,c in zip(rows,rows[1:],[steel,'a97548',pale,shade]):
        join(a[::-1],b[::-1],c)
    add(rows[0],deck)
    add(rows[-1][::-1],deck)
    for i in range(-2,3):
        box(x,y+i*.85,z+1.13,1.34-.09*abs(i),.25,.085,'b79b79')

def cowl(x,y,z,h):
    post(x,y,z,.38,h,ash)
    rod((x,y,z+h),(x,y+.69,z+h),.39,ash,9,1.47)
    rod((x,y+.69,z+h),(x,y+.72,z+h),.457,black,9)

def hatch(x,y,z,w,l):
    box(x,y,z,w,l,.44,shade,.18)
    box(x,y,z+.44,w+.083,l+.083,.11,steel,.21,ash)
    for j in sides:
        box(x+j*w*.29,y,z+.55,.086,l*.88,.05,pale)

def companion(y,z,w,l):
    # Raised companionway with a canvas cover and handholds.
    box(0,y,z,w+.25,l+.25,.18,deck,.24)
    box(0,y,z+.18,w,l,1.48,paint,.27,floor,t=.83)
    box(0,y,z+1.65,w*.91,l*.91,.15,'918470',.29,'afa790')
    for s in sides:
        x=s*w*.455
        box(x,y,z+.83,.09,l*.65,.62,shade,dy=0)
        for j in range(3):
            box(x+s*.047,y,z+.87+.195*j,.102,l*.68,.084,pale)
        rail((s*w*.63,y-l*.38,z),(s*w*.63,y+l*.38,z),.95)

def walkway(y,z,length,width):
    for s in sides:
        x=s*width/2
        rail((x,y-length/2,z),(x,y+length/2,z),.81)
        # Coiled float and straps hung against the rail
        box(x,y,z+.19,.43,2.71,1.15,'ab956d',.18)
        box(x+s*.19,y,z+.39,.069,2.28,.71,'75644f')
        for i in sides:
            box(x,y+.84*i,z+.17,.478,.115,1.22,deck)

def ladder(x,y,z):
    for s in sides:
        rod((x+s*.47,y,z),(x+s*.47,y+1.66,z+2.44),.057,ash)
        rod((x+s*.47,y,z+.85),(x+s*.47,y+1.66,z+3.29),.05,pale)
    for i in range(9):
        box(x,y+i*.198,z+i*.29,.94,.24,.092,steel,top=pale)
        if i%4==0:
            for s in sides:
                post(x+s*.47,y+i*.198,z+i*.29,.049,.89,shade,4)

def outfit():
    # Distinct deck plans including the extended forecastle corvette.
    if key=='flower':
        cabin(4,high,5.54,12)
        wheelhouse(6,high+2.24,5,4.36)
        chimney(-.8,high+2.24,7.6,1.24,1.38,.45)
        fore=spar(2.78,high+2.24,14.7,3.08,False)
        cabin(-13,low,4.8,11)
        post(0,-13,low+2.24,2.86,.34,ash,16)
        post(0,-13,low+2.58,2.68,.074,floor,16)
        aft=V((0,-18,low+8))
        rod((0,-18,low+2.24),aft,.117,shade)
        companion(13.22,high,2.57,3.14)
        walkway(-12.98,low+2.24,5.21,4.73)
        for i in sides:
            cowl(i*1.1,-9,low+2.24,1.69)
        davit=-1.9
        vent=-4.6
    else:
        cabin(21,high,7.55,19)
        cabin(20,high+2.24,6,12,2.24,accent)
        wheelhouse(22,high+4.48,5.91,5.97)
        fore=spar(16.76,high+4.48,16.43,5.32)
        cabin(4,low,6.12,11.63)
        chimney(5,low+2.24,10.88,2.28,3.77,1.19)
        cabin(-13,low,5.7,10)
        chimney(-12,low+2.24,9.68,1.91,2.97,1.11)
        cabin(-34,low,6.3,19.86)
        cabin(-29,low+2.24,5.12,8)
        aft=spar(-29,low+4.48,13.06,3.85)
        walkway(-35.12,low+2.24,13.16,6.12)
        walkway(20,high+4.48,10.38,5.88)
        box(0,-38.52,low+2.24,4.58,5.98,1.24,steel,.53,floor)
        hatch(0,-38.52,low+3.48,3.91,4.82)
        for i in sides:
            cowl(i*1.84,-34.75,low+2.24,2.29)
            cowl(i*1.9,28.36,high+2.24,1.98)
        companion(39.69,high,3.42,4.19)
        companion(-48,low,2.96,3.89)
        davit=-4.6
        vent=-20
    ladder(B-.94,step-1.66,low)
    for s in sides:
        delta=V((s*.49,0,0))
        rod(aft,fore+delta,.032,black,3)
        launch(s*(B-1.25),davit,high if davit>=step else low)
        cowl(s*1.53,vent,high if vent>=step else low,2.66)
        for u in (-.79,-.71,.68):
            x=s*B*.49
            y=u*L
            z=low if u<0 else high+rise*((u-.55)/.45)**1.6
            box(x,y,z-.08,.71,1.64,.21,shade,.13)
            for j in sides:
                post(x,y+j*.44,z+.12,.21,.49,deck)
                post(x,y+j*.44,z+.61,.26,.097,shade)
        for i in range(2):
            a=(s*.94,.7*L,high+.21)
            b=(s*.52,.91*L,high+rise*.74)
            if i==0:
                rod(a,b,.11,black,5)
                post(*a[:2],high,.55,.8,shade,10)
                post(*a[:2],high+.8,.62,.14,steel,10)
    for y,z in [(-.83*L,low),(.548*L,high)]:
        hatch(0,y,z,2.63,2.86)
    rod((0,-.972*L,low),(0,-.99*L,low+3.43),.065,shade)
    rod((0,.965*L,high+rise*.68),(0,.989*L,high+rise+1.93),.054,shade)

if __name__=='__main__':
    selected=[k for k in sys.argv[sys.argv.index('--')+2:] if not k.startswith('--')]
    for key,(length,B,D,low,high,step,rise,stern,rake,paint,accent,floor) in designs.items():
        if selected and key not in selected:continue
        L=length/2
        begin(key,length)
        shell()
        if key not in ('tribal','river'):
            outfit()
            save()
