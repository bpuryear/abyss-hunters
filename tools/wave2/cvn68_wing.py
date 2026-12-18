"""Parked air group. Local nose +Y, tyres tangent to z=0."""
from slip import *

gull = 'b5babb'
fog = 'c8cdcb'
tyre = '19232a'
alloy = '636568'


def _body(x, frames, n=12):
    # Stations from exhaust to nose, with the paint of the preceding bay.
    last = None
    for y,z,w,h,c in frames:
        row = [(x+w*cos(i*tau/n),y,z-h*sin(i*tau/n)) for i in range(n)]
        ids = list(range(len(base.v),len(base.v)+n))
        base.v.extend(row)
        if last is None:
            add(row[::-1],c)
        else:
            for i in range(n):
                smooth.append(len(base.f))
                base.f.append((last[i-1],last[i],ids[i],ids[i-1]))
                rgb = bytes.fromhex(c)
                base.colors.extend(([v/255 for v in rgb]+[1.])*4)
        last = ids
    add(row,c)


def _wing(s, stations, color, badge=False):
    # Chord sections can follow the bend over a folding hinge.
    rows = []
    for x,a,b,z,dx,dz in stations:
        rows.append([(s*(x+dx*h),a+(b-a)*u,z+dz*h)
                     for u,h in [(0,0),(.7,-.72),(1,0),(.8,.8),(.45,1)]][::s])
    add(rows[0][::-1],shade)
    for p,q in zip(rows,rows[1:]):
        join(p,q,[color,ash,steel,shade,color] if s>0 else [color,color,shade,steel,ash])
    add(rows[-1],color)
    if badge and s < 0:
        # Port upper wing star and bars, following local sweep and dihedral.
        a,b = stations[:2]
        def paint(points,tint,lift):
            out = []
            for u,v in points:
                t = .56-u*.16
                x,y0,y1,z,dx,dz = [i+t*(j-i) for i,j in zip(a,b)]
                chord = .62+v*.13
                h = 1-(chord-.45)*.2/.35+lift
                out.append((s*(x+dx*h),y0+chord*(y1-y0),z+dz*h))
            add(out,tint)
        for w,h,col,level in [(1.9,.35,deck,.06),(1.8,.25,fog,.09),(1.8,.077,red,.12)]:
            paint([(-w,-h),(w,-h),(w,h),(-w,h)],col,level)
        paint([(cos(i*tau/12),sin(i*tau/12)) for i in range(12)],deck,.15)
        paint([(r*-sin(i*pi/5),r*cos(i*pi/5)) for i in range(10)
               for r in [.91 if i%2==0 else .38]],fog,.2)


def _fin(x, foot, tip, color, flash):
    rows = []
    for t in (0,.84,.92,1):
        z,a,b,d = [p+(q-p)*t for p,q in zip(foot,tip)]
        rows.append(ring(x+d,(a+b)/2,z,.18-.1*t,b-a))
    for a,b,c in zip(rows,rows[1:],(color,flash,color)):
        join(a,b,c)
    add(rows[-1],color)
    add(rows[0][::-1],steel)


def _gear(track, main, nose, height, lower):
    for s in (-1,0,1):
        x,y,r = (track*s,main,.41) if s else (0,nose,.29)
        top = height if s else lower
        rod((x,y,r),(x-.17*s,y+.18,top),.085,white,5,1.5)
        rod((x,y,r+.17),(x-.32*s,y-.61,top),.055,steel,4)
        for d in ([s] if s else sides):
            u = x+.16*d
            rod((u-.11,y,r),(u+.11,y,r),r,tyre,8)
            add([(u+.12*d,y+.19*cos(i*tau/8),r+.19*sin(i*tau/8)) for i in range(8)][::d],fog)
        for d in sides:
            box(x+s*.13,y+d*r*.94,0,.39 if s else .65,.19,.14,gold,t=.74)


def _tomcat(c, flash):
    _body(0,[(-8.7,2,.28,.11,alloy),(-6,2.03,1.5,.27,c),
             (-2,2.15,2,.45,c),(1,2.17,1.45,.53,c),(2.9,2,.82,.81,c),
             (5.6,1.91,.76,.74,c),(6.9,1.87,.67,.62,c),
             (8,1.84,.48,.43,fog),(9.46,1.78,.045,.045,fog)])
    rod((0,9.37,1.78),(0,9.6,1.78),.03,steel,4)
    _body(0,[(.45,2.49,.22,.22,c),(2.3,2.52,.55,.54,c),
             (2.42,2.52,.55,.56,deck),(3,2.52,.59,.66,glass),
             (4,2.52,.61,.68,glass),(4.12,2.52,.61,.68,steel),
             (5.24,2.49,.6,.64,glass),(5.34,2.49,.59,.61,deck),
             (6.64,2.4,.35,.16,'395966')],10)
    _gear(2.1,-1.21,5.4,2.18,1.43)
    for s in sides:
        x = s*1.52
        _body(x,[(-8.72,1.73,.49,.48,tyre),(-8.71,1.73,.59,.58,alloy),
                 (-7.7,1.73,.68,.66,alloy),(-7.43,1.73,.71,.69,deck),
                 (-5,1.74,.79,.76,c),(-1,1.7,.83,.78,c)],10)
        # Raked rectangular intake, turned inboard at the chin.
        rows = [[(x+s*u,y+v,z) for u,v,z in
                 [(w,0,2.33),(w-.21,-k,.99),(-w+.11,-k,.99),(-w,0,2.33)]][::s]
                for y,w,k in [(-3,.74,0),(.2,.87,.46),(2.38,.79,.64)]]
        join(rows[0],rows[1],c)
        join(rows[1],rows[2],c)
        lip = [(x+(u-x)*.84,v+.035,1.66+(z-1.66)*.84) for u,v,z in rows[-1]]
        join(rows[-1],lip,steel)
        add(lip,ink)
        _wing(s,[(.49,-3,4,2.25,0,.28),(2.82,-2.84,1.36,2.31,0,.22),
                 (3.72,-2.46,-.45,2.32,0,.15)],c)
        _wing(s,[(2.69,-2.5,.6,2.31,0,.14),(4.41,-6.69,-3.23,2.26,0,.13),
                 (5.76,-8.46,-7.35,2.21,0,.075)],gull,True)
        _wing(s,[(1.98,-8.94,-4.14,1.85,0,.13),(4.9,-9.54,-8.05,1.59,0,.07)],c)
        _fin(x, (2.09,-7.51,-2.92,0),(4.88,-8.35,-6.71,.4*s),c,flash)
        # Twin slash squadron badge.
        for a in (-6.6,-6.15):
            add([(x+s*(.104+.125*(z-2.09)),y,z)
                 for y,z in [(a,2.84),(a+.29,2.84),(a-.39,3.92),(a-.68,3.92)]][::s],flash)
        rod((2.94*s,-2,1.92),(2.94*s,.21,1.92),.1,shade,5)
        box(2.94*s,-1,1.96,.14,1.26,.31,steel)


def _intruder(c, flash):
    _body(0,[(-8.37,2.48,.14,.16,steel),(-6,2.27,.54,.61,c),
             (-3,2.02,.87,.89,c),(1,1.97,1.12,1.07,c),(4.1,2,1.13,1,c),
             (5.92,1.89,.97,.87,c),(6.77,1.87,.68,.64,'b8af9b'),
             (7.19,1.87,.25,.25,'b8af9b')])
    _body(0,[(.11,2.73,.42,.45,c),(2.18,2.71,.94,.86,c),
             (2.31,2.71,.95,.86,steel),(3.54,2.71,.95,.86,glass),
             (3.65,2.71,.95,.85,steel),(4.32,2.68,.85,.69,glass),
             (5.27,2.53,.66,.21,glass)])
    rod((0,3.6,3.56),(0,5.36,2.79),.056,steel,4)
    rod((0,5.68,2.55),(0,6.1,3.75),.07,steel,5)
    rod((0,6.1,3.75),(0,6.62,3.91),.074,deck,5)
    _fin(0,(2.39,-8.1,-3.26,0),(4.97,-8.24,-6.69,0),fog,flash)
    _gear(1.58,-.68,4.25,2.14,1.34)
    for s in sides:
        _body(1.12*s,[(-3.32,1.52,.34,.32,ink),(-2.95,1.52,.4,.37,alloy),
                       (-1.5,1.62,.52,.57,c),(2.51,1.85,.55,.66,c),
                       (2.65,1.85,.53,.64,red),(2.68,1.85,.44,.55,ink)],10)
        _wing(s,[(.29,-8.34,-5.5,2.51,0,.13),(3.32,-8.29,-7.3,2.67,0,.06)],fog)
        _wing(s,[(.86,-1.75,2.29,2.21,0,.25),(4.04,-2.11,.9,2.16,0,.16)],c,True)
        _wing(s,[(4.04,-2.11,.9,2.16,-.16,0),(3.64,-2.56,.08,3.24,-.14,-.05),
                 (1.38,-3.28,-1.97,4.88,-.06,-.08)],fog)
        rod((s*4.04,-1.93,2.17),(s*4.04,.74,2.17),.11,deck,5)
        box(s*2.65,-.4,1.46,.15,1.88,.64,ash)
        _body(s*2.65,[(-2.96,1.26,.08,.08,steel),(-1.5,1.26,.42,.42,fog),
                       (.92,1.26,.42,.42,fog),(1.84,1.26,.1,.1,fog)],8)


def _hawkeye(c, flash):
    _body(0,[(-8.77,2.38,.12,.17,steel),(-6,2.24,.63,.71,fog),
             (-3,2.13,1.16,1.23,c),(4.26,2.09,1.19,1.31,c),
             (5.76,2.02,1.17,1.3,c),(7.13,1.88,1.07,1,c),
             (8.18,1.83,.78,.72,fog),(8.77,1.83,.25,.29,fog)])
    _body(0,[(4.35,2.71,.85,.48,c),(5.35,2.67,1.14,.76,c),
             (6.14,2.6,1.16,.77,glass),(6.24,2.59,1.15,.77,steel),
             (7.33,2.34,.94,.44,glass)],10)
    rod((0,6.17,3.36),(0,7.54,2.74),.061,steel,4)
    _gear(2.83,-.54,5.66,1.89,1.28)
    for s in sides:
        _wing(s,[(.31,-8.58,-6.25,2.35,0,.15),(4.46,-8.6,-6.76,2.35,0,.09)],fog)
        for d in (1.62,4.29):
            _fin(s*d,(1.44,-8.35,-6.71,0),(4.45,-8.73,-7.31,0),fog,flash)
        _wing(s,[(0,-1.35,2.54,3.17,0,.29),(4.36,-1.25,2.11,3.32,0,.18)],c,True)
        # Sto-Wing panels rotate leading edges down, tips back.
        rows = []
        for x,y,z,h,t in [(4.36,.81,2.54,1.64,.18),(4.04,-3,2.55,1.47,.13),
                          (3.74,-6.56,2.52,.91,.08)]:
            rows.append([(s*(x+t*u),y,z+h*v) for u,v in
                         [(0,1),(-1,-.42),(0,-1),(1,-.42)]][::s])
        loft(rows,fog)
        x = 2.83*s
        _body(x,[(-3.13,2.7,.26,.25,deck),(-1.44,2.56,.64,.76,c),
                 (2.22,2.56,.63,.76,c),(3.61,2.57,.49,.57,alloy),
                 (3.68,2.57,.4,.46,ink)],8)
        rod((x,3.62,2.69),(x,4.46,2.69),.34,fog,8,.19)
        for j in range(4):
            a = .44*s+j*pi/2
            def blade(r,w):
                return [(x+r*cos(a)-d*w*sin(a),4.04,2.69+r*sin(a)+d*w*cos(a)) for d in sides]
            for p,q,color in [(.22,1.8,tyre),(1.8,1.94,gold)]:
                panel = blade(p,.15)+blade(q,.13)[::-1]
                add(panel,color)
                add(panel[::-1],color)
        rod((.75*s,-2.22,3),(.27*s,-2.46,4.76),.23,fog,5)
    disc = [[(r*cos(i*tau/24),-2.57+r*sin(i*tau/24),z) for i in range(24)]
            for r,z in [(1.06,4.43),(3.58,4.77),(3.66,4.96),(3.44,5.1),(1.48,5.53)]]
    add(disc[0][::-1],steel)
    for a,b,color in zip(disc,disc[1:],[ash,deck,fog,white]):
        join(a,b,color)
    add(disc[-1],white)


def park(kind,x,y,H,heading,number):
    start = len(base.v)
    c = (gull,ash,'a3afb4')[number%3] if kind == 'F14' else (fog,gull)[number%2]
    flash = (deck,'853e35','324e69',shade)[number%4]
    {'F14':_tomcat,'A6':_intruder,'E2':_hawkeye}[kind](c,flash)
    a = radians(heading)
    offset = .59 if kind == "A6" else 0
    for i in range(start,len(base.v)):
        u,v,w = base.v[i]
        base.v[i] = x+u*cos(a)+(v+offset)*sin(a),y+(v+offset)*cos(a)-u*sin(a),H+w
