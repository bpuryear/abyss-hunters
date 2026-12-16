"""Six Cold War exterior studies, in metres with the bow at +Y."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

# Length, beam, height of working deck, sail limits, half-width, crown,
# topside and bottom paints. The working fittings represent port scenes.
boats = {
    'valiant': (87, 10.13, 2.67, 5.7, 16, 1.24, 9.35, '303a42', '252d34',
                'Full round shoulders, narrow forward fin and short raised walkway.'),
    'churchill': (86.9, 10.1, 2.46, 2.6, 15, 1.49, 8.73, '26343e', '212731',
                  'Low after run, broad fin root and extended foredeck.'),
    'porpoise': (88.5, 8.08, 2.5, -4, 10, 1.19, 8.64, '384149', '242d36',
                 'High sheer, slim casing, tall straight fin and twin screws.'),
    'romeo': (76.6, 6.7, 2.03, -4, 8, 1.42, 6.8, '435259', '693a35',
              'Full upper bow, two-level rounded bridge and long rows of drains.'),
    'whiskey': (76, 6.3, 1.89, -3, 7, 1.21, 6.07, '59615f', '764039',
                'Fine stem, narrow deck, cut-down after bridge and raised railings.'),
    'golf': (98.4, 8.2, 2.41, -14, 12, 1.65, 9.65, '36464e', '713732',
             'Long tall stepped sail, deep belly and swept stern.'),
}
# Longitudinal stations. Half-breadth and keel depth vary independently.
profiles = {
    'valiant': [(-.967,.105),(-.9,.18),(-.74,.48),(-.57,.75),(-.38,.936),
                (-.19,.995),(.32,1),(.62,.99),(.77,.945),(.86,.846),
                (.93,.68),(.97,.49),(.99,.3),(1,.05)],
    'churchill': [(-.965,.11),(-.86,.21),(-.72,.445),(-.55,.75),(-.38,.919),
                  (-.22,.988),(.44,1),(.68,.985),(.81,.947),(.9,.824),
                  (.95,.667),(.98,.46),(.995,.24),(1,.06)],
    'porpoise': [(-1,.03,.4),(-.94,.14,.52),(-.82,.35,.71),(-.6,.76,.92),
                 (-.37,.96,1),(.28,1,1),(.55,.924,1),(.75,.765,.965),
                 (.9,.48,.92),(.97,.275,.82),(.996,.1,.51),(1,.044,.35)],
    'romeo': [(-1,.04,.33),(-.88,.24,.57),(-.74,.57,.86),(-.55,.87,.98),
              (-.32,1,1),(.44,1,1),(.7,.875,.99),(.87,.681,.96),
              (.96,.444,.86),(.995,.176,.65),(1,.05,.37)],
    'whiskey': [(-1,.027,.36),(-.92,.13,.44),(-.75,.43,.78),(-.53,.819,.963),
                (-.26,1,1),(.31,.99,1),(.6,.883,.988),(.85,.56,.91),
                (.962,.234,.77),(.99,.086,.54),(1,.023,.24)],
    'golf': [(-1,.045,.4),(-.89,.27,.61),(-.72,.584,.88),(-.55,.874,.98),
             (-.32,.98,1),(.3,1,1),(.57,.947,1),(.77,.81,.98),
             (.9,.584,.945),(.97,.334,.81),(.995,.167,.59),(1,.04,.37)],
}
tar, seam, lip, chalk = '0e191e','1d292e','65787c','c6c7b5'
brass, oxide = 'b18c53','8e593b'


def skin(rows, color):
    n = len(rows[0])
    start = len(base.v)
    for row in rows:
        base.v.extend(row)
    for j in range(len(rows)-1):
        for i in range(n):
            a = start + j*n + i
            b = start + j*n + (i+1)%n
            smooth.add(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c = color(i,j)
            base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1.])*4)
    add(rows[0][::-1],paint)
    add(rows[-1],seam)


def shell():
    frames = []
    for u,w,*depth in profiles[key]:
        # Crown, centre and keel of each section.
        if roundboat:
            h = B*w
            z = D-B-.2
        else:
            top = D-.44+max(0,u-.6)**2*4-max(0,-u-.75)*4
            bottom = -draft*depth[0]
            h,z = (top-bottom)/2,(top+bottom)/2
        # Fixed ring indices keep paint edges level between stations.
        # The round ends taper below the stripe, so compress the upper
        # arcs there without collapsing any faces.
        def stop(level,minimum):
            return acos(min(cos(minimum),max(-1,(level-z)/h)))
        upper = stop(.22,.105)
        lower = stop(-.7,upper+.12)
        angles = [a+(b-a)*i/n
                  for a,b,n in [(0,upper,8),(upper,lower,3),(lower,pi,13)]
                  for i in range(n)] + [pi]
        assert all(a < b for a,b in zip(angles,angles[1:]))
        half = []
        for t in angles:
            # A fine overhanging lip leads into a rounded forefoot.
            rake = 0
            if key=='whiskey':
                rake = max(0,(u-.83)/.17)**2 * 1.36 * ((1-cos(t))/2)**2
            half.append((B*w*sin(t),u*L-rake,z+h*cos(t)))
        frames.append(half+[(-x,y,k) for x,y,k in half[-2:0:-1]])
    def paint_at(i,j):
        z = sum(row[k][2] for row in frames[j:j+2] for k in (i,(i+1)%48))/4
        if roundboat and j>=len(frames)-4:
            return '1f2932'
        if z < -.7:
            return bottom_color
        if z < .22:
            return seam
        return paint
    skin(frames,paint_at)

    # Narrow scum line, draft marks and streaks follow the actual mesh facets.
    def surface(row,z):
        for a,b in zip(row,row[1:25]):
            if a[2]>=z>=b[2]:
                return V(a).lerp(V(b),(a[2]-z)/(a[2]-b[2]))
    for a,b in zip(frames,frames[1:]):
        if min(a[0][2],b[0][2]) < .45:
            continue
        for s in sides:
            def patch(u,v,z,h,c,ofs=.023):
                pts = []
                for f,k in [(u,z),(v,z),(v,z+h),(u,z+h)]:
                    x,y,_ = surface(a,k).lerp(surface(b,k),f)
                    pts.append((s*(x+ofs),y,k))
                add(pts[::s],c)
            patch(0,1,-.055,.066,'55666b' if british else '929887')
            for i in range(int(b[0][1]-a[0][1])):
                u = random.random()*.97
                patch(u,u+random.uniform(.003,.014),.07,random.uniform(.04,.15),'344144')
            if .6 < abs(a[0][1]/L) < .84:
                for i in range(9):
                    patch(.52,.52+(.26 if i%2 else .13)/(b[0][1]-a[0][1]),
                          .35-i*.18,.049,chalk,.05)


def casing():
    if roundboat:
        a,b = (-.34,.73) if key=='valiant' else (-.41,.786)
    else:
        a,b = -.83,.985
    width = dict(valiant=1.4,churchill=1.61,porpoise=1.98).get(key,B*.61)
    rows = []
    for u,w,h in [(a,.19,-.42),(a+.08,.82,-.02),(a+.17,1,0),
                  (b-.24,1,0),(b-.105,.74,.02),(b,.095,-.31 if roundboat else .36)]:
        x,z = width*w,D+h
        rows.append([(x,u*L,z),(x*1.05,u*L,z-.55),(x*.73,u*L,z-1.24),
                     (-x*.73,u*L,z-1.24),(-x*1.05,u*L,z-.55),(-x,u*L,z)])
    for p,q in zip(rows,rows[1:]):
        join(p,q,[seam,paint,paint,paint,paint,paint])
        for s in sides:
            x,y,z = p[0]
            X,Y,Z = q[0]
            rod((s*x,y,z),(s*X,Y,Z),.039,lip,5)
            count = int((Y-y)/(.81 if british else .64))
            for i in range(count):
                if (i+2)%9==0 or not i:
                    continue
                def slot(f,k):
                    t = (i+f)/count
                    return (s*((x+(X-x)*t)*(1+k*.05)+.012),y+(Y-y)*t,z+(Z-z)*t-k*.55)
                add([slot(f,k) for f,k in [(0,.62),(.58,.62),(.66,.55),(.66,.32),
                             (.58,.25),(0,.25),(-.065,.32),(-.065,.55)]][::s],
                    random.choice([tar,'152329','1a272d']))
                if random.random()<.3:
                    start = random.uniform(.04,.52)
                    end = random.uniform(.73,.97)
                    add([slot(start,end),slot(start+.034,end),slot(start+.065,.62),
                         slot(start,.62)][::s],'504943' if british else '645343')
    add(rows[0][::-1],paint)
    add(rows[-1],paint)
    for y in range(ceil((a+.17)*L),int((b-.24)*L),2):
        if aft-1<y<fore+1:
            continue
        stripe(-width,y,D+.011,width,y,.029,tar)
        for s in sides:
            stripe(s*.64,y,D+.014,s*.64,y+1.77,.035,lip)
    for u in (a+.17,b-.22):
        y = u*L
        for s in sides:
            x = s*width*.67
            box(x,y,D,.45,1.25,.076,lip,.08,seam)
            for dy in (-.32,.32):
                post(x,y+dy,D+.07,.145,.36,paint)
                post(x,y+dy,D+.41,.2,.063,lip)
            if not roundboat:
                rail((s*width*.87,y,D),(s*width*.87,y+(-7 if u>0 else 7),D),.76)
    if not roundboat:
        for y in (-.53*L,.56*L):
            post(0,y,D,.78,.1,lip,18)
            post(0,y,D+.1,.68,.08,seam,18)
            for i in range(8):
                box(0,y-.49+i*.14,D+.18,.91,.055,.035,shade)


def coaming(a,b,w,z):
    return [(w*cos(t), (b-w if i<=10 else a+w)+w*sin(t),z)
            for i in range(22) for t in [i%11*pi/10+(pi if i>10 else 0)]]


def bridge():
    step = dict(romeo=1.1,whiskey=1.59,golf=.58).get(key,0)
    inset = dict(valiant=1.42,churchill=.62,porpoise=.58,whiskey=.84,
                 romeo=.93,golf=.7)[key]
    a,b = aft+inset,fore-inset*.51
    z = crown-step
    rows = [coaming(aft-.8,fore+.48,W*1.2,D-.4),
            coaming(aft,fore,W*1.06,D+.32),
            coaming(a,b,W,z-.23),coaming(a,b,W*.99,z)]
    skin(rows,lambda i,j: (seam,paint,black)[j])
    loft([coaming(a,b,W+.046,z-.14),coaming(a,b,W+.046,z-.07)],lip,seam)
    if step:
        a = dict(romeo=.2,whiskey=.92,golf=1.1)[key]
        loft([coaming(a-.42,b,W,z-.16),coaming(a,b,W*.97,crown)],paint,seam)
        if key=='whiskey':
            for s in sides:
                rail((s*.77,aft+1.4,z),(s*.77,a,z),.65)
    # Open cockpit, split glazed apron and rolled wind deflector.
    loft([coaming(b-3.35,b,W*.92,crown-.05),coaming(b-3.27,b+.05,W*.91,crown+.35)],black,tar)
    for p,q in zip(coaming(b-3.27,b+.05,W*.91,crown+.35)[:10],
                   coaming(b-3.27,b+.05,W*.91,crown+.35)[1:11]):
        def up(v):
            return (v[0]*1.05,v[1]+.1,v[2]+(.42 if british else .58))
        add([p,q,up(q),up(p)],'476273')
        rod(p,up(p),.035,ash,4)
        rod(up(q),up(p),.046,lip,5)
    for s in sides:
        x = s*W
        y = b-2.18
        box(x,y,crown-.9,.21,.94,.49,seam,.085,lip)
        box(x+s*.1,y,crown-.77,.077,.45,.18,'b35a41' if s<0 else '4a9886')
        for k in range(5):
            box(x*.989,b-1.52-k*.55,crown-.54,.097,.41,.296,lip)
            box(x*1.02,b-1.52-k*.55,crown-.49,.087,.36,.21,tar)
        y = aft+inset+W+.78
        for k in range(int((z-D-.71)/.34)):
            h = D+.43+k*.34
            dx = x*(1.08-.066*k*.34/(z-D))
            rod((dx,y-.28,h),(dx,y+.28,h),.04,lip,5)
            for d in sides:
                rod((dx,y+d*.28,h),(dx*.86,y+d*.28,h),.034,seam)
        for k in range(10):
            yy = fore-2.1-k*.52
            box(x*1.06,yy,D+.55,.053,.35,.163,tar)
            box(x*1.06,yy,D+.72,.06,.36,.04,lip)
            if k%3==1:
                box(x*1.06,yy,D+.33,.059,.06,.22,oxide)
    # Short harbour flagstaff and stepped posts.
    for x,y,h in [(0,b-4.27,3.87 if british else 2.73),(.31,b-5.21,2.32)]:
        post(x,y,crown-.2,.22,.53,lip,10,.71)
        post(x,y,crown+.33,.111,h,paint,10,.58)
        for k in (.19,.67,.97):
            post(x,y,crown+.33+k*h,.107,.121,ash)
        post(x,y,crown+h+.33,.076,.12,brass)
    if key=='golf':
        for s in sides:
            rail((s*1.22,-11.5,z),(s*1.22,.43,z),.68)
        for y in (-10,-6,-2):
            box(0,y,z,1.8,2.9,.073,seam,.35)
            for s in sides:
                for j in range(7):
                    box(s*W,y-.91+j*.311,z-.95,.075,.165,.47,tar)


def machinery():
    # Curved blades in a fan around the shaft.
    for s in ([0] if roundboat else sides):
        x = s*B*.62
        # Set Golf’s screws aft of the full chord of the stern planes.
        y = (-.98 if roundboat else -.965 if key=='golf' else -.902)*L
        z = D-B-.2 if roundboat else -draft*.63
        r = 2.48 if roundboat else 1.38
        rod((x*.48,y+10,z+.08),(x,y,z),.21 if s else .47,black,12)
        if s:
            rod((x,y+.67,z),(x*.35,y+1.95,-1),.196,paint,6)
        with moving(('Port' if s<0 else 'Starboard' if s else 'Centre')+' screw',
                    (x,y,z),'y',360 if s>=0 else -360,3):
            rod((x,y+.49,z),(x,y-.77,z),r*.224,'876747',14,.57)
            n = 7 if roundboat else 5 if british else 4
            for j in range(n):
                rows = []
                angle = tau*j/n
                for u,w,v in [(.14,.145,0),(.45,.225,.05),(.76,.191,.26),
                              (.94,.121,.45),(1,.02,.54)]:
                    t = angle+v*(s or 1)
                    row = []
                    for d,h in [(-1,.036),(1,.036),(1,-.036),(-1,-.036)]:
                        row.append((x+r*(u*cos(t)-d*w*sin(t)),y+r*(d*w*.56+h),
                                    z+r*(u*sin(t)+d*w*cos(t))))
                    rows.append(row)
                loft(rows,brass)
    # Stern surfaces and the two forward planes.
    z = D-B-.2 if roundboat else -draft*.51
    y = -.824*L if roundboat else -.93*L
    loft([ring(0,y,z-B*.76,.29,2.59,.108),ring(0,y+.9,z,.81,5.35,.3),
          ring(0,y-.15,D-.49,.42,3.5,.172)],paint,lip)
    for s in sides:
        for yy,h,span,root in [(y+.81,z,B*1.31,0),
                               (L*(.603 if roundboat else .77),.18 if roundboat else -.64,B*1.53,B*.51)]:
            slices = []
            for x,w,t in [(root,1.81,.24),(span*.94,.94,.13),(span,.75,.065)]:
                slices.append([(s*x,yy+w*cos(i*tau/10)-x*.11,h+t*sin(i*tau/10)) for i in range(10)][::s])
            loft(slices,paint,lip)
            rod(slices[0][0],slices[1][0],.041,lip,5)


def hatch(y):
    # Steel rim with witness marks. The lid carries both the handwheel
    # outside and radial stiffeners on the face exposed as it opens.
    z = D+.36
    def rim_row(r,h):
        return [(r*cos(i*tau/36),y+r*sin(i*tau/36),h) for i in range(36)]
    # Turn the collar back down inside the opening. The dark throat
    # screens the horizontal deck from low-angle reflected skylight.
    rim = rim_row(.96,D)
    for r,h,c in [(.94,D+.12,paint),(.83,D+.16,seam),(.83,z-.07,paint),
                  (.884,z-.045,lip),(.884,z,lip),(.702,z,black),
                  (.676,z-.044,seam),(.676,z-.125,'090f13'),
                  (.643,D+.03,'03070a')]:
        next_row = rim_row(r,h)
        join(rim,next_row,c)
        rim = next_row
    add(rim,'010101')
    circle(0,y,z+.014,.743,.044,brass)
    for i in range(16):
        t = tau*i/16
        post(.81*cos(t),y+.81*sin(t),z,.026,.034,ash,6)
    if not british:
        for i in range(16):
            t = tau*i/16
            add([(r*cos(a),y+r*sin(a),D+.014) for a,r in
                 [(t,.97),(t,1.21),(t+tau/16,1.21),(t+tau/16,.97)]],chalk if i%2 else red)
    rod((-.45,y-.802,z+.066),(.45,y-.802,z+.066),.083,shade,10)
    with moving('Companion hatch',(0,y-.802,z+.066),'x',103,6):
        post(0,y,z+.04,.747,.137,paint,24)
        post(0,y,z+.177,.67,.062,lip,24,.93)
        post(0,y,z+.239,.597,.042,black,24)
        post(0,y,z+.28,.079,.21,brass)
        for s in sides:
            box(s*.32,y-.663,z+.044,.14,.357,.132,lip)
        for i in range(18):
            t = tau*i/18
            def rim(a):
                return (.33*cos(a),y+.33*sin(a),z+.465)
            rod(rim(t),rim(t+tau/18),.036,orange if british else chalk,6)
            if not i%3:
                rod((0,y,z+.465),rim(t),.027,lip)
                rod((0,y,z+.04),(.62*cos(t),y+.62*sin(t),z+.04),.042,ash)
        post(0,y,z-.008,.175,.062,brass)
    for s in sides:
        x = s*1.28
        for dy in (-1.22,1.22):
            box(x,y+dy,D,.21,.23,.157,lip,.04)
        with moving('Folding '+('port' if s<0 else 'starboard')+' handrail',
                    (x,y,D+.13),'y',s*82,12,1 if s>0 else 1.35):
            for dy in (-1.22,1.22):
                post(x,y+dy,D+.13,.055,.96,lip)
                post(x,y+dy,D+.92,.059,.12,brass)
            for h in (.58,1.09):
                rod((x,y-1.22,D+h),(x,y+1.22,D+h),.05,ash,6)
    return (0,y,D+.79)


catalog = []
for key,(length,beam,D,aft,fore,W,crown,paint,bottom_color,identity) in boats.items():
    begin(key,length)
    british = key in ('valiant','churchill','porpoise')
    roundboat = key in ('valiant','churchill')
    L,B = length/2,beam/2
    draft = dict(romeo=5.2,whiskey=4.55,golf=6.6,porpoise=5.45).get(key,7.7)
    smooth = set()
    shell()
    casing()
    bridge()
    machinery()
    focus = hatch(fore+4.36)
    finish(focus,smooth)
    catalog.append(dict(model=key,name=key.title(),nation='UK' if british else 'USSR',
                        length=length,beam=beam,kind='sub',role='Submarine',identity=identity,
                        limits='Illustrative deck layout, port motions and underwater forms. Individual refits vary.'))

(base.out.parent/'coastal.json').write_text(json.dumps(catalog,indent=2)+'\n')
