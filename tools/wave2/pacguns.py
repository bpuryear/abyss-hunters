"""Open Pacific submarine mounts. +Y forward. Dimensions in metres.

Pargo bow view, OP-1112 Mk 12 Mod 44, NavWeaps 14 cm/40 postwar
disarmament and USN twin 25 mm photos. Controls and colours estimated.
Deck guns clear of rests, with tampions removed.
"""
from math import cos, sin, tau
from wartime_light import _foot, _turn, _sight, iron, shadow, black, bronze, bore
from subguns import wheel, grey, wash

sides=(-1,1)


def elevate(b,h,w,r):
    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    b.rod((-w,0,h),(w,0,h),r,iron,12)


def fork(b,h,w,d,c):
    b.box(0,0,h-d-.085,w*2+.115,.344,.086,iron,.038,shadow)
    for s in sides:
        x=s*w
        b.box(x,0,h-d,.114,.325,d,c,.025,t=.77)
        b.rod((x,0,h),(x+s*.093,0,h),.124,shadow,12)
        b.rod((x+s*.093,0,h),(x+s*.12,0,h),.081,c,12)
        b.rod((x+s*.12,0,h),(x+s*.14,0,h),.041,bronze,8)
        b.rod((x+s*.14,0,h),(x+s*.156,0,h),.031,iron,6)


def crew(b,s,x,h,c):
    # Cantilevered pan, triangular strut and foot step.
    x*=s
    b.rod((0,0,.32),(x,-.79,.425),.052,shadow,7)
    b.rod((s*.24,-.03,h-.5),(x,-.79,.424),.034,c,7)
    b.post(x,-.79,.42,.039,.136,iron)
    b.post(x,-.79,.55,.091,.052,shadow,12,1.74)
    b.post(x,-.79,.602,.16,.019,c,12)
    b.rod((x,-.79,.423),(x,-.224,.216),.027,iron,6)
    b.box(x,-.224,.194,.25,.132,.035,shadow,.018,c)
    b.rod((s*.22,0,h-.46),(x,-.167,h-.359),.056,iron,8)
    b.box(x,-.166,h-.444,.17,.179,.17,c,.025,shadow)
    wheel(b,x,-.377,h-.359)


def stand(b,h,jp):
    w=.409 if jp else .345
    c=grey if jp else '48575e'
    _foot(b,.62 if jp else .51,.17)
    b.post(0,0,.218,.36,h-.876,c,20,.71)
    b.post(0,0,h-.658,.292,.051,iron,16)
    b.post(0,0,h-.607,.313,.053,shadow,16)
    fork(b,h,w,.47,c)
    for s in sides:
        crew(b,s,.77 if jp else .68,h,c)
        # Optical tubes and curved sun guards on the sight bar.
        x=s*(.747 if jp else .674)
        z=h+.244
        b.rod((s*w,0,h-.07),(x,.023,z),.033,shadow,7)
        b.rod((s*w,.084,h-.24),(x,.245,z),.028,c,6)
        _turn(b,x,z,[(-.407,.05,black),(-.354,.039,iron),(-.348,.046,bronze),
              (-.29,.046,shadow),(-.286,.059,iron),(.23,.059,c),(.25,.074,shadow),
              (.317,.074,iron),(.317,.061,wash),(.298,.056,'263f45')],10)
        if not jp:
            _sight(b,x,.37,z+.127,.083)
            b.rod((x,.223,z+.024),(x,.37,z+.05),.016,iron,6)
            for i in range(6):
                def point(j):
                    return (x+.132*cos(j*tau/12),.26,z+.09+.132*sin(j*tau/12))
                b.rod(point(i),point(i+1),.012,shadow,5)
            for a in sides:
                b.rod((x,.26,z),(x+a*.132,.26,z+.09),.013,iron,5)
        else:
            b.rod((s*w,.04,h-.334),(s*.582,.361,h-.284),.058,shadow,8)
            b.rod((s*.582,.361,h-.284),(s*.70,.361,h-.284),.117,iron,12)
            b.rod((s*.70,.361,h-.284),(s*.72,.361,h-.284),.078,grey,10)
    elevate(b,h,w,.092)


def tube(b,h,y,end,r,c):
    # Built-up jacket, step at the chase, reinforced lip and recessed bore.
    _turn(b,0,h,[(y+.51,r,bore),(y+.278,r,bore),(y+.272,r+.042,bronze),
          (y+.27,.176,black),(y+.31,.196,shadow),(-.48,.196,c),
          (-.46,.211,iron),(.482,.211,c),(.5,.193,shadow),(.549,.193,iron),
          (.549,.17,black),(.72,.17,shadow),(.762,.159,c),
          (1.29,.149,c),(1.32,.134,shadow),(end-.182,r+.046,c),
          (end-.16,r+.053,shadow),(end-.084,r+.053,iron),
          (end-.077,r+.045,c),(end,r+.045,iron),(end,r+.006,grey),
          (end-.006,r,black),(end-.47,r,bore)],20)


class us4:
    @staticmethod
    def draw(b):
        h=1.30
        stand(b,h,False)
        tube(b,h,-1.79,3.61,.0508,'46555c')
        # Interrupted screw, locked. Hinge, locking lever, firing boss.
        _turn(b,0,h,[(-1.79,.051,black),(-1.749,.054,iron),(-1.749,.122,shadow),
              (-1.716,.132,iron),(-1.716,.216,black),(-1.689,.236,shadow),
              (-1.401,.236,iron),(-1.361,.204,shadow),(-1.24,.201,grey)],16)
        b.post(.213,-1.675,h-.128,.048,.256,iron)
        b.rod((.219,-1.687,h),(-.154,-1.743,h-.062),.032,grey,7)
        b.post(-.155,-1.744,h-.09,.023,.219,black)
        for i in range(8):
            a=i*tau/8
            x,z=.171*cos(a),h+.171*sin(a)
            b.rod((x,-1.71,z),(x,-1.737,z),.017,shadow,6)
        for s in sides:
            x=s*.106
            z=h-.202
            _turn(b,x,z,[(-.69,.036,iron),(-.663,.063,black),(.44,.063,shadow),
                         (.49,.059,iron),(.509,.031,grey)],10)
            for y in (-.41,.278):
                b.box(x,y,z-.068,.158,.078,.171,iron,.019,shadow)
        b.rod((-.26,0,h+.194),(.26,0,h+.194),.045,iron,8)


class jp14:
    @staticmethod
    def draw(b):
        h=1.47
        stand(b,h,True)
        tube(b,h,-1.95,3.95,.07,grey)
        # The horizontal wedge slides to starboard in the breech ring.
        for s in sides:
            b.box(0,-1.707,h+s*.173-.056,.524,.486,.112,shadow,.037,grey)
            b.box(s*.206,-1.529,h-.149,.102,.265,.299,iron,.02,shadow)
            x=s*.151
            z=h+.211
            _turn(b,x,z,[(-1.865,.036,black),(-1.824,.039,iron),(-1.824,.075,shadow),
                  (-1.79,.088,grey),(-1.236,.088,grey),(-1.216,.073,iron),
                  (.533,.073,shadow),(.559,.06,grey),(.577,.039,iron)],12)
            for y in (-1.46,-.619,.353):
                b.box(x,y,h+.091,.19,.087,.201,shadow,.017,grey)
        b.box(.201,-1.794,h-.126,.544,.194,.252,iron,.019,shadow)
        b.rod((.391,-1.816,h),(.473,-1.898,h-.209),.028,grey,7)
        b.post(.473,-1.898,h-.326,.029,.134,black)
        b.rod((-.196,-1.44,h-.173),(-.196,-.294,h-.173),.043,shadow,8)


class mk4:
    @staticmethod
    def draw(b):
        h=1.46
        _foot(b,.29,.124)
        b.post(0,0,.172,.16,.672,shadow,12,.637)
        b.post(0,0,.844,.129,.066,iron,12)
        b.post(0,0,.91,.082,.205,grey,10)
        b.box(0,0,1.115,.389,.207,.055,shadow,.025,grey)
        for s in sides:
            x=.159*s
            b.box(x,0,1.17,.066,.161,.297,grey,.012,t=.81)
            b.rod((x,0,h),(x+s*.059,0,h),.068,shadow,10)
            b.rod((x+s*.059,0,h),(x+s*.074,0,h),.039,iron,8)
        elevate(b,h,.159,.045)
        b.box(0,-.271,h-.076,.153,.811,.15,iron,.018,shadow)
        b.box(0,-.34,h+.074,.124,.582,.032,black,.012,iron)
        # Sixty-round drum with rolled edges, winding boss and face ribs.
        z=h+.232
        _turn(b,0,z,[(-.53,.036,black),(-.49,.043,shadow),(-.49,.096,iron),
              (-.481,.14,iron),(-.481,.157,black),(-.461,.157,shadow),
              (-.46,.15,black),(-.264,.15,iron),(-.264,.157,black),
              (-.247,.157,shadow),(-.247,.081,iron),(-.229,.075,black)],16)
        for i in range(8):
            a=tau*i/8
            b.rod((.05*cos(a),-.49,z+.05*sin(a)),
                  (.137*cos(a),-.484,z+.137*sin(a)),.009,shadow,5)
        for s in sides:
            x=s*.176
            b.rod((s*.06,-.554,h),(x,-.721,h+.036),.022,shadow,6)
            b.post(x,-.721,h-.13,.026,.193,'594434',7)
            b.rod((x,-.721,h-.064),(x,-.945,h+.048),.022,iron,6)
            b.box(x,-.94,h-.035,.082,.08,.171,black,.016,iron)
        b.post(0,.103,h+.05,.02,.406,shadow,7)
        _sight(b,0,.103,h+.456,.108)
        b.rod((0,.103,h+.423),(0,.529,h+.423),.012,iron,6)
        b.post(0,.529,h+.049,.011,.431,black,5)
        _turn(b,0,h,[(.101,.073,shadow),(.192,.073,iron),(.215,.053,shadow),
              (.608,.053,black),(.618,.065,iron),(.663,.065,shadow),
              (.68,.034,iron),(1.191,.023,black),(1.205,.031,shadow),
              (1.25,.031,iron),(1.25,.011,grey),(1.158,.011,bore)],10)
        for i in range(13):
            y=.229+i*.029
            _turn(b,0,h,[(y,.052,black),(y+.004,.061,iron),
                  (y+.016,.061,shadow),(y+.021,.052,iron)],9,False)


class jp25:
    @staticmethod
    def draw(b):
        h=1.26
        _foot(b,.47,.158)
        b.post(0,0,.206,.311,.398,grey,16,.781)
        b.post(0,0,.604,.274,.059,iron,16)
        b.post(0,0,.663,.306,.061,shadow,16)
        fork(b,h,.345,.452,grey)
        for s in sides:
            crew(b,s,.59,h,grey)
            x=s*.606
            b.rod((s*.345,0,h-.135),(x,.031,h+.153),.031,shadow,6)
            b.rod((x,-.344,h+.153),(x,.309,h+.153),.025,iron,7)
            _sight(b,x,-.287,h+.259,.121)
            b.post(x,.302,h+.153,.012,.137,iron,6)
        elevate(b,h,.345,.082)
        b.box(0,-.075,h-.137,.514,.736,.078,shadow,.034,grey)
        for s in sides:
            x=s*.135
            b.box(x,-.23,h-.084,.194,.958,.182,iron,.026,shadow)
            b.box(x,-.451,h+.098,.149,.462,.038,black,.011,iron)
            # Canted top-loading box with pressed ribs and feed collar.
            b.box(x,-.16,h+.096,.161,.247,.062,shadow,.014,grey)
            b.box(x,-.16,h+.158,.115,.199,.327,iron,.013,black,dy=.073)
            for i in (-.064,0,.064):
                b.box(x,-.16+i,h+.158,.127,.021,.311,shadow,dy=.07)
            b.rod((x,-.701,h),(x,-.772,h),.065,black,8)
            b.rod((x,.113,h-.069),(x,.769,h-.069),.034,shadow,8)
            _turn(b,x,h,[(.212,.081,iron),(.359,.081,grey),(.389,.064,shadow),
                  (.784,.064,iron),(.801,.045,shadow),(1.51,.026,iron),
                  (1.527,.045,black),(1.571,.045,shadow),(1.68,.072,iron),
                  (1.68,.061,grey),(1.569,.013,black),(1.45,.013,bore)],10)
            for i in range(11):
                y=.406+i*.033
                _turn(b,x,h,[(y,.062,iron),(y,.074,black),
                      (y+.014,.074,shadow),(y+.014,.062,iron)],9,False)
