"""Project 941 at sea. Positions approximate the mid-eighties surfaced fit."""
from yard import *

rubber, recess, lip, chalk = '34434d', '101b22', '60727b', 'c9cbbe'


def fairing(rows):
    # Follow the actual facets, including the turn of the rounded brow.
    def point(i, j, u, v, proud=.025):
        def edge(row):
            return V(row[i]).lerp(V(row[i+1]), u)
        a, b = edge(rows[j]), edge(rows[j+1])
        tangent = V(rows[j][i+1]) - V(rows[j][i])
        return a.lerp(b, v) + tangent.cross(b-a).normalized()*proud

    def panel(i, j, a, b, c, d, color, offset=.025):
        add([point(i,j,u,v,offset) for u,v in [(a,b),(c,b),(c,d),(a,d)]], color)

    # Short band of light-edged deadlights, with two narrower panes at centre.
    for i in range(5,11):
        n = 2 if i in (7,8) else 1
        for k in range(n):
            l, r = (k+.065)/n, (k+.935)/n
            panel(i,-3,l,.04,r,.67,chalk)
            panel(i,-3,l+.05,.13,r-.05,.59,recess,.047)
            panel(i,-3,l+.075,.36,r-.075,.55,'547280',.061)
    for s in sides:
        # Mirror facet numbers across the centreline, retaining outward winding.
        def mark(i, j, a, b, c, d, color, offset=.025):
            if s < 0:
                i, a, c = 15-i, 1-c, 1-a
            panel(i,j,a,b,c,d,color,offset)
        for i in range(-5,5):
            mark(i,-4,.01,.04,.99,.063,lip)
            mark(i,-4,.01,.067,.99,.076,recess)
            mark(i,1,.01,.16,.99,.20,'24343e',.054)
        for i in (-2,-1,0,1,2):
            for u in (.23,.66):
                mark(i,1,u,.45,u+.052,.79,recess,.064)
        for i in (-3,-2):
            for k in range(5):
                u = .09+.17*k
                mark(i,-4,u,.18,u+.098,.39,recess)
                mark(i,-4,u,.18,u+.098,.206,lip,.044)
        # Access panel and inset handholds below the bridge.
        mark(1,-4,.18,.1,.79,.54,recess)
        mark(1,-4,.21,.11,.76,.52,'3d4c54',.044)
        mark(1,-4,.29,.30,.43,.33,steel,.062)
        for k in range(10):
            b = .135+.084*k
            mark(2,-4,.28,b,.59,b+.043,recess)
            mark(2,-4,.28,b,.59,b+.012,steel,.044)
        mark(0,-4,.36,.67,.59,.84,lip)
        mark(0,-4,.39,.69,.56,.82,recess,.05)
        mark(0,-4,.43,.72,.52,.79,'729884' if s>0 else 'bc5f48',.064)


def bridge(z):
    # Hollow coaming with a low windbreak and protected handrails.
    y = -11.25
    outer = ring(0,y,z,3.35,4.1,.74)
    crown = ring(0,y,z+.31,3.2,3.95,.68)
    inner = ring(0,y,z+.31,2.91,3.66,.59)
    well = ring(0,y,z+.04,2.91,3.66,.59)
    join(outer,crown,deck)
    join(crown,inner,steel)
    join(inner,well,black)
    add(well,recess)
    for i in range(1,4):
        a,b = crown[i:i+2]
        c,d = [V(p)+V((0,.07,.34)) for p in (a,b)]
        add([a,b,d,c],'416070')
        add([b,a,c,d],glass)
        rod(c,d,.032,ash)
        rod(a,c,.045,shade)
        if i==3:
            rod(b,d,.045,shade)
    for s in sides:
        x = 1.53*s
        rod((x,y-1.27,z+.54),(x,y+1.28,z+.54),.048,steel)
        for off in (-1.24,0,1.24):
            post(x,y+off,z+.28,.047,.26,shade,5)
        post(s*.88,y+.68,z+.025,.095,.67,lip)
        rod((s*.88,y+.49,z+.7),(s*.88,y+.94,z+.7),.145,black,8)
        rod((s*.88,y+.94,z+.7),(s*.88,y+.96,z+.7),.11,'648490',8)
    post(0,y-.6,z+.04,.55,.12,deck,12)
    post(0,y-.6,z+.16,.45,.035,black,12)


def spars(z):
    # Stepped shafts, separate glands and heads. The drum profile follows
    # the stern view in Soviet_Typhoon_class_submarine.jpg (1985).
    def shaft(x,y,r,h):
        post(x,y,z-.03,r+.26,.11,recess,10)
        post(x,y,z+.08,r+.19,.14,lip,10,.87)
        post(x,y,z+.22,r+.065,.1,black,10)
        post(x,y,z+.32,r,h-.32,'52656f',10,.9)
        post(x,y,z+h-.15,r*1.08,.15,steel,10)
    for x,y,h in ((.37,-14.3,4.2),(-.43,-15.72,3.36)):
        shaft(x,y,.17,h)
        post(x,y,z+h,.14,1.1,ash,8,.68)
        post(x,y,z+h+1.08,.128,.39,black)
        box(x,y+.118,z+h+1.17,.174,.061,.18,'89acb2')
        post(x,y,z+h+1.47,.112,.056,shade)
    shaft(0,-20.64,.36,3.52)
    for off,r,h,c,t in [(0,.52,.25,black,1.28),(.25,.66,.13,lip,1),
                        (.38,.55,.88,rubber,1), (1.26,.73,.12,shade,1),
                        (1.38,.74,.48,black,1),(1.86,.74,.21,lip,.68)]:
        post(0,-20.64,z+3.52+off,r*.85,h,c,14,t)
    for x,y,h in ((-.64,-17.63,3.97),(.32,-24.85,2.55)):
        shaft(x,y,.19,h)
        post(x,y,z+h,.23,.39,rubber)
        post(x,y,z+h+.39,.116,.56,lip)
        post(x,y,z+h+.95,.065,1.24,black,6,.55)
    for s in sides:
        for y in (-18.96,-22.98,-26.32):
            x = s*(.72 if y < -25 else 1.16)
            post(x,y,z,.56,.06,recess,10)
            post(x,y,z+.06,.48,.04,deck,10)
            stripe(x-.23,y,z+.112,x+.23,y,.083,shade)


def casing_detail():
    # White ring and paired outlined fittings visible on TK-17's foredeck.
    circle(0,52,4.55,1.11,.22,chalk)
    for s in sides:
        for y in (56,63):
            x = s*2.14
            z = 4.5-(y-54)/30
            def frame(w,l,d):
                return [(a,b,z+(y-b)/30+d) for a,b,_ in ring(x,y,z,w,l)]
            join(frame(1,1.94,.024),frame(.76,1.7,.024),chalk)
            add(frame(.76,1.7,.024),rubber)
            for dy in (-.49,.49):
                post(x,y+dy,z-dy/30,.18,.17,black,8)
                post(x,y+dy,z-dy/30+.17,.225,.07,lip,8)
        # Twin white stripes on the crown abaft the raised fairing.
        # At this breadth the first hull facet crosses above the casing.
        for a,b in ((-55,-48),(-48,-45)):
            def height(x,y):
                r = .98+(y+48)*(.09 if y < -48 else .02)/8
                slope = 8*(1-cos(tau/56)**.63)/(11.5*sin(tau/56)**.63)
                return 8*r-3.965-x*slope
            add([(x*s,y,height(x,y)) for x,y in [(2.4,a),(2.64,a),(2.64,b),(2.4,b)]][::s],chalk)
        # Transverse paint stops above the flooding slots. Match the
        # 56-point hull section where it rolls away from the casing.
        for y in (-5.5,18):
            section = [(7.02,4.18),(7.05,3.47)]
            for i in range(5,8):
                a = tau*i/56
                section.append((11.5*sin(a)**.63+.03,8*cos(a)**.63-3.97))
            for (x,z),(u,v) in zip(section,section[1:]):
                add([(s*x,y,z),(s*u,y,v),(s*u,y+.15,v),(s*x,y+.15,z)][::s],'9ea9a5')
        for i in range(10):
            y = -1.1+i*5.35
            x = s*5.68
            for off in (-1.22,1.22):
                box(x,y+off,4.591,.46,.39,.044,recess)
                rod((x,y+off-.21,4.65),(x,y+off+.21,4.65),.081,lip,6)
            stripe(s*2.48,y-.27,4.624,s*2.48,y+.27,.16,recess)


def fit(rows,top):
    fairing(rows)
    bridge(top)
    spars(top)
    casing_detail()
