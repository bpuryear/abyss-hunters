"""Adriatic studies for 1917. Metres, bow +Y. Approximate period outfits."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from yard import *

rope = '393832'
teak = 'a48665'
canvas = 'dccdb3'
tar = '202428'
bronze = 'ac8050'


def body(length, beam, draft, frames, paint, floor, screws):
    # Each frame gives longitudinal station, half-breadth and sheer.
    prev = None
    for u, width, z in frames:
        x, y = width * beam / 2, u * length / 2
        counter = max(-u, 0)**5
        cut = max(u, 0)**6
        rake = draft * (1.05 * counter - .24 * cut)
        keel = draft * (1 - .81 * counter - .33 * cut)
        m = x * (1 - .13*cut - .39*counter)
        q = [(x,y,z), (x,y,z-.15), (m,y+rake,.48), (m*.996,y+rake,.24),
             (m*.98,y+rake,-.29), (m*.94,y+rake*1.2,-keel*.58),
             (m*.8,y+rake*1.36,-keel*.86), (m*.56,y+rake*1.45,-keel*.97),
             (m*.19,y+rake*1.5,-keel)]
        q += [(-a,b,c) for a,b,c in q[::-1]]
        if prev:
            bands = [ash,paint,shade,tar,'904338','803d34','703632','66312d']
            join(prev,q,[floor]+bands+['562e2a']+bands[::-1])
            dy = y-prev[0][1]
            for sign in sides:
                def edge(section, t):
                    a,b,c = V(section[1]).lerp(V(section[2]),t)
                    return V((sign*(a+.023),b,c))
                for i in range(int(dy/1.82)):
                    t = (i+.5)*1.82/dy
                    center = edge(prev,.33).lerp(edge(q,.33),t)
                    axis = (edge(q,.33)-edge(prev,.33)).normalized()
                    up = (center-edge(prev,.7).lerp(edge(q,.7),t)).normalized()
                    for r, color, off in [(.177,shade,0),(.128,ink,.014)]:
                        add([center+axis*(r*cos(j*tau/8))+up*(r*sin(j*tau/8))
                             + V((sign*off,0,0)) for j in range(8)][::sign],color)
                    if i%3 == 0:
                        a = t+.38/dy
                        b = a+.145/dy
                        add([edge(prev,h).lerp(edge(q,h),k)
                             for k,h in [(a,.06),(a,.83),(b,.47),(b,.06)]][::sign],'767871')
                a,b = [(sign*p[0],*p[1:]) for p in (prev[0],q[0])]
                if dy>.5:
                    rail(a,b,.81)
                # Inlaid plank seams following the sheer.
                for i in range(1,int(min(x,prev[0][0])/.34)):
                    off = i*.34*sign
                    add([(off+j,p[1],p[2]+.012) for p,j in
                         [(a,0),(a,.029),(b,.029),(b,0)]],'695f52')
        else:
            add(q[::-1],paint)
        prev = q
    add(q,paint)
    for s in (sides if screws==2 else [0]):
        x = s*beam*.176
        tip = (x,-length*.446,-draft*.65)
        rod((x*.65,-length*.31,-draft*.54),tip,draft*.077,red,8)
        for i in range(3):
            a = tau*i/3
            rod(tip,(x+.35*draft*cos(a),tip[1]-.21,tip[2]+.35*draft*sin(a)),
                draft*.068,bronze,7,1.55)
    post(0,-length*.464,-draft*.65,.17,draft*.96,red)
    box(0,-length*.468,-draft,.22,length*.03,draft*.79,red,.08,dy=.46)


def funnel(y,z,r,h,rake,paint):
    def band(lo,hi,k,c):
        rod((0,y-lo*rake,z+h*lo),(0,y-hi*rake,z+h*hi),r*k,c,16)
    band(0,.9,1,paint)
    band(.89,1,1.01,tar)
    band(.993,1.014,1.07,black)
    band(1.014,1.019,.89,'101519')
    for t in [.06,.45,.86]:
        band(t,t+.017,1.047,shade)
    for s in sides:
        rod((s*r,y,z),(s*r,y-rake,z+h+.12),r*.095,shade,6)
        rod((s*r,y-.69*rake,z+h*.69),(s*2*r,y+r,z),.034,rope,4)


def pole(y,z,h,w,foot,rake=1):
    def pt(t,x=0):
        return x,y-t*rake,z+t*h
    rod(pt(0),pt(.71),.22,shade,8,.62)
    rod(pt(.69),pt(1),.125,rope,7,.56)
    for t,span in [(.65,w),(.86,w*.68)]:
        rod(pt(t,-span),pt(t,span),.078,shade,6)
        for s in sides:
            rod(pt(t+.12),pt(t,s*span),.029,rope,4)
            rod(pt(t,s*span*.77),pt(.23,s*foot*.64),.026,rope,4)
    for s in sides:
        rod(pt(.69),(s*foot,y-2.6,z),.04,rope,4)
    post(0,y-rake*.56,z+h*.56,.58,.76,ash,10,1.38)
    post(0,y-rake*.56,z+h*.56+.76,.81,.09,tar,10)
    return pt(.975)


def dinghy(x,y,z,l):
    # Clinker sides, shadowed well and three wooden thwarts.
    def outline(k,d):
        return [(x+k*l*a,y+k*l*b,z+l*d) for a,b in
                [(.083,-.47),(.15,-.22),(.14,.2),(.1,.35),(.014,.5),
                 (-.014,.5),(-.1,.35),(-.14,.2),(-.15,-.22),(-.083,-.47)]]
    loft([outline(.73,0),outline(1,.122)],shade)
    loft([outline(1,.122),outline(1,.158)],canvas)
    add(outline(.85,.16),'594338')
    for i in [-1,0,1]:
        box(x,y+i*l*.215,z+l*.16,l*.25,.23,.066,teak)
    s = 1 if x>0 else -1
    for i in sides:
        a = y+i*l*.28
        p = (x-s*l*.2,a,z+l*.38)
        q = (x,a,z+l*.436)
        rod((p[0],a,z-.36),p,.088,pale)
        rod(p,q,.082,pale)
        rod(q,(x,a,z+.08),.037,rope)


def cowl(x,y,z,r,d=1):
    post(x,y,z,r,r*3.5,ash)
    rod((x,y-r*.61,z+r*3.44),(x,y+d*r*1.31,z+r*3.95),r,ash,10,1.44)
    rod((x,y+d*r*1.31,z+r*3.95),(x,y+d*r*1.39,z+r*3.95),r*1.25,'59312a',10)


def pilot(y,z,w):
    # Narrow glazed wheelhouse on a broad, canvas-screened flying bridge.
    box(0,y,z,w*.62,4,2.06,steel,.45,deck)
    box(0,y,z+2,w,4.45,.22,pale,.54,teak)
    box(0,y,z+2.22,w*.5,3,1.08,'876343',.28)
    box(0,y,z+3.3,w*.5,3,.82,glass,.28)
    for i in range(-3,4):
        box(i*(w*.25-.3)/3,y+1.5,z+3.28,.1,.12,.91,canvas)
    box(0,y,z+4.12,w*.55,3.45,.21,pale,.31,deck)
    for s in sides:
        x = s*(w*.5-.14)
        rod((s*w*.28,y,z+.23),(x,y,z+2),.12,shade)
        box(x,y,z+2.22,.16,3.45,.97,canvas)
        box(s*w*.355,y+1.78,z+2.22,w*.266,.16,.97,canvas)
        post(x,y+1.3,z+3.19,.145,.36,orange if s<0 else '43856e')
        for i in [-1,0,1]:
            box(s*w*.25,y+i,z+3.3,.11,.12,.83,teak)


def hatch(y,z,w,l):
    box(0,y,z,w,l,.53,shade,.19)
    box(0,y,z+.49,w+.15,l+.15,.18,teak,.21,'b49772')
    for i in [-1,0,1]:
        box(0,y+i*l*.28,z+.67,w,.136,.045,rope)


def mooring(y,z,w):
    post(0,y,z,.55,.3,shade)
    post(0,y,z+.3,.36,.49,black)
    post(0,y,z+.79,.44,.12,steel)
    for s in sides:
        x=s*w
        box(x,y,z,.7,1.42,.14,shade)
        for j in sides:
            post(x,y+j*.39,z+.14,.19,.49,tar)
            post(x,y+j*.39,z+.63,.24,.09,black)


def skylight(y,z,w,l):
    box(0,y,z,w,l,.55,steel,.16)
    for s in sides:
        for i in range(5):
            x = .25*w*s
            a = y+(i-2)*l*.184
            box(x,a,z+.55,.432*w,l*.166,.06,teak)
            box(x,a,z+.61,.37*w,l*.123,.035,glass)


def reel(x,y,z,w):
    for s in sides:
        a=x+s*w*.5
        box(a,y,z,.12,.94,.63,shade)
        rod((a-.04,y,z+.69),(a+.04,y,z+.69),.65,steel,12)
    rod((x-w*.5,y,z+.69),(x+w*.5,y,z+.69),.52,rope,12)
    for i in range(-3,4):
        a=x+i*w*.136
        rod((a-.035,y,z+.69),(a+.035,y,z+.69),.55,'736656',12)


def huszar():
    body(68,6,1.9,[(-1,.06,1.74),(-.98,.38,1.69),(-.91,.65,1.6),
         (-.73,.87,1.54),(-.44,.974,1.54),(-.1,1,1.54),(.26,1,1.54),
         (.51,.9,1.54),(.62,.81,1.75),(.75,.64,1.88),(.9,.34,2.18),
         (1,.013,2.32)],'57696d','635953',2)
    # Rounded turtleback fairing over the narrow bow.
    last = None
    for y,w,z,h in [(18,2.56,1.5,1.26),(22,2.3,1.73,1.02),
                    (26,1.79,1.86,.8),(30,1.03,2.07,.46),(33.8,.054,2.27,.12)]:
        q = [(w*cos(i*pi/12),y,z+h*sin(i*pi/12)) for i in range(13)]
        if last:
            join(last[::-1],q[::-1],shade)
        else:
            add(q,shade)
        last=q
    add(q[::-1],shade)
    pilot(16,1.54,5.1)
    for y in [10,4,-4,-10]:
        box(0,y,1.54,2.63,4,.41,deck,.42)
        funnel(y,1.95,.88,5.81,1.18,'607277')
    a = pole(13,1.54,14,3,2.15)
    b = pole(-18,1.54,11,2,2)
    rod(a,b,.034,rope,4)
    for s in sides:
        dinghy(s*1.92,-14.35,1.89,5.46)
        cowl(s*1.48,7,1.54,.31)
        cowl(s*1.12,-7,1.54,.33)
    skylight(-22,1.54,2.6,4)
    reel(0,0,1.54,2)
    reel(0,-25.62,1.54,1.7)
    mooring(-28,1.54,1.48)


def sloop():
    body(81,10,3.42,[(-1,.04,3.1),(-.98,.47,3),(-.94,.72,2.85),
         (-.83,.91,2.77),(-.6,.99,2.77),(-.35,1,2.77),(.13,1,2.77),
         (.14,1,4.62),(.42,.964,4.62),(.57,.896,4.62),(.69,.752,4.7),
         (.83,.508,5),(.93,.234,5.26),(1,.01,5.5)],'819297','83755f',1)
    pilot(12,4.62,9.49)
    house(-13,5,2.77,5,2.15)
    for y in [1,-8]:
        funnel(y,4.92,1.31,7.21,.62,steel)
    rod(pole(8.5,4.62,16,4.33,4),pole(-21,2.77,15.8,3.5,3.5),.036,rope,4)
    for s in sides:
        for y in [.36,-8]:
            dinghy(s*3.7,y,3.13,7.47)
        cowl(s*1.29,-3.48,4.92,.46)
        cowl(s*2.1,-16,2.77,.5)
    skylight(-26,2.77,4.72,5)
    for s in sides:
        reel(s*2.54,-30.75,2.77,1.83)
        cowl(s*2.8,16.53,4.62,.42)
    hatch(20,4.62,4.51,4)
    mooring(28,4.67,2.46)
    mooring(-34,2.8,2.81)


def gaa():
    body(120,16,6.42,[(-1,.03,6.57),(-.986,.4,6.47),(-.955,.66,6.31),
         (-.88,.85,6.14),(-.78,.974,6.14),(-.77,.98,4.42),(-.61,1,4.42),
         (0,1,4.42),(.47,1,4.42),(.64,.926,4.42),(.724,.8,4.42),
         (.734,.784,6.44),(.85,.54,6.56),(.96,.18,7.12),(1,.01,7.45)],
         '485960','987e62',1)
    house(-19,16,4.42,13.32,2.61)
    house(-15,13,7.03,8.12,2.51)
    pilot(10.66,9.54,14)
    funnel(-3,9.54,2.16,10.44,1.19,'9c8260')
    for s in sides:
        x=s*6.53
        rail((x,-18,7.03),(x,15,7.03))
        for y in [-12,-2.6,6.8]:
            dinghy(s*5.58,y,7.39,8.71)
        for y in [-7.4,1]:
            cowl(s*2.45,y,9.54,.66)
        for y in range(-17,16,3):
            post(s*6.47,y,7.03,.08,2.34,ash)
        box(s*5.39,0,9.34,2.84,31,.2,canvas)
    tips=[]
    for y in [-32,30]:
        tips.append(pole(y,4.42,22.7,5.33,6.7,.56))
        for s in sides:
            hatch(y+s*7,4.42,8.66,8.61)
            for i in sides:
                foot=(i*.8,y,5.45)
                tip=(i*5.65,y+s*8,13)
                rod(foot,tip,.19,'997a54',7,.67)
                rod((0,y-.29,16),tip,.058,rope,4)
                rod(tip,(tip[0],tip[1],5.1),.044,rope,4)
                box(i*5.65,y+s*8,4.42,1.82,2.22,.9,shade,.16)
    rod(*tips,.036,rope,4)
    skylight(-49,6.14,5.88,3)
    for s in sides:
        reel(s*3.27,-45,4.42,2.88)
        reel(s*3.27,17.61,4.42,2.86)
    mooring(-54,6.24,4)
    mooring(49,6.49,3.71)


def novara():
    body(130.64,12.79,4.6,[(-1,.048,3.97),(-.984,.352,3.79),
         (-.94,.61,3.66),(-.85,.79,3.66),(-.72,.91,3.66),(-.46,.993,3.66),
         (-.25,1,3.66),(.21,1,3.66),(.22,1,5.74),(.45,.96,5.74),
         (.61,.855,5.74),(.74,.677,5.89),(.87,.417,6.18),(.94,.21,6.36),
         (1,.009,6.54)],'83918e','816855',2)
    house(17,29,5.74,7.44,2.29)
    pilot(25,8.03,12)
    house(-26,13,3.66,6.6,2.41)
    for y in [10,2,-10,-18]:
        funnel(y,6.07,1.92,10.82,1.18,'95a39e')
    for s in sides:
        for y in [6,-5,-16]:
            dinghy(s*4.8,y,4.02,9.75)
        for y in [6,-4,-14,-23]:
            cowl(s*2.14,y,6.07,.54)
        for y in [-45,37]:
            cowl(s*2.55,y,3.66 if y<0 else 5.74,.45)
    a=pole(18.67,8.03,21.11,6.35,3)
    b=pole(-31,3.66,21.9,5,4.5)
    rod(a,b,.043,rope,4)
    house(-41,-33,3.66,5,2.32)
    skylight(-50,3.66,4.51,5)
    for s in sides:
        reel(s*2.35,41,5.74,2.31)
        dinghy(s*4.11,-36,4.02,8.54)
        rail((s*3.48,17.5,8.03),(s*3.48,28.5,8.03))
    hatch(34,5.74,5.2,4)
    mooring(46,5.81,3.31)
    mooring(-57,3.66,3.62)


if __name__ == '__main__':
    for draw,length in [(huszar,68),(sloop,81),(gaa,120),(novara,130.64)]:
        begin(draw.__name__,length)
        draw()
        save()
