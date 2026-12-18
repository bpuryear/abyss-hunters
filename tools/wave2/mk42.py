"""Late single-dome 5"/54 Mk 42. United Defense Mod 9 profile and USN
DN-ST-87-03040 (USS Badger), NH 98261 (USS Turner Joy), via NavWeaps.
"""
from slip import *
from cg47_mounts import _pose, _skin, _turned


def _house():
    # Broad semicircular back, nearly square nose. Roll both shoulders in
    # over a constant radius to meet the gently raked crown.
    rows = []
    for z,d,slope in [
        (.38,.077,0),(.83,.077,0),(.86,0,0),(1.24,0,0),
        (2.55,0,.055),(2.81,.04,.055),(3.04,.155,.055),
        (3.22,.337,.055),(3.335,.565,.055),(3.375,.82,.055)
    ]:
        side = [(.17+(1.735-d)*sin(t),-1.084-(1.735-d)*cos(t))
                for t in (i*pi/12 for i in range(7))]
        side += [(1.055+(.85-d)*cos(t),1.118+(.85-d)*sin(t))
                 for t in (i*pi/10 for i in range(6))]
        side.append((.445,1.968-d))
        rows.append([(s*x,a,z-slope*a) for s in sides for x,a in side[::s]])
    _skin(rows,[shade,steel]+[ash]*7,False)
    add(rows[0][::-1],deck)
    # Continue the elevation slot across the roof.
    def slot(p):
        _,a,h = p
        u = min(1,max(0,(h-2.46)/.85))
        return [(s*x,a-r*(1-u),h-r*u) for s in (1,-1)
                for x,r in [( .445,0),(.406,-.038),(.37,.093)][::s]]
    crown = rows[-1]
    add([(-.445,.055,3.372),*crown[1:-1],(.445,.055,3.372)],pale)
    for i,(a,b) in enumerate(zip(rows[:3],rows[1:])):
        add([a[-1],a[0],b[0],b[-1]],steel if i<2 else ash)
    lips = [slot(r[-1]) for r in rows[3:]]+[slot((0,.055,3.372))]
    for a,b in zip(lips,lips[1:]):
        for i,c in enumerate((pale,shade,black,shade,pale)):
            add([a[i],a[i+1],b[i+1],b[i]],c)
    for p in (lips[0][::-1],lips[-1]):
        add(p,deck)

    # Access doors above the skirt, two steps and a grab iron.
    for s in sides:
        for w,h,x,c in [(.635,1.14,1.934,deck),(.578,1.073,1.96,steel)]:
            def door(d):
                return [(s*d,y,z) for y,z,_ in ring(-1.145,1.535,0,w,h,.082)[::s]]
            join(door(1.876),door(x),c)
            add(door(x),c)
        for z in (1.16,1.78):
            box(s*1.967,-.87,z,.073,.107,.143,pale)
        box(s*1.986,-1.303,1.46,.056,.205,.054,deck)
        for z in (.437,.69):
            box(s*1.922,-1.146,z,.132,.52,.047,steel)
        for y in (-1.394,-.898):
            box(s*1.931,y,.423,.059,.046,.556,shade)
        box(s*1.946,-1.645,1.72,.06,.053,.31,deck)
        for z in (1.72,1.98):
            box(s*1.842,-1.645,z,.226,.053,.052,steel)

        # Hinged inspection covers and climbing irons on the face.
        box(s*.745,1.984,1.34,.41,.065,.63,steel,.018)
        for z in (1.41,1.79):
            box(s*.938,2.02,z,.064,.054,.123,pale)
        for y,z in [(2.02,2.13),(2.014,2.425),(1.969,2.714),(1.811,2.94)]:
            box(s*.72,y,z,.284,.045,.033,shade)
            for x in (.59,.85):
                box(s*x,y-.046,z,.035,.092,.033,steel)

    # Cartridge case exit and deflector below the boot.
    box(0,1.951,.398,.97,.241,.668,shade,.045,steel)
    box(0,2.076,.457,.62,.045,.494,ink)
    box(0,2.176,.794,.74,.065,.322,steel,dy=-.137)
    for s in sides:
        box(s*.357,2.1,.797,.05,.165,.302,deck,dy=-.093)


def _sights():
    # Port surface-control hood with a glazed sector and a forward visor.
    def dome(x,y,profile,coat,n):
        rows = [[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z)
                 for i in range(n)] for z,r in profile]
        start = len(base.colors)
        _skin(rows,coat)
        add(rows[-1],pale)
        return start

    i = dome(-1.16,0,[(3.12,.674),(3.395,.651),(3.745,.582),
             (3.79,.591),(3.825,.541),(4.01,.477),(4.151,.349),
             (4.235,.192),(4.261,.048)],
             [steel,ash,pale,shade,steel,ash,ash,pale],20)
    for row in range(4,8):
        for j in range(3,9):
            k = i+16*(row*20+j)
            tint = glass if row in (5,6) else ink
            base.colors[k:k+16] = ([v/255 for v in bytes.fromhex(tint)]+[1.])*4
    box(-1.16,.644,3.346,.436,.139,.435,steel,dy=-.137)
    box(-1.16,.581,3.78,.484,.221,.043,pale)
    dome(0,-1.05,[(3.38,.41),(3.48,.399),(3.612,.347),(3.72,.242),
                  (3.789,.083)],[shade,steel,ash,pale],12)


def gun(y,z,sign,limits):
    start = len(base.v)
    axis = 2.14
    post(0,0,-.03,1.953,.136,steel,20,.97)
    post(0,0,.106,1.84,.124,black,20)
    limits.append(len(base.v))
    post(0,0,.221,1.926,.086,shade,20)
    post(0,0,.307,1.864,.099,steel,20)
    _house()
    _sights()

    limits.append(len(base.v))
    # Pleated blast bag, binding strap, tapering monobloc tube and 5" bore.
    _turned(0,axis,[
        (.88,.341,None),(1.285,.364,black),(1.406,.327,deck),
        (1.507,.36,shade),(1.626,.308,black),(1.734,.348,deck),
        (1.872,.298,black),(1.963,.331,deck),(2.062,.262,black),
        (2.178,.231,black),(2.19,.236,'a28c6f'),(2.254,.236,'a28c6f'),
        (2.265,.178,black),(2.68,.172,steel),(2.705,.155,shade),
        (6.502,.12,pale),(6.541,.118,steel),(6.801,.112,shade),
        (6.833,.104,deck),(6.833,.0635,pale),(6.32,.0635,ink)
    ],16)
    return _pose(start,limits[-1],y,z,sign,axis,12 if sign>0 else 5)
