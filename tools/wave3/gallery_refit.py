"""Deck fittings for the original wave 2 hulls, in Blender metres.

Stations refer to the geometry in tools/wave2. Period paint and motion are
interpretations for the close view. The original hull stays intact.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *
sys.path.append(str(Path(__file__).resolve().parents[1]/'wave2'))
from parking import positions

rubber = '1c262f'
canvas = 'cbb78c'
copper = 'ae7447'
oxide = 'b5563c'
enamel = 'e5dbbd'
blue = '416279'


def fixed(label, point):
    return moving(label, point, 'z', 0, 12)


def tractor(x, y, z, travel, color, tender):
    """A tug and service truck shunt on separate tracks between parked vehicles."""
    label = 'Deck service truck' if tender else 'Tow tractor'
    delay = 2 if tender else 0
    round_lamps = base.name in ('forrestal','kiev')
    roof = enamel if base.name in ('kiev','nimitz') else color
    with moving(label, (x,y,z), 'ty', travel, 12, delay):
        box(x,y,z+.27,1.53,3.84,.49,deck,.16)
        # Recess the chassis around the wheels, leaving the mudguards clear.
        box(x,y,z+.57,1.52,3.86,.38,deck,.12)
        box(x,y,z+.57,2.08,1.4,.38,color,.06)
        for end in sides:
            box(x,y+end*1.88,z+.57,2.08,.26,.38,color,.11)
        box(x,y,z+.94,2.08,4.02,.18,color,.11,steel)
        # Lower painted sill, corner posts, divided windshield and sun visor.
        box(x,y+.67,z+1.11,1.66,1.56,.25,color,.19)
        box(x,y+.67,z+1.36,1.66,1.56,.57,glass,.19)
        box(x,y+1.45,z+1.36,.052,.05,.57,color)
        box(x,y+.67,z+1.93,1.81,1.72,.12,roof,.14,pale)
        box(x,y+1.505,z+1.87,1.42,.13,.06,roof)
        post(x+.48,y+.61,z+2.05,.135,.05,black)
        post(x+.48,y+.61,z+2.10,.11,.15,orange)
        # The louvers sit just inside the forward bumper's outer face.
        box(x,y+2.014,z+.63,.83,.024,.41,ink)
        if base.name == 'kiev':
            for j in range(-4,5):
                box(x+j*.085,y+2.033,z+.66,.032,.018,.35,steel)
        else:
            for j in range(4):
                box(x,y+2.033,z+.665+j*.10,.77,.018,.032,pale)
        for s in sides:
            for t in sides:
                a = y+t*1.23
                box(x+s*.96,a,z+.94,.56,1.12,.14,white,.055)
                box(x+s*.827,y+.67+t*.56,z+1.35,.07,.08,.58,color)
                # Scrapes at the outer edge of the wheel guards.
                stripe(x+s*1.204,a-.26,z+1.083,x+s*1.19,a+.08*t,.033,shade)
                stripe(x+s*1.17,a+.15,z+1.083,x+s*1.18,a+.26,.021,rust)
            box(x+s*.83,y+.56,z+1.36,.05,.045,.57,color)
            box(x+s*.85,y+.26,z+1.26,.055,.16,.04,black)
            box(x+s*.64,y-2.01,z+.72,.38,.082,.16,red)
            u = x+s*.644
            box(u,y+2.012,z+.69,.39,.04,.27,black)
            if round_lamps:
                rod((u,y+2.03,z+.825),(u,y+2.05,z+.825),.108,enamel,10)
            else:
                box(u,y+2.04,z+.747,.265,.02,.155,white)
            box(u,y+2.035,z+.98,.19,.026,.055,orange)
            box(x+s*1.048,y,z+.68,.06,1.09,.24,black)
            for j in range(-2,3):
                box(x+s*1.085,y+j*.18,z+.68,.048,.082,.24,enamel)
        if tender:
            box(x,y-1.05,z+1.11,1.79,1.62,.78,color,.16)
            for s in sides:
                for j in range(5):
                    box(x+s*.9,y-1.05,z+1.18+j*.12,.04,1.14,.088,ash)
            post(x,y-1.1,z+1.89,.32,.09,deck,12)
        else:
            box(x,y-1,z+1.11,1.47,1.45,.33,color,.16)
            for j in range(-3,4):
                stripe(x-.48,y-1+j*.143,z+1.45,x+.48,y-1+j*.143,.061,black)
            for s in sides:
                rod((x+s*.54,y-1.94,z+.46),(x,y-3.1,z+.33),.084,steel)
            post(x,y-3.13,z+.21,.14,.27,gold)

    for t, suffix in ((1,' front axle'),(-1,' rear axle')):
        a = y+t*1.23
        with moving(label+suffix, (x,a,z+.46), 'ty', travel, 12, delay, radius=.46):
            rod((x-.79,a,z+.46),(x+.79,a,z+.46),.091,ink,8)
            for s in sides:
                def wheel(u,v,r,c):
                    rod((x+u*s,a,z+.46),(x+v*s,a,z+.46),r,c,24 if c==rubber else 12)
                wheel(.77,1.2,.46,rubber)
                wheel(1.2,1.24,.266,steel)
                wheel(1.24,1.27,.13,color)
                # One contrasting index mark per rim, staggered between axles.
                box(x+s*1.248,a+t*.186,z+.419,.018,.119,.082,ink)
                box(x+s*1.258,a+t*.186,z+.437,.008,.119,.046,white)


def traffic(x,y,z,d,color,service):
    tractor(x,y,z,d,color,False)
    tractor(x-3.8,y+d,z,-d,service,True)
    return x-1.5,y+d*.48,z+1


def frame(x,y,z,length,height,count,trim):
    # Start upright. Swing the net out over the hull about the inboard toe.
    h = length*.5
    for i in range(count+1):
        a = y-h+length*i/count
        rod((x,a,z),(x,a,z+height),.061 if i in (0,count) else .022,
            pale if i in (0,count) else canvas,4)
    for i in range(1,6):
        a = z+height*i/5
        rod((x,y-h,a),(x,y+h,a),.064 if i==5 else .022,trim if i==5 else ash,5)
    for s in sides:
        a = y+s*h
        rod((x,a,z+.06),(x+.02,y,z+height),.032,deck,4)
        rod((x,a,z+height),(x,a-s*.32,z+height),.077,enamel,6)
        rod((x,a,z),(x,a-s*.24,z),.133,shade,8)


def nets(x,y,z,width,height,count,trim,panels):
    x += .26
    z += .17
    stations = [y+(i-(panels-1)/2)*width for i in range(panels)]
    with fixed('Landing net hinges',(x,y,z)):
        a = width*panels*.5
        rod((x,y-a,z),(x,y+a,z),.093,deck,8)
        for j in range(panels+1):
            b = y-a+width*j
            box(x-.98,b,z-.27,2.26,.24,.188,steel,.04)
            rod((x-2.14,b,z-.92),(x,b,z),.11,shade,5)
            rod((x,b-.09,z),(x,b+.09,z),.16,copper,8)
    for i,a in enumerate(stations):
        with moving('Safety net %d'%(i+1),(x,a,z),'y',94,12,i*.74):
            frame(x,a,z,width-.24,height,count,trim)
    return x+.59,y,z+.59*height


def lifering(x,y,z,r,paint):
    n = 16
    def point(i):
        return x,y+r*cos(i*tau/n),z+r*sin(i*tau/n)
    for i in range(n):
        rod(point(i),point(i+1),r*.244,enamel if i%4==1 else paint,7)


def fenders(x,y,z,reach,paint,profile):
    # Extend the two existing davit heads just past the orange gunwale.
    z += 4.17
    a = x+reach
    with fixed('Boat guard outriggers',(x,y,z)):
        for s in sides:
            b = y+2.37*s
            rod((x,b,z),(a,b,z),.114,steel,8)
            rod((x*.83,b,z-.79),(a-.18,b,z),.064,pale)
            rod((a,b-.13,z),(a,b+.13,z),.15,copper,8)
        rod((a,y-2.37,z),(a,y+2.37,z),.048,ash)
    for i,s in enumerate(sides):
        b = y+2.37*s
        length = 1.84 + i*.22
        with moving(('After' if i==0 else 'Forward')+' fender',(a,b,z),'x',s*17,4+i*2,.61*i):
            c = z-length
            rod((a,b,z),(a,b,c+.47),.043,canvas)
            post(a,b,c+.44,.095,.23,deck)
            if profile=='tyre':
                lifering(a,b,c,.433,rubber)
            else:
                r = .34 if profile=='cork' else .44
                post(a,b,c-.39,r,.81,paint,12)
                post(a,b,c+.42,r,.15,shade,12,.28)
                post(a,b,c-.54,r*.28,.15,shade,12,1/.28)
                for j in sides:
                    post(a,b,c+j*.27-.053,r+.022,.105,enamel,12)
                if profile=='cork':
                    for j in range(8):
                        t = j*tau/8
                        post(a+r*cos(t),b+r*sin(t),c-.4,.027,.81,canvas,4)
    return a,y,z-1.57


def stairs(x,y,z,length,steps,trim):
    # The platform is borne on brackets at the sheer, with the flight
    # rotating aft from two pins. A loose buoy hangs over the landing.
    x += .84
    with fixed('Boarding platform',(x,y,z)):
        box(x-.36,y+.78,z-.22,2.05,1.61,.23,steel,.09,deck)
        for s in sides:
            a = x+s*.53
            rod((x-1.59,y+.78,z-1.21),(a,y+.78,z-.16),.097,shade)
            box(a,y,z-.18,.22,.41,.32,ash,.043)
            rod((a-.15,y,z),(a+.15,y,z),.142,copper,8)
        rail((x+.57,y+.13,z),(x+.57,y+1.47,z),1.19)
        rail((x+.57,y+1.47,z),(x-1.27,y+1.47,z))
        box(x+.67,y+.81,z+1.13,.37,.13,.12,steel)
    with moving('Accommodation ladder',(x,y,z),'x',24,12):
        for s in sides:
            a = x+.51*s
            box(a,y-length/2,z-.11,.111,length,.22,ash,0,pale)
            rail((a,y-.31,z),(a,y-length+.09,z),.89)
            rod((a,y-.31,z+.89),(a,y-length+.09,z+.89),.055,trim)
        for j in range(steps):
            b = y-(j+.5)*length/steps
            box(x,b,z-.09,.97,.27,.083,deck,0,'99856a')
            stripe(x-.42,b-.094,z,x+.42,b-.094,.062,enamel)
    with moving('Landing buoy',(x+.82,y+.81,z+1.19),'x',12,3,.7):
        rod((x+.82,y+.81,z+1.19),(x+.82,y+.81,z+.89),.047,canvas)
        lifering(x+.82,y+.81,z+.54,.37,orange)
    return x,y-length*.32,z-.11


def reels(x,y,z,r,turn,paint):
    """Matched horizontal warping drums in raised cheeks on the quarterdeck."""
    height = z+r+.28
    with fixed('Winch bed',(x,y,z)):
        box(x,y,z,2.07,4.85*r,.17,steel,.13,deck)
        for s in sides:
            b = y+1.18*r*s
            rod((x-.94,b,height),(x+.94,b,height),.123,black,8)
            for t in sides:
                a = x+t*.79
                for j in sides:
                    rod((a,b+j*r*.67,z+.14),(a,b,height),.085,ash)
                rod((a-.09,b,height),(a+.09,b,height),.19,shade,10)
    for i,s in enumerate(sides):
        b = y+1.18*r*s
        with moving(('Aft' if i==0 else 'Forward')+' warping drum',(x,b,height),'x',s*turn,6,i*.88):
            rod((x-.58,b,height),(x+.58,b,height),r*.68,deck,12)
            for j in range(8):
                a = x-.54+j*.135
                rod((a,b,height),(a+.117,b,height),r*.74,canvas,12)
            for t in sides:
                a = x+t*.56
                rod((a,b,height),(a+t*.062,b,height),r,paint,16)
                a += .064*t
                for k in range(6):
                    angle = k*tau/6
                    rod((a,b,height),(a,b+r*.91*cos(angle),height+r*.91*sin(angle)),
                        .044,gold if k==0 else pale,4)
    return x,y,height


def vents(x,y,z):
    with fixed('Fan trunk',(x,y,z)):
        box(x,y,z,2.74,6.39,.47,shade,.21,black)
        for a in [-2.98,0,2.98]:
            box(x,y+a,z+.46,2.62,.14,.22,steel)
    for i,s in enumerate(sides):
        a = x-1.25*s
        b = y+1.48*s
        with moving(('Aft' if i==0 else 'Forward')+' ventilation lid',(a,b,z+.55),'y',-s*51,12,2*i):
            box(x,b,z+.52,2.51,2.72,.14,ash,.07,deck)
            rod((a,b-1.43,z+.55),(a,b+1.43,z+.55),.098,steel,8)
            for j in range(-3,4):
                box(x,b+.33*j,z+.659,2.23,.22,.098,steel,0,pale,dy=.1)
            for t in sides:
                box(x+1.18*t,b,z+.659,.09,2.71,.09,ash)
            for t in sides:
                post(x+s,b+t*.36,z+.73,.046,.15,copper)
            rod((x+s,b-.36,z+.88),(x+s,b+.36,z+.88),.05,gold)
    return x,y,z+1.41


# Carrier positions avoid the fixed vehicles in decks.paint and the island.
# Boat positions are the actual davit origins. Net hinges follow the landing
# station breadth rather than the moulded beam.
stations = [
    ('nimitz', traffic, 29,-78,19.8,12,gold,oxide),
    ('forrestal', traffic, 25,53,19.2,10,enamel,gold),
    ('kittyhawk', traffic, 26,61,19.4,11,gold,white),
    ('kiev', traffic, 11,-81,16,11,blue,oxide),

    ('kirov', nets, 13.7,-104,8.25,5.2,1.98,16,oxide,3),
    ('kresta1', fenders, 6.91,2.15,5.64,2.09,oxide,'cork'),
    ('kresta2', nets, 7.98,-64,5.87,4.05,1.65,13,oxide,3),
    ('kynda', stairs, 7.90,11,5.19,7.68,20,oxide),
    ('ticonderoga', nets, 8.24,-51,6.18,4.53,1.88,14,pale,3),
    ('longbeach', stairs, 11.15,4,6.72,10.27,28,enamel),
    ('belknap', fenders, 6.87,-5,5.32,2.03,blue,'rubber'),
    ('leahy', stairs, 8.10,12,5.64,8.21,21,canvas),
    ('virginia', vents, 4.44,-75,8.52),
    ('california', nets, 8.19,-75,6.05,4.7,1.64,15,gold,2),

    ('leander', fenders, 5,-2,4.21,1.98,rubber,'tyre'),
    ('type21', nets, 6.21,-44,4.61,4.13,1.57,13,white,2),
    ('bristol', stairs, 8.4,21,5.83,9.48,25,blue),
    ('kashin', fenders, 5.62,-3,4.72,2.78,oxide,'rubber'),
    ('grisha', reels, 2.44,-30,3.13,.54,210,oxide),
    ('petya', fenders, 3.26,-7,2.93,1.82,canvas,'cork'),
    ('kidd', nets, 8.36,-44,6.14,4.47,1.72,14,gold,3),
    ('knox', fenders, 5.825,-13.38,8.28,1.99,orange,'rubber'),
    ('garcia', nets, 6.59,-39,5.18,3.92,1.44,12,pale,2),
    ('brooke', reels, 3.17,-51,5.18,.73,290,blue),
    ('adams', stairs, 7.15,16,5.16,7.57,19,gold),
]

for key, draw, *args in stations:
    refit(key)
    finish(draw(*args),parking=positions(key) if draw is traffic else None)
