"""F72, wide-beam gun Leander. Apollo (1976) for bridge and boat deck,
Penelope (IWM, 1970) for the arrangement of the Wasp spot and mortar well."""
from slip import *
from royal import tier, access, wheelhouse, nonslip
from royal_names import _beam, _glyphs, _stroke
from frigate_pair import door, vents, director
from cg47 import lifering
from kidd import launch, canisters


def markings(rows):
    glyphs=dict(_glyphs,E=[[(6,10),(0,10),(0,0),(6,0)],[(0,5),(5,5)]])
    for s in sides:
        def paint(word,y,z,k,r,c,offset):
            widths=[max(x for path in glyphs[ch] for x,h in path) for ch in word]
            start=-(sum(widths)+3*(len(word)-1))/2
            def surface(p):
                a=y+s*k*(start+p.x)
                h=z+k*(p.y-5)
                return (s*(_beam(rows,a,h)+offset),a,h)
            for ch,w in zip(word,widths):
                for path in glyphs[ch]:
                    _stroke(path,r,surface,c)
                start+=w+3
        paint('F72',16,2.38,.186,.78,white,.066)
        paint('F72',16,2.38,.186,.49,'141c20',.091)
        paint('ARIADNE',-51,3.47,.034,.76,'8c3329',.081)
        for y in (-46,39):
            for i,ch in enumerate(('20','1','2','3','4','25','6','7')):
                paint(ch,y,.16+i*.3048,.014,.81,white if i<2 else black,.082)


def bridge(z):
    h=z+2.55
    tier(5.5,25.43,z,9.52,2.55,1.4)
    tier(7.5,17.1,h,6.13,2.55)
    tier(17.1,23.56,h,8.86,2.55,1.41)
    wheelhouse(20.34,h+2.55,8.8,5.78)
    # MRS3 pod sits above the wheelhouse, against the foremast.
    box(0,15.61,h+2.55,4.16,4.72,2.69,ash,.68,nonslip,t=.94)
    director(15.65,h+5.24,1,1.03)
    post(0,32,z+.33,2.18,.54,steel,32)
    circle(0,32,z+.884,1.98,.14,shade)
    box(0,39,z+.74,1.96,1.58,.53,steel,.22)
    box(0,39,z+1.27,2.08,1.71,.14,pale,.24)
    for s in sides:
        door(4.76*s,19,z,s)
        door(3.07*s,14.9,h,s)
        for y in (13.72,16.43,20.8,22.12):
            rod((s*4.72,y,z+1.61),(s*4.83,y,z+1.61),.189,ink,10)
        vents(s*4.76,8.37,z+.64,s,2.6)
        lifering(s*4.76,17.54,z+1.39,s)
        # Cantilevered gun tubs, braces, ready-use lockers and blast shields.
        x=5.1*s
        box(x,10,h-.21,3.37,6.08,.21,pale,.55,nonslip)
        for a in (7.71,9.97,12.29):
            rod((s*4.73,a,z+1.03),(s*6.56,a,h-.17),.112,steel,4)
        for a in (7.24,12.74):
            box(x,a,h,3.07,.15,1.08,ash)
            box(x,a+(.38 if a<10 else -.38),h,1.73,.59,.85,steel,.08,pale)
        box(s*6.71,10,h,.15,5.12,.79,ash)
        box(s*6.81,11.62,h+.06,.088,1,.66,'7c3831')
        circle(x,10,h+.025,1.35,.095,shade)
        rail((s*4.62,13.19,h),(s*4.62,17.34,h))
        canisters(s,5.39,14,h)
        box(s*5.21,15,h-.17,1.71,3.35,.17,ash,.16,nonslip)
        # Signal bridge deck projects out either side of the foremast.
        box(s*3.27,13.26,h+2.4,1.09,6.67,.15,pale,.18,nonslip)
        rail((s*3.75,10.25,h+2.55),(s*3.75,16.31,h+2.55),.79)
        for y in (11.74,14.13,16.15):
            rod((s*3.06,y,h+1.63),(s*3.72,y,h+2.4),.082,steel,4)
        # Breakwater, stiffeners and foredeck fairleads.
        for a,b in [((0,41.6),(s*2.65,39.77)),((s*2.65,39.77),(s*4.61,37.61))]:
            p,q=[V((*v,z+.66)) for v in (a,b)]
            up=V((0,-.21,1.44))
            add([p,q,q+up,p+up],steel)
            rod(p+up,q+up,.074,pale,4)
            for t in (.18,.53,.89):
                u=p.lerp(q,t)
                rod(u+up,u+V((0,-1,0)),.071,shade,4)


def waist(z):
    tier(-12.83,5.5,z,7.91,2.55)
    tier(-12.83,-6.68,z+2.55,5.72,2.55)
    for s in sides:
        for y in (-9,1.84):
            vents(s*3.96,y,z+.95,s,3.4)
        door(s*3.96,-5.5,z,s)
        door(s*2.86,-8.32,z+2.55,s)
        launch(s,-.56,z+2.5)
        for a in (-3.54,2.01):
            box(s*4.48,a,z,.56,.58,.58,steel,.08)
            box(s*5.91,a,z,3.07,.32,.34,shade)
        rail((s*3.81,-5.83,z+2.55),(s*3.81,4.84,z+2.55))
        canisters(s,5.02,-11,z+2.55)
        box(s*4.95,-10,z+2.34,2.37,3.98,.21,pale,.29,nonslip)
        for y in (-6.21,4.65):
            box(4.56*s,y,z,1.18,1.39,1.63,steel,.16)
            vents(5.16*s,y,z+.49,s,1.14)


def hangar(z):
    tier(-30.27,-12.83,z,8.76,5.1,.44)
    h=z+5.1
    # Ribbed roller shutter and dark reveal between the two door tracks.
    box(0,-30.32,z,6.53,.13,4.59,ink)
    box(0,-30.41,z,6.14,.115,4.38,steel)
    for i in range(13):
        box(0,-30.49,z+.28+i*.31,6.08,.067,.074,ash)
    box(0,-30.51,z+4.51,6.89,.43,.36,pale)
    for s in sides:
        access(s*3.67,-30.54,z,5.1)
        for y in (-27.5,-20.35,-15.91):
            vents(4.38*s,y,z+3.42,s,2.72)
        door(s*4.38,-22.77,z,s)
        lifering(s*4.38,-24.18,z+1.43,s)
        rail((4.28*s,-29.72,h),(4.28*s,-13.28,h))
        box(3.58*s,-24.22,h,1.03,2.52,.93,steel,.13,pale)
        # External fire main with dog-leg drops.
        rod((s*4.51,-29.31,z+2.74),(s*4.51,-14,z+2.74),.099,shade,6)
        for y in (-29.31,-18,-14):
            post(s*4.51,y,z,.086,2.74,shade,6)
        box(4.92*s,-17.34,z,.99,3.15,.76,steel,.12,pale)
        box(3.67*s,-30.44,z+4.28,.51,.18,.23,'ffdca0')
    box(0,-20.34,h,4.54,5.18,1.08,steel,.41,nonslip)
    director(-20.61,h+1.08,-1,.89)
    post(0,-27,h,1.59,.35,steel,20)
    circle(0,-27,h+.02,2.24,.134,white)


def quarterdeck(z):
    # Small Wasp landing circle. Code letters face an approaching helicopter.
    circle(0,-36.25,z+.037,2.19,.198,white)
    stripe(0,-30.6,z+.046,0,-41.24,.18,white)
    for y in (-31,-41.27):
        stripe(-5.25,y,z+.032,5.25,y,.17,white)
    for s in sides:
        stripe(5.22*s,-31,z+.034,5.22*s,-41.3,.16,white)
        for i in range(5):
            y=-31.4-i*2.36
            box(5.48*s,y,z,.27,.42,.083,shade)
            box(5.48*s,y,z+.083,.18,.32,.063,'e1d9bb')
        for path in _glyphs['A' if s==-1 else 'D']:
            _stroke(path,.79,lambda p:(3.91*s+(p.x-3)*.165,-40.63+p.y*.165,z+.046),white)
        for j in range(4):
            y=-41.74+j*2.84
            x=s*(6.11+.052*(y+41.74))
            for i in range(6):
                a=y+.52*i
                rod((x,a,z),(x+s*.88,a,z-.52),.046,steel,3)
            for i in (1,2,3):
                u=x+s*.88*i/3
                rod((u,y,z-.52*i/3),(u,y+2.6,z-.52*i/3),.039,ash,3)
    # Limbo cradle and three longitudinally spaced barrels in the dark well.
    box(0,-45.66,z,4.15,6.83,.19,steel,.42,ink)
    for s in sides:
        box(1.97*s,-45.66,z+.19,.19,6.21,.43,ash)
        box(s*1.16,-45.66,z+.19,.39,5.56,.61,shade)
    rod((0,-48.41,z+.83),(0,-42.93,z+.83),.28,steel,8)
    for y in (-47.25,-45.66,-44.07):
        a=V((-.33,y,z+.53))
        d=V((.68,0,.73))
        for i,j,r,c in [(0,1.76,.308,ash),(1.76,2,.34,steel),(2,2.03,.234,ink)]:
            rod(a+d*i,a+d*j,r,c,10)
    # Towed body and stern A-frame, stowed for passage.
    box(0,-52.89,z,4.29,6.76,.22,shade,.42,deck)
    oval(0,-53.46,z+.96,.86,2.12,.77,'a4753d',10)
    for s in sides:
        for t in sides:
            rod((1.78*s,-53.04+t*2.82,z+.21),(1.62*s,-55.14,z+2.79),.159,ash,6)
        box(s*.87,-54.68,z+.92,.94,1.13,.12,steel)
        rail((s*2.21,-56.53,z),(s*4.57,-56.53,z))
    rod((-1.81,-55.14,z+2.79),(1.81,-55.14,z+2.79),.19,shade,8)
    rod((-.32,-55.14,z+2.79),(.32,-55.14,z+2.79),.42,steel,10)


def draw(z):
    import ariadne_masts
    bridge(z)
    waist(z)
    hangar(z)
    quarterdeck(z)
    stations=[('mk6',0,32,z+.87,0,1),('seacat',0,-27,z+5.45,0,-1)]
    stations.extend(('oerlikon',s*5.1,10,z+2.55,s,0) for s in sides)
    return ariadne_masts.draw(z),stations
