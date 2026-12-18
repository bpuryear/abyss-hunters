"""LST-340 approaching White Beach 2, July 1944. 80-G-307883 gives the
starboard stripe, raked stem and door seam, two sizes of 340, raised tubs,
amidships derrick and low aft silhouette. NavSource 10/16/160340.htm gives
328 x 50 ft, seagoing draft and twin shafts. Its ultimate battery is a class
list. Two twin Bofors and eight 20s are an interpretation. Port pattern,
paint hues, boats, upper elevator and stern fittings are reconstructions.
Closed doors only. Main cargo lane left free for the vehicle group.
"""
from slip import *
from cvbofors import ready, shield

navy='273641'
dusk='384d59'
sea='617781'
fog='96a6a5'
edge='b0bcb8'
floor='425560'
Z=5.25
pin=(0,-37,18.5)

# Chine offsets and two boundaries of the broad pale stripe
frames=[
 (-50,5.62,Z,-.72,1.6,4.5),(-49,6.64,Z,-.9,1.63,4.52),
 (-46,7.23,Z,-1.23,1.94,4.96),(-43,7.46,Z,-1.7,2.8,4.7),
 (-39,7.6,Z,-3.54,2.45,4.42),(-33,7.6,Z,-4.28,1.36,4.38),
 (-27,7.6,Z,-4.15,1.43,4.85),(-21,7.6,Z,-4.06,2.32,4.23),
 (-13,7.6,Z,-3.93,3.8,4.01),(-6,7.6,Z,-3.82,1.24,4.97),
 (0,7.6,Z,-3.73,1.34,3.12),(7,7.6,Z,-3.6,1.81,3.53),
 (13,7.6,Z,-3.49,1.86,4.06),(19,7.6,Z,-3.38,2.45,2.75),
 (22,7.6,5.53,-3.3,4.52,4.79),(26,7.6,6.17,-3.19,4.27,5.69),
 (30,7.51,6.81,-3.1,3.61,6.47),(34,7.32,7.45,-2.94,2.67,7.11),
 (38,6.98,8.09,-2.81,1.66,7.75),(41,6.32,8.56,-2.57,1.99,8.22),
 (43,5.25,8.79,-2.3,2.25,8.45)]

def hull():
    prev=None
    for y,w,h,d,l,u in frames:
        rake=max(0,(y-38)/5)
        def side(s):
            def pt(z,a=0):
                return (s*(w-a),y-rake*(h-z)*.398,z)
            return [pt(h),pt(h-.22),pt(u),pt(l),pt(.27),pt(-.38),
                    pt(.71*d,.33),pt(.95*d,1.22),pt(d,2.19)]
        frame=side(1)+side(-1)[::-1]
        if prev:
            c=[sea if y<26 else fog,dusk,fog if y>19 else sea,navy,black,'994c41',red,'693437']
            join(prev,frame,[floor]+c+['623131']+c[::-1])
            for s in sides:
                i=0 if s==1 else -1
                rod(prev[i],frame[i],.087,sea,4)
                if y<=-39 or -17<=y<=26 or 34<=y<=38:
                    rail(prev[i],frame[i])
                if -38<y<22:
                    for j in range(3):
                        a=y-1-j*1.41
                        # scuppers and traces of runoff
                        box(s*7.616,a,4.82,.045,.39,.135,ink)
                        box(s*7.614,a+.093,4.27,.043,.078,.54,dusk)
        else:
            add(frame[::-1],dusk)
        prev=frame
    add(prev,navy)

def numbers(s):
    def point(y,z,bias):
        for (a,w,*_), (b,v,*_) in zip(frames,frames[1:]):
            if a<=y<=b:
                r=max(0,y-38)*.398/5
                return (s*(w+(v-w)*(y-a)/(b-a)+bias),y-r*(8.09+.16*(y-38)-z),z)
    strokes=[[(0,6,4,7),(3,0,4,6),(.5,3,3,4),(0,0,3,1)],
             [(0,2,4.5,3),(0,3,1,7),(3,0,4,7)],
             [(0,0,1,7),(3,0,4,7),(1,6,3,7),(1,0,3,1)]]
    for mid,k,z in [(34,.389,3.54),(37.94,.139,4.39)]:
        for j,digit in enumerate(strokes):
            for u,v,w,h in digit:
                add([point(mid+s*((j-1)*5.18+x-2)*k,z+t*k,.072)
                     for x,t in ((u,v),(w,v),(w,h),(u,h))],white)

def doors(s):
    def at(x,y,z):
        return (s*x,y-(8.79-z)*.398,z)
    def profile(z):
        return [at(a,b,z) for a,b in ((.06,42.91),(5.29,42.91),
                (4.45,45.68),(2.48,48.24),(.06,50))][::s]
    rows=[(-1.64,red),(-.38,red),(.27,black),(2.29,navy),(8.43,fog),(8.79,sea)]
    add(profile(rows[0][0])[::-1],red)
    for (z,_),(h,c) in zip(rows,rows[1:]):
        join(profile(z),profile(h),c)
    add(profile(8.79),floor)
    for x,y in ((.06,50),(5.32,43)):
        rod(at(x,y,-.98),at(x,y,8.78),.145,navy,6)
    for z in (.61,2.82,5.17,7.54):
        rod(at(5.36,43,z),at(5.36,43,z+.75),.226,dusk,8)
        rod(at(5.34,43,z+.33),at(4.94,44.42,z+.33),.128,sea,4)
    rod((s*.07,45,-1.1),(s*.07,49.91,8.73),.11,black)
    rail((s*5.12,43,8.8),(s*4.29,45.65,8.8))
    rail((s*4.29,45.65,8.8),(s*2.41,48.15,8.8))

def drive(s):
    x=s*3.42
    rod((x,-37,-2.54),(x,-44.95,-3.04),.221,red,10)
    rod((x,-44.96,-3.04),(x,-46,-3.04),.34,'ac8351',10,.42)
    for t in sides:
        rod((x,-44.38,-3),(x+t*1.41,-43.33,-1.16),.184,red,5)
    for i in range(3):
        a=i*tau/3+s*.29
        def blade(r,u,d):
            return (x+r*cos(a)-u*sin(a),-45.29+d+s*u*.52,-3.04+r*sin(a)+u*cos(a))
        q=[(.13,-.11),(.75,-.37),(1.06,-.27),(1.21,.12),(1.14,.48),(.91,.56),(.61,.33),(.13,.12)]
        loft([[blade(r,u,d) for r,u in q] for d in (.07,-.07)],'b18b55')
    box(x,-47.71,-4.22,.37,2.53,3.09,red,.16,dy=.49)
    post(x,-47.25,-3.93,.24,3.47,'763831')


def tub(x,y,z,b,r,a,c):
    post(x,y,b,r*.55,z-b-.21,dusk,12,.82)
    post(x,y,z-.31,r*.74,.26,c,20,1.36)
    post(x,y,z-.05,r,.05,floor,20)
    def arc(r,h):
        return [(x+r*cos(a+i*pi/10),y+r*sin(a+i*pi/10),z+h) for i in range(-7,8)]
    path=[(r,-.06),(r,.927),(r+.012,.927),(r+.012,.96),(r-shield,.96),(r-shield,0)]
    rows=[arc(*p) for p in path]
    for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
        for i in range(14):
            add([lo[i],lo[i+1],hi[i+1],hi[i]],(c,c,sea,fog,dusk)[j])
    for i in (0,-1):
        add([q[i] for q in rows][::1 if i==0 else -1],c)
    for u,v,h in arc(r,-.12)[1::3]:
        post(u,v,h,.053,.99,sea,4)
        rod((x*.45+u*.55,y*.45+v*.55,b+.04),(u,v,h),.092,dusk,4)

def boat(s,y):
    # Flat-bottomed landing craft suspended on two curved davits.
    x=s*6.56
    def contour(w,l,z):
        return [(x+a*w,y+b*l,z) for a,b in ((1,-.92),(1,.51),(.86,.86),(.72,1),
                 (-.72,1),(-.86,.86),(-1,.51),(-1,-.92),(-.87,-1),(.87,-1))]
    rows=[contour(*r) for r in [(1.2,5.16,6.26),(1.53,5.43,7.44),
             (1.54,5.44,7.61),(1.38,5.31,7.61),(1.19,5.09,6.61)]]
    add(rows[0][::-1],dusk)
    for a,b,c in zip(rows,rows[1:],(sea,navy,fog,dusk)):
        join(a,b,c)
    add(rows[-1],floor)
    box(x,y-3.56,6.61,2.51,2.95,.68,sea,.16,floor)
    box(x+s*.92,y-2.23,7.29,.53,.96,.72,dusk,.09,fog)
    box(x,y+5.45,6.39,2.22,.14,1.48,navy)
    for j in range(6):
        box(x,y+5.54,6.49+j*.24,2.16,.066,.076,sea)
    for d in sides:
        k=y+d*3.39
        path=[(4.87,5.25),(4.87,8.39),(5.31,9.39),(6.59,9.92)]
        for (a,b),(u,v) in zip(path,path[1:]):
            rod((s*a,k,b),(s*u,k,v),.193,sea,6,.84)
        post(x,k,8.51,.042,1.41,navy,4)
        post(x,k,8.41,.132,.35,dusk)
        for t in sides:
            rod((x,k,8.53),(x+t*1.47,k,7.51),.044,navy,4)
        rod((s*4.86,k,8.18),(s*4.86,k-d*1.41,5.26),.106,dusk,4)

def bridge():
    for y,z,w,l,h,c in [(-29.4,Z,9.84,18.7,2.7,sea),(-28.31,7.95,7.65,12.22,2.38,dusk),
                        (-26.35,10.33,5.88,5.64,1.26,fog),(-26.18,11.59,5.57,5.26,.79,glass)]:
        box(0,y,z,w,l,h,c,.47,floor)
        if c!=fog:
            box(0,y,z+h-.19,w+.6,l+.59,.19,sea,.51,floor)
    for i in range(-3,4):
        box(i*.72,-23.52,11.59,.101,.13,.72,edge)
    box(0,-25.32,12.38,4.92,3.59,.87,sea,.5,dusk)
    box(0,-26.74,10.14,10.21,6.19,.19,sea,.44,floor)
    for s in sides:
        box(s*4,-23.71,10.33,1.95,.135,1.12,fog,top=edge)
        box(s*5,-26.44,10.33,.15,5.55,1.12,sea,top=edge)
        for j in range(5):
            box(s*2.81,-24.21-j*.91,11.59,.11,.116,.72,fog)
        for i in range(8):
            for z,a,y in [(Z,4.92,-21.4-i*2.25),(7.95,3.83,-23.2-i*1.35)]:
                if i in (1,6):
                    box(s*a,y,z+.19,.16,.91,2.02,fog,.06)
                    box(s*(a+.09),y,z+1.42,.06,.52,.43,ink)
                else:
                    rod((s*a,y,z+1.53),(s*(a+.07),y,z+1.53),.19,ink,8)
        for j in (range(-3,4) if s==1 else ()):
            rod((j*1.15,-20,Z+1.68),(j*1.15,-19.94,Z+1.68),.18,ink,8)
        rail((s*5.13,-38,7.95),(s*5.13,-30,7.95))
        rail((s*4.93,-29.74,10.33),(s*3.51,-29.74,10.33))
        # Vertical trunk with paired swept exhausts and slotted intake.
        x=s*3.39
        box(x,-35.73,7.95,2,2.56,1.81,sea,.31,floor)
        box(x+s*1.01,-35.73,8.23,.08,1.71,1.27,navy)
        for i in range(5):
            box(x+s*1.07,-35.73,8.31+.25*i,.13,1.81,.067,fog)
        for t in sides:
            a=x+t*.39
            rod((a,-35.81,9.75),(a,-36.79,11.75),.319,dusk,10)
            rod((a,-36.79,11.75),(a,-36.98,12.12),.345,black,10)
            rod((a,-36.98,12.12),(a,-37,12.16),.289,ink,10)
        # Stairs up to first gallery
        for j in range(11):
            box(s*3.84,-17.31-j*.279,Z+j*.245,.94,.31,.151,sea,top=fog)
        for a in (3.36,4.31):
            for h in (0,.91):
                rod((s*a,-17.1,Z+h),(s*a,-20.2,7.95+h),.071,sea,4)
            post(s*a,-17.1,Z,.05,.91,fog,4)
            post(s*a,-20.2,7.95,.05,.91,fog,4)
        post(s*4.46,-24.87,10.33,.159,1.26,shade)
        rod((s*4.46,-25.15,11.89),(s*4.46,-24.57,11.89),.321,dusk,10)
        rod((s*4.46,-24.57,11.89),(s*4.46,-24.53,11.89),.263,edge,10)


def mast():
    y=-31.56
    post(0,y,10.33,.23,10.47,sea,10,.59)
    post(0,y,20.8,.101,4.21,dusk,8,.65)
    for z,w in ((19.62,5.28),(22.17,2.04)):
        rod((-w,y,z),(w,y,z),.079,dusk,5)
        for s in sides:
            rod((0,y,z-2.11),(s*w*.84,y,z),.061,sea,4)
            post(s*w,y,z,.048,.58,fog,4)
    for s in sides:
        for i in range(3):
            rod((s*(3.27+i*.27),-29.74,10.35),(s*(3.72+i*.62),y,19.64),.019,navy,3)
        rod((s*3.74,-33.87,10.33),(0,y,21.86),.022,dusk,3)
        post(s*2.56,-28.47,12.38,.061,4.8,dusk,4,.32)
    post(0,y,23.97,.39,.33,navy,10)
    box(0,y,24.71,1.87,.36,.65,sea,.17)
    box(0,y+.21,24.79,1.61,.08,.45,navy)
    for i in range(-3,4):
        box(i*.25,y+.27,24.78,.06,.04,.52,fog)
    rod((0,y,16.17),pin,.088,sea,5)
    rod((0,y,20.54),pin,.024,navy,3)
    rod(pin,(0,-38.59,8.01),.02,dusk,3)

def gear():
    # Fitted stern kedge winch, cable fairlead and towing bitts
    rod((-1.48,-40.83,6.3),(1.48,-40.83,6.3),.77,navy,12)
    for j in range(-6,7):
        a=.18*j
        rod((a-.07,-40.83,6.3),(a+.07,-40.83,6.3),.791,shade,10)
    for s in sides:
        rod((s*1.21,-40.83,6.3),(s*1.36,-40.83,6.3),.98,sea,12)
        box(s*1.49,-40.83,Z,.25,1.69,1.36,sea)
        rail((s*5.41,-49.86,Z),(s*2.11,-49.86,Z))
        for y in (-46,-36,15,18):
            a=s*(4.42 if y==-46 else 6.45)
            box(a,y,Z,.84,1.71,.12,navy)
            for t in sides:
                post(a,y+t*.424,Z+.12,.221,.52,dusk)
                post(a,y+t*.424,Z+.64,.261,.091,sea)
    rod((0,-40.83,5.53),(0,-49.87,5.72),.074,'877156',6)
    box(0,-49.57,Z,2.33,.82,.39,dusk)
    for s in sides:
        post(s*.68,-49.54,Z+.39,.28,.61,sea)
    # Small boom and stays to port of the cargo lane
    x=-5.52
    post(x,1.88,Z,.68,1.23,dusk,10,.75)
    post(x,1.88,Z+1.23,.39,.93,sea)
    head=(x,-6.92,10.11)
    for s in sides:
        rod((x+s*.43,1.88,6.83),head,.113,sea,5,.41)
        rod((x+s*.37,2.41,6.71),(x,2.81,8.59),.084,dusk,4)
    rod((x,2.81,8.59),head,.036,navy,4)
    rod(head,(x,-6.92,8.66),.031,ink,4)
    post(x,-6.92,8.32,.115,.39,dusk,6)
    # Flush vehicle elevator in the forward lane
    add([(x,y,5.276+.16*(y-20)) for x,y in [(-3.36,20.22),(3.36,20.22),(3.36,29.68),(-3.36,29.68)]],navy)
    for j in range(16):
        a=20.51+j*.59
        z=5.312+(a-20)*.16
        add([(x,a+b,z+.16*b) for x,b in [(-3.25,-.27),(3.25,-.27),(3.25,.27),(-3.25,.27)]],sea)
    for s in sides:
        for a in range(-16,20,3):
            stripe(s*4.56,a,Z+.013,s*4.56,a+1.52,.085,fog)
        for a in (-32,-26,-19,11,22,26,35):
            x=s*5.86
            z=Z+max(0,a-20)*.16
            post(x,a,z-.26,.481,1.26,sea,10)
            post(x,a,z+.93,.63,.24,navy,10)
            post(x,a,z+1.17,.77,.18,fog,10,.71)
        for a in (-43,7,28,36):
            x=s*5.43
            z=Z+max(0,a-20)*.16
            box(x,a,z-.19,1.29,1.58,1.19,sea,.11,dusk)
            for i in range(4):
                box(x,a-.55+i*.36,z+1,1.3,.301,.09,fog)

def draw():
    hull()
    bridge()
    mast()
    gear()
    outfit()
    stations=[]
    for y,z,b,d in [(45.5,9.25,8.76,1),(-46,7.85,Z,-1)]:
        tub(0,y,z,b,2.57,d*pi/2,sea)
        ready(base,0,y,z,2.57,d*pi/2)
        stations.append(('pair',0,y,z,0,d))
    for s in sides:
        drive(s)
        numbers(s)
        doors(s)
        boat(s,-11.6 if s<0 else -8.55)
        for y,z,b in [(39,9.19,7.81),(31,9.26,6.66),(4,6.33,Z),(-40,7.92,Z)]:
            tub(s*6.1,y,z,b,1.61,0 if s==1 else pi,fog if y==31 else sea)
            stations.append(('twenty',s*6.1,y,z,s,0))
    return pin,stations


def float_rack(s,y,z,x):
    # Slatted floats lashed upright, with a hollow rolled perimeter.
    def loop(d,w,h):
        return [(s*(x+d),y+a,z+b) for a,b,_ in ring(0,0,0,w,h,.29)][::s]
    rows=[loop(*q) for q in ((0,2.86,1.38),(.13,3.04,1.51),(.32,3.04,1.51),
                             (.46,2.87,1.39),(.46,2.37,.93),(.31,2.22,.76),(0,2.22,.76))]
    for j,q in enumerate(rows):
        join(q,rows[(j+1)%len(rows)],(sea,fog,edge,fog,sea,dusk,dusk)[j])
    for i in range(-4,5):
        box(s*(x+.16),y+i*.24,z-.401,.07,.152,.81,sea)
    for t in sides:
        box(s*(x+.48),y+t*.89,z-.72,.057,.083,1.44,navy)
        box(s*(x+.11),y+t*.89,z-.79,.65,.093,.111,dusk)

def outfit():
    for s in sides:
        # Life floats and replenishment stations along the bulwark
        for y in (-33.14,-28.62,-23.89):
            float_rack(s,y,8.34,5.16)
        float_rack(s,15.93,6.09,7.46)
        float_rack(s,-26.21,10.73,5.08)
        for y in (-37.33,-21.32,8.98):
            x=s*6.19
            rod((x,y-.76,6),(x,y+.76,6),.46,navy,10)
            for j in range(-4,5):
                a=y+j*.132
                rod((x,a-.052,6),(x,a+.052,6),.471,'857f6a',10)
            for t in sides:
                rod((x,y+t*.63,6),(x,y+t*.73,6),.579,sea,12)
                box(x,y+t*.777,Z,.41,.13,.91,dusk)
        # Tie-down fittings at the lane margins
        for j in range(21):
            y=-15.64+1.71*j
            x=s*4.74
            post(x,y,Z,.119,.036,navy,6)
            rod((x,y-.13,Z+.061),(x,y+.13,Z+.061),.048,sea,4)
        # Boat retrieval tackle, falls and operating winch
        k=-11.6 if s<0 else -8.55
        for t in sides:
            y=k+t*3.39
            rod((s*4.91,y,6.11),(s*6.5,y,6.21),.14,shade,5)
            rod((s*6.5,y,6.21),(s*5.84,y,Z),.099,dusk,4)
            rod((s*4.83,y,8.44),(s*6.56,y,9.95),.035,navy,3)
            rod((s*6.48,y-.14,9.89),(s*6.48,y+.14,9.89),.209,dusk,8)
            rod((s*4.68,y,8.28),(s*4.68,k,6.11),.028,navy,4)
        box(s*4.97,k,Z,.81,1.44,.44,dusk)
        rod((s*4.91,k-.66,5.98),(s*4.91,k+.66,5.98),.341,sea,10)
        # Transit lights & boat deck lockers
        box(s*4.94,-24.68,10.61,.49,.78,.13,dusk)
        post(s*5.09,-24.68,10.74,.171,.27,'607e65' if s>0 else red)
        post(s*5.09,-24.68,11.01,.183,.061,navy)
        box(s*4.48,-32.02,7.95,.75,2.36,1.17,sea,.073,fog)
        for j in range(3):
            box(s*4.867,-32.73+j*.69,8.11,.05,.6,.89,dusk)
            box(s*4.902,-32.73+j*.69,8.15,.045,.53,.81,sea)
        for j in range(4):
            box(s*4.24,-27.86+j*.41,10.33,.72,.36,1.07,dusk,top=fog)
        # Left and right access ladders, open rungs set off from plating
        for y,x,z,n in ((-38.82,2.71,Z,10),(-34.57,1.71,7.95,9)):
            for t in sides:
                post(s*x+t*.29,y-.18,z,.041,.27*n+.71,fog,4)
                for h in (.19,n*.27-.21):
                    rod((s*x+t*.29,y-.18,z+h),(s*x+t*.29,y+.12,z+h),.04,sea,4)
            for j in range(n):
                rod((s*x-.29,y-.18,z+.18+j*.27),(s*x+.29,y-.18,z+.18+j*.27),.042,sea,4)
        # Inclined rail up the forecastle and outer framing under projecting tubs.
        rail((s*6.9,26,6.17),(s*6.72,29.27,6.69))
        rail((s*5.6,40.55,8.5),(s*5.12,43,8.8))
        for y,z in ((-40,7.92),(31,9.26),(39,9.19)):
            for t in sides:
                a=y+t*.84
                rod((s*6.38,a,Z-.13),(s*7.31,a,z-.21),.148,sea,4)
        for y in (-44.4,41.69):
            z=Z if y<0 else 8.6
            a=s*3.73
            post(a,y,z-.36,.59,.48,dusk,10)
            for r,h,c in ((.42,.12,sea),(.31,.24,dusk),(.41,.74,fog)):
                post(a,y,z+h,r,.126 if c!=dusk else .5,c,10)
        # Aft AA supports and flanking ready lockers
        box(s*2.97,-46.13,Z,.96,1.66,1.11,dusk,.09,sea)
        for j in range(4):
            box(s*2.97,-46.7+j*.38,6.36,.961,.32,.078,fog)
        rod((s*1.72,-44.59,Z),(s*2.04,-44.59,7.61),.225,sea,6)
        rod((s*1.72,-47.4,Z),(s*2.04,-47.4,7.61),.225,sea,6)
    # Forward weather doors and access down to the vehicle deck
    box(.77,-19.93,5.41,1.11,.17,2.18,sea,.06)
    box(.77,-19.83,5.51,.976,.08,1.99,fog)
    rod((.77,-19.77,6.99),(.77,-19.71,6.99),.215,ink,10)
    for j in range(3):
        box(.241,-19.77,5.72+j*.62,.197,.08,.125,dusk)
    box(-1.32,-19.89,5.84,1.76,.25,1.39,dusk)
    for j in range(7):
        box(-1.32,-19.69,5.93+j*.177,1.67,.169,.066,fog)
    # Bridge voice pipes, binnacle and signal lamp
    post(0,-24.96,13.25,.29,.5,dusk)
    post(0,-24.96,13.75,.41,.26,sea,10,.62)
    post(-1.54,-24.7,13.25,.116,.69,sea)
    rod((-1.54,-24.7,13.94),(-1.83,-24.7,14.03),.131,fog,8,1.48)
    post(1.64,-25.14,13.25,.24,.63,sea)
    rod((1.64,-25.49,14.16),(1.64,-24.89,14.16),.38,dusk,10)
    rod((1.64,-24.89,14.16),(1.64,-24.84,14.16),.311,edge,10)


    # Canted bow fairleads, ventilating cowls, and separate cable drums
    for s in sides:
        for x,y,z in ((3.44,44.68,8.79),(4.28,-48.49,Z)):
            x*=s
            box(x,y,z,.99,.69,.18,dusk,.07)
            for t in sides:
                post(x+t*.32,y,z+.18,.12,.35,sea,8)
                rod((x+t*.32,y,z+.51),(x+t*.17,y,z+.51),.127,fog,8)
        for x,y,z in ((3.19,32.2,7.19),(3.58,37.43,8.05)):
            x*=s
            post(x,y,z-.31,.31,1.07,sea,10)
            rod((x,y+.07,z+.63),(x,y-.51,z+.89),.322,sea,10,1.35)
            rod((x,y-.51,z+.89),(x,y-.56,z+.91),.378,ink,10)
        for y,z in ((32.74,7.25),(38.63,8.22)):
            x=s*4.63
            box(x,y,z-.31,.94,1.12,1.1,dusk,.09,sea)
            for d in sides:
                for i in range(3):
                    post(x+d*.19,y-.34+i*.34,z+.79,.131,.16,fog,6)
        # Reinforcement around rudder stocks and shaft exits
        rod((s*3.42,-39,-2.69),(s*3.42,-41,-2.82),.456,'793932',10,.62)
        rod((s*3.42,-44.26,-3),(s*3.42,-44.94,-3.04),.311,'793932',10)
        post(s*3.42,-47.3,-1.54,.42,.59,red,10)
        # Ribbed side fenders at the landing craft stations
        for y in (-16.48,-12.12,-7.76,-3.4):
            box(s*7.63,y,.79,.16,.23,4.25,dusk,.054)
            for j in range(4):
                box(s*7.69,y,1.12+j*1.17,.11,.263,.092,sea)
