"""Forward cabin launches on CGN-9. Local origin at the keel, bow +Y."""
from slip import *


def cabin_launch(x,y,z,green):
    start=len(base.v)
    # Half breadth, sheer rise. Hold the chock sections at +/-2.70.
    stations=[(-4.25,.82,.046),(-3.93,1.03,.032),(-2.7,1.17,0),
              (-1,1.27,0),(.75,1.26,.015),(1.94,1.13,.055),
              (2.7,.95,.11),(3.6,.52,.18),(4.25,.045,.26)]

    def section(scale,h,rake=0):
        half=[(b*scale,v-rake*(v/4.25)**5,h+r*max(0,(h-.36)/.94))
              for v,b,r in stations]
        return half+[(-u,v,w) for u,v,w in half[::-1]]

    def close(row,c,bottom=False):
        for i in range(len(stations)-1):
            face=[row[i],row[i+1],row[-i-2],row[-i-1]]
            add(face[::-1] if bottom else face,c)

    # The starboard boat has a nearly black topside above a pale stripe.
    keel,bilge,side=('1e403d','376b5d','21282c') if green else ('303e46','485962',ash)
    row=section(.11,0,1.23)
    close(row,keel,True)
    for scale,h,rake,c in [
        (.685,.36,.62,keel),(.89,.67,.27,bilge),(.91,.72,.23,black),
        (.93,.79,.20,'d8d5c3'),(.977,1.16,.05,side),(1,1.19,0,deck),
        (1,1.27,0,'262723'),(.987,1.30,.02,'b39772'),
        (.913,1.30,.14,'eee5cf'),(.906,1.24,.15,shade)]:
        rim=section(scale,h,rake)
        join(row,rim,c)
        row=rim
    close(row,'b5afa0')

    cream='f0e9d9'
    # Sloping sides and raked windshield, with a shallow overhanging cap.
    def coach(h):
        t=h-1.21
        return ring(0,-.205-.095*t,h,2.04-.35*t,3.69-.62*t,.23)

    loft([coach(1.21),coach(2.15)],cream)
    join(coach(2.15),coach(2.19),shade)
    loft([ring(0,-.30,2.19,1.90,3.34,.26),
          ring(0,-.30,2.26,1.84,3.28,.26),
          ring(0,-.30,2.30,1.53,2.97,.21)],'d8d2c4',cream)

    # Follow each wall's rake. A dark gasket and a reflected strip at
    # the upper edge separate the two lights even in a broadside view.
    def light(s,offset,width,end=False):
        def pane(w,h,k,level,gap,c):
            pts=[]
            for a,b,_ in ring(offset,level,0,w,h,k):
                t=b-1.21
                if end:
                    pts.append((-s*a,-.205-.095*t+s*(1.845-.31*t+gap),b))
                else:
                    pts.append((s*(1.02-.175*t+gap),s*a,b))
            add(pts,c)
        pane(width,.405,.079,1.775,.008,'625d53')
        pane(width-.076,.329,.054,1.775,.015,'182e39')
        pane(width-.195,.056,0,1.893,.021,'405961')

    for s in sides:
        for v in (-1.00,.27):
            light(s,s*v,.94)
        for u in (-.32,.32):
            light(s,u,.56,True)
        # Trim, roof grab bars and the two pairs of sling pads.
        rod((s*1.011,-1.79,1.35),(s*1.011,1.31,1.35),.028,'957752',4)
        for v in (-1.42,.82):
            post(s*.65,v,2.29,.029,.08,steel,4)
        rod((s*.65,-1.46,2.37),(s*.65,.86,2.37),.03,'b59667',5)
        for u,v,h in [(.72,-2.7,1.24),(.62,2.7,1.35)]:
            box(s*u,v,h-.015,.19,.29,.066,deck,top=steel)
            box(s*u,v,h+.051,.061,.14,.14,pale)

    # Sliding roof hatch, runners and foredeck mooring bit.
    box(0,.33,2.30,.81,.93,.033,shade,.07)
    box(0,.33,2.333,.74,.86,.051,'d8d1bf',.065,cream)
    for s in sides:
        add(ring(s*.387,-.62,2.306,.04,1.05),steel)
        add([(a,b,1.246+(-b-2.7)*.024)
                 for a,b,_ in ring(s*.4,-3.39,0,.043,.79)],shade)
    post(0,3.43,1.38,.083,.21,deck,6)
    rod((-.22,3.43,1.54),(.22,3.43,1.54),.041,steel,5)

    # Low coach roof. Keep the mounting pads and the bilge fixed.
    for i in range(start,len(base.v)):
        u,v,h=base.v[i]
        base.v[i]=(x+u,y+v,z+h-.17*max(0,h-1.55))
