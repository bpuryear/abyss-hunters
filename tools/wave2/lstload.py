"""Deck cargo studies, +Y forward, metres, origin at deck under footprint centre.
W x L x H envelopes including lashings
  Willys MB 1.60 x 3.36 x 1.78, GMC CCKW 353 2.42 x 6.86 x 2.87,
  dunnage and stores 1.90 x 2.30 x 1.38.
Photographs inspected for form. The offshore view doesn't establish a manifest.
https://upload.wikimedia.org/wikipedia/commons/d/dd/LST-340_IX-196_Spark.jpg
https://upload.wikimedia.org/wikipedia/commons/3/39/GMC_2_Half-ton_6x6_Truck.jpg
https://upload.wikimedia.org/wikipedia/commons/7/7c/Eisenhower_in_jeep_in_Normandy_orchard.jpg
https://upload.wikimedia.org/wikipedia/commons/5/53/Covered_Willy%27s_jeep_Wings_Over_Wine_Country_2007.JPG
"""
from slip import *

_od='555942'
_sun='73755a'
_dark='363d32'
_rubber='272b28'
_cloth='898265'
_rope='ad9870'
_frame='444b37'
_chalk='e0dec6'


def _place(draw):
    def placed(x,y,z,*args):
        start=len(base.v)
        draw(*args)
        for i in range(start,len(base.v)):
            a,b,c=base.v[i]
            base.v[i]=(a+x,b+y,c+z)
    placed.__name__=draw.__name__
    return placed


def _wheel(x,y,r,w,s,spare=False):
    # One continuous section from inner sidewall to the projecting hub.
    def loop(d,k,n=10):
        return [((x+r*k*cos(a),y-d,.81+r*k*sin(a)) if spare else
                 (x+d*s,y+r*k*cos(a),r+r*k*sin(a)))
                for a in (s*(i+.5)*tau/n for i in range(n))]
    a=loop(-w/2,1)
    add(a[::-1],_rubber)
    b=loop(w/2,1)
    join(a,b,['30332e',_rubber]*5)
    a=loop(w/2,.59)
    join(b,a,_rubber)
    b=loop(w/2-.038,.46)
    join(a,b,_sun)
    add(b,_dark)
    if not spare:
        rod((x+s*(w/2-.04),y,r),(x+s*(w/2+.035),y,r),r*.24,_od,6,.75)


def _nose(y,z,w,h):
    # Nine louvers, blackout lamp surrounds and hood marking
    box(0,y,z-h,w,.075,h,_od)
    for i in range(-4,5):
        a=i*w*.069
        add([(a+dx*w,y+.04,z-dz*h) for dx,dz in
             [(-.021,.88),(.021,.88),(.021,.11),(-.021,.11)]],'1e241e')
    for s in sides:
        for d,c,r in [(.06,_dark,.088),(.073,'bbb997',.059)]:
            rod((s*w*.401,y+.035,z-.27*h),(s*w*.401,y+d,z-.27*h),w*r,c,8)
    p=[(w*(.32 if i%2==0 else .125)*sin(i*pi/5),
        y-.47*w+w*(.32 if i%2==0 else .125)*cos(i*pi/5),z+.007) for i in range(10)]
    for i in range(10):
        add([(0,y-.47*w,z+.007),p[i],p[i-1]],_chalk)


def _screen(y,z,w,h):
    box(0,y,z,w,.05,h,_frame,dy=-.13)
    for s in sides:
        box(s*w*.24,y-.026,z+h*.20,w*.44,.059,h*.74,'34505a',dy=-.096)
        rod((s*w*.22,y-.09,z+h*.9),(s*w*.38,y-.045,z+h*.44),.012,_dark,4)


@_place
def jeep():
    box(0,.12,.37,1.26,2.99,.19,_frame)
    box(0,-1.01,.54,1.48,.81,.51,_od,top=_sun)
    box(0,-.96,1.05,.93,.54,.065,'736c50')
    box(0,-1.28,1.05,.99,.10,.24,_cloth)
    _wheel(.27,-1.535,.35,.21,1,True)
    box(-.39,-1.53,.55,.31,.17,.47,_frame,.025)
    box(-.39,-1.53,1.02,.20,.05,.05,_od)
    for s in sides:
        for y in [-.91,1.12]:
            _wheel(.655*s,y,.35,.19,s)
        box(.66*s,-1.238,0,.202,.167,.136,"846841",dy=.026,t=.68)
        box(.66*s,1.447,0,.202,.167,.136,"846841",dy=-.026,t=.68)
        box(.691*s,-.31,.55,.087,1.0,.155,_od)
        box(.57*s,1.02,.83,.42,1.01,.067,_od,top=_sun)
        box(.57*s,.35,.54,.42,.068,.31,_od,dy=.18)
        box(.33*s,-.236,.565,.53,.46,.14,'71694e')
        box(.33*s,-.455,.68,.53,.115,.42,'817859',dy=-.075)
        rod((.61*s,1.57,.46),(.77*s,1.56,.019),.019,_rope,4)
        rod((.63*s,-1.36,.49),(.77*s,-1.64,.019),.019,_rope,4)
        rod((.68*s,-1.33,1.065),(.68*s,-.68,1.065),.058,_cloth,6)
    box(0,.398,.54,1.35,.215,.574,_od)
    box(0,1,.54,.965,1.095,.574,_od,top=_sun)
    _nose(1.49,1.114,.99,.541)
    box(0,1.595,.386,1.56,.135,.14,_frame,top=_sun)
    _screen(.378,1.114,1.30,.659)
    rod((-.33,.30,.841),(-.33,-.005,1.026),.024,_dark)
    p=[(-.33+.187*cos(a),.083*sin(a),1.026+.157*sin(a)) for a in (i*tau/9 for i in range(9))]
    for i in range(9):
        rod(p[i-1],p[i],.014,_dark,4)
        if i%3==0:
            rod((-.33,0,1.026),p[i],.011,_frame,3)
    rod((.02,-.205,.53),(.02,-.285,.906),.016,_dark,4)
    post(.02,-.285,.90,.035,.047,_rubber,5)


def _open_bed():
    # Removable sideboards and two stacks of crated stores between them.
    for side in sides:
        for i in range(3):
            box(side*1.119,-1.33,1.68+.16*i,.072,4.14,.107,_od,top=_sun)
        for y in (-3.25,-2.28,-1.31,-.34,.63):
            box(side*1.069,y,1.61,.063,.086,.55,_frame)
        for y,h in [(-2.26,.51),(-.40,.74)]:
            box(side*.50,y,1.63,.94,1.77,h,'806346',top='ac9068')
            for strap in (-.6,.6):
                box(side*.50,y+strap,1.63,.954,.053,h+.009,_frame)
    box(0,-3.364,1.63,2.19,.081,.33,_od,top=_sun)


def _tilt(worn):
    cloth=(['665f4e','797257','958b6a','a59c7d','aba283','a59c7d','958b6a','797257']
           if worn else ['474c35','545b3d','687150','777d57','7f855e','777d57','687150','545b3d'])
    # Alternating taut ribs and slightly sagging spans along the bed
    last=None
    for i in range(11):
        y=-3.36+.405*i
        d=(i%2)*.068
        a=[(x,y,z) for x,z in [(1.16,1.61),(1.16-d*.5,2.51-d),
           (.95,2.765-d),(.44,2.87-d),(-.44,2.87-d),(-.95,2.765-d),
           (-1.16+d*.5,2.51-d),(-1.16,1.61)]]
        if last:
            # These sections run counterclockwise in XZ, facing aft.
            # Bridge toward the stern so the canvas faces out.
            join(a,last,cloth)
        else:
            add(a,cloth[1])
        last=a
        if not i%2:
            for s in sides:
                rod((s*1.17,y,1.66),(s*1.157,y,1.29),.018,_rope,3)
    add(last[::-1],cloth[2])
    box(0,-3.376,1.64,1.81,.037,.81,_dark)
    rod((-.925,-3.363,2.45),(.925,-3.363,2.45),.063,_cloth,6)


@_place
def truck(load):
    box(0,-.04,.55,1.22,6.46,.39,_dark)
    box(0,-1.33,1.12,2.31,4.16,.51,_od)
    if load=='open':_open_bed()
    else:_tilt(load=='faded')
    for s in sides:
        for y in [-2.39,-1.23,2.35]:
            _wheel((1.011 if y>0 else .88)*s,y,.489,.287 if y>0 else .535,s)
        box(.91*s,-2.838,0,.40,.205,.16,"846841",dy=.047,t=.71)
        box(.996*s,2.796,0,.31,.205,.16,"846841",dy=-.047,t=.71)
        box(.914*s,-2.977,.357,.499,.045,.78,_rubber)
        box(.906*s,-3.414,1.23,.146,.022,.081,"813e2e")
        box(.965*s,1.26,.643,.46,1.07,.094,_od,top=_sun)
        for y,h,l,dy in [(2.39,1.23,1.26,0),(1.53,.74,.098,.315)]:
            box(s*.938,y,h,.478,l,1.28-h,_od,top=_sun,dy=dy)
        box(s*.899,1.29,1.84,.045,.71,.521,'354c52')
        box(s*.929,1.415,1.73,.05,.157,.043,_sun)
        rod((.566*s,3.32,.69),(1.168*s,3.39,.018),.024,_rope,4)
        rod((.79*s,-3.3,1.16),(1.17*s,-3.4,.018),.024,_rope,4)
        for j in range(7):
            y=1.96+j*.093
            add([(s*.684,y+u,v) for u,v in [(0,1.39),(.035,1.39),(.035,1.606),(0,1.606)]][::s],_dark)
    box(0,1.33,.736,1.844,1.011,1.105,_od,.086)
    box(0,1.28,1.806,1.77,.932,.605,_frame)
    _screen(1.818,1.801,1.726,.61)
    box(0,1.243,2.378,1.84,1.061,.126,_od,.145,_sun,t=.914)
    box(0,2.438,.904,1.353,1.29,.831,_od,top=_sun)
    _nose(3.07,1.735,1.365,.85)
    box(0,3.29,.595,2.204,.214,.256,_frame,top=_sun)
    rod((-.388,3.226,.93),(.388,3.226,.93),.125,'685a43',8)


@_place
def cargo():
    for x in [-.7,0,.7]:
        box(x,0,0,.137,2.15,.126,'675338')
    box(0,0,.126,1.78,2.155,.076,'907a55')
    for s in sides:
        for i in range(2):
            z=.202+i*.557
            y=.528*s
            box(0,y,z,1.693,1.013,.551,['917949','a08b61'][i])
            for x in [-.645,.645]:
                box(x,y,z,.08,1.046,.572,'bda67b')
            box(.30*s,y+s*.51,z+.217,.331,.016,.153,'d1c39c')
        for x in [-.454,.454]:
            rod((x,s*1.126,.018),(x,s*1.053,1.36),.021,_rope,4)
        rod((-.907,s*.76,.019),(-.852,s*.76,1.36),.024,_dark,4)
        rod((.907,s*.76,.019),(.852,s*.76,1.36),.024,_dark,4)
        rod((-.852,s*.76,1.36),(.852,s*.76,1.36),.024,_dark,4)
        rod((s*.454,-1.053,1.36),(s*.454,1.053,1.36),.021,_rope,4)
