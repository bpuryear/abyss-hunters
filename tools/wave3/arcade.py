"""Fictional twin AA silhouette for deck close-ups."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).parent))
from slip import *

lagoon, surf, ice = '374452', '939ea3', '111623'
citrus, sunset = 'ffbf41', '8e4d37'

def skin(rows, cap):
    previous = None
    for section, color in rows:
        if previous is None:
            add(section[::-1], color)
        else:
            join(previous, section, color)
        previous = section
    add(previous, cap)

def shell(n, profile, cap):
    skin((([(w*cos(i*tau/n), y+l*sin(i*tau/n), z) for i in range(n)], c)
          for z,y,w,l,c in profile), cap)

def export(r, h):
    radius = max(hypot(x,y) for x,y,z in base.v)
    spans = [(min(a),max(a)) for a in zip(*base.v)]
    print(base.name, spans, radius, flush=True)
    assert spans[2][0] == 0 and spans[2][1] <= h and radius <= r
    count = sum(len(face)-2 for face in base.f)
    save(())
    return count

def plinth():
    begin('plinth', 2.76)
    # Worn deck paint, with a narrow shadow where the drum meets the plate.
    shell(16, [
        (0,0,1.38,1.38,deck), (.092,0,1.38,1.38,'485356'),
        (.113,0,1.35,1.35,'899390'), (.113,0,1.02,1.02,'657171'),
        (.146,0,.96,.96,'384449'), (.48,0,.96,.96,'778384')], deck)
    for i in range(8):
        a = i*tau/8
        def patch(angle, points):
            return [(r*cos(angle)-u*sin(angle),r*sin(angle)+u*cos(angle),z)
                    for r,u,z in points]

        # Triangular ribs, with traces of oxide at a few welds.
        stain = '69594c' if i in (1,4,5) else '424e50'
        add(patch(a, [(1,-.078,.115),(1.309,-.064,.115),
                      (1.307,.069,.115),(1,.078,.115)]), stain)
        rib = [(.93,.105),(1.293,.105),(.93,.456)]
        left, right = [patch(a, [(r,u,z) for r,z in rib]) for u in (.044,-.044)]
        add(left[::-1], '596669')
        add(right, '596669')
        join(left, right, [shade,'515d60','96a09d'])

        # Square heads in the spaces between ribs.
        b = a+tau/16
        def head(w,z):
            return patch(b, [(1.194+r*w,u*w,z)
                             for r,u in [(-1,-1),(1,-1),(1,1),(-1,1)]])
        add(head(.083,.115), '394547')
        loft([head(.057,.109),head(.049,.173)], '465254',
             '939a94' if i%3 else '84796b')
    return export(1.39,.48)

def light_plinth():
    # Open hand-served mounts sit on a smaller stepped welded drum.
    begin('light_plinth', 1.64)
    shell(16, [
        (0,0,.82,.82,deck), (.068,0,.82,.82,'505b5c'),
        (.096,0,.79,.79,'929b9a'), (.096,0,.63,.63,'657171'),
        (.121,0,.567,.567,'3d474a'), (.405,0,.567,.567,'747f82'),
        (.428,0,.599,.599,'4a5356'), (.48,0,.599,.599,'7e8989')], deck)
    for i in range(8):
        a=i*tau/8
        post(.704*cos(a),.704*sin(a),.095,.043,.044,shade,6)
    return export(.83,.48)

def fin(s):
    # Tapered fairings and long, straight dark tips keep the paired
    # silhouette readable at deck scale. All the detail is exterior paint.
    axis=V((0,.74,.6726))
    cross=V((0,.6726,-.74))
    origin=V((.635*s,0,.71))
    def ring(u,w,d):
        center=origin+u*axis
        return [center+V((w*cos(a*tau/8),0,0))+cross*d*sin(a*tau/8) for a in range(8)]
    skin(((ring(u,w,d),c) for u,w,d,c in [
        (-.77,.145,.17,shade),(-.63,.234,.29,steel),
        (-.38,.27,.356,ash),(-.32,.28,.367,shade),
        (.06,.295,.383,pale),(.26,.27,.341,ash),
        (.36,.20,.255,deck),(.395,.138,.138,shade),
        (.515,.138,.138,steel),(.55,.087,.087,deck),
        (1.48,.068,.068,'343f4b'),(1.5,.081,.081,black),
        (1.63,.081,.081,shade),(1.63,.058,.058,steel)
    ]), ice)
    for a,b,r,t,c in [(.85,.95,.272,.9,deck),(.95,1.003,.216,.86,steel),
                      (1.003,1.014,.143,1,lagoon)]:
        rod((s*a,-.127,.655),(s*b,-.127,.655),r,c,8,t)
    add([(1.017*s,-.127+y,.655+z) for y,z in
         [(0,-.105),(.081,0),(0,.105),(-.081,0)][::s]], surf)

def pod():
    begin('pod', 2.32)
    shell(14, [
        (0,0,.77,.78,black),(.112,0,.87,.86,deck),
        (.27,-.068,.875,.92,steel),(.46,-.147,.774,.941,ash),
        (.567,-.197,.696,.898,pale),(.637,-.214,.585,.824,shade),
        (.777,-.25,.526,.751,white),(.807,-.25,.517,.747,sunset),
        (.844,-.25,.516,.74,ink),(.934,-.25,.493,.688,glass),
        (1.083,-.286,.399,.527,lagoon),(1.14,-.308,.327,.426,'657c86'),
        (1.158,-.31,.324,.419,ink),(1.227,-.353,.25,.335,pale),
        (1.252,-.38,.18,.252,white)], ash)
    for s in sides:
        fin(s)
        for y in (-.03,-.15,-.27):
            box(.071*s,y-.25,1.25,.099,.071,.017,deck)
    return export(1.48,1.9)

if __name__ == '__main__':
    count = plinth()+pod()
    assert count < 1600
    assert light_plinth() <= 420
