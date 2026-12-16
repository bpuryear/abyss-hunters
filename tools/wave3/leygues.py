"""D640 Georges Leygues, 1987 exterior impression, bow +Y.
Deck choreography, interior, colour and small fittings are artistic choices.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from kortenaer import grille,access

fog='b6c2c7'
light='d7dfda'
ocean='41585e'
dark='202f39'
amber='ffb32d'
signal='fa5126'

def sheer_rail(a,b,h):
    # Each station owns one stanchion. The low stern fence has a single wire.
    a,b=V(a),V(b)
    n=ceil((b-a).length/3.34)
    for i in range(n):
        x,y,z=a.lerp(b,i/n)
        post(x,y,z,.044,h,ash,3)
    for level in ([h] if h<.5 else [.5*h,h]):
        offset=V((0,0,level))
        rod(a+offset,b+offset,.039,pale,3)

def hullform():
    last=None
    for y,w,m,h in [
            (-69.5,4.45,3.52,4.6),(-68,5.05,4.33,4.6),(-63,5.52,5,4.6),
            (-55,6.15,5.74,4.6),(-46,6.53,6.28,4.6),(-37,6.77,6.59,4.6),
            (-26,6.95,6.86,4.6),(-14,7,7,4.6),(0,7,7,4.6),(14,7,6.96,4.6),
            (25,6.94,6.76,4.6),(34,6.75,6.23,4.68),(40,6.37,5.52,4.95),
            (45,5.9,4.8,5.36),(54,4.53,3.13,6.27),(60,3.16,1.94,7),
            (65,1.65,.88,7.66),(69.5,.045,.024,8.28)]:
        a=max(0,-y/69.5)**10
        b=max(0,y/69.5)**4
        u=y-4.74*b+1.64*a
        d=4.8-3.45*a-2.27*b
        half=[(w,y,h),(w,y,h-.17),(m,u,.8),(.992*m,u,.53),(.985*m,u,-.54),
              (.91*m,u+a,-d*.64),(.75*m,u+2*a,-d*.84),(.45*m,u+3*a,-d)]
        row=half+[(-x,l,z) for x,l,z in reversed(half)]
        if last:
            tones=[light,'9dabb3',shade,black,'a14c40',red,'723431']
            join(last,row,[ocean]+tones+['572e29']+tones[::-1])
            for s in sides:
                sheer_rail((s*last[0][0],*last[0][1:]),(s*w,y,h),.29 if y<=-37 else .91)
                def paint(points,c,e=.041):
                    def pt(i,j):
                        x,l,z=V(last[1]).lerp(V(last[2]),j).lerp(V(row[1]).lerp(V(row[2]),j),i)
                        return s*(x+e),l,z
                    add([pt(*p) for p in points][::s],c)
                for i in (.16,.47,.75):
                    paint([(i,0),(i,.06),(i+.043,.06),(i+.043,0)],ocean)
                    paint([(i,.06),(i+.014,random.uniform(.14,.37)),(i+.03,.06)],'8b8882')
                    if -68<y<=-46:
                        paint([(i,.19),(i,.41),(i+.155,.41),(i+.155,.19)],dark)
                if y==65:
                    for r,c in [(.19,shade),(.14,ink)]:
                        paint([(.46+r*cos(j*pi/6),.23-.72*r*sin(j*pi/6)) for j in range(12)],c,.16-r*.49)
                if y==54:
                    # Stencilled pennant on the raked bow, read left to right on each side.
                    glyphs=[[(0,0),(0,1),(.68,1),(1,.8),(1,.19),(.68,0),(0,0)],
                            [(1,.13),(.84,0),(.22,0),(0,.17),(0,.84),(.22,1),(.81,1),(1,.85),(1,.59),(.81,.46),(0,.46)],
                            [(.8,1),(.8,0),(0,.67),(1,.67)],
                            [(0,.15),(0,.85),(.21,1),(.79,1),(1,.85),(1,.15),(.79,0),(.21,0),(0,.15)]]
                    for k,path in enumerate(glyphs):
                        def at(x,z):return V((s*((k-1.5)*1.78+(x-.5)*1.19),2.04*z))
                        for j,(p,q) in enumerate(zip(path,path[1:])):
                            v,t=at(*p),at(*q)
                            r=(t-v).normalized()*.112
                            n=V((-r.y,r.x))
                            paint([(.5+x/9,.165+z/4.82) for x,z in [v-r+n,t+r+n,t+r-n,v-r-n]],ink,.105+j*.002)
        else:add(row[::-1],steel)
        last=row
    add(row,fog)
    rail((-4.45,-69.5,4.6),(4.45,-69.5,4.6),.29)

def marshal(x,y):
    # A yellow-shirted deck hand faces aft, both arms swinging from the shoulders.
    z=4.61
    soft_patch(base,x,y,z,.56,.39,dark,ocean)
    for s in sides:
        u=x+s*.205
        box(u,y-.04,z,.18,.35,.14,black,.036)
        rod((u,y,z+.12),(x+s*.11,y,z+.86),.104,'263d55',6,1.26)
        rod((u,y,z+.26),(u-s*.01,y,z+.32),.115,light,6)
        a=x+s*.244
        pivot=(a,y,z+1.37)
        with moving('Signal '+('bâbord' if s<0 else 'tribord'),pivot,'y',-s*104,3):
            def pt(t):return a+s*.77*t,y,z+1.37-.638*t
            for f,g,r,c in [(-.028,.24,.099,amber),(.24,.51,.084,'334e64'),
                            (.51,.66,.087,white),(.66,.74,.047,black),
                            (.74,1.17,.067,signal),(1.17,1.22,.07,'ffedaa')]:
                rod(pt(f),pt(g),r,c,6)
    box(x,y,z+.81,.37,.282,.62,amber,.055,t=1.245)
    box(x,y,z+1,.423,.33,.077,light,.054)
    for s in sides:box(x+s*.125,y-.166,z+1.077,.057,.051,.35,white)
    post(x,y,z+1.43,.129,.245,'ac6846')
    post(x,y,z+1.55,.147,.103,ink)
    oval(x,y,z+1.695,.172,.176,.13,white,8)
    for s in sides:box(x+s*.157,y,z+1.515,.085,.148,.185,signal,.024)

def hangar():
    # Two independently pocketed leaves frame a recessed, lit workshop.
    box(0,-24,4.6,11.74,16,5.68,ash,.38)
    box(0,-28.5,10.28,12.18,25.88,.27,pale,.49,ocean)
    box(0,-40.78,9.68,11.84,1.23,.6,fog)
    box(0,-32.13,4.62,6,.33,5.45,dark)
    for j in range(4):
        box(0,-33.3-j*1.91,10.12,4.51,.18,.16,'ffe2ac')
    for s in sides:
        box(s*4.475,-36.55,4.6,2.79,9.21,5.68,ash)
        box(s*4.475,-41.47,4.6,2.79,.29,5.22,fog)
        box(s*2.97,-41.67,4.6,.21,.18,5.31,steel)
        box(s*4.43,-41.64,6.92,1.76,.12,.88,shade)
        for i in sides:
            box(s*4.43+i*.403,-41.72,7,.735,.071,.69,glass)
        rail((s*5.99,-40.41,10.55),(s*5.99,-17,10.55))
        grille(s,5.87,-24,7.73,4.68)
        access(s,5.87,-37,4.6)
        for j in range(6):
            box(s*5.88,-40+j*4,7.16,.134,.24,3.12,steel)
        for j in range(4):
            box(s*2.57,-33.36-j*1.73,4.6,.91,1.44,1.27,steel,.08)
            box(s*2.57,-33.36-j*1.73,5.87,.95,1.49,.13,amber)
        x=s*1.502
        with moving('Hangar '+('gauche' if s<0 else 'droite'),(x,-41.26,7.1),'tx',s*2.78,12):
            box(x,-41.26,4.66,2.985,.166,4.99,steel)
            for i in range(17):
                z=4.74+i*.283
                add([(x+u,-41.37,z+h) for u,h in [(-1.49,0),(1.49,0),(1.49,.244),(-1.49,.244)]],fog)
            box(s*.096,-41.365,4.68,.147,.064,4.88,dark)
            box(s*.29,-41.38,5.7,.13,.079,.52,amber)
            box(x,-41.37,4.66,2.99,.062,.19,amber)
        stripe(s*1.59,-33,4.633,s*1.59,-56,.105,steel)
        stripe(s*5.01,-42,4.63,s*5.01,-65,.159,light)
        for i in range(11):
            a=-42.08-i*.314
            stripe(s*.21,a,4.64,s*1.42,a-.26,.166,amber)
        for i in range(7):
            box(s*5.17,-44-i*3,4.612,.18,.39,.071,'98dcce')
    circle(0,-56,4.642,4.32,.214,light)
    stripe(-5,-56,4.652,5,-56,.21,light)
    stripe(0,-69.4,4.654,0,-45.89,.22,light)
    post(0,-56,4.662,1.13,.049,black,24)
    circle(0,-56,4.72,.95,.121,amber)
    for i in range(-4,5):
        u=sqrt(1-(.2*i)**2)
        stripe(i*.2,-56-u*.94,4.73,i*.2,-56+u*.94,.045,steel)
    marshal(3.56,-46.64)

def bridgework():
    box(0,18.5,4.59,11.44,30.98,2.91,ash,.82)
    box(0,18.5,7.5,11.84,31.34,.19,pale,.93,ocean)
    box(0,23,7.69,10.13,21.69,2.89,fog,.7,ocean)
    box(0,28.8,10.58,12.07,8.21,1.13,fog,1.43)
    a=ring(0,28.8,11.71,12.07,8.21,1.43)
    b=ring(0,28.8,12.74,12.69,8.83,1.55)
    join(a,b,glass)
    for i in range(8):
        m=ceil((V(a[i])-V(a[i-1])).length/1.16)
        for j in range(m):
            def pt(row):return V(row[i]).lerp(V(row[i-1]),j/m)
            rod(pt(a),pt(b),.084,light,4)
    box(0,28.8,12.74,13.25,9.28,.27,light,1.63,ocean)
    rail((-4.91,33.35,13.01),(4.91,33.35,13.01))
    for s in sides:
        access(s,5.72,29,4.6)
        grille(s,5.72,8,5.33,4.44)
        for i in range(12):
            def pt(j):return s*6.16,29.82+.38*cos(j*pi/6),11.17+.38*sin(j*pi/6)
            rod(pt(i),pt(i+1),.113,white if i%3==0 else signal,4)
        for y in (26.79,28.72,30.64):
            rod((s*5.03,y,8.39),(s*6,y,10.59),.149,steel,4)
        for i in range(7):
            u=14.16+i*1.59
            add([(s*5.09,u+.254*cos(j*pi/4),9.46+.254*sin(j*pi/4)) for j in range(8)][::s],dark)
        for y in (13,15,17,19,21):
            def hoop(u):
                return [(s*5.58+.426*cos(i*pi/3),u,8.04-.426*sin(i*pi/3)) for i in range(6)]
            add(hoop(y-.82)[::-1],white)
            add(hoop(y+.82),white)
            for a,b in [(-.82,-.55),(-.43,.43),(.55,.82)]:
                join(hoop(y+a),hoop(y+b),white)
            for sign in sides:
                u=y+sign*.49
                join(hoop(u-.06),hoop(u+.06),shade)
        post(s*5.73,29,13.01,.242,1.19,steel)
        post(s*5.73,29,14.2,.264,.32,'39aa86' if s>0 else signal)
    box(0,21.2,10.58,7.44,7.31,2.43,ash,.38,ocean)
    post(0,24.4,13.01,1.42,3.44,fog,10,.72)
    post(0,24.4,16.45,1.53,.21,steel,12)
    oval(0,24.4,17.83,1.59,1.59,1.37,light,10)

def skyline():
    box(0,-6.5,4.6,8.14,19,3.09,ash,.29,ocean)
    box(0,-7,7.69,8.14,13.37,3.23,fog,.44,ocean)
    box(0,-7,10.92,8.68,13.84,.26,pale,.46,ocean)
    # Slanted stack shoulders and a recessed lip around the dark uptakes.
    last=None
    for z,w,l,c in [(11.18,6.85,9.63,ash),(16,5.19,7.77,steel),(16.22,5.32,7.86,light),
                    (18.71,4.95,7.14,fog),(20.25,5.14,7.44,dark),(20.25,4.17,6.45,black),
                    (19.49,3.86,6.24,ink)]:
        r=ring(0,-6.75-.16*(z-11.18),z,w,l,1.31)
        if last:join(last,r,c)
        last=r
    add(last,black)
    for s in sides:
        grille(s,4.07,-6,8.78,6.46)
        rail((s*4.24,-13,11.18),(s*4.24,-.84,11.18))
        post(s*3.52,-12.61,11.18,.41,3.52,ash)
        oval(s*3.52,-12.61,14.93,.67,.67,.89,white,8)
    post(0,15.51,10.58,1.38,9.98,ash,8,.41)
    post(0,15.51,20.56,.52,11.42,steel,8,.44)
    for s in sides:
        for u in sides:
            rod((s*2.54,15.51+u*2.66,10.58),(s*.46,15.51+u*.48,23.62),.139,ash,5)
        for i in range(5):
            def corner(j,t):
                return s*(2.54-j*.416),15.51+t*(2.66-j*.436),10.58+j*2.608
            rod(corner(i,(-1)**i),corner(i+1,(-1)**(i+1)),.109,steel,4)
        rod((s*4.26,-12,11.18),(0,15.51,29.39),.036,dark,3)
    for z,w in [(19,4.5),(23.62,6.68),(28.91,2.73)]:
        box(0,15.51,z,2*w,1.19,.21,ash,.23,ocean)
        for s in sides:
            rod((0,15.51,z-2),(s*w,15.51,z),.101,shade)
            rod((0,15.51,z+2),(s*w,15.51,z),.044,dark,3)
            post(s*(w-.33),15.51,z+.21,.061,1.56,pale,4)
    post(0,15.51,31.98,.087,3.22,pale,5)
    post(0,15.51,35.2,.155,.29,signal)

def tender():
    # Orange gunwale and canvas covers break up the long grey waist.
    for s in sides:
        x=s*5.37
        for y in (-9.66,-5.34):
            box(x,y,4.6,2.27,.26,1.21,steel)
            rod((x+s*.98,y,4.6),(x+s*.98,y,6.08),.125,shade,4)
        box(x,-8,5.73,1.68,7.33,.89,ash,.65,ocean,.14,1.25)
        box(x,-7.86,6.62,2.21,9.28,.28,signal,.92)
        box(x,-7.86,6.9,2.08,9.09,.42,'b8ac8c',.88,dy=-.1,t=.79)
        for y in (-9.66,-5.34):
            box(x,y,7.32,1.69,.18,.046,dark)
            for u in sides:
                rod((x+u*.81,y,7.34),(x+u*1.14,y,6.75),.062,dark,4)

def foredeck():
    post(0,45,4.97,2.41,.96,steel,16)
    box(0,45,5.93,4.78,5.03,2.58,fog,.93,ocean,-.38,.73)
    for s in sides:
        for y,z,x in [(54,6.27,3.45),(61,7.12,2.08),(39,4.91,5.22)]:
            box(s*x,y,z-.17,.79,1.39,.31,shade)
            for t in sides:
                post(s*x,y+t*.36,z+.14,.17,.61,black,6)
                post(s*x,y+t*.36,z+.75,.23,.1,steel,6)
        post(s*1.21,55,6.24,.59,.97,steel,8)
        rod((s*1.21,55,6.91),(s*.63,64.41,7.64),.139,black)
    post(0,68,8,.079,3.97,ash)

if __name__=='__main__':
    begin('leygues',139)
    for build in [hullform,hangar,bridgework,skyline,tender,foredeck]:
        build()
        print(build.__name__,sum(len(f)-2 for f in base.f),
              sum(len(f)-2 for part in parts for f in part[-2]),flush=True)
    bake(base)
    finish((2.2,-45.3,5.8))
