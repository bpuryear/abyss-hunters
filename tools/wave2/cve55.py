"""CVE-55, Astoria, 15 August 1944 (NavSource 0305516 through 16c).
Open stern mounting and perforated girder from 80-G-245594. Light battery
grouping, directors and beam mounting positions interpreted from silhouettes.
"""
from slip import *
from cvbofors import ready, shield

low='303f4b'
blue='586e80'
mist='91a1a8'
rim='b3bdba'
dark='202c38'
pin=(13.8,14,34.0)


def girder(y):
    # Pierced web with flanges. Match each octagonal hole to a rectangular cell.
    z=11.46
    for h in (-.84,.76):
        box(0,y,z+h,18,.64,.14,blue,top=mist)
    for j in range(-7,8):
        x=j*1.2
        def contour(d,hole):
            a=.31 if abs(j)<6 else .215
            return [(x+(a*cos(t) if hole else .6*round(cos(t))),
                     y+d,z+(a*sin(t) if hole else .8*round(sin(t))))
                    for t in (i*pi/4 for i in range(8))]
        for s in sides:
            join(contour(s*.085,False)[::-s],contour(s*.085,True)[::-s],mist)
        join(contour(-.085,True),contour(.085,True),low)
        if j%3==1:
            box(x-.6,y,10.68,.093,.52,1.56,blue)
    for s in sides:
        box(s*9,y,10.65,.13,.46,1.61,blue)
        box(s*4.4,y,6.77,.48,.61,3.96,blue)
        rod((s*4.4,y,9),(s*8.9,y,10.69),.18,shade,4)
        rod((s*4.4,y,6.88),(s*4.4,y-copysign(4,y),12.28),.18,blue,4)


def tub(x,y,z,r,angle,c):
    # Turned splinter shield, lip, foot and external stiffeners. Open inboard.
    def arc(radius,h):
        return [(x+radius*cos(t),y+radius*sin(t),z+h)
                for t in (angle+i*pi/13 for i in range(-9,10))]
    post(x,y,z-.42,r+.08,.38,c,26,1)
    post(x,y,z-.04,r,.04,deck,26)
    profile=[(r,.0),(r,.52),(r+.04,.52),(r+.04,.59),(r,.59),
             (r,1.137),(r+.012,1.137),(r+.012,1.17),(r-shield,1.17),(r-shield,0)]
    sections=[arc(*p) for p in profile]
    for i in range(1,len(sections)):
        for j in range(18):
            a,b=sections[i-1],sections[i]
            add([a[j],a[j+1],b[j+1],b[j]],mist if i==8 else blue if i in (3,9) else c)
    for j in (0,18):
        add([a[j] for a in sections][::1 if j==0 else -1],mist)
    for u,v,h in arc(r+.023,-.39)[::3]:
        post(u,v,h,.068,1.53,shade,4)


def stern():
    girder(-70.9)
    girder(70.9)
    tub(0,-76.5,6.98,3.27,-pi/2,blue)
    box(0,-72.65,6.74,6.48,3.44,.222,blue,top=deck)
    # Aft bulkhead and lockers below girder.
    box(0,-69.2,6.79,9,3.33,3.94,low,.19)
    for s in sides:
        x=s*2.4
        box(x,-70.88,6.83,1.1,.13,2.19,mist,.04)
        box(x,-70.96,8.17,.58,.06,.46,ink)
        rod((s*1.97,-76,5.42),(s*1.97,-79,6.63),.19,low,4)
        rail((s*3.16,-74.88,6.98),(s*3.16,-71,6.98))
        box(s*2.73,-72.16,6.98,.76,1.45,.89,blue,.08,mist)
        for i in range(3):
            box(s*2.73,-72.66+i*.48,7.87,.81,.44,.061,rim)


def beam_mount(s,y):
    # Companionway from the higher gallery to the gun deck.
    sign=copysign(1,y)
    for j in range(10):
        box(s*12.62,sign*(53.21+j*.4),11.327-j*.132,1.59,.429,.145,blue,top=mist)
    for d in sides:
        a=s*(12.62+d*.75)
        rod((a,sign*53,11.32),(a,sign*57.12,10),.125,shade,4)
        rod((a,sign*53,12.41),(a,sign*57.12,11.09),.05,ash,4)
        for j in range(3):
            post(a,sign*(53+j*2),11.31-j*.64,.05,1.11,ash,4)
    x=s*14.3
    c=mist if y>0 else low
    box(s*10.48,y,9.67,7.86,6.21,.56,c,.39,deck)
    tub(x,y,10.25,2.42,pi if s<0 else 0,c)
    ready(base,x,y,10.25,2.42,pi if s<0 else 0,26)
    for d in sides:
        k=y+d*2.16
        rod((s*6.52,k,6.82),(s*13.9,k,9.74),.31,c,4)
        box(s*10.34,k,9.32,7.28,.29,.39,c)
        box(s*11.83,k,10.22,.57,1.27,.98,blue,.034,mist)
        box(s*10.8,k,10.22,.93,1.27,2.17,c,.063)
        for i in range(4):
            box(s*11.83,k-.45+i*.3,11.2,.59,.262,.066,ash)
    # Sight on a pedestal just inside the shield's opening.
    a=s*11.45
    post(a,y,10.23,.23,1.06,blue)
    box(a,y,11.29,.61,.71,.37,shade,.053,mist)
    for d in sides:
        rod((a-s*.25,y+d*.18,11.7),(a+s*.42,y+d*.18,11.79),.102,low,6)
        rod((a+s*.42,y+d*.18,11.79),(a+s*.44,y+d*.18,11.79),.072,glass,6)
    rail((s*8.13,y+sign*3,10.23),(s*13.8,y+sign*3,10.23))
    rail((s*8.13,y-sign*3,10.23),(s*11.81,y-sign*3,10.23))
    return ('pair',x,y,10.25,s,0)


def light_battery(s,y):
    x=s*14.28
    z=11.61
    c=low if y<0 else blue
    box(s*13.01,y,z-.53,4.91,11.68,.53,c,.77,deck)
    box(s*12.61,y,z-.45,1.68,12.2,.398,c)
    box(s*15.36,y,z,.16,10.11,.94,c,top=mist)
    for d in sides:
        box(s*13.59,y+d*5.71,z,2.22,.17,.94,c,top=mist)
        rod((s*14.65,y+d*5.71,z+.46),(s*15.36,y+d*5.01,z+.46),.51,c,4)
    # Lashed life floats across the outside of each gallery.
    for d in sides:
        k=y+d*2.48
        def frame(w,h,a):
            return [(s*a,k+u,z+.23+v) for u,v,_ in ring(0,0,0,w,h,.33)][::s]
        contours=[frame(*row) for row in [(3.48,1.31,15.42),(3.57,1.45,15.62),
                    (3.44,1.34,15.84),(3.02,.88,15.84),(2.91,.76,15.51)]]
        for a,b in zip(contours,contours[1:]):
            join(a,b,mist)
        add(contours[-1],shade)
        for i in range(-3,4):
            box(s*15.58,k+i*.36,z-.136,.07,.091,.74,blue)
        for i in sides:
            box(s*15.86,k+i*1.01,z-.45,.079,.111,1.33,low)
    for j in range(-2,3):
        k=y+j*2.48
        rod((s*8.5,k,6.78),(s*15.18,k,z-.42),.16,blue,4)
        box(s*15.46,k,z-.47,.11,.11,1.45,mist)
        if j%2:
            box(s*14.84,k,z,.77,1.32,1,blue,top=mist)
            for i in range(4):
                post(s*14.83,k-.45+i*.3,z+1,.116,.15,low,6)
            continue
        # Single shielded Oerlikon with drum and shoulder rests.
        post(x,k,z,.39,.16,low)
        post(x,k,z+.16,.24,1.16,shade,6,.56)
        for d in sides:
            box(x+s*.29,k+d*.337,z+.81,.084,.54,.91,mist,top=rim)
            rod((x,k,z+1.38),(x-s*.87,k+d*.15,z+1.13),.05,low,4)
        rod((x-s*.51,k,z+1.25),(x+s*.53,k,z+1.53),.121,black,6)
        rod((x+s*.52,k,z+1.53),(x+s*1.94,k,z+1.91),.051,ink,5)
        rod((x-s*.19,k-.126,z+1.59),(x-s*.19,k+.126,z+1.59),.205,deck,8)


def uptake(s,y):
    # Outboard trunk turns up clear of the gallery. Blackened rolled mouth.
    x=s*14.42
    rod((s*8,y+1,8.23),(x,y,10.82),.91,blue,12)
    def section(r,z):
        return [(x+r*cos(i*pi/8),y+r*sin(i*pi/8),z) for i in range(16)]
    loft([section(.96,10.02),section(.96,12.11)],blue)
    for a,b,c in [((.97,12.1),(.97,13.87),dark),((.97,13.87),(1.025,13.98),shade),
                  ((1.025,13.98),(.827,13.98),blue),((.827,13.98),(.827,12.12),ink)]:
        join(section(*a),section(*b),c)
    add(section(.828,12.12),ink)
    for d in sides:
        post(x,y+d*.991,10.17,.079,3.94,mist)


def island():
    x=13.8
    box(13.28,25,10.96,5.93,14.51,2.44,low,.64,deck)
    box(12.64,34,11.24,1.77,4.55,.34,shade,top=deck)
    rail((13.44,32.17,11.58),(13.44,35.95,11.58))
    for y in range(19,33,3):
        rod((8.5,y,6.78),(15.96,y,11.07),.26,blue,4)
        rod((8.5,y,11.91),(15.96,y,11.07),.16,shade,4)
    box(x,25.4,13.4,4.09,10.72,4.56,mist,.49)
    box(x,25.4,13.4,4.12,10.77,.39,low,.49)
    box(x,24.38,17.91,5.47,14.84,.41,shade,1,deck)
    for s in sides:
        a=x+s*2.055
        box(a,26.88,15.56,.29,7.03,.14,blue,top=ash)
        for y in (21,24,26,28,30):
            rod((a,y,16.63),(a+s*.06,y,16.63),.162,dark,8)
            rod((a,y,17.05),(a+s*.56,y,18.01),.073,blue,4)
        box(a,22.3,13.43,.15,1,2.01,shade)
        box(a+s*.08,22.3,14.67,.05,.56,.51,ink)
        box(x+s*2.64,24.36,18.32,.15,12.91,1.09,blue,top=ash)
        for y in (18.52,30.24):
            post(x+s*2.36,y,18.32,.107,1.13,shade)
            rod((x+s*2.36,y-.19,19.58),(x+s*2.36,y+.16,19.58),.24,low,8)
            rod((x+s*2.36,y+.16,19.58),(x+s*2.36,y+.18,19.58),.19,rim,8)
        # Signal lockers and breakwater across the aft corners of the bridge.
        box(x+s*1.99,19.62,18.32,.7,1.43,1.06,shade,top=mist)
        for j in range(4):
            for i in range(5):
                box(x+s*1.635,19.1+i*.26,18.48+j*.22,.032,.212,.155,low)
        rod((x+s*1.7,17.12,18.84),(x+s*2.64,17.98,18.84),.52,blue,4)
    rail((12.1,17.12,18.32),(15.5,17.12,18.32))
    box(x,28.56,18.32,4.86,6.67,1.14,mist,.81,blue)
    box(x,28.83,19.46,4.16,5.61,.75,glass,.56,dy=.15)
    box(x,28.99,20.21,4.68,6.1,.19,ash,.64,deck)
    for s in sides:
        for i in range(6):
            y=26.62+i*.88
            rod((x+s*2.09,y,19.46),(x+s*2.09,y+.15,20.21),.062,ash,4)
        for i in range(5):
            a=x-1.52+i*.76
            rod((a,28.83+s*2.82,19.46),(a,28.98+s*2.82,20.21),.062,ash,4)
        post(x+s*2,27,20.4,.042,6.53,shade,4,.36)
    post(x,27.5,20.4,.53,.38,low)
    box(x,27.5,20.78,2.1,.71,.58,blue,.19,mist)
    for i in range(2):
        for j in range(5):
            box(x-.8+.4*j,27.87,20.86+i*.24,.237,.04,.128,ink)


def antenna(x,y,z,w,h):
    for j in range(4):
        rod((x-w/2,y,z+j*h/3),(x+w/2,y,z+j*h/3),.038,shade,4)
    rod((x,y-.49,z+.5*h),(x,y,z+.5*h),.073,blue,4)
    for i in range(9):
        post(x-w/2+w*i/8,y,z,.033,h,shade,4)
    for s in sides:
        rod((x,y-.49,z+.5*h),(x+s*.43*w,y,z+.5*h),.063,blue,4)


def tower():
    x=13.8
    post(x,19,18.32,.37,10.85,blue,10,.67)
    for s in sides:
        post(x+s*.72,21.46,18.32,.146,10.85,blue,6,.84)
        for j in range(5):
            z=18.41+2.13*j
            rod((x+s*.72,21.46,z),(x-s*.72,21.46,z+2.13),.061,shade,4)
            rod((x+s*.72,21.46,z),(x,19,z+2.13),.072,shade,4)
            rod((x,19,z),(x+s*.72,21.46,z),.071,blue,4)
        rod((x,19,26.63),(x+s*4.68,19,29.06),.066,shade,4)
        post(x+s*5.29,19,28.92,.053,1.16,blue)
        for i in range(3):
            rod((x+s*(1.36+i*.33),18.47,18.45),(x+s*(3.91+i*.6),19,29.13),.021,dark,3)
        post(x+s*1.71,20.63,24.22,.114,.84,shade)
        rod((x+s*1.71,20.31,25.31),(x+s*1.71,20.99,25.31),.38,low,10)
        rod((x+s*1.71,20.99,25.31),(x+s*1.71,21.04,25.31),.321,rim,10)
    box(x,20.37,23.99,4.77,2.56,.23,mist,.54,deck)
    box(x,20.25,26.66,2.48,3.12,.2,blue,.33,deck)
    rod((x-5.52,19,29.12),(x+5.52,19,29.12),.107,shade,6)
    box(x,20.34,29,2.21,3.57,.19,blue,.26,deck)
    post(x,21.48,29.19,.17,1.58,low)
    antenna(x,21.96,29.95,3.08,1.58)
    post(x,19,29.19,.153,8.95,blue,8,.57)
    post(x,19,35.79,.71,.24,shade)
    post(x,19,36.03,.41,.54,low)
    antenna(x,19.49,37.43,3.76,1.45)
    rod((x,19,32.23),pin,.076,blue,5)
    rod(pin,(x,19,35.87),.022,dark,3)
    rod(pin,(x,17.12,19.25),.024,deck,3)


def draw():
    stern()
    island()
    tower()
    stations=[('five',0,-76.5,6.98,0,-1)]
    for s in sides:
        for y in (-60,60):
            stations.append(beam_mount(s,y))
        for y in (-41.5,0,41.5):
            light_battery(s,y)
        for y in (-23,-16):
            uptake(s,y)
    return pin,stations
