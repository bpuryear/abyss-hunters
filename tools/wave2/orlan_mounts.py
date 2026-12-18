"""Kirov 092. Paired beam galleries and two single guns stepped down aft."""
from slip import *
from batteries.rig import place
from kiev_mounts import CloseIn


class Single:
    """AK-100 adapted from the Project 1155 study in 0507ba25."""
    @staticmethod
    def draw(b):
        def skin(rows, paints, lid):
            add(rows[0][::-1], paints[0])
            for a,d,c in zip(rows,rows[1:],paints):
                join(a,d,c)
            add(rows[-1], lid)

        def race(profile, paints):
            skin([[(r*cos(i*tau/24),r*sin(i*tau/24),z) for i in range(24)]
                  for z,r in profile],paints,paints[-1])

        race([(0,2.82),(.15,2.82),(.19,2.77),(.64,2.77),(.69,2.72),(.71,2.12)],
             [red,shade,steel,pale,deck])
        b.train()
        race([(.69,2.08),(.8,2.08)],[black])

        # The lips of the slot run up the face and back over the crown.
        def section(z,w,y,rear):
            half=[(.39,y),(.49*w,y-.07),(.78*w,y-.53),(.95*w,y-.99),
                  (w,min(.56,y-1.19)),(w,-.92*rear),(.95*w,-1.37*rear),
                  (.81*w,-1.8*rear),(.57*w,-2.12*rear),(.29*w,-2.3*rear)]
            return ([(-x,v,z) for x,v in half]+[(0,-2.36*rear,z)]
                    +[(x,v,z) for x,v in reversed(half)])

        sections=[(.76,2.14,2.42,.98),(.89,2.22,2.5,1),(1.31,2.18,2.48,1),
                  (2.55,2.13,2.39,.98),(3.03,2.02,2.16,.94),(3.08,2.02,2.13,.94),
                  (3.36,1.9,1.84,.89),(3.56,1.67,1.42,.79),(3.67,1.36,.98,.66)]
        rows=[section(*row) for row in sections]
        add(rows[0][::-1],deck)
        paints=[shade,steel,'909fa9',ash,shade,ash,pale,pale]
        for k,(a,d,c) in enumerate(zip(rows,rows[1:],paints)):
            for i in range(int(k>=2),len(a)):
                b.smooth.add(len(b.f))
                add([a[i-1],a[i],d[i],d[i-1]],c)
        arc=[(.39*cos(i*tau/12),.22-.39*sin(i*tau/12),3.67) for i in range(7)]
        add(rows[-1]+arc,pale)
        rim=[(y,z) for z,w,y,rear in sections[2:]]+[(.22,3.67)]
        def recess(y,z):
            return .22+(y-.22)*.89,2.3+(z-2.3)*.88
        for a,d in zip(rim,rim[1:]):
            p,q=recess(*a),recess(*d)
            for s in sides:
                add([(s*.39,*v) for v in (a,d,q,p)][::-s],shade)
            add([(.39,*p),(-.39,*p),(-.39,*q),(.39,*q)],black)
        add([(-.39,*recess(*rim[0])),(.39,*recess(*rim[0])),
             (.39,*rim[0]),(-.39,*rim[0])],deck)
        inner=[(x,y,recess(.22,z)[1]) for x,y,z in arc]
        for i in range(1,len(arc)):
            add([arc[i],arc[i-1],inner[i-1],inner[i]],shade)
        add(inner[::-1],black)

        # Bevelled access doors, two hinges and grab irons up the cheeks.
        box(0,2.48,.94,.75,.09,.33,shade)
        box(0,2.54,.97,.68,.042,.27,ash)
        for s in sides:
            def door(x,w,h):
                return [(s*(x-z*.05),-.21+y,1.76+z) for y,z in
                        [(-w+.15,-h),(w-.15,-h),(w,.15-h),(w,h-.15),
                         (w-.15,h),(.15-w,h),(-w,h-.15),(-w,.15-h)]][::s]
            skin([door(2.12,.55,.74),door(2.2,.55,.74),door(2.24,.5,.69)],
                 [deck,pale],ash)
            for z in (1.24,2.09):
                box(2.24*s,-.72,z,.13,.17,.22,steel)
            box(2.26*s,.16,1.67,.1,.12,.26,shade)
            box(2.31*s,.08,1.81,.07,.28,.064,pale)
            for z,y in [(1.1,2.49),(1.58,2.46),(2.06,2.43),
                        (2.54,2.39),(2.97,2.19),(3.33,1.87)]:
                points=[(s*x,y+v,z+h) for x,v,h in
                        [(.5,-.05,.06),(.5,.1,0),(.86,.055,0),(.86,-.13,.06)]]
                for a,d in zip(points,points[1:]):
                    rod(a,d,.026,shade,4)

        b.elevate((0,.22,2.3))
        # The jacket and hanging hose travel together. Return the lip into the bore.
        tube=[(1.85,.32),(2.4,.32),(2.45,.29),(2.61,.29),(2.74,.205),
              (3.47,.195),(3.48,.218),(3.56,.218),(3.57,.19),(5.12,.155),
              (5.23,.137),(6.91,.119),(6.94,.15),(7.04,.15),(7.06,.126),
              (7.3,.126),(7.34,.154),(7.45,.154),(7.45,.091),(7.02,.091)]
        skin([[(r*cos(i*tau/12),y,2.3-r*sin(i*tau/12)) for i in range(12)]
              for y,r in tube],
             [steel,pale,shade,ash,steel,shade,shade,pale,ash,steel,'7c8991',
              shade,steel,shade,steel,pale,shade,deck,ink],ink)
        hose=[(.235,2.44,2.42),(.32,2.87,2.32),(.28,3.38,2.12),(.22,3.91,2),
              (.16,4.39,2.02),(.14,4.78,2.11),(.12,5.14,2.27)]
        for a,d in zip(hose,hose[1:]):
            rod(a,d,.047,black,5)


def casings():
    # Stepped transom battery and horseshoe weather screens from the 1986 aft view.
    box(0,-68,8.21,9.12,7.92,3.58,steel,.7,shade)
    box(0,-68,11.72,9.4,8,.28,ash,.78,'a25944')
    for s in sides:
        rail((s*4.55,-71,12),(s*4.55,-64.8,12))
        box(s*4.55,-69,8.49,.17,1.1,2.12,shade)
        box(s*4.65,-69,8.55,.08,.98,1.97,ash)
        box(s*4.71,-69.24,9.61,.08,.26,.06,deck)
        for x in (2.35,2.95):
            for h in (8.6,10.22,11.82):
                rod((s*x,-72.16,h),(s*x,-71.89,h),.044,shade,4)
            rod((s*x,-72.16,8.25),(s*x,-72.16,12.81),.047,pale,4)
        for i in range(12):
            rod((s*2.35,-72.16,8.52+i*.31),(s*2.95,-72.16,8.52+i*.31),.036,shade,4)
    for y,z in [(-78,8.25),(-67,12)]:
        def edge(r,h):
            return [(r*sin(a),y-r*cos(a),z+h)
                    for a in (i*pi/24 for i in range(-16,17))]
        rows=[edge(r,h) for r,h in [(4,0),(4,.98),(3.87,.98),(3.87,0)]]
        for a,d,c in zip(rows,rows[1:],[ash,pale,shade]):
            for i in range(1,len(a)):
                add([a[i-1],a[i],d[i],d[i-1]],c)
        add([row[0] for row in rows],ash)
        add([row[-1] for row in rows[::-1]],ash)


def shelf(s,y):
    def pt(x,v,z):
        return (s*x,y+v,z)
    outline=[(9,-5.4),(14.1,-5.4),(15,-4.5),(15,4.5),(14.1,5.4),(9,5.4)]
    def level(z):
        return [pt(x,v,z) for x,v in outline[::s]]
    loft([level(11.56),level(12)],steel,'a25944')
    box(s*10.22,y,8.2,2.4,10.4,3.42,steel,.32)
    for v in (-4.62,-1.55,1.55,4.62):
        def web(d):
            return [pt(x,v+d,h) for x,h in
                    [(11.36,8.25),(11.92,8.25),(14.75,11.61),(11.36,11.61)]][::-s]
        loft([web(-.105),web(.105)],shade)
        rod(pt(11.92,v,8.32),pt(14.75,v,11.58),.126,ash,4)
    # The October 1985 forward view shows a raised, clipped after
    # position and a short step between the two guns on each side.
    if y>0:
        def pad(z):
            return [pt(x,v,z) for x,v in [(11,-5),(14,-5),(14.83,-4.17),
                    (14.83,-1.55),(14.22,-.94),(11,-.94)][::s]]
        loft([pad(11.98),pad(12.55)],steel)
        loft([pad(12.55),pad(12.62)],ash,'924e3c')
        for i in range(2):
            box(s*12.1,y-.44-i*.26,12,.91,.28,.2*(i+1),steel,top=pale)
        for sign in sides:
            rod(pt(12.1+sign*.45,-.32,12),pt(12.1+sign*.45,-1,12.64),.039,ash,4)
    # Share a single stanchion at each chamfer.
    line=list(map(V,level(12)))
    up=V((0,0,.72))
    for a,d in zip(line,line[1:]):
        n=ceil((d-a).length/2.9)
        for i in range(n):
            p=a.lerp(d,i/n)
            rod(p,p+up,.045,ash,3)
        for u in (up*.5,up):
            rod(a+u,d+u,.038,pale,3)
    rod(line[-1],line[-1]+up,.045,ash,3)
    for v in (-4.45,4.45):
        box(*pt(11.2,v,12),1.23,.78,.9,ash,.08,pale)
        box(*pt(11.82,v,12.14),.04,.56,.58,shade)


def draw():
    base.limits,base.mounts,base.pivots=[],[],[]
    base.smooth=set()
    def train():
        base.limits.append(len(base.v))
    def elevate(pivot):
        train()
        base.pivots.append(pivot)
    base.train,base.elevate=train,elevate

    def occupy(artist,x,y,z,dx,dy,delay,yaw,pitch):
        keys=[(0,0,0),(delay,0,0),(delay+2.75,yaw,pitch),
              (delay+4,yaw,pitch),(delay+7,-yaw*.8,7),
              (delay+8,-yaw*.8,7),(12,0,0)]
        place(base,artist,x,y,z,dx,dy,keys)

    casings()
    for s in sides:
        for y in (43,-54):
            shelf(s,y)
    occupy(Single,0,-78,8.25,0,-1,.5,22,14)
    occupy(Single,0,-67,12,0,-1,1,19,17)
    for s in sides:
        for y in (43,-54):
            lag=(1 if s>0 else .25)+(.75 if y<0 else 0)
            for i in sides:
                z=12.62 if y>0 and i<0 else 12
                occupy(CloseIn,s*13.2,y+i*3,z,s,0,lag+.25*i+.125,
                       s*(24 if y>0 else -24),19+i)
    smooth.extend(sorted(base.smooth))
    return base.limits,base.mounts
