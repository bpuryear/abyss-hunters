"""AO-59 game studies, +Y along the bore, metres. Type references only.
https://www.navweaps.com/Weapons/WNUS_3-50_mk10-22_22-0_pic.jpg
OP 1112 p100 dry Mk 22 Mod 0, with auxiliary fit listed. Details compared to
https://www.navweaps.com/Weapons/WNUS_3-50_mk10-22_Lexington_pic.jpg
https://www.navweaps.com/Weapons/WNUS_2cm-70_mk234_sketch.jpg
US twin with Mk 14 gyro sight (NavWeaps tentatively calls it Mk 24).
Single gun detail photo K-16469, not evidence of twins on the oiler:
https://www.navweaps.com/Weapons/WNUS_2cm-70_mk234_Iowa_pic.jpg
Exact mods, twin dimensions, colours and minor fittings conjectural.
"""
from math import cos, sin, tau
from wartime_light import _foot, _turn, iron, shadow, black, bronze, bore, rim
from subguns import wheel, grey, wash
from pacguns import elevate, sides


class three:
    @staticmethod
    def draw(b):
        # OP 1112 profile: 60.25" axis, 113.65" forward, 46" aft.
        h=1.53035
        _foot(b,.605,.17)
        b.post(0,0,.218,.382,.603,shadow,16,.74)
        b.post(0,0,.821,.322,.074,iron,14)
        b.box(0,0,.895,.706,.44,.082,grey,.07,shadow)
        for s in sides:
            # Side platforms below the two geared control stations.
            x=.659*s
            b.box(x,-.172,.277,.432,.896,.052,shadow,.078,iron)
            b.rod((s*.236,0,.63),(x,-.466,.297),.045,grey,5)
            b.rod((s*.236,0,.63),(x,.177,.297),.045,grey,5)
            b.box(.295*s,0,.97,.137,.396,.56,grey,.026,t=.78)
            b.rod((.254*s,0,h),(.388*s,0,h),.126,shadow,12)
            b.rod((.388*s,0,h),(.412*s,0,h),.082,iron,10)
            b.rod((.412*s,0,h),(.43*s,0,h),.041,bronze,6)
            b.rod((.25*s,.03,1.15),(x,-.092,1.01),.075,iron,8)
            b.box(x,-.134,.907,.205,.22,.221,grey,.035,wash)
            wheel(b,x,-.335,1.02)
            # Sight arms and rubber eyecups.
            b.rod((s*.318,.088,1.32),(x,.154,1.643),.044,grey,6)
            b.rod((x,-.134,1.109),(x,-.219,1.64),.028,shadow,6)
            _turn(b,x,1.651,[(-.434,.054,black),(-.391,.041,black),
                  (-.368,.041,bronze),(-.344,.062,shadow),(.175,.062,grey),
                  (.192,.077,iron),(.235,.077,shadow),(.235,.061,rim),
                  (.217,.06,'223b46')],9)
        elevate(b,h,.295,.088)
        # Long tapered chase and jacket with the stepped muzzle left open.
        _turn(b,0,h,[(-.796,.136,iron),(-.564,.136,shadow),(-.55,.16,black),
              (.373,.16,grey),(.378,.17,shadow),(.435,.17,iron),(.449,.121,black),
              (.735,.121,shadow),(.76,.092,grey),(1.655,.085,grey),
              (1.67,.074,iron),(2.808,.063,shadow),(2.82,.069,iron),
              (2.887,.069,grey),(2.887,.0381,wash),(2.644,.0381,bore)],16)
        # Sliding block, loading tray and asymmetric operating lever.
        b.box(0,-.952,h-.166,.327,.432,.331,shadow,.028,grey)
        b.box(0,-1.17,h-.12,.207,.026,.242,iron,.011,wash)
        b.box(0,-1.221,h-.135,.211,.12,.029,grey)
        b.rod((.158,-.89,h),(.216,-.89,h),.075,iron,10)
        b.rod((.211,-.89,h),(.211,-1.112,h-.133),.021,grey,6)
        b.rod((.211,-1.112,h-.133),(.211,-1.137,h-.235),.024,black,6)
        # Brakes and the exposed elevating arc under the cradle.
        for s in sides:
            x=.108*s
            _turn(b,x,h-.147,[(-.852,.044,iron),(-.789,.044,iron),
                  (-.785,.066,black),(.501,.066,shadow),(.529,.057,grey),
                  (.529,.032,iron)],9)
        for i in range(10):
            a=-1.19+i*.207
            row=[(x,.484*sin(a),h-.484*cos(a)) for x in (-.063,.063)]
            row.extend((x,.414*sin(a),h-.414*cos(a)) for x in (.063,-.063))
            row.reverse()
            if i:
                b.join(last,row,[iron,black,iron,shadow])
            else:
                b.add(row[::-1],iron)
            last=row
        b.add(row,iron)
        for a in (-1.19,-.26,.673):
            b.rod((0,0,h),(0,.458*sin(a),h-.458*cos(a)),.041,shadow,6)


class twentyTwin:
    @staticmethod
    def draw(b):
        h=1.46
        # Open three-legged stand. Training bearing below the carriage.
        b.post(0,0,0,.38,.051,shadow,16)
        b.limits.append(len(b.v))
        for i in range(3):
            a=i*tau/3
            x,y=sin(a),cos(a)
            b.post(.30*x,.30*y,.051,.050,.069,iron,6)
            b.rod((x*.29,y*.29,.094),(x*.091,y*.091,.946),.058,grey,6)
        b.post(0,0,.051,.327,.023,grey,16)
        b.post(0,0,.924,.169,.076,iron,12)
        b.post(0,0,1,.149,.089,grey,12)
        b.box(0,0,1.089,.832,.192,.068,shadow,.032,grey)
        for s in sides:
            x=s*.38
            b.box(x,0,1.157,.07,.176,.308,grey,.014,t=.84)
            b.rod((x,0,h),(.437*s,0,h),.076,shadow,10)
            b.rod((.437*s,0,h),(.45*s,0,h),.048,iron,8)
            # Split shield, with stiffeners running to the carriage arms.
            b.rod((x,0,1.136),(s*.46,.55,1.103),.037,shadow,6)
            b.rod((x,0,1.368),(s*.46,.55,1.103),.023,iron,5)
            b.box(.473*s,.55,.887,.317,.029,.815,grey,dy=-.048)
            for z in (.942,1.638):
                b.rod((.46*s,.516,1.103),(.572*s,.536-.059*(z-.887),z),.017,shadow,5)
        b.box(0,.55,.888,.681,.029,.094,grey)
        elevate(b,h,.38,.044)
        for s in sides:
            x=s*.177
            b.box(x,-.203,h-.069,.135,.735,.143,iron,.018,shadow)
            b.box(x,-.253,h+.074,.114,.46,.029,black)
            _turn(b,x,h,[(.144,.069,iron),(.241,.069,shadow),(.26,.05,iron),
                  (.696,.05,black),(.703,.062,iron),(.739,.062,shadow),
                  (.75,.031,iron),(1.27,.024,black),(1.284,.031,shadow),
                  (1.33,.031,iron),(1.33,.011,wash),(1.256,.011,bore)],9)
            for i in range(8):
                y=.277+i*.051
                _turn(b,x,h,[(y,.049,black),(y+.007,.06,grey),
                      (y+.024,.06,iron),(y+.029,.049,shadow)],7,False)
            # Handed drums. Pale recognition band on the port drum.
            z=h+.224
            _turn(b,x,z,[(-.37,.041,black),(-.35,.058,iron),(-.35,.138,shadow),
                  (-.342,.157,black),(-.325,.157,iron),(-.321,.15,black),
                  (-.265,.15,iron),(-.208,.15,'d3c9a9' if s<0 else iron),
                  (-.147,.15,iron),(-.14,.157,black),(-.122,.157,shadow),
                  (-.119,.084,iron)],12)
            for i in range(5):
                a=i*tau/5
                b.rod((x+.052*cos(a),-.35,z+.052*sin(a)),
                      (x+.132*cos(a),-.35,z+.132*sin(a)),.01,iron,4)
            b.rod((x,-.484,h),(x,-.721,h+.042),.023,shadow,6)
            b.post(x,-.721,h-.137,.023,.193,'574336',6)
            b.rod((x,-.716,h),(x,-.928,h+.051),.019,iron,5)
            # Curled padded shoulder hooks.
            for i in range(5):
                a=.91*i
                p=(x,-.93+.117*cos(a),h-.064+.117*sin(a))
                if i:b.rod(prev,p,.026,black,5)
                prev=p
        b.box(0,-.546,h-.036,.415,.073,.071,shadow)
        b.rod((0,-.528,h),(0,-.648,h+.225),.034,grey,6)
        b.box(0,-.658,h+.208,.225,.194,.14,shadow,.026,grey)
        b.box(0,-.715,h+.343,.148,.016,.099,'486e72',dy=.042)
        b.box(0,-.764,h+.226,.161,.027,.084,black,.01)
