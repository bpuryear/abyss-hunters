"""Escort light mounts in local metres, bores along +Y."""
from wartime_light import (_foot, _sight, _turn, black, bore, bronze, iron,
                           paint, rim, shadow)


def _wheel(b,x,y,z):
    # Open handwheel, crank pin and rotating grip.
    _sight(b,x,y,z,.146)
    b.rod((x,y-.031,z),(x,y+.141,z),.031,shadow,7)
    b.rod((x+.127,y,z),(x+.127,y-.092,z),.018,black,6)


class pomSingle:
    """Hand worked 2-pdr. Estimated stool and controls, short RHI mechanism."""
    @staticmethod
    def draw(b):
        h=1.35
        _foot(b,.48,.15)
        b.post(0,0,.198,.31,.56,paint,16,.66)
        b.post(0,0,.758,.228,.065,shadow,16)
        b.box(0,0,.823,.669,.406,.122,paint,.078,rim)
        for s in (-1,1):
            x=s*.232
            b.box(x,0,.945,.155,.342,.408,paint,.037,t=.81)
            b.rod((x,0,h),(s*.34,0,h),.137,shadow,12)
            b.rod((s*.34,0,h),(s*.36,0,h),.085,rim,10)
            b.rod((s*.36,0,h),(s*.384,0,h),.048,iron,6)
            b.rod((s*.265,0,.97),(s*.42,-.23,.945),.077,shadow,7)
            _wheel(b,s*.42,-.35,.945)

        b.limits.append(len(b.v))
        b.pivots.append((0,0,h))
        b.rod((-.245,0,h),(.245,0,h),.09,iron,12)
        b.box(0,-.311,h-.126,.273,1.23,.254,iron,.034,shadow)
        b.box(0,-.571,h+.128,.232,.64,.05,black,.022,iron)
        for x in (-.121,.121):
            b.rod((x,-.867,h+.069),(x,-.23,h+.069),.033,black,8)
        b.box(0,-.911,h-.09,.197,.108,.196,black,.017)
        # Jacket, filler neck, exposed chase and flared flash eliminator.
        _turn(b,0,h,[(.225,.131,iron),(.351,.131,paint),(.364,.114,iron),
                     (1.079,.114,shadow),(1.092,.127,rim),(1.14,.127,iron),
                     (1.14,.057,black),(1.392,.049,iron),(1.402,.067,black),
                     (1.68,.13,iron),(1.68,.113,shadow),(1.435,.023,bore)])
        b.post(0,.836,h+.101,.035,.083,iron)
        b.post(0,.836,h+.184,.046,.021,bronze)
        # Suspended box clear of both wheels and the yoke throughout pitch.
        b.box(.547,.455,h-.103,.755,.416,.271,shadow,.025,iron)
        b.box(.547,.455,h+.168,.777,.439,.032,paint,top=black)
        for x in (.205,.89):
            b.box(x,.455,h-.109,.035,.429,.274,iron)
        for y in (.259,.647):
            b.box(.478,y,h+.193,.91,.035,.067,paint)
        for i in range(14):
            x=.054+.063*i
            b.rod((x,.263,h+.231),(x,.535,h+.231),.028,bronze,6)
            b.rod((x,.535,h+.231),(x,.638,h+.231),.027,black,6,.29)
        b.box(.045,.424,h+.09,.203,.332,.183,iron,.024,shadow)
        # Offset ring and bead with a triangular brace.
        b.rod((-.1,-.136,h+.085),(-.43,-.136,h+.291),.036,shadow,6)
        b.rod((-.106,.209,h+.096),(-.43,-.136,h+.291),.025,iron,6)
        b.rod((-.43,-.147,h+.291),(-.43,.564,h+.291),.024,iron,6)
        b.post(-.43,.553,h+.291,.015,.189,black,6)
        b.post(-.43,-.136,h+.291,.023,.061,iron,6)
        _sight(b,-.43,-.136,h+.479,.14)


class ger37:
    """Dopp. L. C/30 after Unterrichtstafeln für Geschützkunde via NavWeaps."""
    @staticmethod
    def draw(b):
        h=1.50
        y=-.48
        _foot(b,.525,.083)
        # Rounded apron for three operators. The training bearing is well
        # forward of the trunnions. Keep the cross-level axis at neutral.
        outline=[(.915,-.04),(1.08,.118),(1.08,.477),(.989,.736),
                 (.746,1.03),(.446,1.206),(.171,1.269)]
        outline += [(-u,v) for u,v in reversed(outline)]
        b.loft([[(x,a,z) for x,a in outline] for z in (.131,.182)],shadow,iron)
        b.post(0,0,.168,.385,.511,shadow,12,.79)
        b.box(0,0,.679,.597,.52,.396,paint,.079,shadow)
        b.rod((-.85,.638,1.198),(.85,.638,1.198),.064,paint,10)
        for x,a in ((-.74,.259),(.74,.259),(0,.872)):
            b.post(x,a,.182,.081,.406,shadow,7,.64)
            b.box(x,a,.588,.301,.264,.059,iron,.079,black)
        for s in (-1,1):
            # Outboard controls, instrument case and reflector head.
            x=s*.75
            b.rod((s*.169,.149,.426),(x,.954,.542),.062,shadow,5)
            b.post(x,.954,.182,.072,.685,paint,7,.85)
            b.box(x,.988,.859,.237,.149,.241,shadow,.027,rim,dy=.05)
            b.box(x,.892,.925,.179,.08,.132,black,.014)
            _wheel(b,x,.824,.781)
            b.rod((s*.34,.157,.984),(x,.638,1.198),.038,shadow,6)
            b.rod((x,.507,1.198),(x,.786,1.198),.051,iron,8)
            b.post(x,.635,1.224,.024,.087,iron,6)
            b.box(x,.635,1.307,.11,.023,.086,'45616a',dy=.04)
            # Canted cheeks, shaft caps and gear cases.
            a=s*.391
            b.box(a,0,.309,.23,.411,.758,paint,.042,shadow,t=.87)
            b.box(a,-.066,1.067,.156,.674,.445,shadow,.022,paint,dy=-.314,t=.71)
            b.rod((a,y,h),(s*.489,y,h),.111,paint,10)
            b.rod((s*.489,y,h),(s*.512,y,h),.065,iron,8)
            b.rod((a,.05,.738),(s*.607,.05,.738),.174,shadow,10)
            b.rod((s*.607,.05,.738),(s*.634,.05,.738),.114,rim,8)

        b.limits.append(len(b.v))
        b.pivots.append((0,y,h))
        b.rod((-.409,y,h),(.409,y,h),.074,iron,10)
        for s in (-1,1):
            x=s*.20
            # Independent hand-loaded breeches and rear operating levers.
            b.box(x,-.834,h-.081,.201,.772,.259,shadow,.024,iron)
            b.box(x,-1.128,h-.015,.219,.19,.156,paint,.018,black)
            b.rod((x,-1.109,h-.021),(x+s*.128,-1.109,h-.162),.022,iron,6)
            b.rod((x+s*.128,-1.109,h-.162),(x+s*.128,-1.212,h-.162),.028,black,6)
            b.rod((x,-.966,h+.182),(x,-.421,h+.182),.038,black,7)
            for a in (-.913,-.549):
                b.box(x,a,h+.14,.122,.061,.085,paint)
            _turn(b,x,h+.053,[(-.546,.117,iron),(-.315,.117,paint),
                    (-.286,.078,shadow),(-.212,.078,iron),(-.209,.058,black),
                    (1.737,.032,shadow),(1.745,.035,iron),(1.831,.035,black),
                    (1.831,.019,rim),(1.746,.019,bore)],10)
            for d in (-1,1):
                u=x+d*.099
                b.rod((u,-.656,h+.097),(u,-.305,h+.097),.035,iron,7)
                b.rod((u,-.305,h+.097),(u,-.273,h+.097),.037,shadow,7)
