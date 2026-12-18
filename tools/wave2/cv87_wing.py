"""1987 deck parks. Representative staging, not a single flight cycle.

VA-105 AE panel and VA-146 NG codes after the air wing sections in
https://www.navysite.de/cruisebooks/cv59-86/391.jpg
https://www.navysite.de/cruisebooks/cv63-87/054.jpg
Muted green Gunslingers and blue diamond accents for readability.
"""
from slip import *
from cvn68_wing import _body, _wing, _gear, _fin, park, tyre, alloy, gull, fog


def _tail(s, atlantic):
    # Follow tapered fin thickness. Coordinates run from rudder toward LE.
    def mark(poly, color, lift=0):
        add([(s*(.096-.05*(z-2.4)/2.5+lift),y,z) for y,z in poly][::s],color)
    if atlantic:
        mark([(-6.44,2.73),(-2.77,2.73),(-5.13,3.06),(-5.22,4.48),(-6.49,4.48)],'405956')
    else:
        for y in (-5.94,-5.38,-4.82):
            mark([(y-.26,3.08),(y,2.87),(y+.26,3.08),(y,3.29)],'426081')
    strokes = dict(A=[(0,0,.5,1),(.5,1,1,0),(.22,.4,.78,.4)],
                   E=[(1,1,0,1),(0,1,0,0),(0,0,1,0),(0,.5,.76,.5)],
                   N=[(0,0,0,1),(0,1,1,0),(1,0,1,1)],
                   G=[(1,1,0,1),(0,1,0,0),(0,0,1,0),(1,0,1,.48),(1,.48,.5,.48)])
    for i,ch in enumerate('AE' if atlantic else 'NG'):
        for a,b,c,d in strokes[ch]:
            dy,dz = (c-a)*.39,(d-b)*.48
            t = .04/hypot(dy,dz)
            mark([(-5.88+s*((u-.5)*.39+dz*k*t),3.91-.56*i+.48*v-dy*k*t)
                  for u,v,k in [(a,b,1),(c,d,1),(c,d,-1),(a,b,-1)]][::s],
                 fog if atlantic else shade,.012)


def _corsair(atlantic):
    c = gull if atlantic else ash
    flash = '335348' if atlantic else '325a7b'
    _body(0,[(-7,2.02,.46,.48,ink),(-6.97,2.02,.58,.59,alloy),
             (-6.34,2,.68,.67,alloy),(-4,1.96,.79,.81,c),
             (-1,1.95,.93,1.04,c),(2.5,1.94,.91,1.05,c),
             (4.9,2,.81,.96,c),(5.75,2.39,.72,.57,c),
             (6.53,2.4,.54,.43,steel),(7.02,2.36,.19,.17,shade)])
    # Low oval chin intake underneath the blunt radome.
    _body(0,[(2.7,1.65,.83,.72,c),(5.79,1.57,.8,.61,c),
             (5.86,1.57,.76,.59,alloy),(5.87,1.57,.68,.51,ink)])
    _body(0,[(-2.75,2.73,.39,.1,c),(1.87,2.79,.53,.35,c),
             (2.45,2.78,.54,.63,deck),(2.56,2.78,.55,.66,steel),
             (3.46,2.78,.56,.68,glass),(4.12,2.78,.53,.58,glass),
             (4.22,2.78,.52,.56,deck),(5.37,2.79,.35,.14,glass)],10)
    _gear(1.19,-.88,4.24,1.69,1.32)
    _fin(0,(2.4,-6.45,-1.11,0),(4.9,-6.53,-5.24,0),c,flash)
    rod((.69,3.48,2.18),(1.1,5.8,2.48),.075,steel)
    rod((1.1,5.8,2.48),(1.09,6.13,2.49),.09,deck)
    for s in sides:
        _tail(s,atlantic)
        _wing(s,[(.42,-6.76,-4.06,2.26,0,.13),(3.43,-7.01,-5.89,2.11,0,.06)],c)
        _wing(s,[(.34,-1.96,1.94,2.72,0,.21),(3.59,-2.24,.29,2.47,0,.116)],c,True)
        _wing(s,[(3.59,-2.24,.29,2.47,-.116,0),(3.61,-2.52,-.89,4.49,-.076,0),
                 (3.61,-2.57,-1.03,4.79,-.07,0)],fog)
        rod((3.59*s,-2.23,2.48),(3.59*s,.27,2.48),.105,deck)
        rod((3.61*s,-2.57,4.79),(3.61*s,-1.03,4.79),.075,flash)
        for x in (1.75,2.91):
            box(s*x,-.44,1.94,.14,1.72,.72,steel,dy=.14)
        _body(s*1.75,[(-2.91,1.65,.06,.07,steel),(-1.66,1.65,.36,.36,fog),
                      (.93,1.65,.36,.36,fog),(1.89,1.65,.08,.08,fog)],8)


def _tractor():
    box(0,0,.25,1.71,3.52,.49,gold,.16)
    box(0,-.59,.74,1.69,2.17,.36,gold,.14)
    box(-.43,.58,.74,.64,.17,.46,tyre)
    box(.33,1.13,.74,.95,1.13,.18,gold)
    rod((-.43,1.34,.74),(-.43,1.18,1.08),.053,alloy)
    post(-.43,1.18,1.08,.2,.05,black)
    box(0,-1.78,.36,.61,.25,.23,deck)
    for s in sides:
        box(s*.61,1.77,.53,.23,.04,.14,white)
        for y in (-1.07,1.09):
            rod((s*.68,y,.35),(s*.99,y,.35),.35,tyre,8)
            rod((s*.99,y,.35),(s*1.02,y,.35),.18,alloy,6)


def _contact(kind,x,y,H,heading,lift=False):
    # A single deck polygon can span the whole parking spot. Give the
    # short-range AO bake samples at the tyres and fade into deck paint.
    a = radians(heading)
    def patch(u,v,w,l,z,k):
        def point(i,j):
            return x+i*cos(a)+j*sin(a),y+j*cos(a)-i*sin(a),H+z
        centre = point(u,v)
        rim = [point(u+w*cos(i*tau/10),v+l*sin(i*tau/10)) for i in range(10)]
        for j in range(10):
            add([centre,rim[j-1],rim[j]],'414b56' if lift else '394450')
            for channel in (-12,-11,-10):
                base.colors[channel] *= k

    if kind=='tug':
        patch(0,0,1.4,2.45,.012,.24)
        return
    track,main,nose = {'A7':(1.35,-.88,4.24),'F14':(2.26,-1.21,5.4),
                       'A6':(1.74,-.09,4.84),'E2':(2.99,-.54,5.66)}[kind]
    patch(0,.38,track+.57,nose+1.9,.009,.53)
    for side in sides:
        patch(side*track,main,1,1.25,.017,.16)
    patch(0,nose,1.14,1,.017,.16)


def _place(key,H,x,y,heading,tug=False):
    start = len(base.v)
    if tug:
        _tractor()
    else:
        _corsair(key=='forrestal')
    a = radians(heading)
    for i in range(start,len(base.v)):
        u,v,w = base.v[i]
        base.v[i] = x+u*cos(a)+v*sin(a),y+v*cos(a)-u*sin(a),H+w


def on_lift(key,H,y):
    _contact('A7',29.5,y,H,-12,True)
    _place(key,H,29.5,y,-12)


def draw(key,H,L,flight):
    z = H
    if key=='forrestal':
        spots = [('A7',21,-113),('A7',20,-123),('A7',17.5,-133),
                 ('F14',20,-74),('F14',9,-58),('E2',8,-39),
                 ('A6',7,-17),('A6',7,-6),('A6',7,5),
                 ('A7',22,39),('A7',22,48)]
        tugs = [(12,-114,20),(17,-26,0),(12,41,40)]
    else:
        spots = [('F14',20,-106),('F14',20,-120),('A6',17,-133),
                 ('A7',22,-68),('A7',22,-58),('A7',22,-48),
                 ('E2',9,18),('E2',7,30),('A6',22,46),('A6',8,55),
                 ('F14',16,89)]
        tugs = [(8,-117,30),(13,-56,0),(20,30,-20)]
    for i,(kind,x,y) in enumerate(spots):
        angle = -67 if kind=='A7' else -76
        _contact(kind,x,y,z,angle)
        if kind=='A7':
            _place(key,z,x,y,angle)
        else:
            park(kind,x,y,z,angle,i)
    for x,y,a in tugs:
        _contact('tug',x,y,z,a)
        _place(key,z,x,y,a,True)
