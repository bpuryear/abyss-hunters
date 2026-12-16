"""Agdlek Y386. Approximate Greenland service exterior with an imagined
line-handling vignette. Nominal 1987, +Y forward, metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='b4bebb'
sea='495f5d'
coal='202831'
signal='ee5228'
oat='e1bd83'
navy='263957'


def linesman(y,h):
    # Cold-weather bibs, sea boots and a flotation collar.
    def p(x,b,z):
        return (x,y+b,h+z)
    for s in sides:
        x=3.21+s*.145
        b=s*.245
        box(*p(x,b,0),.345,.159,.138,coal,.034)
        rod(p(x-.045,b,.1),p(x,b,.38),.098,coal,7,1.09)
        rod(p(x,b,.35),p(x+.046,b,.53),.105,navy,7)
        rod(p(x+.046,b,.485),p(3.115,s*.11,.895),.115,navy,7,1.14)
        rod(p(x,b,.34),p(x+.014,b,.39),.11,gold,7)
    box(*p(3.14,0,.789),.323,.434,.344,navy,.075,dy=0,t=.93)
    rod(p(3.14,0,.958),p(3.28,0,1.376),.203,signal,8,1.27)
    rod(p(3.23,0,1.21),p(3.25,0,1.26),.245,white,8)
    rod(p(3.265,0,1.33),p(3.315,0,1.452),.253,gold,8,.76)
    oval(*p(3.37,0,1.546),.131,.115,.152,'b07555',7)
    post(*p(3.35,0,1.565),.143,.092,navy,8)
    post(*p(3.35,0,1.657),.139,.066,navy,8,.52)
    box(*p(3.481,0,1.515),.068,.193,.058,ink,.02)
    # Straightening the two tails of a bridle together. Their top ends
    # follow the mitts throughout the shoulder arc.
    for s,label in zip(sides,['After sleeve','Forward sleeve']):
        pivot=p(3.31,s*.198,1.365)
        with moving(label,pivot,'y',-44,4):
            elbow=p(3.59,s*.28,1.135)
            wrist=p(3.91,s*.21,1.11)
            rod(pivot,elbow,.106,signal,7,.91)
            rod(elbow,wrist,.093,signal,7,.82)
            rod(p(3.69,s*.258,1.13),p(3.74,s*.247,1.126),.096,white,7)
            rod(p(3.85,s*.22,1.115),p(3.934,s*.21,1.112),.081,coal,7)
            # Curl the mitten around an open channel for the sliding rope.
            def mitt(i):
                a=i*tau/12
                return p(4.04+.093*cos(a),s*.21+.067*sin(a),1.07-.038*cos(a))
            for i in range(12):
                rod(mitt(i),mitt(i+1),.038,gold,5)
    with moving('Cork fender',p(4.18,0,-.8),'tz',.59,4):
        for s in sides:
            post(4.07,y+.21*s,h+.86,.019,.39,oat,6)
            post(4.07,y+.21*s,h+1.235,.032,.044,rust,6)
            rod(p(4.07,.21*s,.86),p(4.22,.315*s,-.625),.022,oat,5)
        # Horizontal cylinder with a reinforced dark band at each end.
        for l,r,c,a,b in [(-.508,-.397,coal,.145,.26),(-.397,-.319,steel,.26,.26),
                          (-.319,.319,orange,.26,.26),(.319,.397,steel,.26,.26),
                          (.397,.508,coal,.26,.145)]:
            rod(p(4.22,l,-.82),p(4.22,r,-.82),a,c,12,b/a)


def markings(point):
    letters=['08 24 48/24 20','07 18 38 47 45 34 14/34 43 41 30 10 01',
             '14 05 07 18 38 47 45 34 14 03 01 10 30 41 43 34',
             '47 38 18 07 01 10 30 41 43 34 04']
    for i,glyph in enumerate(letters):
        for stroke in glyph.split('/'):
            row=[V(((i-1.5)*6.4+int(x)-2,int(z)-4)) for x,z in stroke.split()]
            for a,b in zip(row,row[1:]):
                d=(b-a).normalized()*.46
                u=V((-d.y,d.x))
                add([point(*v) for v in (a-d-u,b+d-u,b+d+u,a-d+u)],ink)


def ensign(y,h):
    post(0,y,h,.042,2.68,pale,6)
    # Splitflag, stitched from alternating panels along its folds.
    with moving('Danish ensign',(0,y,h+2.1),'z',-19,3):
        def p(t,z):
            return (-1.46*t,y+.69*t+.084*sin(t*10),h+1.63+.95*z-.23*t)
        for a,b in zip([0,.238,.319,.51],[.238,.319,.51,.662]):
            for c,d in [(0,.429),(.429,.571),(.571,1)]:
                for s in sides:
                    add([p(a,c),p(b,c),p(b,d),p(a,d)][::s],white if a==.238 or c==.429 else 'bb1935')
        for z in (0,1):
            for s in sides:
                add([p(.662,z),p(1,z),p(.662,.5)][::s],'bb1935')


def hull():
    prev=None
    for y,b,m,h in [
        (-15.7,1.82,1.06,1.8),(-15.2,2.66,2,1.8),(-14,3.18,2.66,1.8),
        (-11,3.65,3.32,1.8),(-8,3.85,3.74,1.8),(-6,3.85,3.84,1.8),
        (-4,3.85,3.85,1.8),(0,3.85,3.85,2.38),(3,3.85,3.8,2.54),
        (6,3.8,3.59,2.72),(8,3.54,3.21,2.91),(11.5,2.72,2.16,3.39),
        (13.3,1.91,1.31,3.68),(14.8,.84,.54,3.98),(15.7,.06,.03,4.18)]:
        a=max(0,-y/15.7)**7
        r=max(0,y/15.7)**5
        u=y-r*2.03+a*.62
        d=2.88-a*2.22-r*1.7
        half=[(b,y,h),(b,y,h-.12),(m,u,.4),(m*.99,u,.22),
              (m*.972,u,-.28),(m*.91,u+a,-d*.56),
              (m*.72,u+1.7*a-r,-d*.85),(m*.4,u+2*a-r,-d)]
        row=half+[(-x,l,z) for x,l,z in half[::-1]]
        if prev:
            cols=[pale,'9fadaf',shade,coal,'ac4c38',red,'74363a']
            join(prev,row,[sea]+cols+['673234']+cols[::-1])
            for s in sides:
                x,l,z=prev[0]
                if y!=-6 or s<0:rail((s*x,l,z),(s*b,y,h),.86)
                rod((s*x,l,z-.12),(s*b,y,h-.12),.087,coal,5)
                def point(t,v,e=.026):
                    a=V(prev[1]).lerp(V(row[1]),t)
                    c=V(prev[2]).lerp(V(row[2]),t)
                    x,l,z=a.lerp(c,v)
                    return (s*(x+e),l,z)
                def patch(t,v,w,d,c,e=.026):
                    add([point(i,j,e) for i,j in [(t,v),(t,v+d),(t+w,v+d),(t+w,v)]][::s],c)
                if y in (-14,-11,-8,-4,0,3,6,8,14.8):
                    t=random.uniform(.22,.74)
                    patch(t,.092,.152/(y-l),.038,deck)
                    if random.random()<.62:
                        depth=random.uniform(.11,.39)
                        width=.072/(y-l)
                        add([point(t+u*width,.13+v*depth,.032)
                             for u,v in [(0,0),(.24,1),(.69,.45),(1,0)]][::s],
                            random.choice(['92897c','8e9692','a38d7c']))
                if y==11.5:
                    markings(lambda x,z:point(.5+s*x*.033,.456-z*.051,.092))
                if y==13.3:
                    patch(.32,.21,.36,.19,steel,.07)
                    patch(.36,.23,.29,.15,ink,.094)
                    patch(.42,.4,.043,.29,rust,.06)
        else:
            add(row[::-1],steel)
            rail((-b,y,h),(b,y,h),.86)
        prev=row
    add(row,steel)


def cabin():
    box(0,.08,1.8,5.32,11.2,2.89,mist,.54)
    box(0,.08,4.69,5.79,11.62,.19,pale,.48,sea)
    box(0,2.48,4.88,5.46,4.91,1.04,mist,.78)
    box(0,2.48,5.92,5.46,4.91,1.03,'1e3a49',.78,dy=.22,t=1.07)
    box(0,2.7,6.95,6.18,5.63,.19,pale,.88,sea)
    for i in range(-2,3):
        x=.78*i
        box(x,5.23,6.62,.64,.095,.19,'476a75',dy=.07)
    for i in range(6):
        x=.78*(i-2.5)
        rod((x,4.95,5.9),(x*1.07,5.36,6.97),.058,mist,5)
    for s in sides:
        for j in range(5):
            y=.8+j*.84
            rod((2.73*s,y,5.91),(2.93*s,2.7+(y-2.48)*1.07,6.97),.062,pale,5)
        rod((2.34*s,4.55,5.92),(2.51*s,4.93,6.97),.057,pale)
        rail((s*2.85,-5.19,4.88),(s*2.85,.49,4.88))
        for y in [-4.27,-2.97,-.25,1.26,2.77,4.28]:
            rod((s*2.65,y,3.92),(s*2.714,y,3.92),.244,shade,10)
            rod((s*2.714,y,3.92),(s*2.74,y,3.92),.187,glass,10)
        box(s*2.69,-1.58,2.42,.108,.976,2.02,shade)
        box(s*2.75,-1.58,2.52,.061,.84,1.82,pale)
        box(s*2.8,-1.58,3.68,.049,.5,.46,glass)
        box(s*2.81,-1.83,3.31,.06,.27,.075,coal)
        for j in range(16):
            def p(i):
                return (s*2.97,-.75+.332*cos(i*pi/8),5.55+.332*sin(i*pi/8))
            rod(p(j),p(j+1),.081,white if j%4==0 else signal,4)
        rod((s*1.04,-3.79,5.39),(s*2.66,-3.79,5.39),.451,white,10)
        for i in [1.35,2.33]:
            rod((s*i,-3.79,5.39),(s*(i+.08),-3.79,5.39),.47,steel,10)
            box(s*i,-3.79,4.88,.1,.94,.26,shade)
    for x in (-1.72,-.83,.06,.95,1.84):
        rod((x,5.67,4.03),(x,5.743,4.03),.231,shade,10)
        rod((x,5.743,4.03),(x,5.767,4.03),.177,glass,10)
    for x in (-1.51,1.51):
        rod((x,5.7,2.71),(x,5.99,4.7),.047,steel)
    for i in range(4):
        box(0,5.76,2.93+i*.169,1.64,.125,.085,steel)
    for i in range(5):
        x=(i-2)*.78
        rod((x-.21,5.04,5.92),(x+.15,5.34,6.74),.024,coal,4)
    box(0,-1.54,4.88,2.11,2.19,2.61,steel,.33,dy=-.42,t=.84)
    box(0,-1.96,7.49,1.8,1.86,.61,coal,.29,dy=-.08)
    for s in sides:
        post(s*.39,-2.15,8.1,.279,.22,ink,10)
    for x in (-1.84,-1.28):
        rod((x,-6.65,1.81),(x,-5.66,5.69),.046,pale)
    for i in range(10):
        box(-1.56,-6.57+.077*i,2.09+.297*i,.59,.186,.054,shade)


def spars():
    post(0,1.36,7.14,.257,6.54,steel,8,.51)
    for s in sides:
        rod((s*1.32,.51,7.14),(0,1.36,11.45),.092,mist)
        rod((0,1.36,8.62),(s*2.14,1.36,9.66),.052,steel,4)
        rod((0,1.36,9.66),(s*2.29,1.36,9.66),.084,mist)
        rod((s*2.17,1.36,9.66),(s*2.66,-2,4.99),.022,oat,3)
        post(s*2.13,1.36,9.66,.042,1.01,pale,4)
    post(0,1.36,11.29,.571,.97,mist,12,1.21)
    post(0,1.36,12.26,.722,.085,coal,12)
    post(0,1.36,12.35,.628,.013,deck,12)
    post(0,1.36,13.68,.058,1.57,coal,5)


def working_decks():
    for s in sides:
        for x,y,z in [(2.63,-12.59,1.8),(1.8,10,3.14)]:
            box(s*x,y,z-.1,.67,1.16,.25,steel,.09)
            for a in (-.29,.29):
                post(s*x,y+a,z+.15,.128,.36,coal,6)
                post(s*x,y+a,z+.51,.172,.074,shade,6)
        for i in range(3):
            circle(s*1.69,-13.51,1.82,.18+.072*i,.062,oat)
    box(0,8.37,2.73,2.21,2.75,.52,steel,.22,mist)
    for j in range(6):
        box(j*.36-.9,8.37,3.25,.071,2.28,.079,pale)
    post(0,12.66,3.45,.51,.3,shade,10)
    post(0,12.66,3.75,.36,.51,coal,10)
    post(0,12.66,4.26,.47,.093,mist,10)
    # A canvas-covered dinghy lashed across its two timber cradles.
    for y in (-11.04,-8.22):
        box(-.76,y,1.8,2.54,.24,.53,rust)
    box(-.76,-9.52,2.07,1.33,3.98,.67,mist,.54,t=1.38)
    box(-.76,-9.52,2.74,1.94,5.56,.17,coal,.79)
    box(-.76,-9.52,2.91,1.84,5.49,.37,'ba6237',.75,t=.78)
    for y in (-11.04,-8.22):
        for s in sides:
            rod((-.76+1.22*s,y,2.3),(-.76+.712*s,y,3.31),.036,oat)
        rod((-1.47,y,3.31),(-.05,y,3.31),.036,oat)


begin('agdlek',31.4)
hull()
cabin()
spars()
working_decks()
linesman(-7,1.8)
ensign(-14.88,1.8)
bake(base,1.4)
finish((3.79,-7,2.22))
