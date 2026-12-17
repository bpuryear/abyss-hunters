"""Pohjanmaa, nominal Finnish 1987 exterior. Imagined stores lift at dusk."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,waterline_fade
from leygues import sheer_rail
from kortenaer import grille,access,rescue

slate='607681'
mist='b5c2c6'
ice='99abb4'
floor='505d5e'
pitch='27363d'
sun='ff6529'
lemon='f6bd3e'
rope='d2b488'
pine='427470'
navy='224876'
D=5.35
Y=-25
smooth=[]


def plating():
    prev=None
    for y,w,b,h in [
        (-39.1,4.32,3.09,D),(-38,4.74,3.69,D),(-34,5.14,4.66,D),
        (-30,5.37,5.09,D),(Y-2.3,5.47,5.19,D),(Y+2.3,5.61,5.39,D),
        (-18,5.71,5.53,D),(-12,5.75,5.63,D),(-6,5.75,5.69,D),
        (1,5.75,5.7,D),(7,5.75,5.66,D),(13,5.71,5.52,D),
        (18,5.54,5.23,D),(22,5.26,4.86,5.42),(27,4.61,3.94,5.64),
        (31,3.69,2.82,5.98),(34,2.62,1.81,6.37),(37,1.22,.77,6.86),
        (39.1,.04,.021,7.24)]:
        a=max(0,-y/39.1)**10
        k=max(0,y/39.1)**5
        u=y+1.33*a-4.09*k
        d=3.06-1.87*a-1.06*k
        side=[(w,y,h),(w,y,h-.27),(b,u,.54),(.992*b,u,.33),(.984*b,u,-.27),
              (.921*b,u+.98*a,-.59*d),(.686*b,u+1.75*a,-.88*d),(.29*b,u+2.52*a,-d)]
        row=side+[(-x,l,z) for x,l,z in reversed(side)]
        if prev:
            cols=[slate,ice,white,pitch,'aa5040','853d35','763631']
            hatch=y==Y+2.3
            for i,c in enumerate([floor]+cols+['652928']+cols[::-1]):
                if hatch and i==0:continue
                if i in (2,5,6,7,9,10,11,14):smooth.append(len(base.f))
                add([prev[i-1],prev[i],row[i],row[i-1]],c)
            # Fade is indexed back from the final strake.
            waterline_fade(base,.68)
            if hatch:
                for s in sides:
                    add([(s*1.96,Y-2.3,D),(s*prev[0][0],Y-2.3,D),
                         (s*w,y,D),(s*1.96,y,D)][::s],floor)
            for s in sides:
                x,l,z=prev[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.47 if y<=-18 else .96)
                rod((s*x,l,z-.28),(s*w,y,h-.28),.073,mist)
                def pt(t,j,e=.045):
                    v=V(prev[1]).lerp(V(prev[2]),j)
                    q,r,p=v.lerp(V(row[1]).lerp(V(row[2]),j),t)
                    return s*(q+e),r,p
                def patch(t,j,dt,dj,c,e=.045):
                    add([pt(i,k,e) for i,k in [(t,j),(t,j+dj),(t+dt,j+dj),(t+dt,j)]][::s],c)
                for t in (.11,.44,.78):
                    patch(t,.018,.072,.052,deck)
                    for i,c in enumerate(('7f8886','937e70','879495')):
                        a=t+.018*i
                        add([pt(a,.07),pt(a+.009,random.uniform(.15,.53)),
                             pt(a+.019,.07)][::s],c)
                    if -18<y<=22:
                        for radius,c,e in ((.195,pale,.058),(.148,ink,.076)):
                            add([pt(t+radius*cos(i*pi/5)/(y-l),.239-radius*sin(i*pi/5)/4.36,e)
                                 for i in range(10)][::s],c)
                if y==31:
                    for off,c,e in [(-.018,deck,.086),(0,white,.123)]:
                        for t,j,dt,dj in [(-.291,.24,.058,.39),(-.11,.24,.058,.39),
                                         (-.233,.24,.123,.049),(-.233,.581,.123,.049),
                                         (.136,.24,.061,.39),(.08,.24,.056,.062)]:
                            patch(.5+s*(t+off+dt*.5)-dt*.5,j-off,dt,dj,c,e)
                if y==37:
                    for radius,c,e in ((.214,slate,.097),(.158,ink,.122)):
                        add([pt(.41+radius*cos(i*pi/6),.33-.46*radius*sin(i*pi/6),e)
                             for i in range(12)][::s],c)
                    rod(pt(.39,.32,.18),pt(.4,.49,.21),.114,pitch)
                    rod(pt(.19,.49,.23),pt(.61,.49,.23),.136,pitch)
        else:
            add(row[::-1],steel)
            rail((-w,y,D),(w,y,D),.47)
            for s in sides:
                box(2.18*s,y,1.21,2.86,.097,3.29,deck)
                box(2.18*s,y-.05,1.33,2.61,.071,3.04,steel)
                for j in range(6):
                    box(2.18*s,y-.102,1.52+.506*j,2.57,.067,.049,shade)
        prev=row
    add(row,ice)


def house():
    for y,w,l,z,c in [(1.2,8.43,32.4,D,ice),(7.52,7.38,17.92,7.95,mist)]:
        box(0,y,z,w,l,2.42,c,.82)
        box(0,y,z+2.42,w+.32,l+.31,.18,pale,.89,floor)
        for s in sides:
            x=s*(w/2+.107)
            rail((x,y-l/2+.94,z+2.6),(x,y+l/2-.94,z+2.6),.85)
    for s in sides:
        for y in (-12.91,-4.55,4.12,14.83):
            access(s,4.24,y,D)
        for y in (-9.81,-6.89,-1.73):
            grille(s,4.24,y,D+.56,2.22)
        for i in range(10):
            y=1.03+i*1.38
            if i==2:continue
            box(s*4.24,y,6.72,.123,.86,.69,slate)
            box(s*4.31,y,6.79,.054,.72,.54,glass)
        for i in range(9):
            y=.13+i*1.63
            if i in (1,7):
                access(s,3.72,y,7.95)
            else:
                box(s*3.73,y,9.23,.13,.99,.72,shade)
                box(s*3.8,y,9.31,.06,.81,.56,ink)
        rescue(s,4.47,2.31,8.47)
        rescue(s,4.37,-11.63,6.64)
        for j in range(9):
            box(s*2.57,-17.47+j*.27,D+.24+.28*j,1.01,.286,.087,steel)
        for x in (2.06,3.08):
            rod((s*x,-17.68,D),(s*x,-15,7.95),.074,slate)
            rod((s*x,-17.68,D),(s*x,-17.68,D+.96),.048,ash)
            rod((s*x,-17.68,D+.96),(s*x,-15,8.91),.049,pale)
    box(0,10.13,10.55,7.41,8.33,1.19,ice,1.16)
    box(0,10.13,11.74,7.41,8.33,1.13,'1d3b4c',1.16,dy=.24,t=1.05)
    box(0,10.37,12.87,8.23,9.23,.19,pale,1.28,floor)
    for i in range(-4,5):
        x=i*.636
        rod((x,14.31,11.74),(x*1.05,14.76,12.87),.061,mist)
        if i<4:
            box((x+.318)*1.04,14.646,12.53,.566,.052,.249,'527686',dy=.1)
            rod((x+.091,14.36,11.84),((x+.52)*1.05,14.737,12.77),.022,pitch)
    for s in sides:
        for i in range(9):
            y=7.13+.75*i
            rod((s*3.71,y,11.74),(s*3.9,y+.24+.05*(y-10.13),12.87),.063,pale)
        box(s*4.51,9.51,10.43,2.1,6.13,.21,steel,.39,floor)
        rail((s*5.47,6.88,10.64),(s*5.47,11,10.64))
        box(s*5.42,11.6,10.64,.23,1.32,1.15,ice)
        box(s*4.66,12.39,10.64,1.78,.26,1.15,mist)
        box(s*5.57,11.76,11.24,.124,.74,.38,red if s<0 else '178668')
        rescue(s,5.56,8.07,11.11)
    rail((-2.77,14.89,13.06),(2.77,14.89,13.06),.62)


def skyline():
    # Raked casing and a dark rolled rim above broad cooling grilles.
    box(0,-5.99,7.95,4.73,6.18,5.15,ice,1.18,dy=-1.31,t=.82)
    box(0,-7.3,13.1,3.95,5.22,.41,pale,.99,dy=-.101)
    box(0,-7.401,13.51,4.03,5.31,1.34,pitch,.99,ink,dy=-.34,t=.93)
    for s in sides:
        post(s*.81,-7.93,14.85,.624,.26,black,12)
        post(s*.81,-7.93,15.11,.517,.041,ink,12)
        for j in range(9):
            box(s*(2.31-.019*j),-6.44-.053*j,8.87+.21*j,.191,3.26,.103,slate)
        rod((s*1.22,-8.52,7.95),(s*1.22,-10.29,15.33),.114,steel)
        for j in (-1,1):
            def leg(t,a=s,b=j):
                return (a*(1.74-1.31*t),3.11-1.83*t+b*(1.83-1.42*t),10.55+10.23*t)
            rod(leg(0),leg(1),.16,steel,7,.62)
            for k in range(5):
                a=k/5
                b=(k+1)/5
                rod(leg(a),leg(b,-s,j),.067,mist,4)
                rod(leg(a),leg(b,s,-j),.062,slate,4)
                rod(leg(b),leg(b,-s,j),.07,ash,4)
        for t,w in ((.34,5.23),(.73,4.03),(1,2.35)):
            _,y,z=leg(t,0,0)
            rod(leg(t,s,-1),leg(t,s,1),.126,steel)
            rod((0,y,z),(s*w,y,z),.123,ash)
            rod(leg(t-.14,s,0),(s*w*.88,y,z),.078,steel)
            rod(leg(t-.14,s,-1),leg(t-.14,s,1),.097,steel)
            post(s*w,y,z,.048,.91,deck)
            post(s*w,y,z+.91,.119,.278,white)
        rod((s*5.23,2.49,14.03),(s*4.18,-10.07,7.95),.026,rope,4)
        rod((s*4.03,1.77,18.01),(s*3.73,7.2,13.06),.023,rope,4)
    box(0,1.28,20.78,2.46,2.14,.23,ice,.47)
    post(0,1.28,21.01,.774,1.12,white,14)
    oval(0,1.28,22.13,.77,.77,.42,white,14)
    post(0,1.28,22.47,.07,2.49,steel)
    post(0,1.28,24.96,.125,.24,white)
    box(0,4.04,16.08,2.49,5.26,.22,steel,.57)
    post(0,5.68,16.3,.34,.71,pale)
    with moving('White yard',(0,5.68,16.97),'z',360,4):
        post(0,5.68,16.9,.24,.34,deck)
        box(0,5.68,17.24,4.26,.49,.44,white,.16)


def fittings():
    for s in sides:
        for x,y,z in [(3.76,-36,D),(4.64,-20,D),(4.91,2,D),(4.47,19,D),
                      (3.56,26,5.59),(1.71,33,6.26)]:
            box(s*x,y,z-.091,.69,1.29,.221,steel)
            for j in sides:
                post(s*x,y+.313*j,z+.13,.173,.42,black)
                post(s*x,y+.313*j,z+.55,.217,.079,slate)
        for y in (-12.69,-10.17,-6.9,-4.38):
            x=s*3.35
            rod((x,y-1.116,8.67),(x,y+1.116,8.67),.525,white,10)
            for j in sides:
                box(x,y+.68*j,7.95,1.23,.153,.38,slate)
                rod((x,y+.68*j,8.67),(x,y+.791*j,8.67),.551,steel,10)
        for y in (-34.76,19.87):
            for j in range(6):
                circle(s*2.63,y,D+.016,.411+.071*j,.061,rope)
        for j in sides:
            x=s*2.32+j*.97
            box(x,-31.76,D,.2,1.89,1.14,steel,t=.39)
            rod((x,-31.76,D+1.13),(x-j*.124,-31.76,D+1.13),.973,slate,14)
            rod((x,-31.76,D+1.13),(x+j*.173,-31.76,D+1.13),.241,pitch,9)
        for j in range(13):
            x=s*2.32-.89+.137*j
            rod((x,-31.76,D+1.13),(x+.142,-31.76,D+1.13),.768,
                rope if j%2 else 'b99863',12)
    # Seamed weather cover over a low forward deckhouse.
    box(0,24.42,D,4.09,6.06,1.34,steel,.91,floor)
    box(0,24.42,6.69,4.32,6.25,1.53,'64776f',.99,pine,dy=-.37,t=.69)
    for i in range(-2,3):
        box(0,24.05+i*.74,8.22,2.98,.057,.031,rope)
        for s in sides:
            rod((s*1.49,24.05+i*.74,8.24),(s*2.16,24.42+i*1.05,6.7),.034,rope)
    post(0,31,5.83,.76,.61,slate,12)
    post(0,31,6.44,.51,.48,black,12)
    post(0,31,6.92,.68,.13,ash,12)
    post(0,38.46,6.93,.054,2.79,ash)
    post(-2.74,-37.53,D,.063,4.62,steel)
    def flag(i,j):
        return (-2.74+i*.222,-37.53-.085*i+.21*sin(i*1.21),9.83-.15*j-.041*i)
    for i in range(13):
        for j in range(10):
            if i>9+abs((j+.5)%5-2.5)*1.5:continue
            p=[flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)]
            c=navy if j in (4,5) or i in (3,4) else white
            add(p,c)
            add(p[::-1],c)


def stores():
    # Guide shoes engage the four fixed vertical tracks. The cutout is open
    # through the deck so the load retreats into a lined, shadowed well.
    box(0,Y,1.08,4.2,4.94,.21,pitch)
    for s in sides:
        box(2.04*s,Y,1.29,.16,4.6,4.06,deck)
        box(0,Y+2.39*s,1.29,4.22,.18,4.06,slate)
        for j in sides:
            box(1.909*s,Y+j*1.54,1.29,.137,.217,4.06,steel)
        box(0,Y+2.53*s,D,8.68,.226,.157,pitch)
        box(0,Y+2.53*s,D+.157,8.68,.164,.067,steel)
        for i in range(22):
            x=-4.11+.38*i
            stripe(x,Y+2.83*s,D+.02,x+.193,Y+3.19*s,.177,lemon)
        for i in range(65):
            x=random.uniform(-4.22,4.22)
            y=Y+s*random.uniform(2.69,3.57)
            stripe(x,y,D+.012,x+.11,y+.022,.039,random.choice((slate,'786650','394449')))
        x=1.026*s
        with moving('Port shutter' if s<0 else 'Starboard shutter',
                    (x,Y,D+.22),'tx',2.11*s,12):
            box(x,Y,D+.22,2.02,5.21,.194,pine,.07)
            box(x,Y,D+.414,1.81,4.99,.036,'536e6b',.064)
            box(x-.937*s,Y,D+.414,.112,4.99,.029,lemon)
            for j in sides:
                box(x,Y+2.53*j,D+.166,1.93,.194,.12,black)
                box(x+.68*s,Y+2.06*j,D+.45,.21,.48,.056,pitch)
                rod((x+.68*s,Y+1.93*j,D+.51),(x+.68*s,Y+2.19*j,D+.51),.049,ash)
            for j in range(-4,5):
                box(x,Y+j*.48,D+.45,1.66,.093,.05,steel)
    with moving('Stores elevator',(0,Y,1.78),'tz',3.57,12):
        box(0,Y,1.48,3.68,4.41,.3,pitch,.124,slate)
        for s in sides:
            box(s*1.72,Y,1.78,.096,4.17,.021,lemon)
            for j in sides:
                box(s*1.813,Y+j*1.54,1.467,.19,.357,.287,lemon)
            # Timber slats and steel strapping around two unequal pallets.
            y=Y+s*.946
            h=.782 if s>0 else 1.06
            for j in (-1,0,1):
                box(j*.856,y,1.78,.167,1.72,.138,'77523a')
            for i in range(7):
                box(0,y+(i-3)*.24,1.918,2.17,.219,.061,rope)
            box(0,y,1.979,2.03,1.59,h,'ae7a47' if s>0 else 'da6429',.074)
            for j in sides:
                box(j*.66,y,1.979+h,.091,1.59,.036,pitch)
                box(0,y+.809*j,2.14,.53,.046,.312,white)
                for k in sides:
                    box(j*.66,y+.8*k,1.979,.091,.046,h,pitch)
                    box(j*1.021,y+k*.67,1.979,.079,.113,h,rope)
                for k in range(4):
                    box(j*1.022,y,2.034+k*h*.286,.043,1.301,.057,rope)
            box(0,y,1.98+h,.51,.351,.017,white)
            for j in range(3):
                box(0,y+.084*(j-1),2+h,.37,.039,.013,navy)


begin('pohjanmaa',78.2)
for build in (plating,house,skyline,fittings,stores):
    build()
bake(base,1.83)
finish((0,Y,5.73),smooth)
