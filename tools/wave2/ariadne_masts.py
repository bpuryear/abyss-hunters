"""Gun Leander. Forward scanner, tall DF pole and single bedstead aft."""
from slip import *
from amazon_masts import stay, guard


def plated(y,z,w,d,h):
    # The narrow top of the tower sets aft of the heel.
    def frame(k,lip=0):
        q=k/h
        return ring(0,y-.68*q,z+k,w+lip-1.66*q,d+lip-1.36*q,.53-.21*q)
    loft([frame(0),frame(h)],steel,deck)
    for k in (.08,h*.55,h-.19):
        loft([frame(k,.12),frame(k+.11,.12)],shade)
    aft=y-d/2
    for s in sides:
        x=s*.28
        stay((x,aft-.22,z),(x,aft-.22,z+h),.06,ash)
        for i in range(1,int(h/1.6)+1):
            a=z+i*1.6
            stay((x,aft-.22,a),(x,aft,a),.06)
    for i in range(1,int(h/.365)):
        a=z+i*.365
        stay((-.28,aft-.22,a),(.28,aft-.22,a),.048,ash)
    for i in range(2,int(h)):
        a=z+i
        path=[(-.42,aft,a),(-.42,aft-.63,a),(-.21,aft-.85,a),
              (.21,aft-.85,a),(.42,aft-.63,a),(.42,aft,a)]
        for p,q in zip(path,path[1:]):
            stay(p,q,.035)


def yard(y,z,w,fore):
    for s in sides:
        def p(k,h=0,d=0):
            return (s*w*k,y+d,z+h)
        for t in sides:
            def railpoint(k,low):
                return p(k,-2*(1-k/.84) if low else 0,t*.69*(1-k))
            for low in (True,False):
                stay(railpoint(.08,low),railpoint(.84,low),.108,steel)
            stay(railpoint(.84,False),p(1),.098,ash)
            for i in range(2,8):
                k=i/10
                stay(railpoint(k,True),railpoint(k,False),.058,ash)
                stay(railpoint(k,True),railpoint(k+.1,False),.05)
                if t>0:
                    stay(railpoint(k,False),p(k,0,-.69*(1-k)),.059)
        stay(p(.73,-.51),p(.94,-.51),.042)
        for k in (.73,.84,.94):
            stay(p(k),p(k,-.51),.038)
        stay(p(1,-1.21),p(1,1.17),.082,deck)
        for h in (-1.14,-.75,.38,.81):
            post(*p(1,h),.175,.18,shade,6,.78)
        post(*p(1,1.06),.103,.19,red if s<0 else '438778',5)
        if fore:
            # Signal halyards inside the ensign and the gun tubs.
            for k in (.47,.56,.65):
                stay(p(k,0,.69*(1-k)),p(.19+.18*k,-13.18,1.6),.028,deck)
            stay(p(.21),p(.61,1.73),.062,ash)
            stay(p(.61),p(.61,1.73),.075,steel)
            stay(p(.61,1.73),p(.61,3.68),.04)
        else:
            stay(p(.73),p(.73,2.51),.05)
            stay(p(.73),p(.31,-3.98,-1.72),.032)


def bedstead(y,z):
    post(0,y,z-.06,.74,.37,shade,10,.59)
    post(0,y,z+.31,.34,.93,deck)
    for s in sides:
        stay((s*.91,y,z),(0,y,z+1.14),.089)
    # AKE(1). Nine suspended feed bays and a finer mesh plane behind them.
    axis=V((.836,.549,0))
    normal=V((-.549,.836,0))
    def p(k,h,d=0):
        return V((0,y,z+1.19+h))+axis*k+normal*(d-.51)
    for h in (0,.69,1.44,2.19,2.88):
        stay(p(-5.04,h),p(5.04,h),.094,black)
    for i in range(37):
        x=-5.04+.28*i
        stay(p(x,0),p(x,2.88),.109 if i%4==0 else .047,deck)
        if i%4==0:
            for h in (0,2.88):
                stay(p(x,h),p(x,h,1.08),.074,black)
            stay(p(x,0,1.08),p(x,2.88,1.08),.079,black)
        if i%4==2:
            stay(p(x,.37,.92),p(x,2.51,.92),.068,shade)
            for h in (.69,2.19):
                stay(p(x-.37,h,.92),p(x+.37,h,.92),.082,deck)
                stay(p(x,h),p(x,h,.92),.086,black)
    for h in (0,1.44,2.88):
        stay(p(-5.04,h,1.08),p(5.04,h,1.08),.093,black)
    for s in sides:
        stay(p(0,0,.5),p(s*3.36,1.44),.135,deck)
        stay(p(1.43*s,2.88,.5),p(1.43*s,3.34,.5),.096,deck)
    rod(p(-1.84,3.32,.5),p(1.84,3.32,.5),.16,black,6)


def foretop(y,z):
    box(0,y,z-.86,2.53,2.95,.82,black,.39)
    box(0,y-.82,z-.1,3.09,5.44,.22,shade,.58,deck)
    guard(ring(0,y-.82,z+.12,3,5.29,.52))
    for s in sides:
        stay((s*.84,y-1.42,z-1.56),(s*.84,y-3.19,z-.08),.121,steel)
    # Short range scanner over the forward end of the platform.
    post(0,y+.34,z+.12,.62,1.37,steel,10,.73)
    post(0,y+.34,z+1.49,.54,.4,deck)
    mid=V((0,y+.34,z+2.23))
    axis=V((.92,-.392,0))
    rod(mid-3.59*axis,mid+3.59*axis,.34,pale,8)
    for s in sides:
        stay(mid-V((0,0,.76)),mid+1.69*s*axis,.125,ash)
        rod(mid+3.39*s*axis,mid+3.63*s*axis,.372,steel,8)
    # Separate slender after pole with two tiers of aerials and conical cap.
    a=y-2.88
    post(0,a,z+.12,.49,6.15,steel,10,.66)
    post(0,a,z+6.22,.249,4.15,ash,8,.58)
    for h in (1.41,3.68,5.49,7.1,8.84):
        post(0,a,z+h,.52 if h<6 else .29,.16,shade)
    for h,w in ((4.63,1.73),(8.41,3.28)):
        rod((-w,a,z+h),(w,a,z+h),.092,shade)
        for s in sides:
            stay((0,a,z+h-.86),(s*w*.84,a,z+h),.084,steel)
            post(s*w,a,z+h,.116,.73,ash,6)
            post(s*w,a,z+h+.71,.075,.68,deck,5)
    for s in sides:
        stay((s*1.38,a,z+.14),(0,a,z+4.06),.081)
        for i in range(1,7):
            x=s*.47*i
            stay((x,a-.55,z+8.41),(x,a+.55,z+8.41),.061,deck)
    post(0,a,z+10.12,.71,.18,deck,12)
    post(0,a,z+10.3,.7,2.74,pale,12,.056)


def nav(y,z):
    box(0,y+1.94,z,2.28,2.38,.18,shade,.37,deck)
    guard(ring(0,y+2.13,z+.18,2.17,1.93,.34))
    for s in sides:
        stay((s*.78,y+1.43,z-1.65),(s*.78,y+2.89,z),.101)
    post(0,y+2.46,z+.18,.32,1.39,ash)
    post(0,y+2.46,z+1.57,.41,.21,deck)
    box(0,y+2.46,z+1.78,3.68,.39,.32,pale)


def funnel(z):
    # Oval casing sweeps aft to the sooty, rounded wind deflector.
    def rim(h,r):
        a=-1-.15*min(8,h)
        return [(2.23*r*cos(i*tau/24),a+3.18*r*sin(i*tau/24),z+h) for i in range(24)]
    loft([rim(0,1.09),rim(1,1.02),rim(7.21,.94)],ash)
    for h in (1.02,4.82,6.97):
        r=1.052-.013*h
        loft([rim(h,r),rim(h+.11,r)],shade)
    loft([rim(7.2,.942),rim(8.88,.942),rim(8.96,1.03),rim(9.24,.965),
          rim(9.63,.76),rim(9.93,.49),rim(9.94,.41),rim(9.41,.38)],black,ink)
    for s in sides:
        for a in (-2.1,-.98):
            rod((s*2.32,a,z),(s*2.16,a-1,z+7.46),.11,steel,6)
        for i in range(7):
            h=1.42+i*.81
            x=s*(2.32-.0215*h)
            stay((x,-2.1-h*.13,z+h),(x,-.98-h*.13,z+h),.052)
            for a in (-2.1,-.98):
                stay((x,a-h*.13,z+h),(x-s*.53,a-h*.13,z+h),.064)
        # Steam pipes terminate just below the rounded cap.
        for a in (-2.1,-.98):
            post(s*2.16,a-1,z+7.41,.17,.22,deck,7)
            post(s*2.16,a-1,z+7.63,.147,.27,steel,7,.68)
        # Paired breather pipes on the forward shoulders of the casing.
        rod((s*1.24,1.83,z+.27),(s*1.24,.56,z+7.1),.18,steel,7)
        post(s*1.24,.56,z+7.07,.25,.186,shade,7)
        post(s*1.24,.56,z+7.25,.3,.133,ash,7,.61)
        for i in range(4):
            h=1.29+i*1.77
            stay((s*1.24,1.88-.186*h,z+h),(s*1.24,.99-.186*h,z+h),.074)
        for a in (-2.5,-1.42,-.34):
            box(s*2.34,a,z+.24,.29,.94,1.24,shade)
            for i in range(5):
                box(s*2.5,a,z+.34+.22*i,.12,.91,.071,steel)


def fittings(a):
    for s in sides:
        # Side lookouts, matching lamp platforms and their angled knees.
        for y,z,x in ((10.73,a+4.21,2.23),(-10.39,a+2.04,2.18)):
            box(s*x,y,z,1.63,1.76,.16,shade,.27,deck)
            for t in sides:
                stay((s*(x-.56),y+t*.47,z-1.13),(s*(x+.67),y+t*.47,z),.104,steel)
            guard(ring(s*x,y,z+.16,1.52,1.62,.23))
            post(s*x,y,z+.16,.29,.81,steel,7,.6)
            post(s*x,y,z+.95,.35,.18,shade,7)
            for t in sides:
                stay((s*x,y+t*.28,z+1.04),(s*x,y+t*.28,z+1.48),.084,ash)
            rod((s*(x-.29),y,z+1.42),(s*(x+.21),y,z+1.42),.32,steel,10)
            rod((s*(x+.2),y,z+1.42),(s*(x+.34),y,z+1.42),.34,deck,10)
            rod((s*(x+.33),y,z+1.42),(s*(x+.37),y,z+1.42),.26,pale,10)
        # Conductors down the flanks of the plated mast.
        for y in (9.6,9.89):
            stay((s*1.99,y,a),(s*1.2,y,a+12.24),.105,ash)
            for j in range(1,9):
                h=1.39*j
                stay((s*(2.17-.064*h),y,a+h),(s*(1.76-.064*h),y,a+h),.081)
        # Pulleys for the flag falls and a short bank of signal lamps.
        for k in (.47,.56,.65):
            rod((s*7.75*k-.07,10.49+.69*(1-k),a+13.14),
                (s*7.75*k+.07,10.49+.69*(1-k),a+13.14),.132,deck,6)
        for h in (9.3,10.43):
            box(s*1.76,10.6,a+h,1.06,1.1,.11,steel,.17,deck)
            stay((s*1.37,10.6,a+h-.55),(s*2.18,10.6,a+h),.073)
            for y in (10.31,10.89):
                post(s*2.01,y,a+h+.11,.14,.31,pale,6)
                post(s*2.01,y,a+h+.42,.167,.064,deck,6)
    # External funnel access ladder, carried aft on brackets.
    for s in sides:
        stay((s*.29,-4.57,a-2.55),(s*.29,-5.54,a+6.59),.064,ash)
        for i in range(8):
            y=-4.57-.115*i
            h=a-2.31+i*1.07
            stay((s*.29,y,h),(s*.29,y+.56,h),.053)
    for j in range(25):
        y=-4.59-.038*j
        h=a-2.36+.366*j
        stay((-.29,y,h),(.29,y,h),.045,steel)


def draw(z):
    funnel(z+2.55)
    a=z+5.1
    fittings(a)
    plated(-10,a,4.18,4.42,6.71)
    yard(-10.38,a+3.98,7.23,False)
    bedstead(-10.68,a+6.71)
    plated(11,a,4.11,4.26,13.04)
    nav(10.67,a+7.81)
    yard(10.49,a+13.18,7.75,True)
    foretop(10.32,a+13.04)
    # Paired signal lines from the outer yards to the bridge wings.
    for s in sides:
        for t in (.65,.79):
            stay((s*7.75*t,10.49+.69*(1-t),a+13.14),(s*3.72,15+t,a+.12),.034,steel)
        mid=(s*4.82,.12,a+7.82)
        stay((s*5.34,10.69,a+13.14),mid,.041,deck)
        stay(mid,(s*4.92,-10.14,a+3.98),.041,deck)
    pin=(-6.48,10.49,a+12.04)
    stay((-6.48,10.49,a+13.18),pin,.056)
    post(*pin,.103,.21,gold,6)
    tack=(-6.48,10.49,a+8.38)
    stay(pin,tack,.048,ash)
    stay(tack,(-2.9,12.09,a),.034)
    return pin
