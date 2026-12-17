"""Stockholm, Swedish coastal study. Imagined tender drill and splinter paint."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

D=2.23
pine='405854'
moss='748672'
slate='61747c'
lichen='a7b4ab'
basalt='313e46'
floor='4a585a'
canvas='ba905d'
sun='ff5724'
yellow='ffbd2a'
blue='193555'


def shell():
    last=None
    for n,(y,w,b,h) in enumerate([
        (-25,2.78,2.48,D),(-22,3.1,2.91,D),(-18,3.42,3.26,D),
        (-13,3.62,3.51,D),(-9,3.72,3.61,D),(-5,3.75,3.64,D),
        (0,3.75,3.65,D),(4,3.72,3.61,D),(8,3.61,3.44,D),
        (12,3.4,3.09,D),(15,3.1,2.68,2.38),(18,2.57,2.08,2.61),
        (21,1.73,1.3,2.97),(23,.95,.67,3.33),(25,.035,.02,3.77)]):
        r=max(0,y/25)**4
        u=y-3.19*r
        d=1.88-1.07*(abs(y)/25)**5
        half=[(w,y,h),(w,y,h-.117),(b,u,.36),(.99*b,u,.19),(.98*b,u,-.21),
              (.88*b,u-.27*r,-d*.62),(.42*b,u-.52*r,-d*.91),(.12*b,u-.65*r,-d)]
        row=half+[(-x,a,z) for x,a,z in half[::-1]]
        if last:
            cols=[basalt,slate,deck,ink,'99463d','783931','642e2c']
            for i,c in enumerate([floor]+cols+['582629']+cols[::-1]):
                if i not in (2,14):
                    add([last[i-1],last[i],row[i],row[i-1]],c)
            for s in sides:
                x,a,z=last[0]
                sheer_rail((s*x,a,z),(s*w,y,h),.44 if y<=-13 else .81)
                def uv(t,k,offset=0):
                    v=V(last[1]).lerp(V(last[2]),k)
                    x,a,z=v.lerp(V(row[1]).lerp(V(row[2]),k),t)
                    return (s*(x+offset),a,z)
                # Split each panel into shards between continuous chine and rail.
                shades=(slate,moss,basalt,lichen,pine,slate,steel,pine)
                l=.26 if n%2 else .68
                j=1-l
                A,B,C,E=(0,0),(0,1),(1,1),(1,0)
                F,G,H=(0,l),(1,j),(.29 if s>0 else .71,.47)
                for k,points in enumerate([(A,F,H), (F,B,H), (H,B,C), (H,C,G),
                                           (H,G,E), (A,H,E)]):
                    add([uv(*p) for p in points][::s],shades[(n*3+s+[0,1,1,3,4,0][k])%8])
                for t in (.13,.67):
                    add([uv(t+i,k,.043) for i,k in
                         [(0,.044),(0,.123),(.087,.123),(.087,.044)]][::s],ink)
                    add([uv(t+i,k,.047) for i,k in
                         [(.01,.123),(.026,random.uniform(.29,.67)),(.044,.123)]][::s],'786957')
                if y==23:
                    for radius,c,e in ((.16,steel,.07),(.113,ink,.094)):
                        add([uv(.45+radius*cos(i*pi/6),.34-radius*.61*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
        else:
            add(row[::-1],pine)
            rail((-w,y,h),(w,y,h),.44)
        last=row
    add(row,slate)


def bridge():
    box(0,1,D,5.17,19.6,2.16,slate,.81)
    box(0,1,4.39,5.36,19.84,.14,lichen,.83,floor)
    for s in sides:
        for a,b,c in [(-7.99,-4.6,pine),(-4.6,-.7,moss),(-.7,2.6,basalt),
                      (2.6,5.8,lichen),(5.8,9.99,pine)]:
            add([(s*2.596,l,z) for l,z in [(a,D),(b,D),(b,4.39)]][::s],c)
        for y in (-6.76,3.92,8.57):
            box(s*2.61,y,2.34,.126,.96,1.97,basalt)
            box(s*2.69,y,2.4,.064,.85,1.84,steel)
            box(s*2.74,y,3.57,.061,.48,.4,ink)
            box(s*2.79,y+.19,3.29,.069,.25,.058,pale)
            for j in sides:
                box(s*2.755,y-.364,3.28+j*.52,.088,.102,.114,slate)
        for y in (-4.33,-1.57):
            box(s*2.62,y,2.91,.12,2.41,1.21,ink)
            for i in range(7):
                box(s*2.72,y,3.02+.159*i,.158,2.3,.065,moss)
        for y in (.6,1.71,2.82,5.25,6.36,7.47):
            rod((s*2.55,y,3.81),(s*2.69,y,3.81),.228,ash,10)
            rod((s*2.69,y,3.81),(s*2.704,y,3.81),.172,glass,10)
        rail((s*2.61,-8.12,4.53),(s*2.61,3.45,4.53),.73)
        for y in (-6.68,-4.33):
            x=s*1.88
            rod((x,y-1,5.12),(x,y+1,5.12),.435,white,10)
            for j in sides:
                box(x,y+.58*j,4.53,1,.14,.32,deck)
                rod((x,y+.58*j,5.12),(x,y+.69*j,5.12),.46,slate,10)
        for j in range(8):
            box(s*.88,-10.88+.255*j,D+.22+.278*j,.72,.224,.076,steel)
        for x in (.49,1.27):
            rod((s*x,-11,D),(s*x,-8.8,4.53),.056,lichen)
    box(0,6.65,4.53,5.34,6.14,1.23,pine,.94)
    box(0,6.65,5.76,5.34,6.14,.93,'193849',.94,dy=.23,t=1.06)
    box(0,6.88,6.69,5.94,6.78,.17,lichen,1.09,floor)
    for i in range(7):
        x=(i-3)*.578
        rod((x,9.728,5.76),(x*1.06,10.15,6.69),.061,ash)
        if i<6:
            a=x+.28
            box(a*1.05,10.042,6.44,.486,.051,.195,'477582',dy=.087)
            rod((a-.166,9.79,5.86),(a+.179,10.14,6.62),.018,black)
    for s in sides:
        for j in range(7):
            y=4.52+j*.71
            rod((s*2.68,y,5.76),(s*2.84,y+.23+.06*(y-6.65),6.69),.056,ash)
        box(s*2.88,5.27,4.48,1.18,3.68,.17,steel,.29,floor)
        rail((s*3.43,3.8,4.65),(s*3.43,6.1,4.65))
        box(s*3.36,6.61,4.65,.21,.98,1.17,moss)
        box(s*3.46,6.62,5.34,.126,.57,.25,red if s<0 else '24875b')
        box(s*3.04,7.02,4.65,.84,.16,1.17,slate)
        for j in range(16):
            def rim(i):
                return (s*3.49,4.76+.327*cos(i*pi/8),5.21+.327*sin(i*pi/8))
            rod(rim(j),rim(j+1),.075,white if j%4==1 else sun)
    rail((-1.77,10.21,6.86),(1.77,10.21,6.86),.49)


def skyline():
    # A raked central pylon with a projecting white bar and open yardarms.
    box(0,1.61,4.53,3.1,3.61,4.49,moss,.66,dy=-.65,t=.64)
    box(0,.96,9.02,2.14,2.47,3.77,slate,.45,dy=-.6,t=.48)
    box(0,.36,12.79,2.1,1.83,.18,lichen,.3)
    post(0,.36,12.97,.275,.45,steel)
    with moving('Mast bar',(0,.36,13.38),'z',360,4):
        post(0,.36,13.33,.193,.31,black)
        box(0,.36,13.64,3.46,.49,.49,white,.166,ash)
        for s in sides:
            box(1.46*s,.36,13.62,.136,.53,.54,slate)
    for s in sides:
        for z,y,w in [(8.42,1.16,3.35),(10.9,.66,2.38)]:
            rod((0,y,z),(s*w,y,z),.093,steel)
            rod((0,y,z-1.69),(s*w*.85,y,z),.071,slate)
            post(s*w,y,z,.046,.86,basalt)
            post(s*w,y,z+.86,.079,.23,white)
            rod((s*w,y,z),(s*2.52,-3.14,4.53),.019,lichen,3)
        rod((s*2.25,4.69,6.86),(s*2.71,2.43,14.93),.055,black,5,.28)
        rod((s*.78,.29,7.37),(s*.36,-1.01,15.51),.078,slate,5,.67)
        post(s*.36,-1.01,15.51,.088,.24,white)
        box(s*.76,-2.05,4.53,1.37,2.73,2.41,pine,.38,dy=-.57,t=.85)
        box(s*.76,-2.62,6.94,1.25,2.42,.53,basalt,.39,ink,dy=-.1)
        for j in range(6):
            box(s*1.39,-2.34-.033*j,5.59+.16*j,.137,1.42,.073,steel)
    post(0,3.01,7.42,.05,.2,ash)
    box(0,2.39,7.54,1.37,3.63,.16,steel,.29)
    post(0,3.55,7.7,.48,.44,ash)
    oval(0,3.55,8.31,.55,.55,.5,white)


def deckwork():
    for s in sides:
        for x,y,z in [(2.43,-23.61,D),(2.93,-13,D),(3.09,1,D),
                      (2.82,11,D),(1.59,18.89,2.71)]:
            box(s*x,y,z-.075,.49,.98,.18,steel)
            for j in sides:
                post(s*x,y+j*.26,z+.105,.118,.31,black)
                post(s*x,y+j*.26,z+.415,.16,.066,slate)
        for y in (-12.91,-15.02):
            x=s*1.41
            box(x,y,D,2.36,1.87,1.21,pine,.24,slate,t=.87)
            box(x,y,3.44,2.19,1.76,.16,moss,.21)
            for j in sides:
                box(x+.59*j,y,3.6,.09,1.75,.031,canvas)
                rod((x+.59*j,y-.89,3.61),(x+.69*j,y-.96,D),.038,canvas)
        for y in (11.73,-22.99):
            for j in range(5):
                circle(s*1.41,y,D+.018,.21+j*.064,.052,canvas)
    # Low, canvas-bound equipment cover on the rising foredeck.
    box(0,15.12,2.19,3.21,4.11,.69,slate,.77,basalt)
    box(0,15.12,2.88,3.35,4.26,1.36,moss,.79,pine,dy=-.27,t=.63)
    for s in sides:
        box(0,14.85+s*.73,4.24,2.11,.091,.041,canvas)
        for j in sides:
            rod((j*1.055,14.85+s*.73,4.26),(j*1.68,15.12+s*1.15,2.88),.045,canvas)
    post(0,19.63,2.67,.51,.38,basalt,10)
    post(0,19.63,3.05,.38,.36,steel,10)
    post(0,19.63,3.41,.49,.121,black,10)
    post(0,24.67,3.61,.047,1.57,ash)
    # A forked blue and gold ensign streaming inboard of the transom.
    post(-1.84,-24.08,D,.051,3.34,ash)
    def flag(i,j):
        return (-1.84+i*.181,-24.08-.058*i+.164*sin(i*1.14),5.43-.12*j-.014*i)
    for i in range(12):
        for j in range(10):
            if i>7+abs((j+.5)%5-2.5)*2:continue
            p=[flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)]
            color='fbc02a' if j in (4,5) or i in (3,4) else '14548a'
            add(p,color)
            add(p[::-1],color)


X,Y=-.38,-19.23


def tender():
    # Timber chocks, rubber collar, dark rubbing strip, two thwarts.
    for s in sides:
        box(X,Y+1.24*s,D,2.19,.18,.32,canvas,.06)
        for t in sides:
            box(X+t*.938,Y+1.24*s,D+.26,.34,.19,.21,rust,.05)
    box(X,Y,D+.32,1.56,4.34,.22,basalt,.54,floor)
    for i in range(-5,6):
        box(X+.113*i,Y,D+.54,.107,3.6,.042,'706f60')
    for s in sides:
        box(X,Y+s*.86,D+.72,1.64,.35,.086,canvas,.052)
        for j in sides:
            box(X+s*.54,Y+j*.86,D+.58,.09,.31,.14,slate)
        def tube(x,y,h=.695):
            return (X+s*x,Y+y,D+h)
        path=[tube(.79,-2.31),tube(.79,-1.55),tube(.79,.04),tube(.79,1.37),
              tube(.62,1.82,.761),tube(.35,2.14,.842),tube(0,2.24,.87)]
        for a,b in zip(path,path[1:]):
            rod(a,b,.284,'c55831',10)
            oval(*b,.28,.28,.28,'c55831',8)
            rod((a[0]+s*.261,a[1],a[2]),(b[0]+s*.261,b[1],b[2]),.041,basalt)
        rod(path[0],tube(.79,-2.52),.28,basalt,10,.48)
        for j in (-1.62,-.61,.58,1.19):
            rod(tube(.79,j),tube(.79,j+.087),.292,black,10)
        for j in (-1.35,.04,.98):
            rod(tube(.79,j,.972),tube(.79,j+.286,.972),.041,white)
    box(X,Y-1.93,D+.47,1.48,.13,.52,slate)
    box(X+.11,Y-1.68,D+.58,.64,.43,.31,yellow,.075)
    box(X+.11,Y-1.68,D+.89,.29,.098,.081,black)


def oar_party():
    # Both shoulders share a longitudinal axis. The four fists and oar
    # travel as one unit to maintain their grips through the whole lift.
    def p(x,y,h):
        return (1.49+x,Y+y,D+h)
    for i in sides:
        y=.89*i
        for s in sides:
            box(*p(.085*s-.062,y+s*.178,0),.34,.179,.143,black,.05)
            rod(p(.085*s,y+s*.178,.114),p(-.063,y+s*.143,.51),.085,blue,7,1.33)
            rod(p(-.063,y+s*.143,.48),p(0,y+s*.102,.88),.117,blue,7,1.09)
        post(*p(0,y,.79),.201,.22,blue,10)
        post(*p(0,y,.94),.202,.46,sun,10,1.27)
        post(*p(0,y,1.056),.225,.071,white,10,1.04)
        post(*p(0,y,1.329),.253,.105,blue,10,.74)
        post(*p(0,y,1.4),.104,.116,'b47751')
        for s in sides:
            box(*p(.165,y+s*.093,1.143),.117,.055,.209,white)
        with moving('Forward lookout' if i>0 else 'Aft lookout',p(0,y,1.435),
                    'z',-i*47,6,1 if i>0 else 0):
            oval(*p(-.044,y,1.56),.153,.143,.181,'cc936d',9)
            box(*p(-.18,y,1.551),.076,.077,.073,'b67e58',.017)
            oval(*p(-.044,y,1.69),.173,.167,.118,yellow,9)
            post(*p(-.044,y,1.623),.178,.061,yellow,10)
            box(*p(-.193,y,1.632),.189,.257,.041,yellow,.059)
    with moving('Four hands on the oar',p(0,0,1.321),'y',68,6):
        for i in sides:
            for s in sides:
                y=.89*i+.217*s
                a=p(0,y,1.321)
                b=p(-.208,y+.071*s,1.041)
                c=p(-.55,y+.03*s,1.039)
                oval(*a,.114,.111,.115,blue,7)
                rod(a,b,.104,blue,7)
                rod(b,c,.097,blue,7,.82)
                rod(p(-.376,y+.05*s,1.04),p(-.439,y+.04*s,1.04),.097,yellow,7)
                oval(*c,.092,.092,.092,white,7)
        rod(p(-.55,-1.57,1.039),p(-.55,1.94,1.039),.045,'e8ad5d',9)
        rod(p(-.55,-1.66,1.039),p(-.55,-1.42,1.039),.057,basalt,9)
        box(*p(-.55,1.96,.994),.254,.794,.085,'e8ad5d',.074)
        for y,c in [(2.073,blue),(2.156,white),(2.239,blue)]:
            box(*p(-.55,y,.988),.26,.081,.097,c)


begin('stockholm',50)
for build in (shell,bridge,skyline,deckwork,tender,oar_party):
    build()
bake(base,1.49)
finish((.61,Y,3.42))
