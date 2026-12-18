"""Ka-27PL deck park. Origin under the mast, nose +Y, contact plane z=0."""
from slip import *
from cvn68_wing import _body, _wing, tyre, alloy

grey = 'a3afb3'
belly = 'c6cac6'


def _cabin():
    # Flat door panels and wraparound, multi-light cockpit glazing.
    def section(z,w,a,b):
        p=[(.72*w,a),(w,a+.68),(w,1.77),(w,b-.84),
           (.72*w,b-.21),(0,b)]
        return [(x,y,z) for x,y in p]+[(-x,y,z) for x,y in p[-2::-1]]
    rows=[section(*r) for r in [
        (.69,.77,-1.91,3.21),(.99,1.15,-2.62,3.96),
        (1.52,1.21,-2.97,4.09),(2.15,1.21,-3.02,4.03),
        (2.99,1.21,-3.02,3.54),(3.35,.91,-2.94,3.11)]]
    add(rows[0][::-1],belly)
    add(rows[-1],grey)
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        for i in range(len(a)):
            poly=[a[i-1],a[i],b[i],b[i-1]]
            c=belly if j<2 else grey
            pane=min(i,11-i)
            if (j==3 and pane>=3) or (j in (2,4) and pane>=4):
                mid=sum(map(V,poly),V())/4
                inner=[mid.lerp(V(v),.9) for v in poly]
                join(poly,inner,c)
                add(inner,[glass,'305165','416474'][j-2])
            else:
                add(poly,c)
    # Chin search radar and the rear cabin taper.
    _body(0,[(2.12,.96,.69,.47,shade),(3.47,.94,.99,.64,belly),
             (4.03,.98,.87,.53,belly),(4.38,1.06,.51,.34,grey),
             (4.47,1.08,.23,.18,grey)])
    _body(0,[(-6.76,2.69,.19,.21,steel),(-5.96,2.65,.44,.47,grey),
             (-4.14,2.5,.67,.76,grey),(-2.44,2.11,1.15,1.15,grey),
             (-1.88,2.03,1.16,1.25,grey)])
    _body(0,[(-3.7,3.13,.4,.24,steel),(-2.44,3.26,.88,.49,grey),
             (-.15,3.52,.98,.65,grey),(1.69,3.37,.92,.51,grey),
             (2.81,3.23,.65,.25,grey)],10)


def _side(s):
    # Sliding door, observation ports and packed emergency flotation bags.
    box(s*1.21,.98,1.08,.04,1.36,1.84,steel)
    box(s*1.23,.98,1.12,.027,1.27,1.76,grey)
    for y in (-1.35,.96):
        x=s*(1.25 if y>0 else 1.22)
        rod((x-.03*s,y,2.42),(x+.02*s,y,2.42),.34,deck,10)
        rod((x+.02*s,y,2.42),(x+.035*s,y,2.42),.29,glass,10)
    _body(1.21*s,[(-1.93,1.29,.12,.13,steel),(-1.58,1.29,.23,.25,steel),
                  (1.96,1.29,.23,.25,steel),(2.29,1.29,.13,.14,steel)],8)
    # Paired turboshaft intakes and outboard exhausts.
    _body(.61*s,[(-2.42,3.44,.27,.28,shade),(-1.67,3.54,.55,.48,grey),
                 (2.04,3.52,.54,.49,grey),(2.39,3.55,.45,.42,steel),
                 (2.41,3.55,.38,.35,ink)],10)
    rod((s*.82,-.88,3.56),(s*1.34,-1.67,3.54),.34,alloy,8)
    rod((s*1.34,-1.67,3.54),(s*1.36,-1.7,3.54),.28,tyre,8)
    for y,x,r in [(-1.84,1.67,.34),(2.62,1.02,.25)]:
        rod((s*1,y+.21,1.66),(s*x,y,r),.092,steel)
        rod((s*.89,y+.82,1.04),(s*x,y,r),.056,shade)
        for dx in ([.11,-.11] if y>0 else [0]):
            w=.083 if y>0 else .125
            rod((s*(x+dx-w),y,r),(s*(x+dx+w),y,r),r,tyre,8)
        rod((s*x,y,r),(s*(x+.24),y,r),r*.47,shade,8)
    _wing(s,[(0,-6.36,-4.84,2.65,0,.15),(2.55,-6.53,-5.35,2.65,0,.09)],grey)
    loft([ring(2.47*s,y,z,.14,l) for z,y,l in
          [(1.64,-6.09,1.18),(1.86,-5.94,1.63),(3.69,-5.99,1.62),
           (3.89,-6.04,1.31)]],grey)
    for face in sides:
        for r,c,h in [(.64,white,.08),(.54,'b83632',.092)]:
            add([(2.47*s+face*h,-5.98-d*sin(i*pi/5),2.85+d*cos(i*pi/5))
                 for i in range(10) for d in [r if i%2==0 else .4*r]][::face],c)


def _rotors(folded):
    post(0,0,3.96,.18,1.43,alloy)
    for s in sides:
        rod((s*.23,0,4.27),(s*.23,0,5.06),.042,steel)
    post(0,0,5.36,.185,.04,grey)
    for z,offset in [(4.43,0),(5.23,pi/3)]:
        post(0,0,z-.25,.35,.14,shade)
        post(0,0,z-.11,.28,.24,steel)
        for i in (-1,0,1):
            a=i*tau/3+offset
            x,y=sin(a),-cos(a)
            root=(x*.79,y*.79,z)
            rod((0,0,z),root,.103,alloy)
            rod((.21*x,.21*y,z-.21),root,.05,steel)
            if folded:
                x,y=i*.11,-sqrt(1-(i*.11)**2)
                root=(i*.58,-.72,z)
                rod((0,0,z),root,.087,shade)
            def section(d,w):
                p,q,h=root
                return [(p+x*d-u*y*w,q+y*d+u*x*w,h-.35*(d/7.16)**2+v*.029)
                        for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
            rows=[section(d,w) for d,w in [(0,.075),(.56,.21),(6.86,.19),(7.16,.18)]]
            add(rows[0][::-1],shade)
            for a,b,c in zip(rows,rows[1:],(steel,'838b88',gold)):
                join(a,b,c)
            add(rows[-1],gold)


def draw(folded=False):
    _cabin()
    for s in sides:
        _side(s)
    _rotors(folded)
