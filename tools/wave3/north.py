"""Northern boats, surfaced. Original exterior studies, Blender metres."""
import sys, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

soot='121d23'
rubber='202a32'
salt='c6c9bb'
weather='53616b'
brass='b99057'
catalog=[
('delta3','Delta III',155,11.7,'A tall square-backed ridge runs aft from the forward sail.','Simplified ridge shoulders and twin stern.'),
('yankee','Yankee',132,11.6,'Low broad turtleback and an upright sail with pale-edged wings.','Early family profile with a stylized casing.'),
('charlie','Charlie I',94,9.9,'Full rounded bow and wide sloping shoulders under a compact swept sail.','Short hull interpretation with simplified shoulders.'),
('echo2','Echo II',115.4,9.3,'Long stepped deck, raised side galleries and a high glazed bridge.','Galleries are continuous exterior forms.'),
('november','November',107.4,7.9,'Narrow spindle hull, bare curved back and a small curved fin.','Generalized early profile and stern contours.'),
('juliett','Juliett',85.9,9.7,'A deep waist between short deck shoulders and a boxy bridge hood.','Grouped casing volumes and illustrative bridge glazing.')]

def surface(rows,paint):
    n=len(rows[0])
    first=len(base.v)
    for row in rows:
        base.v.extend(row)
    for j in range(len(rows)-1):
        for i in range(n):
            a=first+j*n+i
            b=first+j*n+(i+1)%n
            soft.append(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c=paint(i,j)
            base.colors.extend(([v/255 for v in bytes.fromhex(c)]+[1.])*4)
    add(rows[0][::-1],rubber)
    add(rows[-1],rubber)

def shell():
    # Vary fullness of the ends separately from the height of the casing.
    nose=[.77,.74,.69,.81,.67,.62][idx]
    tail=[.49,.46,.36,.63,.44,.55][idx]
    ends=[.0,.18,.35,.5,.64,.76,.85,.92,.96,.985,.997,1]
    stations=[(-tail-(1-tail)*a,.046+.954*cos(a*pi/2)**.8) for a in reversed(ends)]
    stations.extend((k*.05,1) for k in range(-16,16) if -tail<k*.05<nose)
    stations.extend((nose+a*(1-nose),.02+.98*(1-a*a)**[.51,.51,.39,.34,.51,.68][idx]) for a in ends)
    rows=[]
    for t,r in stations:
        p=.82 if vintage else .98
        def signed(u):return copysign(abs(u)**p,u)
        rows.append([(B*r*signed(sin(a*tau/64)),L*t,axis+H*r*signed(cos(a*tau/64))) for a in range(64)])
    def tint(i,j):
        d=min(i,63-i)
        if d>=20:return ['653d39','734237','50393a','864636','713932','8b4d3d'][idx]
        if d>=12:return rubber
        if j>=len(rows)-4:return '1c272f'
        return random.choice([body]*14+['36444e','293741'])
    surface(rows,tint)
    # Broken boot paint, plank seams and runoff follow the faceted surface.
    def water(row,h):
        for a,b in zip(row,row[1:17]):
            if a[2]>=h>=b[2]:
                x,y,z=V(a).lerp(V(b),(a[2]-h)/(a[2]-b[2]))
                return x+.03,y,z+.018
    for a,b in zip(rows,rows[1:]):
        if min(a[0][2],b[0][2])<.26:continue
        for s in sides:
            for lo,hi,c in [(-.13,.074,soot),(.074,.194,'b1b6ac')]:
                add([(s*x,y,z) for x,y,z in [water(a,lo),water(b,lo),water(b,hi),water(a,hi)]][::s],c)
            def patch(i,t,h,w,d,c):
                points=[]
                for u,v in [(t,h),(t,h+d),(t+w,h+d),(t+w,h)]:
                    x,y,z=V(a[i]).lerp(V(b[i]),u).lerp(V(a[i+1]).lerp(V(b[i+1]),u),v)
                    points.append((s*(x+.018),y,z+.018))
                add(points[::s],c)
            if a[0][2]<1.5:continue
            m=max(1,int((b[0][1]-a[0][1])/.92))
            has_marks=any(abs(a[0][1]/L-u)<.001 for u in (.55,-.35))
            for k in range(m):
                if has_marks and k==int(.56*m):continue
                if (k%6==5 or random.random()<.11):continue
                t=(k+.12)/m
                patch(8,t,.12,.56/m,.43,soot)
                patch(8,t,.55,.56/m,.062,weather)
                patch(8,t,.64,.13/m,random.uniform(.12,.36),random.choice(['584f47','414d54']))
            for i in range(5,14):
                patch(i,.0,.0,.014,1,'2a353d')
            if has_marks:
                for i in range(8,14):
                    for k in range(3):patch(i,.56,k/3,.045 if k else .09,.096,salt)

def casing(profile,w):
    # Cross sections specified by deck station, width factor and crown.
    rows=[]
    for y,k,z in profile:
        half=w*k
        q=[(half*u,y,h) for u,h in [(.68,z),(.84,z-.06),(.96,z-.24),(1,z-.51),(1,.82),(.72,-.46)]]
        rows.append(q+[(-x,y,h) for x,y,h in reversed(q)])
    surface(rows,lambda i,j: [deck,body,body,rubber,rubber,soot,rubber,rubber,body,body,deck,body][i])
    for (y,k,z),(b,t,h) in zip(profile,profile[1:]):
        if b-y<3 or k<.65 or t<.65:continue
        for s in sides:
            rod((s*w*k*.66,y,z),(s*w*t*.66,b,h),.039,weather,4)
            if z<2.95 or h!=z:continue
            m=int((b-y)/1.04)
            for j in range(m):
                a=(j+.08)/m
                x=lambda u:s*(w*(k+(t-k)*u)+.016)
                def panel(top,bottom,d,c):
                    add([(x(r),y+r*(b-y),level) for r,level in [(a,bottom),(a+d/m,bottom),(a+d/m,top),(a,top)]][::s],c)
                if j%9 not in (0,1):
                    panel(z-.8,z-1.1,.68,soot)
                    panel(z-1.11,z-1.16,.68,shade)
                    panel(z-1.17,z-random.uniform(1.25,1.83),.11,'4f4844')
                if j%4==0:
                    stripe(0,y+a*(b-y),z+.015,s*.64*w*k,y+a*(b-y),.063,rubber)

def topsides():
    casing([(-L*.81,.09,1.04),(-L*.57,.72,2.27),(-L*.33,1,2.45),(L*.69,1,2.45),(L*.79,.74,2.12),(L*.89,.13,.56)],2.12)
    if idx<=1:
        z=6.24 if idx==0 else 4.18
        y=Y-F*.14
        aft=[(-L*.71,.15,1.23),(-L*.56,.58,2.6),(-L*.49,.86,z-.53)]
        if idx==1:
            aft=[(-L*.74,.15,1.4),(-L*.64,.49,2.54),(-L*.57,.73,3.43),
                 (-L*.52,.88,3.91),(-L*.48,.96,4.11)]
        casing(aft+[(-L*.445,1,z),(y-2,1,z),(y,.67,z-.22),(y+4,.27,2.37)],B*.74)
        for s in sides:
            stripe(.71*s,-L*.44,z+.022,.71*s,y-2,.071,'84918e')
            for j in range(8):
                box(s*2.01,-L*.42+j*(y-4+L*.42)/8,z,1.86,.22,.035,rubber)
    if idx==2:
        casing([(-16,.13,2.34),(-8,.73,2.82),(0,1,3.15),(12,1,3.15),(23,.92,2.45),(32,.43,2.08),(37,.15,1.11)],4.11)
    if vintage:
        runs=[(-38,-5,3.03),(20,42,3.03)] if idx==3 else [(-26,-10,3.82),(10,23,4.16)]
        for a,b,z in runs:
            for s in sides:gallery(s,a,b,z)
    if idx==4:
        casing([(-23,.15,2.27),(-13,.78,2.51),(-5,.94,2.91),(2,1,3.31),(10,1,3.32),(18,.27,2.24)],2.37)

def gallery(s,a,b,z):
    # Roll the ends down into the casing and tuck the sill below the lip.
    x=s*2.51
    stretch=1.46 if idx==3 else 1
    def section(h,w,d):
        return ring(x,(a+b)/2,h,w,b-a+d*stretch,min(.48*w,1.31))
    rows=[section(.34,3.68,7),section(z-1.35,3.29,4.7),
          section(z-.59,3.29,2.1),section(z-.29,3.13,.67),
          section(z-.11,2.81,-.65),section(z,2.15,-2.86)]
    surface(rows,lambda i,j: rubber if j==0 else body)
    rod((x+s*1.04,a+2.34,z-.01),(x+s*1.04,b-2.34,z-.01),.044,weather)
    for k in range(3,int(b-a)-2,3):
        stripe(x-1,a+k,z+.024,x+1,a+k,.056,rubber)
    pitch=.94 if idx==3 else .72
    for k in range(int((b-a-1)/pitch)):
        if k%8 in (0,7):continue
        y=a+.8+k*pitch
        w,h=(.36,.33) if idx==3 else (.24,.55)
        # Slanted jambs, dark returns and worn bottom edges.
        def rim(offset,width,height):
            return [(x+s*(1.645+offset),y+u*width+v*.10,z-.97+v*height)
                    for u,v in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]][::s]
        lip=rim(.066,w+.08,h+.065)
        inner=rim(.014,w,h)
        join(rim(0,w+.13,h+.11),lip,deck)
        join(lip,inner,soot)
        add(inner,'010101')

def stern():
    for s in sides:
        loft([ring(0,-L*.835,axis,.99,8,.33),ring(0,-L*.882,axis+s*(H+1.15),.38,4,.14)] if s>0 else [ring(0,-L*.882,axis+s*(H+1.15),.38,4,.14),ring(0,-L*.835,axis,.99,8,.33)],body if s>0 else '683d36')
        for y,z,d,w in [(-.827*L,axis,1.54*B,5.2),(.58*L,axis+.56*H,1.61*B,3.81)]:
            if y>0 and idx<2:continue
            fin(s,y,z,d,w)
    for s in ([0] if idx==2 else sides):
        x=s*B*.59
        end=-L*(.99 if not s else .92)
        z=axis-.45*abs(s)
        rod((x,-L*.56,z),(x,end,z),.47,weather,10,.58)
        rod((x,end+1,z),(x,end-.47,z),.51,brass,12,.38)
        for i in range(6):
            a=i*tau/6
            rod((x,end,z),(x+cos(a)*1.81,end+.23,z+sin(a)*1.81),.21,'947447',6,1.8)

def fin(s,y,z,d,w):
    def edge(x,l,offset,h):
        return [(s*x,y+offset+l*sin(i*tau/14),z+h*cos(i*tau/14)) for i in range(14)]
    loft([edge(.21,w*.5,0,.42),edge(d*.83,w*.38,-.63,.23),edge(d,w*.29,-1,.135)][::-s],body,deck)
    rod((s*d*.83,y-.63-w*.38,z),(s*d,y-1-w*.29,z),.062,shade)

def sail():
    w=[1.98,1.75,1.82,1.69,1.33,1.88][idx]
    p=.38 if vintage else .62
    def curve(v):return copysign(abs(v)**p,v)
    def row(h,r,back,front):
        return [(r*w*curve(cos(a*tau/48)),Y+F*((front+back)*curve(sin(a*tau/48))+front-back)/2,h) for a in range(48)]
    rows=[row(1.8,1.45,1.63,1.12),row(3.26,1.17,2.11 if idx==4 else 1.44,1.04),
          row(Z-2.31,1.01,1.22 if idx==4 else 1.04,1),row(Z-.99,1,1,1),
          row(Z-.48,1,1,1),row(Z-.21,.995,.996,.996),row(Z-.13,1,.998,.998),row(Z,.89,.98,.961)]
    surface(rows,lambda i,j: weather if j==5 else (rubber if j==6 else body))
    for i in range(2,22):
        a,b,c,d=[V(rows[j][k]) for j,k in [(3,i),(3,i+1),(4,i+1),(4,i)]]
        if (b-a).length<.28:continue
        n=(b-a).cross(d-a).normalized()
        for r,h,tone in [(.96,.023,shade),(.82,.048,'10222f')]:
            q=(a+b+c+d)/4
            add([q+(u-q)*r+n*h for u in [a,b,c,d]],tone)
        rod(a+n*.06,b+n*.06,.032,ash)
    for s in sides:
        x=w*s
        if idx<2:fin(s,Y+F*.41,Z-2.83,7.9,3.57)
        # Enamel star and salt streaks down the fin.
        y=Y-F*.14
        for i in range(10):
            def tip(k):
                a=k*pi/5
                r=.74 if k%2==0 else .335
                return (x*1.016,y+r*sin(a),Z-2.36+r*cos(a))
            add([(x*1.016,y,Z-2.36),tip(i+1),tip(i)][::s],'b84133')
        for i in range(10):
            z=Z-.4-i*.37
            box(x*1.023,Y-.53*F,z,.39,.6,.062,weather)
        for i in range(7):
            box(x*1.014,Y+F*.18+i*.32,Z-4.01,.24,.18,.52,soot)
        rod((x*1.085,Y-.61*F,Z-1.34),(x*1.085,Y+.54*F,Z-1.34),.043,ash)
        for k in range(6):
            u=Y+(-.61+.23*k)*F
            rod((x*.8,u,Z-1.34),(x*1.085,u,Z-1.34),.046,shade)
    box(0,Y+.49*F,Z,2.25,2.81,.18,weather,.49,soot)
    if idx==3:
        # Flush brow above continuous glazing.
        box(0,Y,Z-.08,3.39,2*F,.23,deck,.73)
        box(0,Y+.49*F,Z+.15,2.35,2.94,.08,soot,.51)
        for s in sides:
            rail((s*1.16,Y+.22*F,Z+.15),(s*1.16,Y+.74*F,Z+.15),.49)
    elif idx==5:
        loft([ring(0,Y+.38*F,Z-.11,3.72,8.45,.85),
              ring(0,Y+.52*F,Z+.89,3.37,6.15,.66),
              ring(0,Y+.66*F,Z+1.14,3.27,4.47,.55)],body)
        box(0,Y+.66*F,Z+1.14,3.26,4.46,.71,glass,.55)
        box(0,Y+.66*F,Z+1.85,3.65,4.88,.19,deck,.63)
        for s in sides:
            for k in range(4):box(1.63*s,Y+.66*F-1.53+k*1.02,Z+1.1,.13,.12,.8,weather)
            rail((s*1.42,Y-.84*F,Z),(s*1.42,Y-.27*F,Z),.69)
    else:
        for s in sides:rail((s,Y+.49*F-.94,Z+.18),(s,Y+.49*F+.94,Z+.18),.59)
    for j in range(3):post(0,Y-.22*F-j*1.47,Z,.52,.11,deck,14)
    # Slender jackstaff with standing rigging and a tapered cap.
    y=Y-.76*F
    rod((0,y,Z),(0,y,Z+3.34),.081,ash,8,.59)
    post(0,y,Z+3.34,.112,.16,brass)
    for s in sides:rod((s*.78,y+.94,Z),(0,y,Z+2.86),.023,shade,4)

def fittings(y):
    z=2.45
    for s in sides:
        stripe(s*1.23,y-2,z+.018,s*1.23,y+2,.082,salt)
    if idx%2==0:
        def rim(r,h):
            return [(r*cos(i*tau/36),y+r*sin(i*tau/36),z+h) for i in range(36)]
        join(rim(.93,0),rim(.91,.135),weather)
        join(rim(.91,.135),rim(.75,.135),rubber)
        circle(0,y,z+.143,.80,.064,orange)
        join(rim(.75,.135),rim(.72,.018),soot)
        add(rim(.72,.018),'010101')
        rod((-.57,y-.84,z+.22),(.57,y-.84,z+.22),.123,brass,10)
        with moving('Crew hatch',(0,y-.84,z+.22),'x',94,6,idx*.38):
            post(0,y,z+.161,.841,.139,deck,32)
            post(0,y,z+.3,.71,.048,weather,32)
            post(0,y,z+.348,.14,.181,brass)
            circle(0,y,z+.35,.64,.032,salt)
            for i in range(12):
                a=tau*i/12
                post(.773*cos(a),y+.773*sin(a),z+.3,.044,.052,ash,6)
                rod((.37*cos(a),y+.37*sin(a),z+.51),(.37*cos(a+pi/6),y+.37*sin(a+pi/6),z+.51),.035,orange)
                if i%3==0:rod((0,y,z+.5),(.37*cos(a),y+.37*sin(a),z+.5),.037,ash)
    else:
        box(0,y,z,1.83,1.94,.12,deck,.21)
        post(0,y,z+.12,.82,.1,soot,24)
        with moving('Warping drum',(0,y,z+.23),'z',360,4):
            post(0,y,z+.22,.79,.14,shade,24)
            post(0,y,z+.36,.55,.61,weather,24,.77)
            post(0,y,z+.97,.65,.15,deck,24)
            post(0,y,z+1.12,.29,.072,brass,16)
            for i in range(10):
                a=tau*i/10
                post(.49*cos(a),y+.49*sin(a),z+1.12,.062,.061,pale,6)
                box(.64*cos(a),y+.64*sin(a),z+.99,.084,.084,.11,orange if i%2 else salt)
    for s in sides:
        x=s*1.07
        if idx in (0,3,4):
            for k in (-1,0,1):box(x,y+1.19*k,z,.29,.33,.19,weather,.056)
            with moving('Folding rail '+('port' if s<0 else 'starboard'),(x,y,z+.18),'y',s*64,6,1+s*.29):
                for k in (-1,0,1):
                    post(x,y+k*1.19,z+.18,.052,.97,ash)
                    post(x,y+k*1.19,z+.9,.057,.23,orange)
                for h in (.68,1.16):rod((x,y-1.25,z+h),(x,y+1.25,z+h),.041,pale)
        else:
            for k in sides:post(x,y+k,z,.26,.12,shade,12)
            with moving('Mooring bitts '+('port' if s<0 else 'starboard'),(x,y,z),'tz',.71,3,.6+.4*s):
                for k in sides:
                    post(x,y+k,z-.66,.182,.94,weather,12)
                    post(x,y+k,z+.19,.199,.098,orange,12)
                    post(x,y+k,z+.29,.249,.087,ash,12)
    return (.5,y,z+.59)

data=[]
for idx,(key,name,length,beam,identity,limits) in enumerate(catalog):
    begin(key,length)
    soft=[]
    L,B=length*.5,beam*.5
    H=B*(1.1 if idx==4 else 1)
    axis=2.2-H
    vintage=idx in (3,5)
    body=['303b44','374147','2c3943','414a4f','303c41','354550'][idx]
    Y,F,Z,work=[(28,8.6,10.57,43),(21,6,10.32,36),(8,5.81,7.85,29),(5,7.48,8.18,16),(9,5.12,8.06,23),(1,6.73,8.72,28)][idx]
    shell()
    stern()
    topsides()
    sail()
    finish(fittings(work),smooth=soft)
    data.append(dict(model=key,name=name,nation='USSR',length=length,beam=beam,kind='sub',role='Submarine',identity=identity,limits=limits))
(base.out.parent/'north.json').write_text(json.dumps(data,indent=2)+'\n')
