"""Kirov 092. Stepped forward galleries, starboard and port.
DN-SN-86-00676 for deck outline and DN-SC-90-03791 for the outboard face.
"""
from slip import *
import orlan_rafts


class Shrouded:
    @staticmethod
    def draw(b):
        from batteries import ak630
        from coastal import compact_painter
        ak630.draw(compact_painter(),pivot_y=.48,shrouded=True)


def draw(s):
    # A continuous sloped wall closes the space below the gun platforms.
    # Return the underside into the sheer instead of leaving exposed webs.
    def level(h,x,stern,bow):
        return [(s*a,y,h) for a,y in [
            (8.995,stern),(x-.82,stern),(x,stern+.82),
            (x,bow-.67),(x-.67,bow),(8.995,bow)][::s]]
    hull=level(7.57,13.44,37.08,52.05)
    foot=level(8.23,15.32,37,52.18)
    sill=level(8.39,15.30,37.03,52.15)
    top=level(11.83,14.79,37.55,51.63)
    lip=level(11.86,14.85,37.49,51.69)
    deckline=level(12,14.85,37.49,51.69)
    add(hull[::-1],shade)
    for a,b,c in [(hull,foot,shade),(foot,sill,deck),(sill,top,steel),
                  (top,lip,shade),(lip,deckline,ash)]:
        join(a,b,c)
    add(deckline,'985344')

    # Clipped after platform. Keep the higher station on its original axis.
    def step(h,k):
        return [(s*x,y,h) for x,y in [
            (10.52,37.49+.22*k),(14.03-.55*k,37.49+.22*k),
            (14.85-.27*k,38.31+.56*k),(14.85-.27*k,41.87-1.04*k),
            (14.6-.88*k,42.12-.49*k),(10.52,42.12-.16*k)][::s]]
    loft([step(11.99,0),step(12.56,1),step(12.62,1)],steel,'8a473d')
    for i in range(3):
        box(s*11.51,42.73-.27*i,12,1.09,.29,.155*(i+1),steel,top=ash)
    for x in (10.94,12.08):
        rod((s*x,42.83,12),(s*x,41.79,12.62),.052,shade,4)

    # Thin two-course lifelines. Keep a clear arc across each barrel.
    def fence(path):
        points=[V((s*x,y,h)) for x,y,h in path]
        for a,b in zip(points,points[1:]):
            n=ceil((b-a).length/1.94)
            for i in range(n):
                post(*a.lerp(b,i/n),.033,.73,ash,4)
            for height,r,c in ((.34,.022,steel),(.73,.034,pale)):
                lift=V((0,0,height))
                rod(a+lift,b+lift,r,c,3)
        post(*points[-1],.033,.73,ash,4)
    fence([(14.52,38.92,12.62),(13.46,37.78,12.62),(10.62,37.78,12.62),
           (10.62,41.77,12.62),(10.62,42.68,12),(10.62,51.57,12),
           (14.09,51.57,12),(14.72,50.94,12)])
    fence([(14.52,38.92,12.62),(14.52,40.79,12.62),(14.72,42.16,12),(14.72,50.94,12)])

    # Flattened drain openings, narrow vertical trunks and the dark runs
    # beneath them. Follow the rake of the face rather than floating upright.
    def face(y,h,d=0):
        return V((s*(15.30-.51*(h-8.39)/3.44+d),y,h))
    def plate(y,h,w,l,d,c):
        add([face(y+u,h+t,d) for u,t in
             [(-w/2,0),(w/2,0),(w/2,l),(-w/2,l)][::s]],c)
    for y in (40.64,47.7):
        plate(y,8.55,.25,3.21,.016,shade)
        rod(face(y,8.55,.087),face(y,11.72,.087),.094,ash,6)
        for h in (8.83,10.18,11.49):
            rod(face(y-.21,h,.07),face(y+.21,h,.07),.068,deck,4)
    for y,h,w in ((39.02,10.76,.36),(45.29,9.91,.94),(49.62,10.53,.54)):
        # The lower ends feather back to hull paint. Avoid identical
        # rectangular stains on an otherwise continuous sheet of steel.
        length=.56+.91*w
        for d,k in ((-.21,1),(.19,.72)):
            wide=w*.19
            v=y+w*d
            mark=[face(v-wide*.26,h-length*k,.016),face(v+wide*.07,h-length*k,.016),
                  face(v+wide,h-.04,.016),face(v-wide,h-.04,.016)]
            add(mark[::s],'687b83')
            start=len(base.colors)-(16 if s>0 else 8)
            base.colors[start:start+8]=[channel/255 for channel in bytes.fromhex(steel+'ff')]*2
        plate(y,h-.075,w+.15,.46,.029,ash)
        plate(y,h,w,.31,.046,deck)
        plate(y,h+.063,w-.11,.21,.059,ink)
        rod(face(y-w*.62,h+.36,.095),face(y+w*.62,h+.36,.095),.082,steel,4)
    orlan_rafts.draw(s)
