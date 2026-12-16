"""Whidbey Island, 1987 impression. Proportions from the undated port
quarter photograph in ATLANTIC_STUDIES.md. Deck activity and paint inferred."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

mist='9ca8b4'
sea='43515f'
slate='657581'
rope='c6ac7e'
bone='dadacc'

def body():
    begin('whidbey',185.8)
    prev=None
    for y,w,m,z in [(-92.4,12.35,12,9),(-82,12.65,12.4,9),(-70,12.8,12.7,9),
                  (-55,12.8,12.8,9),(-38,12.8,12.8,9),(-22,12.8,12.8,9),
                  (-7,12.8,12.8,9),(7,12.8,12.8,9),(20,12.8,12.8,9),
                  (35,12.8,12.7,9.45),(50,12.8,11.95,9.9),(61,12.78,10.3,10.3),
                  (68,11.75,8.6,10.75),(75,9.64,6.25,11.25),(81,7.28,4,11.72),
                  (87,4.13,1.93,12.24),(90,2.21,.93,12.53),(92.9,.06,.03,12.85)]:
        r=max(0,y/92.9)**6*8
        d=6.4-3.65*max(0,-y/92.4)**10-.41*r
        half=[(w,y,z),(w,y,z-.23),(m,y-r,.78),(m*.997,y-r,.35),(m*.99,y-r,-.6),
              (.93*m,y-r,-d*.73),(.77*m,y-r,-d*.94),(.47*m,y-r,-d)]
        q=half+[(-a,b,c) for a,b,c in half[::-1]]
        if prev:
            tones=[ash,'919fab',slate,black,'9a4d41',red,'783e37']
            join(prev,q,[sea]+tones+['643531']+tones[::-1])
            for s in sides:
                if y>61 or -22<y<=20:rail((s*prev[0][0],*prev[0][1:]),(s*w,y,z))
                def patch(a,b,l,h,c,e=.042):
                    def pt(u,t):
                        x,j,k=V(prev[1]).lerp(V(q[1]),u).lerp(V(prev[2]).lerp(V(q[2]),u),t)
                        return (s*(x+e),j,k)
                    add([pt(a,b),pt(a,b+h),pt(a+l,b+h),pt(a+l,b)][::s],c)
                for k in range(6):
                    a=k*.16+random.uniform(.02,.116)
                    patch(a,.02,.029,.045,slate)
                    patch(a+.006,.065,.015,random.uniform(.1,.44),'848987')
                    patch(a+.008,.065,.006,random.uniform(.06,.18),'866f60',.055)
                    patch(a,.92,.022,.08,'788784')
                if y in (-82,81):
                    for i,g in enumerate(['101101111001001','010110010010111']):
                        for j,v in enumerate(g):
                            if v=='1':
                                a=.5+s*((i*4+j%3)-3)*.054-.027
                                b=(.17 if y==81 else .29)+j//3*.049
                                patch(a-.012*s,b+.012,.054,.049,ink,.088)
                                patch(a,b,.054,.049,white,.125)
                if y==87:
                    patch(.23,.32,.41,.18,slate,.08)
                    patch(.29,.34,.29,.14,ink,.115)
                    for i in range(3):patch(.31+i*.073,.5,.032,.33-.05*i,rust,.09)
        else:add(q[::-1],mist)
        prev=q
    add(q,mist)
    box(0,-92.47,.47,20.3,.17,8,black)
    box(0,-92.59,.59,19.8,.14,7.65,slate)
    for i in range(-8,9):box(i*1.17,-92.71,.66,.19,.13,7.46,steel)
    for z in (1,4.3,7.8):box(0,-92.82,z,19.9,.16,.24,ash)
    for s in sides:
        for y,x,z in [(67,9,10.6),(76,6,11.3),(84,3.1,11.94),(-89,11,9),(-78,11,9)]:
            box(s*x,y,z-.12,1.5,2.6,.34,slate)
            for j in sides:
                post(s*x,y+j*.63,z+.22,.31,.78,black)
                post(s*x,y+j*.63,z+1,.39,.11,ash)
        post(s*3,71,10.8,1.13,1.31,steel,12)
        post(s*3,71,12.11,1.3,.17,ash,12)
        for k in range(4):circle(s*3,71,12.31,.32+.22*k,.18,rope)
        rod((s*3,72,11.5),(s*3,80,12.17),.17,ink)
    post(0,90,12.5,.1,3.85,ash)
    box(0,64,10.2,10,5.8,3.21,mist,.64,sea)
    rail((-4,66.9,13.41),(4,66.9,13.41))

def flight():
    # Open gallery supporting the continuous aft deck.
    box(0,-59,9,18,66,2.71,slate,.5)
    box(0,-59,11.71,25.6,66.6,.59,ash,.7,sea)
    for s in sides:
        x=s*12.37
        rail((x,-91,9),(x,-26,9))
        for j in range(17):
            y=-90.9+j*4
            box(x,y,9,.34,.42,2.71,mist)
            rod((x,y,10.33),(x,y+1.13,11.74),.105,steel,4)
            box(x,y,12.3,.51,.25,.11,rope)
            box(s*10.93,y,9,1.19,2.18,.83,steel)
            for i in range(6):
                u=s*(.95+1.87*i)
                stripe(u-.09,y,12.32,u+.09,y,.16,slate)
        stripe(s*11.66,-91,12.34,s*11.66,-27,.22,bone)
        for y in (-77,-46):
            for j in sides:
                stripe(s*11.66,y+13*j,12.34,s*2,y+3*j,.24,bone)
                stripe(s*2,y+3*j,12.34,-s*2,y+3*j,.22,bone)
            stripe(s*2,y-3,12.34,s*2,y+3,.26,bone)
            stripe(s*10,y,12.35,s*3,y,.19,rope)
    for y in (-91,-61.5,-27):stripe(-11.7,y,12.34,11.7,y,.2,bone)
    for y in (-77,-46):
        circle(0,y,12.36,5.75,.19,rope)
        stripe(0,y-1.2,12.35,0,y+1.2,.29,white)
        stripe(-1.2,y,12.37,1.2,y,.29,white)

def block():
    # Forward sheer meets a nearly slab-sided upper casing.
    box(0,40.5,9,25.59,41,12.4,mist,.43,sea)
    box(0,40.5,21.4,25.6,41,.31,pale,.46,deck)
    box(0,15,9,18,10,12.4,steel,.54,deck)
    box(0,15,21.4,18.35,10.4,.31,ash,.62,deck)
    for s in sides:
        rail((s*12.57,21,21.71),(s*12.57,60,21.71))
        rail((s*9,10.5,21.71),(s*9,19.7,21.71))
        for y in (26,39,43,55):
            box(s*12.82,y,11.6,.12,3.64,1.72,deck)
            for j in range(6):box(s*12.91,y,11.69+j*.288,.091,3.52,.093,steel)
        for y in (21,33,51,59):
            box(s*12.825,y,10.5,.11,.13,10.9,steel)
            box(s*12.88,y,19.73,.18,.47,.35,slate)
        for j in range(5):
            y=13+j*1.34
            rod((s*10,y,13.38),(s*12.42,y,13.38),.52,bone,10)
            for x in (10.39,11.96):rod((s*x,y,13.38),(s*(x+.12),y,13.38),.54,slate,10)
        box(s*10.8,15.7,12.44,3.6,7.2,.43,steel)
        rail((s*12.48,12.1,12.87),(s*12.48,19.3,12.87))
        for y in (13,18):
            rod((s*9,y,10.5),(s*12.46,y,12.5),.15,slate)
        for y in (24,33,42):
            box(s*8.7,y,21.71,4,6,2.69,steel,.41,sea)
            for i in range(5):box(s*10.71,y,22.3+i*.32,.09,4.8,.18,deck)
        # Twin exhaust uptakes.
        x=s*6.7
        box(x,14.6,21.71,4.6,6,7.45,mist,.66,dy=-1.3,t=.85)
        box(x,13.3,29.16,3.96,5.13,1.11,black,.55,dy=-.22)
        for j in sides:post(x,13.08+j*1.09,30.27,1,.29,ink,12)
    house(46,59,21.71,19.8,3.2)
    bridge(54,24.91,18.7)
    rigging()
    for s in sides:
        for y in (20,45):rod((s*9,y,21.71),(0,30,40.71),.046,black,3)
        rod((s*6,30.76,33.48),(s*9,34,21.71),.04,deck,3)
    post(0,30,40.71,.12,3.46,ash)
    with moving('Stars and stripes',(0,30,43.87),'z',22,3):
        def p(i,j):return (.12*sin(i*.8),30-i*.28,43.87-j*.153-i*.019)
        for i in range(14):
            for j in range(13):
                c='244462' if j<7 and i<6 else white if j%2 else 'b74640'
                face=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)]
                add(face,c)
                add(face[::-1],c)

def rigging():
    def pt(a,b,i):
        return (a*(3.1-.45*i),32-i/3+b*(2.3-.31*i),21.71+i*19/6)
    for s in sides:
        for t in sides:
            rod(pt(s,t,0),pt(s,t,6),.23,slate,6,.59)
            for j in range(6):
                rod(pt(s,t,j),pt(t,-s,j+1),.109,steel,4)
                rod(pt(s,t,j),pt(t,-s,j),.109,ash,4)
    for j,w in [(2,9),(4,7),(5,5)]:
        _,y,z=pt(0,0,j)
        box(0,y,z,w*2,1.42,.34,ash,.4,deck)
        for s in sides:
            rod((0,y,z-2.66),(s*w,y,z),.108,slate)
            post(s*w,y,z,.091,1.52,pale)
            rod((s*w,y,z),(0,30,41),.043,deck,4)
    box(0,30,40.5,3,3,.4,pale,.45,deck)

def launch(x,y):
    boat(x,y,9)
    # Window mullions, a padded rubbing strake and paired boarding lines.
    box(x,y+.55,11.63,1.57,3.06,.083,bone,.29)
    box(x,y+.31,11.713,.67,.76,.064,slate,.1)
    for a in sides:
        for j in (-.29,.55,1.39):
            box(x+.724*a,y+j,11.15,.057,.069,.46,bone)
        for j in (-1.38,.04,1.55):
            rod((x+a*1.08,y+j,10.75),(x+a*1.06,y+j-.16,10.08),.114,bone,6)
        for j in (-2.37,2.37):
            rod((x,y+j,11.64),(x+.67*a,y+j,10.72),.04,slate)
        for j in (-.8,.91):post(x+.55*a,y+j+.53,11.7,.031,.12,ash,4)
        rod((x+.55*a,y-.27,11.82),(x+.55*a,y+1.44,11.82),.033,ash,4)
    for i in range(3):circle(x,y-1.73,10.743,.17+i*.084,.067,bone)

def waist():
    box(0,-7.7,9,9.4,34.6,.18,slate)
    for s in sides:
        x=s*8.75
        stripe(s*4.4,-24,9.2,s*4.4,9,.23,rope)
        launch(s*10,4)
        launch(s*10,-5)
        for y in (-4,4):
            box(s*6.3,y,9,2.45,5.7,2.35,'72858a',.14,sea)
            for i in range(12):box(s*7.55,y-2.53+i*.46,9.17,.08,.23,2.05,slate)
        box(x,-17.45,9,7.3,15.9,2.85,steel,.8,deck)
        rail((s*12.2,-24,11.85),(s*12.2,-10.6,11.85))
        y=-19 if s<0 else -15
        box(x,y,11.85,6.2,7.2,6.1,mist,.55,deck,t=.73)
        post(x,y,17.95,2.2,.59,black,16)
        with moving('Port lift' if s<0 else 'Starboard lift',(x,y,18.54),'z',-s*48,12,0 if s<0 else 3):
            box(x,y-1,18.54,4.8,6,4,steel,.62,deck)
            box(x,y-3,19.3,5,2.8,2.7,slate,.54)
            box(x+s*2,y+1.5,20,1.69,2.72,1.87,glass,.35)
            box(x+s*2,y+1.5,21.87,1.8,2.86,.21,pale,.35)
            box(x,y+1.3,20.4,2.1,1.7,6.3,mist,dy=17,t=.67)
            for a in sides:
                u=x+a*.91
                rod((u,y-3,22),(u,y-1,28),.29,slate)
                rod((u,y+1,22),(u,y-1,28),.24,ash)
                rod((u,y-1,28),(x+a*.51,y+18.3,26.5),.083,black)
                rod((u,y-1,27.45),(x+a*.53,y+18.3,26.27),.055,black)
                rod((x+a*.43,y+18.3,26.3),(x+a*.19,y+18.3,17.6),.073,black)
            rod((x-1.25,y-1,28),(x+1.25,y-1,28),.56,black,10)
            box(x,y+18.3,26.21,1.6,1.21,.77,rope,.23)
            box(x,y+18.3,17,1,.76,1.15,orange,.12)
            post(x,y+18.3,16.41,.23,.61,black)
            box(x,y+18.3,13.75,2.49,2.17,1.51,'b8976a',.11,rope)
            # Slatted timber packing case with skids and four sling legs.
            for a in sides:
                box(x+a*.76,y+18.3,13.74,.15,2.22,1.55,deck)
                box(x+a*.76,y+18.3,13.62,.22,2.17,.12,'755342')
                for b in sides:
                    rod((x,y+18.3,16.45),(x+.76*a,y+18.3+b*.85,15.29),.039,slate)
                for i in range(5):
                    z=13.91+.288*i
                    wood='a37c55' if i%2 else 'bb966c'
                    box(x+a*1.251,y+18.3,z,.036,2.06,.263,wood)
                    box(x,y+18.3+a*1.092,z,2.34,.024,.263,wood)
                box(x+a*1.278,y+18.3,14.61,.024,.6,.39,bone)
                for j in range(3):
                    box(x+a*1.294,y+18.3,14.5+.091*j,.014,.43-.074*j,.036,slate)
                for j in (-.68,.39):
                    box(x+a*2.41,y+j,19.4,.14,.17,2.57,pale)
            for z in (19.1,21.73):
                box(x,y-4.41,z,3.74,.14,.14,pale)
            for j in range(6):
                box(x,y-4.42,19.57+.32*j,2.84,.081,.112,steel)

def details():
    # Service platforms, ladders and paired coiled lines.
    for s in sides:
        for y in (10,):
            for z in (12,15,18):
                box(s*5,y-.76,z,7.4,1.52,.19,ash,0,deck)
                rail((s*1.45,y-1.42,z+.19),(s*8.6,y-1.42,z+.19))
            for x in (6.1,6.86):post(s*x,y-.42,9,.055,12.6,pale,4)
            for i in range(30):box(s*6.48,y-.42,9.34+i*.4,.82,.089,.09,steel)
        for y in (-30,-36,-42,-48):
            x=s*12.3
            box(x,y,9.4,1.5,5,.34,steel)
            for j in range(4):
                rod((s*11.7,y-1.8+1.18*j,10.31),(s*13.15,y-1.8+1.18*j,10.31),.49,bone,8)
        for y in (-23,-12):
            x=s*10.41
            post(x,y,11.85,.81,.56,slate)
            for j in range(4):circle(x,y,12.44,.17+.15*j,.13,rope)
        for j in range(2):
            x=s*3.4
            y=-20+j*7
            box(x,y,9.18,2,5.6,2.2,'9f7658',.12,rope)
            for i in range(11):box(x+s,y-2.39+i*.47,9.26,.1,.19,2.03,'775e4e')
            for i in sides:box(x,y+i*1.7,9.18,2.1,.13,2.26,black)
        rail((s*7,46.32,24.91),(s*7,50,24.91))
        for y in (26,35,43):
            box(s*5.5,y,21.71,1.14,2.26,.86,slate)
            box(s*5.5,y,22.57,1.24,2.34,.19,ash)

if __name__=='__main__':
    body()
    flight()
    block()
    waist()
    details()
    finish((-10.5,-3.7,16.9))
