"""Open-backed wartime RN mounts. Local +Y forward, metres from deck.

Visual studies at navweaps.com/Weapons/ — Napier (WNBR_47-45_mk9),
Błyskawica (WNBR_4-45_mk16), New Glasgow (WNBR_4-40_mk19).
Shield profiles, interior fittings and clearances are artistic estimates.
"""
from math import cos, sin, tau

paint, pale, steel = 'b2bfc0', 'aab8b9', '83979c'
shadow, grey, seam = '354651', '637780', '495d67'
black, brass = '142029', 'b99456'


def shield(b, width, slot, back, profile, cut, large, single):
    # The two wings bend over into the hood. Leave the middle open for
    # the climbing tubes. The low-angle mounting has a bridging roof.
    def plate(face, offset, color):
        inner = [(x+offset[0], y+offset[1], z+offset[2]) for x,y,z in face]
        b.add(face, color)
        b.add(inner[::-1], shadow)
        b.join(inner, face, steel)

    y,z = profile[0]
    top = profile[-1][1]
    b.box(0,y-.05,z,slot*2+.025,.097,cut-z,paint,top=pale)
    b.box(0,y-.05,cut-.056,slot*2+.09,.124,.056,steel,top=pale)
    for s in (-1,1):
        def wing(x):
            return [(s*x, y, z) for y,z in profile]
        edge = wing(width)
        inner = wing(slot)
        for i,(a,d) in enumerate(zip(edge,edge[1:])):
            cap = d[2] == top
            plate([a,inner[i],inner[i+1],d][::s],
                  (0,0,-.065) if cap else (0,-.062,0), pale if cap else paint)
            b.rod(inner[i],inner[i+1],.037,grey,5)
        plate((edge+[(s*width,back,z)])[::s],(-s*.067,0,0),paint)

        # Return at the open back, ribs, footholds and side handholds.
        b.box(s*(width-.067),back,z,.14,.073,top-z,steel)
        for h in (.78,1.15,1.52):
            x = s*(width+.08)
            b.rod((x,back+.23,h),(x,back+.54,h),.021,grey)
            for d in (.23,.54):
                b.rod((s*width,back+d,h),(x,back+d,h),.021,steel)
        b.rod((s*(width-.085),back,z+.1),(s*(width-.085),.08,top-.07),.04,seam)
        # Sight ports, dogs and hinged flaps. On the large mount the
        # flap stands out from the corner beside the open port.
        x = s*(width+slot)*.5
        if large:
            b.box(x,y,1.57,.49,.056,.83,grey)
            b.box(x,y+.03,1.61,.41,.039,.73,black)
            b.box(x+s*.324,y+.135,1.57,.24,.31,.83,steel,.023,pale)
            for h in (1.68,2.21):
                b.box(x+s*.214,y+.084,h,.105,.15,.078,seam)
        elif not single:
            for i in (1,2):
                a,h = profile[i]
                d,k = profile[i+1]
                b.box(x,a+.008,h,.39,.064,k-h,grey,dy=d-a)
                b.box(x,a+.04,h+.022,.345,.045,k-h-.038,paint,dy=d-a)
                b.rod((x-.225,a+.065,h),(x+.225,a+.065,h),.031,seam)
        else:
            b.rod((x,y,.55),(x,y,1.34),.035,steel)
    if large or single:
        b.box(0,(profile[-2][0]+back)/2,top-.084,slot*2,
              profile[-2][0]-back,.084,steel,top=pale)
        b.box(0,profile[-2][0]-.035,top-.108,slot*2+.06,.1,.09,grey)


def tube(b, x, z, length, heavy):
    # Jacket, stepped chase, muzzle swell and a return into the bore.
    scale = 1.16 if heavy else 1
    rings = [(-.65,.206),(.54,.201),(.62,.181),(1.34,.161),(1.37,.179),
             (1.49,.179),(1.51,.145),(.55*length,.132),(.56*length,.112),
             (.87*length,.084),(length-.16,.082),(length-.145,.097),
             (length-.03,.097),(length,.088),(length,.051),(length-.31,.051)]
    colors = [shadow,grey,seam,steel,grey,seam,steel,shadow,paint,grey,
              shadow,black,steel,seam,'0c151a']
    rows = [[(x+r*scale*cos(i*tau/12),y,z-r*scale*sin(i*tau/12))
             for i in range(12)] for y,r in rings]
    b.add(rows[0][::-1],black)
    for a,d,c in zip(rows,rows[1:],colors):
        b.join(a,d,c)
    b.add(rows[-1],'040709')


class Mount:
    def __init__(self, radius, width, slot, back, profile, axis, reach, spacing):
        self.radius, self.width, self.slot = radius, width, slot
        self.back, self.profile = back, profile
        self.axis, self.reach, self.spacing = axis, reach, spacing

    def draw(self, b):
        r,w,z = self.radius,self.width,self.axis
        large, single = self.spacing > .8, self.spacing == 0
        shaft = self.spacing*.5+.28
        b.post(0,0,0,r,.075,grey,24)
        b.post(0,0,.07,r*.923,.16,steel,24,.95)
        b.post(0,0,.21,r*.86,.052,black,24)
        b.train()
        b.post(0,0,.243,r*.824,.057,shadow,24)
        b.post(0,0,.295,r*.885,.11,seam,24)
        front = self.profile[0][0]
        b.box(0,(front+self.back)/2,.39,2*w-.048,front-self.back-.06,.093,grey,.26,shadow)
        shield(b,w,self.slot,self.back,self.profile,z-.44,large,single)

        for s in (-1,1):
            # Trunnion cheeks and the outboard hand wheels.
            x = s*(shaft+.11)
            b.box(x,.18,.47,.235,1.16,z-.46,seam,.062,grey,t=.68)
            b.rod((s*shaft,.18,z),(s*(shaft+.25),.18,z),.221,grey,12)
            b.rod((s*(shaft+.23),.18,z),(s*(shaft+.29),.18,z),.125,shadow,8)
            x = s*(shaft+.29)
            b.rod((s*(shaft+.1),-.23,1.04),(x,-.23,1.04),.072,steel,8)
            points = [(x,-.23+.239*cos(i*tau/10),1.04+.239*sin(i*tau/10))
                      for i in range(10)]
            for i,p in enumerate(points):
                b.rod(points[i-1],p,.024,black)
            for i in range(0,5,2):
                b.rod(points[i],points[i+5],.017,steel)
            b.rod(points[2],(x+s*.096,*points[2][1:]),.025,brass)
            # Loader's step and ready-use fittings.
            x = s*w*.65
            b.box(x,self.back+.32,.478,w*.53,.72,.068,steel,top=grey)
            if single:
                b.box(s*.39,-1.09,.535,.78,.71,.067,steel,top=seam)
                b.rod((s*.76,-1.41,.58),(s*.76,-.65,.35),.042,grey)
                for y in (-1.41,-.66):
                    b.post(s*.76,y,.56,.029,.98,pale,6)
                b.rod((s*.76,-1.41,1.54),(s*.76,-.66,1.54),.03,pale)
            else:
                b.box(x,self.back+.08,.54,.48,.39,.39,seam,.052,steel)
                b.box(x,self.back+.08,.91,.55,.46,.083,grey,top=paint)
                if not large:
                    for k in (-.118,.118):
                        b.post(x+k,self.back+.08,.99,.084,.11,shadow)
                        b.post(x+k,self.back+.08,1.097,.068,.023,brass)

        b.elevate((0,.18,z))
        b.rod((-shaft-.067,.18,z),(shaft+.067,.18,z),.17,black,16)
        for s in ((1,) if single else (-1,1)):
            x = s*self.spacing/2
            tube(b,x,z,self.reach,large)
            b.box(x,-.71,z-.236,.446,.685,.466,shadow,.044,grey)
            b.box(x,-1.067,z-.208,.393,.065,.413,grey,.018,steel)
            b.box(x,-1.104,z-.097,.195,.026,.313,black)
            handle = x+s*.154
            b.rod((handle,-1.149,z-.142),(handle,-1.149,z+.16),.023,brass)
            for h in (z-.142,z+.16):
                b.rod((handle,-1.15,h),(handle,-1.08,h),.022,brass)
            for h in (z-.253,z+.257):
                b.rod((x,-.94,h),(x,.75,h),.084,seam,8)
                b.rod((x,-.98,h),(x,-.896,h),.093,steel,8)
                b.rod((x,.735,h),(x,.94,h),.059,grey,8)


twin47 = Mount(1.6,2.025,.896,-1.45,
               [(1.68,.42),(1.68,2.33),(1.11,2.59),(-1.45,2.59)],1.53,5.4,.965)
twin4 = Mount(1.4,1.725,.674,-1.19,
              [(1.41,.42),(1.41,1.24),(1.28,1.74),(.96,2.2),
               (.43,2.51),(-1.19,2.51)],1.68,4.75,.533)
single4 = Mount(1.08,1.13,.357,-.872,
                [(1.03,.42),(1.03,1.41),(.415,2.264),(-.872,2.264)],1.46,4,0)
