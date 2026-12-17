"""Volksmarine Project 1159 escort, 1987 exterior impression.
Invented signal exercise, deck fittings and colours. Bow +Y, dimensions in metres.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import waterline_fade,bake,soft_patch
from leygues import sheer_rail
from kortenaer import access,grille,rescue

oxide='8f5445'
grey='91a5ab'
linen='e9dfc6'
navy='1b3651'
yellow='ffce31'
signal='ff3921'
canvas='526864'


def shell():
    prev=None
    for y,w,m,h in [
        (-48.2,3.61,3.06,3.64),(-46,4.14,3.6,3.64),(-42,4.79,4.36,3.64),
        (-36,5.37,5.09,3.64),(-30,5.78,5.59,3.64),(-23,6.1,5.96,3.64),
        (-16,6.25,6.18,3.64),(-9,6.3,6.29,3.64),(-2,6.3,6.3,3.64),(-.9,6.3,6.3,5.58),
        (9,6.3,6.28,5.58),(16,6.24,6.08,5.58),(22,6.06,5.68,5.58),
        (26,5.8,5.22,5.71),(30,5.33,4.64,5.95),(37,3.84,3.02,6.42),
        (41,2.72,1.95,6.78),(45,1.33,.84,7.14),(48.2,.038,.021,7.58)]:
        bow=max(y/48.2,0)**4
        tail=max(-y/48.2,0)**9
        u=y-4.17*bow+.86*tail
        d=3.88-2.49*tail-1.94*bow
        half=[(w,y,h),(w,y,h-.17),(m,u,.53),(.994*m,u,.33),(.976*m,u,-.36),
              (.89*m,u+tail,-d*.65),(.65*m,u+tail,-d*.91),(.24*m,u+tail,-d)]
        row=half+[(-x,l,z) for x,l,z in reversed(half)]
        if prev:
            colors=[pale,grey,white,black,'9e4033',red,'743638']
            join(prev,row,[oxide]+colors+['612e2e']+colors[::-1])
            waterline_fade(base,0.79)
            for s in sides:
                sheer_rail((s*prev[0][0],*prev[0][1:]),(s*w,y,h),.89)
                def paint(points,c,e=.034):
                    def surface(i,j):
                        a=V(prev[1]).lerp(V(prev[2]),j)
                        x,l,z=a.lerp(V(row[1]).lerp(V(row[2]),j),i)
                        return s*(x+e),l,z
                    add([surface(i,j) for i,j in points][::s],c)
                for i in (.13,.45,.81):
                    paint([(i,0),(i,.06),(i+.049,.06),(i+.049,0)],deck)
                    paint([(i,.06),(i+.009,random.uniform(.16,.48)),(i+.036,.06)],
                          random.choice(['817e76','85898a','828f92']))
                if y==45:
                    for r,c,e in [(.163,shade,.051),(.123,ink,.089)]:
                        paint([(.55+r*cos(j*pi/6),.25-.68*r*sin(j*pi/6)) for j in range(12)],c,e)
                if y==37:
                    for i,ch in enumerate('141'):
                        for j,rowbits in enumerate((2,6,2,2,7) if ch=='1' else (5,5,7,1,1)):
                            for k in range(3):
                                if rowbits & (4>>k):
                                    a=.5+s*((i-1)*4+k-1)*.045-.0225
                                    for t,c,e in [(.024,ink,.066),(0,white,.09)]:
                                        l=a-t*s*.53
                                        b=.192+j*.092+t
                                        paint([(l,b),(l,b+.092),(l+.045,b+.092),(l+.045,b)],c,e)
        else:
            add(row[::-1],steel)
            rail((-w,y,h),(w,y,h))
        prev=row
    add(row,grey)
    oval(0,36,-2.54,1.81,7.48,1.95,'573b38',14)
    for s in sides:
        box(s*1.73,-43,-3.89,.31,2.62,2.99,red,.093,dy=.76)
        rod((s*1.87,-36,-1.95),(s*1.87,-40,-2.47),.24,red)
        for i in range(4):
            a=i*pi/2+.44
            rod((s*1.87,-40,-2.47),(s*1.87+1.12*cos(a),-40.27,-2.47+1.12*sin(a)),.29,'b48a59',6,.56)


def houses():
    for a,b,z,w in [(-29,20,3.64,8.36),(-24,-13,6.14,6.74),(1,18,6.14,7.6)]:
        box(0,(a+b)/2,z,w,b-a,2.32,ash,.68)
        box(0,(a+b)/2,z+2.32,w+.45,b-a+.45,.18,pale,.76,oxide)
        for s in sides:
            x=w*.5
            for i in range(7 if z<5 else int((b-a)/3.8)):
                y=a+2.35+3.8*i
                if i%4==0:access(s,x,y,z)
                elif i%4==2:grille(s,x,y,z+.42,2.71)
                else:
                    for j in (-1,0,1):
                        for u,r,c in [(0,.26,pale),(.08,.183,ink)]:
                            rod((s*(x+u-.02),y+j,z+1.64),(s*(x+u+.08),y+j,z+1.64),r,c,9)
            if z<5:
                for y in (-27,-13):
                    rescue(s,x+.19,y+1.45,z+1.23)
                for start,end in [(-28,-15),(-3,19)]:
                    rail((s*4.34,start,6.14),(s*4.34,end,6.14))
            elif b<0:rail((s*3.49,-23.4,8.64),(s*3.49,-13.6,8.64))
    # Faceted wheelhouse, dark wraparound glazing, angled visor.
    box(0,12.3,8.64,7.6,7.86,1.17,grey,1)
    box(0,12.3,9.81,7.62,7.88,1.06,glass,1,dy=.26)
    box(0,12.56,10.87,8.29,8.62,.23,pale,1.19,deck)
    for j in range(-4,5):
        box(.7*j,16.25,9.81,.106,.14,1.06,white,dy=.26)
        if j<4:
            box(.7*j+.35,16.47,10.52,.57,.05,.29,'4c7787',dy=.07)
    for s in sides:
        for j in range(8):
            box(s*3.81,9.36+j*.84,9.81,.14,.11,1.06,pale,dy=.26)
        box(s*4.47,12,8.64,2.68,5.92,.21,steel,.34,oxide)
        box(s*4.64,14.8,8.85,2.09,.24,1.12,ash)
        box(s*5.69,12,8.85,.18,5.64,1.12,ash)
        box(s*5.79,13.9,9.31,.14,.76,.37,'169678' if s>0 else signal)
        rod((s*4.27,11.2,6.14),(s*5.66,11.2,8.68),.104,steel)
        post(s*4.96,13.92,8.85,.17,1.52,steel)
        oval(s*4.96,13.92,10.42,.31,.31,.23,white)
    stack(0,-7,6.14,8.42,5.19)
    for s in sides:
        rod((s*2.16,-4.33,6.29),(s*1.94,-6.89,14.81),.128,white)
        rod((s*1.94,-6.89,14.81),(s*1.94,-7.42,14.81),.127,deck)
        rod((s*3.07,-14,8.64),(s*3.61,-17,17.76),.096,shade,5,.32)
    post(0,-19,8.64,1.39,1.47,steel,12,.81)
    oval(0,-19,10.5,1.48,1.48,1.47,linen,12)


def mast():
    def leg(i,s,j):
        return (s*(1.81-.22*i),4.5-.31*i+j*(1.86-.21*i),8.64+1.96*i)
    for i in range(6):
        for s in sides:
            for j in sides:
                a=leg(i,s,j)
                rod(a,leg(i+1,s,j),.131,steel,5)
                rod(a,leg(i,-s,j) if j==s else leg(i,s,-j),.074,pale,4)
                rod(a,leg(i+1,-s,j) if (j==s)==(i%2==0) else leg(i+1,s,-j),.078,ash,4)
    for z,y,w in [(12.56,3.88,5.32),(16.48,3.26,4.17),(20.4,2.64,3)]:
        box(0,y,z,3.31,2.91,.18,steel,.46,deck)
        for s in sides:
            rod((0,y,z),(s*w,y,z),.115,pale)
            rod((s*.79,y,z-1.33),(s*w*.89,y,z),.084,shade)
            post(s*w,y,z,.059,.96,shade)
            post(s*w,y,z+.96,.133,.24,white)
    # Slender topmast aft of the turning basket.
    rod((0,2.31,16.48),(0,-.74,16.48),.138,steel)
    rod((0,2.34,14.52),(0,-.74,16.48),.104,ash)
    post(0,-.74,16.48,.136,9.41,deck,6,.41)
    for s in sides:
        for z,w in [(22,1.4),(24.6,.86)]:
            rod((0,-.74,z),(s*w,-.74,z),.069,steel)
            post(s*w,-.74,z,.052,.56,pale)
    post(0,-.74,25.89,.129,.21,white)
    post(0,2.64,20.58,.46,.93,ash)
    with moving('Lattice crown',(0,2.64,21.44),'z',360,6):
        post(0,2.64,21.38,.29,.88,deck)
        for k in range(-5,6):
            x=k*.48
            y=2.64+.092*x*x
            rod((x,y,21.88),(x,y-.31,23.59),.064,pale)
            if k<5:
                for j in range(5):
                    rod((x,y-.077*j,21.88+.427*j),(x+.48,2.64+.092*(x+.48)**2-.077*j,21.88+.427*j),.048,steel,4)
            if k%2==0:rod((0,2.64,21.66),(x,y-.19,22.94),.063,shade)
    post(0,.7,6.14,.19,10.82,shade,7,.65)
    rod((0,.7,11.26),(0,3.82,12.56),.108,steel)
    for s in sides:
        if s<0:rod((-5.32,3.88,12.56),(-4.83,-4.74,3.64),.024,linen,3)
        post(s*4.92,3.88,3.64,.032,8.92,linen,4)
        post(s*5.04,3.88,3.64,.024,8.92,linen,4)
    with moving('Running up colours',(4.92,3.88,7),'tz',2.91,12):
        for j,pair in enumerate([(navy,white),(signal,yellow),(yellow,navy)]):
            z=6.26+j*1.2
            post(4.92,3.88,z,.063,.92,white,5)
            def cloth(t,h):
                return (4.92+.51*t+.149*sin(t*7),3.88-1.31*t,z+h-.18*t)
            for i in range(8):
                for k in range(2):
                    for s in sides:
                        add([cloth((i+a)/8,(k+b)*.46) for a,b in [(0,0),(1,0),(1,1),(0,1)]][::s],
                            pair[(k+i//4)%2])


def seamanship():
    for s in sides:
        for y in (-12.78,-7.82):
            post(s*5.08,y,3.64,.21,2.39,steel)
            rod((s*5.08,y,5.86),(s*4.73,y,9.37),.151,pale)
            rod((s*4.73,y,9.31),(s*3.42,y,9.68),.123,ash)
            rod((s*3.42,y,9.68),(s*3.42,y,7.43),.043,black)
        # Tender stowed in chocks with a varnished gunwale.
        x=s*3.52
        for y in (-12.21,-8.51):box(x,y,6.14,1.53,.24,.53,steel)
        box(x,-10.3,6.55,1.42,5.28,.83,white,.56,t=1.34)
        box(x,-10.3,7.38,1.97,7.12,.11,'b87b45',.79,deck)
        for j in range(-2,3):box(x,-10.3+1.16*j,7.49,1.73,.45,.09,linen)
        for y in (-22,-19.51,-17.02):
            rod((s*2.63,y-1,9.24),(s*2.63,y+1,9.24),.51,white,9)
            for j in sides:
                box(s*2.63,y+.61*j,8.64,1,.14,.28,shade)
                rod((s*2.63,y+.57*j,9.24),(s*2.63,y+.7*j,9.24),.54,steel,9)
        for y,x in [(-44,3.09),(-31,4.77),(-4,5.4)]:
            box(s*x,y,3.64,.69,1.52,.14,shade)
            for j in sides:
                post(s*x,y+.4*j,3.78,.174,.44,black)
                post(s*x,y+.4*j,4.22,.216,.081,steel)
        rod((s*.48,-30.42,3.64),(s*.48,-29,6.67),.071,pale)
        for j in range(4):circle(s*2.21,-43,3.658,.43+.08*j,.071,'deb280')
    for j in range(9):
        box(0,-30.42+.145*j,3.79+.287*j,.91,.29,.081,ash)
    for s in sides:
        for y in (22.6,24.1):
            box(s*3.91,y,5.58,1.34,1.05,1.68,steel,.12,canvas)
            box(s*3.91,y,7.26,1.44,1.15,.19,pale,.14,deck)
            for j in sides:
                box(s*4.596,y+.31*j,5.72,.061,.079,1.54,linen)
        for i in range(4):
            circle(s*2.51,21.47,5.59,.38+.067*i,.057,linen)
    for y,z in [(-37.3,3.64),(30,5.72)]:
        post(0,y,z,2.57,.84,steel,14)
        box(0,y,z+.84,4.94,5.48,1.72,canvas,.95,dy=-.13,t=.74)
        for j in (-1,0,1):
            box(0,y+1.06*j,z+2.56,3.68,.11,.03,linen)
            for s in sides:
                rod((s*2.48,y+1.06*j,z+.84),(s*1.84,y+1.06*j,z+2.58),.059,linen)
    post(0,-47.99,3.64,.078,4.29,pale)
    post(0,47.32,7.43,.069,2.66,pale)
    for s in sides:
        post(1.26*s,38.2,6.43,.64,.53,steel)
        post(1.26*s,38.2,6.96,.42,.54,black)
        post(1.26*s,38.2,7.5,.57,.1,ash)
        rod((1.26*s,38.2,6.95),(.94*s,44.12,7.16),.111,deck)


def semaphore():
    # Seaman facing the starboard rail. Two independently timed hand flags.
    x,y,z=4.02,-31.88,3.64
    def p(a,b,h):return x+a,y+b,z+h
    soft_patch(base,x,y,z+.018,.59,.76,'5e3c37',oxide)
    for s in sides:
        box(*p(.054,.2*s,0),.36,.18,.149,black,.047)
        rod(p(0,.2*s,.13),p(.052,.173*s,.54),.112,navy,8)
        rod(p(.052,.173*s,.51),p(0,.105*s,.91),.121,navy,8,1.12)
    box(*p(0,0,.818),.342,.441,.57,navy,.071,t=1.21)
    box(*p(0,0,.921),.443,.51,.476,'f76529',.069,t=1.06)
    box(*p(0,0,1.111),.462,.534,.071,linen,.068)
    box(*p(.235,0,.931),.023,.037,.45,black)
    post(*p(0,0,1.39),.114,.112,'b77757')
    oval(*p(.033,0,1.597),.151,.143,.184,'d9986e',10)
    for s in sides:
        oval(*p(.166,s*.061,1.61),.018,.022,.017,ink,6)
        oval(*p(.014,s*.141,1.555),.038,.029,.052,'c67d55',6)
    oval(*p(.18,0,1.565),.033,.032,.039,'c37d55',6)
    post(*p(.033,0,1.667),.166,.076,navy)
    post(*p(.033,0,1.743),.196,.075,white,10,.84)
    box(*p(.2,0,1.681),.163,.23,.031,navy,.056)
    for s in sides:
        pivot=p(0,.245*s,1.321)
        with moving('Fore flag' if s>0 else 'Aft flag',pivot,'x',s*99,4 if s>0 else 6):
            def q(d,b=0,a=0):
                return p(a,s*(.245+.853*d+.522*b),1.321-.522*d+.853*b)
            rod(q(-.076),q(.34),.108,navy,8,.93)
            rod(q(.312),q(.63,0,.061),.098,navy,8,.84)
            rod(q(.53,0,.043),q(.596,0,.058),.093,linen,8)
            oval(*q(.667,0,.06),.082,.093,.088,white,8)
            rod(q(.51,0,.061),q(1.43,0,.061),.031,'d3975b',7)
            def fabric(i,j):
                return q(.82+.6*i,.61*j,.061+.103*j*sin(8*j+2*i))
            for j in range(6):
                for i in range(6):
                    for face in ([(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]):
                        for r in sides:
                            add([fabric((i+a)/6,(j+b)/6) for a,b in face][::r],
                                signal if i+face[1][0]>j else yellow)


begin('koni',96.4)
for build in (shell,houses,mast,seamanship,semaphore):
    build()
    print(build.__name__,sum(len(f)-2 for f in base.f))
bake(base,2.04)
finish((4.02,-31.88,4.98))
