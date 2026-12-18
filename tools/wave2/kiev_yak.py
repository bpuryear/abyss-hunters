"""Parked Yak-38 in early blue / green naval paint. Local nose +Y."""
from slip import *
from cvn68_wing import _body, _fin, tyre, alloy

blue = '355780'
belly = '315857'


def _foil(s, sections):
    rows = [[(s*(x+dx*h),a+(b-a)*u,z+dz*h)
             for u,h in [(0,0),(.25,-1),(.83,-1),(1,0),(.83,1),(.25,1)]][::s]
            for x,a,b,z,dx,dz in sections]
    add(rows[0][::-1],deck)
    for p,q in zip(rows,rows[1:]):
        join(p,q,[blue,belly,belly,belly,blue,blue] if s>0 else
             [blue,blue,blue,belly,belly,belly])
    add(rows[-1],blue)


def _star(s,x,y,z,r,slope):
    for scale,c,lift in [(1,white,.009),(.77,'cd3734',.016)]:
        add([(s*(x+slope*v+lift),y+u,z+v) for i in range(10)
             for a in [i*pi/5] for d in [scale*r*(.4 if i%2 else 1)]
             for u,v in [(-d*sin(a),d*cos(a))]][::s],c)


def draw():
    _body(0,[(-7.32,2.12,.06,.08,deck),(-6.55,2.12,.24,.27,blue),
             (-4.9,2.1,.44,.47,blue),(-3.6,2,.65,.65,blue),
             (-2.5,1.91,.8,.83,blue),(-1,1.95,.91,.97,blue),
             (1.9,1.94,.83,1,blue),(3.34,1.97,.67,.87,blue),
             (4.57,1.95,.61,.68,blue),(5.21,1.92,.51,.51,blue),
             (6.09,1.87,.29,.28,blue),(6.54,1.81,.065,.07,blue)])
    # Each 12-sided station has six lower panels. Skip the end caps.
    offset = len(base.colors)-12*4-11*12*16
    for i in range(11):
        for j in range(1,7):
            k=offset+(12*i+j)*16
            base.colors[k:k+16]=([v/255 for v in bytes.fromhex(belly)]+[1.])*4
    rod((0,6.46,1.81),(0,8.05,1.76),.041,steel,5,.42)
    # Closed lift-engine hatch and framed cockpit.
    _body(0,[(-.38,2.81,.29,.11,blue),(.04,2.85,.43,.15,deck),
             (.13,2.85,.46,.18,blue),(2.34,2.85,.46,.18,blue),
             (2.42,2.85,.44,.17,deck),(3.13,2.7,.42,.31,blue),
             (3.25,2.7,.44,.35,steel),(3.93,2.63,.46,.51,glass),
             (4.24,2.61,.45,.48,glass),(4.32,2.6,.44,.46,blue),
             (5.06,2.37,.29,.12,'426579')],12)
    _fin(0,(2.23,-6.26,-2.1,0),(4.375,-7.27,-6.09,0),blue,pale)
    for s in sides:
        _star(s,.061,-5.94,3.5,.52,-.04/2.145)
        _foil(s,[(.18,-6.54,-4.06,2.12,0,.089),(2.48,-6.99,-5.99,1.78,0,.04)])
        _body(s*.781,[(-2.1,2,.18,.26,blue),(-.43,2,.51,.76,blue),
                       (1.84,2.04,.5,.76,blue),(2.91,2.07,.43,.67,blue),
                       (3.01,2.07,.4,.63,pale),(3.02,2.07,.339,.55,ink)])
        # Paired rotating nozzles below wing roots.
        _body(.68*s,[(-3.27,1.56,.279,.28,ink),(-3.25,1.56,.34,.347,alloy),
                     (-2.78,1.56,.37,.38,alloy),(-2.64,1.56,.39,.4,deck),
                     (-1.53,1.7,.34,.46,belly)],10)
        _foil(s,[(.69,-2.13,1.54,2.47,0,.13),(2.23,-2.17,.34,2.28,0,.077)])
        _foil(s,[(2.23,-2.17,.34,2.28,-.077,0),(2.23,-2.23,-1.1,3.71,-.051,0),
                 (2.23,-2.23,-1.14,3.81,-.05,0)])
        _star(s,2.293,-1.39,3.04,.44,-.026/1.43)
        rod((2.23*s,-2.15,2.28),(2.23*s,.32,2.28),.079,deck)
        box(s*1.72,-.81,1.89,.14,1.92,.47,belly,dy=.12)
    for s in (-1,0,1):
        x,y,r = (s*1.245,-.98,.35) if s else (0,4.05,.25)
        top = (s*.87,y+.13,1.56)
        rod((x,y,r),top,.071,steel,6,1.35)
        rod((x,y,r+.14),(s*.68,y-.54,1.45),.047,pale)
        for d in ([s] if s else sides):
            u=x+d*.128
            rod((u-.102,y,r),(u+.102,y,r),r,tyre,16)
            rod((u+.1*d,y,r),(u+.12*d,y,r),r*.56,steel,8)
            rod((u+.117*d,y,r),(u+.13*d,y,r),r*.29,belly,6)
