"""Newport, hull 1179. Class impression in late Cold War haze grey."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

haze='8895a5'
nonskid='495864'

def shell():
    begin('newport',159.106)
    prev=None
    for y,b,m,h in [(-79.166,9,7,6.6),(-69,9.7,8.7,6.6),(-55,10.4,10,6.6),
                    (-38,10.668,10.62,6.6),(-20,10.668,10.668,6.6),(0,10.668,10.668,6.6),
                    (14,10.668,10.63,6.6),(26,10.6,10.36,6.6),(36,10.46,9.8,7.1),
                    (47,9.6,8.2,8),(55,8.2,6.3,8.63),(64,5.4,3.1,9.26),
                    (68,3,1.4,9.57),(69.5,.08,.08,9.7)]:
        r=max(0,y/69.5)**6*5
        d=5.4-max(0,-y-56)*.135-r*.38
        edge=[(b,y,h),(b,y,h-.22),(m,y-r,.62),(m*.99,y-r,.28),
              (m*.976,y-r,-.58),(m*.94,y-r,-d*.72),(m*.82,y-r,-d*.93),(m*.49,y-r,-d)]
        q=edge+[(-x,a,z) for x,a,z in reversed(edge)]
        if prev is None:add(q[::-1],haze)
        else:
            c=[ash,haze,deck,tar,'9f4940',red,'723b39']
            join(prev,q,[nonskid]+c+['64363b']+c[::-1])
            for s in sides:
                if y!=14 and y!=26:
                    rail((prev[0][0]*s,*prev[0][1:]),(b*s,y,h))
                def patch(a,t,w,l,color,e=.048):
                    def pt(i,j):
                        x,Y,z=V(prev[1]).lerp(V(q[1]),i).lerp(V(prev[2]).lerp(V(q[2]),i),j)
                        return (s*(x+e),Y,z)
                    add([pt(a,t),pt(a,t+l),pt(a+w,t+l),pt(a+w,t)][::s],color)
                for j in range(4):
                    a=.08+.23*j
                    patch(a,.04,.038,.052,deck)
                    patch(a,.092,.019,random.uniform(.1,.43),'797f86')
                    patch(a,.092,.005,.11,rust,.054)
                if y in (-69,64):
                    for j,ch in enumerate('1179'):
                        glyph={'1':'010110010010111','7':'111001010010010','9':'111101111001111'}[ch]
                        for i,v in enumerate(glyph):
                            if v=='1':
                                a=.49+s*(j*4+i%3-7)*.039
                                t=.18+i//3*.058
                                patch(a-.012*s,t+.014,.039,.058,ink,.085)
                                patch(a,t,.039,.058,white,.12)
                if y==55:
                    patch(.42,.39,.23,.18,shade)
                    patch(.46,.42,.16,.12,black,.075)
                    patch(.53,.57,.025,.4,rust)
        prev=q
    add(q,haze)
    # Recessed-looking transom gate with close-set external ribs.
    box(0,-79.18,1.1,12,.14,5.42,tar)
    box(0,-79.27,1.23,11.66,.18,5.1,shade)
    for j in range(-6,7):
        box(j*.91,-79.4,1.28,.16,.14,4.98,steel)
    for z in (1.31,3.65,5.98):
        box(0,-79.47,z,11.75,.16,.22,ash)
    for s in sides:
        x=4*s
        rod((x,-56,-3),(x,-69,-3.6),.34,red,8)
        for i in range(5):
            a=tau*i/5
            rod((x,-69,-3.6),(x+1.61*cos(a),-69.4,-3.6+1.61*sin(a)),.44,'967350',6,.53)
        box(x,-73,-5.26,.53,3.6,4.42,red,.16,dy=.63)

def foredeck():
    # Stowed centre ramp with broad side girders and overhanging twin horns.
    box(0,49,6.65,6.6,39,3.21,steel,.72,nonskid)
    for i in range(39):
        box(0,30+i,9.86,5.96,.14,.078,shade)
    for s in sides:
        x=3.43*s
        box(x,49,9.31,.63,39,1.09,ash,.14,deck)
        stripe(s*2.65,30,9.98,s*2.65,68,.17,gold)
        rail((x,30,10.4),(x,58,10.4))
        for j in range(14):
            y=31+2*j
            box(s*3.32,y,7+y*.018,.19,.25,2.08,paint)
        # Sloping box sections, with an inset web between the flanges.
        x=3.95*s
        for a,b in [(49,65),(65,79.5)]:
            def chord(y,z):
                return (x,y,9.5+.255*(y-49)+z)
            def profile(y):
                X,Y,Z=chord(y,0)
                return [(X+.46,Y,Z+.62),(X+.46,Y,Z-.62),(X-.46,Y,Z-.62),(X-.46,Y,Z+.62)]
            p,q=profile(a),profile(b)
            add(p[::-1],shade)
            join(p,q,steel)
            add(q,shade)
            for z in (-.63,.63):
                rod(chord(a,z),chord(b,z),.14,pale,4)
            for i in range(8):
                y=a+(b-a)*i/8
                _,Y,Z=chord(y,0)
                box(x,Y,Z-.71,1.09,.19,1.48,ash)
            rail(chord(a,.65),chord(b,.65))
        box(x,59,8.9,1.31,4,3.48,haze,.18,t=.8)
        rod((x,64,9),(x,65,13.55),.51,shade,8)
        rod((x,54,10.6),(x,65,13.55),.14,tar)
        rod((x-.71,77,16.68),(x+.71,77,16.68),.78,shade,12)
        rod((x-.79,77,16.68),(x+.79,77,16.68),.36,ochre,12)
        rod((x,77,16.69),(s*3.2,68,9.91),.083,black)
        for y in (35,42,49):
            z=7.2+(y-35)*.09
            box(7*s,y,z-.34,2,2,.51,shade)
            post(7*s,y,z+.16,.66,.94,tar)
            post(7*s,y,z+1.1,.79,.18,paint)
        post(8.4*s,34,6.89,.13,7,ash,6,.4)
    box(0,79,16.75,8.81,1,1.25,ash,.21,nonskid)

def boats(s,label):
    x=7.65*s
    y=-7
    post(x,y,6.6,1.22,3.8,steel,12,.75)
    post(x,y,10.32,1.03,.28,tar,12)
    with moving(label+' launch davit',(x,y,10.6),'z',s*67,12,2.4+s*2):
        post(x,y,10.58,.91,.28,paint,10)
        post(x,y,10.86,.91,4.58,paint,10,.59)
        box(x,y+.93,11.4,1.96,2.67,1.91,shade,.33,deck)
        for i in range(4):
            box(x,y+2.29,11.58+i*.37,1.43,.11,.2,steel)
        rod((x,y,14.15),(x,y-10.4,15.16),.38,ash,6,.65)
        rod((x,y,12.16),(x,y-4,14.55),.22,steel)
        post(x,y,15,.18,2.16,shade)
        for k in sides:
            rod((x+k*.46,y+1,13.23),(x,y,17.16),.081,black)
            rod((x,y,17.16),(x,y-6.7+k*3.4,14.8-k*.34),.07,tar)
        a=y-6.7
        for k in sides:
            b=a+3.12*k
            rod((x-.41,b,14.82-k*.31),(x+.41,b,14.82-k*.31),.38,ochre,9)
            for m in sides:
                rod((x,b,14.82-k*.31),(x+m*1.04,b,10.46),.067,black)
        box(x,a,9,2.06,7.4,1.45,'42626e',.88,deck,t=1.37)
        box(x,a,10.45,2.94,10.27,.24,'f4562b',1.26,white)
        box(x,a,10.69,2.43,9.27,.21,white,1.01,nonskid)
        box(x,a+.55,10.9,1.88,3.84,1.27,ash,.33)
        box(x,a+.55,11.59,1.96,3.93,.65,glass,.33)
        box(x,a+.55,12.24,2.21,4.12,.22,white,.39)
        for k in sides:
            for j in (-1,0,1):
                box(x+k*.99,a+.55+j,11.58,.079,.12,.67,pale)
            # End windows, split handrails and individual fender lanyards.
            for j in sides:
                box(x+j*.33,a+.55+k*1.97,11.58,.085,.087,.67,white)
            for j in (-2,-3,2):
                X=x+k*1.53
                rod((X,a+j,10.06),(X,a+j,10.69),.174,tar,6)
                rod((X,a+j,10.57),(X,a+j,10.67),.18,steel,6)
                rod((X,a+j,10.65),(x+k*1.21,a+j,11.01),.035,'cdb798',4)
            for u,v in ((-3.72,-1.47),(1.76,3.67)):
                X=x+1.21*k
                for t in (u,(u+v)/2,v):
                    post(X,a+t,10.68,.043,.83,pale,4)
                for z in (11.08,11.51):
                    rod((X,a+u,z),(X,a+v,z),.045,white,4)
            # Ring buoy, white grab bands and a small fleet number.
            def ring_point(i):
                return (x+1.013*k,a-.76+.34*cos(i*pi/6),11.32+.34*sin(i*pi/6))
            for i in range(12):
                rod(ring_point(i),ring_point(i+1),.091,'ff5622' if i%3 else white,4)
            box(x+.964*k,a+1.04,11,.056,1.91,.47,'284958')
            for n,ch in enumerate('1179'):
                for i,v in enumerate({'1':'010110010010111','7':'111001010010010','9':'111101111001111'}[ch]):
                    if v=='1':
                        Y=a+1.04+k*(n*4+i%3-7)*.081
                        Z=11.37-i//3*.073
                        add([(x+k*.998,Y+k*u,Z+t) for u,t in
                             [(-.041,-.037),(.041,-.037),(.041,.037),(-.041,.037)]],white)
            post(x+k*.37,a+4.17,10.89,.129,.29,tar,6)
            post(x+k*.37,a+4.17,11.18,.176,.07,ash,6)
        box(x,a-1.387,10.9,.76,.09,1.23,deck)
        box(x,a-1.448,10.92,.61,.06,1.11,paint)
        box(x,a-1.49,11.51,.45,.05,.41,glass)
        for j in (-2,-3,-3.92):
            box(x,a+j,10.89,1.64,.37,.24,steel)
            box(x,a+j,11.13,1.94,.47,.1,'ce9d65')
        box(x,a+.61,12.46,1.22,1.53,.09,shade)
        box(x,a+.61,12.55,1.04,1.34,.08,paint)
        post(x,a+1.97,12.46,.146,.17,tar,6)
        post(x,a+1.97,12.63,.121,.21,gold,6)

def reel(s,label):
    x=6.38*s
    y=-73
    box(x,y,6.6,3.91,3.5,.32,shade,.27)
    for k in sides:
        box(x+k*1.66,y,6.92,.29,2.54,1.9,steel,t=.67)
        rod((x+k*1.13,y,8.76),(x+k*2,y,8.76),.27,tar,9)
    with moving(label+' stern line drum',(x,y,8.76),'x',s*305,6,1.6+s):
        rod((x-1.18,y,8.76),(x+1.18,y,8.76),1.04,'ae8455',14)
        for j in range(11):
            a=x-1.15+.21*j
            rod((a,y,8.76),(a+.14,y,8.76),1.08,'d2aa71',12)
        for k in sides:
            rod((x+1.18*k,y,8.76),(x+1.31*k,y,8.76),1.33,deck,14)
            for j in range(5):
                a=tau*j/5
                X=x+1.34*k
                rod((X,y,8.76),(X,y+1.24*cos(a),8.76+1.24*sin(a)),.093,gold if j==0 else paint)

def deckhouse():
    house(0,25,6.6,20.89,6.2)
    house(3,24,12.8,16,3.12)
    pilot(19.5,15.92,16)
    tower(11.1,15.92,15)
    post(0,10.1,32.3,.095,3.55,ash)
    box(0,25.06,6.6,7,.22,5.08,tar)
    for j in range(11):
        box(0,25.19,6.74+.43*j,6.64,.18,.36,shade)
    for s in sides:
        x=s*9.93
        rail((x,1,12.8),(x,24,12.8))
        rail((s*7.99,4,15.92),(s*7.99,15,15.92))
        for i in range(5):
            a=6+1.81*i
            box(s*9.03,a,12.8,1.53,.58,1.04,shade)
            rod((s*8.25,a,14.09),(s*9.81,a,14.09),.47,white,10)
            for u in (8.57,9.39):
                rod((s*u,a,14.09),(s*(u+.11),a,14.09),.49,steel,9)
        for j in (-1,1):
            rod((s*4.56,10.1,24.17),(s*6.47,10+j*4,15.92),.044,tar)
        for i in range(3):
            box(s*5.16,5.1+i*2.03,15.92,2.46,1.46,1.38,ash,.24,shade)
        for a in (4,15,21):
            post(s*10.52,a,7,.095,5.8,ash)
        for a in (1,24):
            box(s*5.54,a,12.8,2.17,2,2.19,paint,.32,deck)
        post(s*7.03,4.79,15.92,.11,8.7,pale,6,.4)
    # Asymmetric uptakes, secondary casing on the starboard quarter.
    house(-27,-4,6.6,8,3.05)
    for x,y,w,z,h in [(0,-21,6.4,9.65,10.4),(6.55,-33,3.71,6.6,10.55)]:
        box(x,y,z,w,6.74,h-1.46,paint,.87,dy=-.61,t=.83)
        box(x,y-.61,z+h-1.46,w*.86,5.73,1.46,tar,.69,ink)
        for s in sides:
            post(x,y-.61+s*1.35,z+h-.23,1.16,.58,black,12)
            post(x,y-.61+s*1.35,z+h+.35,.97,.043,ink,12)
            for j in range(4):
                box(x+s*w*.43,y-.61,z+h-4.12+.53*j,.29,3.31,.29,deck)
            rod((x+s*w*.39,y+2.83,z),(x+s*w*.32,y+1.91,z+h+.52),.136,shade)
    for s in sides:
        rail((s*4,-26,9.65),(s*4,-5,9.65))
        for a in (-23,-29,-36):
            box(s*6.77,a,6.6,3.24,2.4,1.13,shade,.22,deck)
            box(s*6.77,a,7.55,3.31,2.46,.185,ash,.18,green)
            for i in range(4):
                box(s*6.77,a-.83+i*.54,7.73,3.07,.15,.15,ash)
        for i in range(5):
            box(s*9.51,-54+i*3,6.6,1.04,2.04,.23,shade)
            for j in sides:
                post(s*9.51,-54+i*3+j*.59,6.83,.32,.58,tar)
    for s in sides:
        circle(s*4.58,-52,6.67,3.76,.29,white)
        stripe(s*9.04,-59,6.65,s*9.04,-45,.27,white)
        stripe(-9,-52+s*7,6.65,9,-52+s*7,.29,white)
        stripe(s*4.58,-53.01,6.69,s*4.58,-50.99,.32,white)
        stripe(0,-52,6.66,s*9,-52,.31,white)
        stripe(s*1.99,-77,6.65,s*1.99,-61,.19,gold)
        for i in range(5):
            stripe(s*8.5,-62-i*2,6.66,s*8,-63-i*2,.22,white)
        for a in (-76,-68):
            box(s*5.7,a,6.6,2.87,1.8,.39,ash)
            for j in sides:
                post(s*5.7+j*.75,a,6.99,.37,.68,black)
                post(s*5.7+j*.75,a,7.67,.46,.14,shade)
    for a in (-32,-39):
        box(-2,a,6.6,8,5,.31,shade,.27,deck)
        for i in range(7):
            box(-5+i,a,6.91,.18,4.69,.17,steel)

def outfit():
    for s in sides:
        # Narrow service walk and stairs along the aft face of the island.
        x=6.3*s
        for k in sides:
            X=x+k*.78
            rod((X,-4,6.6),(X,.16,12.8),.124,steel,4)
            rod((X,-4,7.6),(X,.16,13.8),.066,pale)
            for j in range(5):
                post(X,-4+j,6.6+1.49*j,.067,1,ash,4)
        for i in range(16):
            box(x,-3.87+.25*i,6.68+.378*i,1.59,.31,.12,ash,0,deck)
        for y in (-42,-29,-22,29):
            X=s*(9.12 if y!=29 else 8.35)
            z=6.6 if y!=29 else 6.72
            box(X,y,z,1.21,2.57,.64,shade,.11)
            for i in sides:
                Y=y+i*.61
                rod((X-.86,Y,z+1.06),(X+.86,Y,z+1.06),.49,white,10)
                for k in sides:
                    A=X+k*.51
                    rod((A-.07,Y,z+1.06),(A+.07,Y,z+1.06),.51,steel,9)
        # Repeated tie-downs and painted lanes.
        for y in range(-75,-44,3):
            for a in (2.8,7.1):
                post(s*a,y,6.6,.16,.036,ink,6)
        for y in range(-37,-6,3):
            stripe(s*4.49,y,6.65,s*4.49,y+1.63,.22,'ffbf4e')
            stripe(s*9.98,y,6.65,s*9.98,y+2.81,.16,white)
        for y in (7,19):
            X=s*10.59
            for i in range(12):
                a=i*pi/6
                b=a+pi/6
                rod((X,y+.54*cos(a),11.37+.54*sin(a)),
                    (X,y+.54*cos(b),11.37+.54*sin(b)),.13,white if i%3==0 else orange)
        # Shadow line below the forward house and inset windows.
        for i in range(5):
            X=s*(4.46+i*1.13)
            box(X,25.03,10.16,.73,.16,.64,deck)
            box(X,25.12,10.21,.58,.09,.49,glass)
            rod((X,25.07,11.56),(X,26.19,12.41),.092,shade)
        box(6.67*s,25.65,12.39,6.02,1.47,.31,paint,0,nonskid)
        rail((s*3.8,26.27,12.7),(s*9.5,26.27,12.7))
        for a in (45,51):
            X=s*5.61
            z=7.74 if a==45 else 8.25
            box(X,a,z,1.6,2.04,.5,shade)
            for k in sides:
                post(X,a+.53*k,z+.5,.31,.77,black)
                post(X,a+.53*k,z+1.27,.41,.14,steel)

if __name__=='__main__':
    shell()
    foredeck()
    deckhouse()
    outfit()
    for s,label in [(-1,'Port'),(1,'Starboard')]:
        boats(s,label)
        reel(s,label)
    finish((10,-12,12))
