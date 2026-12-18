"""Kiev, winter 1987. Lane and parking apron reconstructed from aerials."""
from slip import *


def draw(H, L, flight):
    rng = random.Random('051')
    chalk = ('d2d3c7', 'c6c8bc', 'b4b9b2', 'caccbf')
    brick = ('955443', '905142', '925344', '8d5043')

    def axis(y):
        return -5 - (y+110)*.13

    def patch(points, z, color):
        add([(x, y, H+z) for x, y in points], color)

    def stroke(x, y, u, v, w, z, color):
        r = w/(2*hypot(u-x, v-y))
        a, b = (v-y)*r, (x-u)*r
        patch([(x+a,y+b),(u+a,v+b),(u-a,v-b),(x-a,y-b)], z, color)

    def track(a, b, offset, width, z, color):
        stroke(axis(a)+offset, a, axis(b)+offset, b, width, z, color)

    # Follow the changes of beam at the stern. Leave the grey landing
    # surface exposed right out to the port deck-edge lights.
    cuts = sorted([-L+.13, -.93*L, -.76*L, 43, *range(-124, 42, 12)])
    for a,b in zip(cuts, cuts[1:]):
        patch([(axis(a)+11,a), (flight(a/L,1)-.08,a),
               (flight(b/L,1)-.08,b), (axis(b)+11,b)], .01, rng.choice(brick))

    # Expansion joints, replacement panels and scuffs running with traffic.
    for y in range(-132,43,6):
        seam = axis(y)+11
        stroke(flight(y/L,-1)+.32,y,seam,y,.066,.021,'434e53')
        stroke(seam,y,flight(y/L,1)-.32,y,.066,.021,'734235')
    for i in range(-3,4):
        track(-130,42,i*3+.53,.055,.023,'475258')
    for y in range(-126,40,6):
        i = rng.randrange(-3,3)*3+.53
        track(y+.08,y+5.92,i+1.5,2.89,.012,rng.choice(('596165','50595d','576064')))
    for j in range(205):
        y = rng.uniform(-128,37)
        x = rng.choice(sides)*rng.uniform(.55,4)
        track(y,y+rng.uniform(.3,4.9),x,rng.uniform(.06,.36),
              .014+j*.000024,rng.choice(('485257','5f676a','50585d')))

    # Recessed tie-downs with a worn lip catching the light.
    for y in range(-132,42,4):
        for x in range(-34,17,4):
            if not flight(y/L,-1)+.44 < x < flight(y/L,1)-.44:
                continue
            if x > 0 and -42 < y < 38:
                continue
            apron = x > axis(y)+11
            stroke(x-.16,y,x+.16,y,.31,.025,'ae7560' if apron else '788184')
            stroke(x-.13,y+.03,x+.13,y+.03,.23,.027,'49352e' if apron else '313c41')

    # The solid and broken boundary stripes run side by side.
    for y in range(-132,42,6):
        end = min(y+6,42)
        track(y,end,10.6,.33,.043,rng.choice(chalk))
        track(y,y+4.2,9.35,.29,.043,rng.choice(chalk))
        track(y,end,0,.42,.045,rng.choice(('c99a58','b68a50','c39253')))
        track(y,y+3.55,1.16,.23,.045,rng.choice(chalk))
    for y in (-130,-73,-49,-1,23,41.5):
        stroke(axis(y)-9,y-1.17,axis(y)+10.6,y+1.378,.22,.049,rng.choice(chalk))

    # Transverse alignment bars and thin weathered circles, no H stencils.
    for y in range(-109,36,24):
        x = axis(y)
        def point(i,r):
            a = tau*i/56
            return x+r*cos(a), y+r*sin(a)
        for i in range(56):
            patch([point(i,6.1),point(i,6.39),point(i+1,6.39),point(i+1,6.1)],
                  .055,rng.choice(chalk))
        for s in sides:
            stroke(x+s*.5,y+s*.065,x+s*5.92,y+s*.77,.25,.058,rng.choice(chalk))
            p = x+s*3.45
            q = y+s*.4485
            stroke(p+.16,q-1.23,p-.16,q+1.23,.22,.061,rng.choice(chalk))
        for j in range(24):
            a = rng.uniform(0,tau)
            r = rng.uniform(2,5.5)
            p,q = x+cos(a)*r,y+sin(a)*r
            stroke(p,q,p-.19*sin(a),q+.19*cos(a),.18,.022,'424d52')

    # Alternating light and dark safety blocks around the port flare.
    for y in range(-126,42,2):
        a,b = flight(y/L,-1)+.68,flight((y+2)/L,-1)+.68
        stroke(a,y,b,y+2,.68,.046,'343d43' if y%4 else 'd2d3c8')
