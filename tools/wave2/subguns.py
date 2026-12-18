"""1943 boat guns. Local +Y. Controls, splash plates and colours estimated."""
from math import cos, sin, tau
from wartime_light import _foot, _turn, _sight, iron, bronze, black, bore, shadow, rim

grey='849395'
wash='9ba7a2'
salt='b5b9ae'


def wheel(b,x,y,z):
    # Cast rim with a bevel on the hand side, three radial spokes and crank.
    _turn(b,x,z,[(y-.016,.174,grey),(y-.012,.186,rim),(y+.013,.186,grey),
                 (y+.013,.158,shadow),(y-.016,.158,iron),(y-.016,.174,grey)],16,False)
    for i in range(3):
        a=i*tau/3
        b.rod((x,y,z),(x+.169*cos(a),y,z+.169*sin(a)),.015,shadow,6)
    b.rod((x,y-.034,z),(x,y+.147,z),.037,iron,8)
    b.rod((x+.169,y,z),(x+.169,y-.109,z),.018,black,7,1.2)


def breastwork(b):
    # Faceted, open aft. Lowered centre plate under the moving gun.
    b.post(0,0,.199,1.49,.047,iron,28)
    b.post(0,0,.192,.36,.059,shadow,16)
    def point(i,r,z):
        a=tau*i/28
        return (r*sin(a),r*cos(a),z)
    for i in range(-10,10):
        j=max(i,-i-1)
        top=.96 if j==0 else 1.54 if j<5 else 1.35 if j<8 else 1.12
        def panel(z,r):
            return [point(k,d,z) for k,d in ((i,r),(i+1,r),(i+1,1.49),(i,1.49))]
        b.loft([panel(.23,1.45),panel(top-.03,1.45)],grey if j%3 else '7e8e93')
        b.loft([panel(top-.03,1.425),panel(top,1.425)],shadow,salt)
        b.rod(point(i,1.478,top),point(i+1,1.478,top),.029,shadow,7)
        if i%2==0:
            b.rod(point(i,1.49,.25),point(i,1.49,top-.034),.021,shadow,5)
            for h in (.36,top-.135):
                b.rod(point(i,1.49,h),point(i,1.527,h),.025,grey,6)
        b.rod(point(i,1.45,.24),point(i,1.45,top),.034,shadow,5)
        if j in (2,5,8):
            b.rod(point(i,1.19,.24),point(i,1.45,.65),.034,grey,5)
    b.post(*point(10,1.45,.24),.034,.88,shadow,5)


def carriage(b,h,british):
    paint=wash if british else grey
    _foot(b,.6 if british else .45,.15)
    if british:
        breastwork(b)
    b.post(0,0,.198,.318,h-.744,paint,16,.76)
    b.post(0,0,h-.546,.269,.058,iron,16)
    b.box(0,0,h-.488,.8,.406,.092,shadow,.068,paint)
    for s in (-1,1):
        # Webbed fork with the exposed bronze journal inside its cover.
        x=s*.335
        b.box(x,0,h-.396,.138,.39,.415,paint,.032,dy=.012,t=.79)
        b.rod((x,0,h),(s*.423,0,h),.139,shadow,12)
        b.rod((s*.423,0,h),(s*.45,0,h),.098,paint,12)
        b.rod((s*.45,0,h),(s*.467,0,h),.054,bronze,8)
        b.rod((s*.467,0,h),(s*.48,0,h),.034,iron,6)
        b.rod((s*.19,0,h-.54),(s*.54,-.19,h-.341),.072,shadow,8)
        b.box(s*.54,-.188,h-.429,.17,.197,.188,grey,.035,paint)
        wheel(b,s*.54,-.392,h-.33)
        if not british:
            # Braced hip supports on either side of the unshielded 8.8.
            b.rod((x,.087,h-.29),(s*.88,.195,h-.33),.038,shadow,6)
            b.rod((s*.88,.195,h-.33),(s*.88,-.51,h-.30),.035,grey,6)
            b.rod((s*.88,-.504,h-.30),(s*.88,-.6,h-.112),.031,shadow,6)
            b.box(s*.88,-.591,h-.147,.119,.242,.116,'564a3f',.039,iron)
        # Sighting telescope fixed to the fork, dark eyecup and hood.
        b.rod((x,.066,h+.03),(s*.54,.066,h+.173),.039,shadow,6)
        _turn(b,s*.54,h+.176,[(-.315,.054,black),(-.254,.042,black),
              (-.25,.049,bronze),(-.207,.049,iron),(.214,.051,shadow),
              (.225,.068,grey),(.301,.068,iron),(.301,.052,salt),(.278,.049,'233c43')],9)


def ordnance(b,h,british):
    paint=wash if british else grey
    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    b.rod((-.354,0,h),(.354,0,h),.098,iron,12)
    # Chamfered breech ring looking into a recessed chamber. Sliding block
    # stands below the opening, with a separate operating handle.
    y=-1.06 if british else -.88
    for s in (-1,1):
        b.box(s*.158,y+.222,h-.159,.092,.452,.369,shadow,.029,paint)
        b.box(s*.134,y+.239,h-.16,.044,.373,.332,iron,.016)
    b.box(0,y+.22,h-.187,.266,.436,.096,iron,.021,black)
    b.box(0,y+.264,h+.124,.25,.35,.077,grey,.014,salt)
    b.box(0,y+.095,h-.247,.221,.138,.148,shadow,.018,grey)
    b.rod((.172,y+.219,h+.062),(.249,y+.066,h-.164),.026,grey,7)
    b.rod((.249,y+.066,h-.164),(.249,y-.108,h-.164),.032,black,7)
    r=.051 if british else .044
    end=3.85 if british else 3.08
    _turn(b,0,h,[(y+.41,r,bore),(y+.265,r,bore),(y+.265,.079,bronze),
         (y+.265,.145,iron),(y+.32,.167,shadow),(-.312,.167,grey),
         (-.308,.181,paint),(.534,.181,paint),(.56,.163,grey),
         (.596,.163,shadow),(.596,.14,iron),(.677,.14,black),
         (.677,.148,shadow),(.78,.148,grey),(.796,.137,salt),
         (1.14,.124,paint),(1.17,.108,shadow),(end-.195,r+.034,paint),
         (end-.165,r+.042,grey),(end-.058,r+.042,shadow),
         (end-.055,r+.039,iron),(end,r+.039,black),(end,r+.006,grey),
         (end-.008,r,iron),(end-.36,r,bore)],16)
    # Parallel recoil cylinders tied into two saddle bands.
    for s in (-1,1):
        x=s*.107
        z=h+(.184 if british else -.184)
        _turn(b,x,z,[(-.382,.039,iron),(-.354,.066,shadow),(.617,.066,grey),
                      (.637,.061,salt),(.657,.041,iron),(.678,.038,black)],10)
        for a in (-.21,.437):
            b.box(x,a,z-.069,.152,.067,.14,shadow,.012,paint)
        b.rod((s*.16,-.215,h),(s*.16,.431,h),.029,iron,7)


class sk88:
    @staticmethod
    def draw(b):
        carriage(b,1.25,False)
        ordnance(b,1.25,False)


class qf4:
    @staticmethod
    def draw(b):
        carriage(b,1.43,True)
        ordnance(b,1.43,True)


class c38:
    @staticmethod
    def draw(b):
        h=1.34
        _foot(b,.30,.12)
        b.post(0,0,.168,.178,.634,grey,12,.63)
        b.post(0,0,.802,.133,.06,shadow,12)
        b.post(0,0,.862,.095,.139,iron,10)
        b.box(0,0,1.001,.417,.212,.067,shadow,.036,grey)
        for s in (-1,1):
            x=.166*s
            b.box(x,0,1.068,.077,.178,.281,grey,.015,t=.81)
            b.rod((x,0,h),(s*.231,0,h),.081,shadow,10)
            b.rod((s*.231,0,h),(s*.249,0,h),.048,grey,8)
        b.limits.append(len(b.v))
        b.pivots.append((0,0,h))
        b.rod((-.172,0,h),(.172,0,h),.055,black,8)
        b.box(0,-.215,h-.079,.184,.858,.164,iron,.023,shadow)
        b.box(0,-.289,h+.085,.13,.65,.035,black,.012,iron)
        _turn(b,0,h,[(.144,.083,shadow),(.312,.083,iron),(.334,.062,shadow),
              (.647,.052,black),(.656,.061,grey),(.713,.061,iron),
              (.718,.036,shadow),(1.267,.026,iron),(1.278,.041,black),
              (1.396,.073,iron),(1.396,.058,shadow),(1.286,.011,bore)],10)
        # Ribbed magazine, paired grips and padded shoulders.
        b.box(-.251,-.255,h-.051,.355,.21,.112,shadow,.019,iron,dy=-.025)
        for x in (-.4,-.28,-.16):
            b.box(x,-.269,h-.056,.026,.22,.128,black,dy=-.024)
        for s in (-1,1):
            x=s*.172
            b.rod((s*.061,-.466,h),(x,-.69,h-.058),.026,grey,6)
            b.rod((x,-.69,h-.058),(x,-.708,h+.107),.026,black,6)
            b.rod((x,-.69,h-.058),(x,-.921,h-.01),.023,shadow,6)
            b.box(x,-.931,h-.083,.091,.074,.161,'594b40',.015)
        b.post(0,-.211,h+.112,.026,.106,shadow,6)
        b.rod((0,-.42,h+.218),(0,.438,h+.218),.017,iron,6)
        b.post(0,.424,h+.218,.012,.12,black,5)
        _sight(b,0,-.41,h+.33,.12)
