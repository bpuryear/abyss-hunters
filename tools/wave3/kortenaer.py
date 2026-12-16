"""F807, Dutch escort exterior study, nominal 1987.
Broad contours informed by an undated sister F816 view.
Invented hangar workshop, deck traffic, spars, paint and fittings. Bow +Y.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='b5c2c5'
slate='495e66'
coal='25313b'
hullgrey='99acb5'
milk='e1e4d9'
ochre='e4ad48'
teal='356273'

def shell():
    previous=None
    for y,w,m,h in [
            (-65.25,4.62,3.21,4.4),(-64,5.17,3.89,4.4),(-60,5.78,4.76,4.4),
            (-55,6.23,5.46,4.4),(-48,6.69,6.07,4.4),(-39,7,6.54,4.4),
            (-28,7.22,6.94,4.4),(-16,7.3,7.21,4.4),(-4,7.3,7.3,4.4),
            (7,7.3,7.27,4.4),(18,7.27,7.09,4.4),(27,7.12,6.67,4.4),
            (34,6.84,6.11,4.62),(40,6.32,5.31,4.99),(45,5.63,4.46,5.45),
            (53,4.07,2.88,6.39),(58,2.67,1.72,7.03),(62,1.31,.76,7.56),
            (65.25,.044,.021,8)]:
        stern=max(0,-y/65.25)**9
        bow=max(0,y/65.25)**4
        depth=4.64-3.21*stern-2.1*bow
        u=y-4.15*bow+stern
        half=[(w,y,h),(w,y,h-.21),(m,u,.78),(m*.996,u,.43),
              (m*.983,u,-.48),(m*.925,u+stern,-depth*.56),
              (m*.812,u+2*stern,-depth*.79),(m*.62,u+3*stern,-depth*.94),
              (m*.26,u+4*stern,-depth)]
        frame=half+[(-x,l,z) for x,l,z in reversed(half)]
        if previous:
            colors=[mist,hullgrey,shade,coal,'9e4838',red,'793930','6b3430']
            join(previous,frame,[slate]+colors+['592e2b']+colors[::-1])
            for s in sides:
                rail((s*previous[0][0],*previous[0][1:]),(s*w,y,h),.48 if y<=-39 else .92)
                def paint(points,c,offset=.038):
                    def surface(a,b):
                        p=V(previous[1]).lerp(V(previous[2]),b)
                        x,l,z=p.lerp(V(frame[1]).lerp(V(frame[2]),b),a)
                        return s*(x+offset),l,z
                    add([surface(a,b) for a,b in points][::s],c)
                for j in range(3):
                    a=(j+random.uniform(.1,.7))/3
                    paint([(a,0),(a,.06),(a+.04,.06),(a+.04,0)],slate)
                    paint([(a,.06),(a+.016,random.uniform(.15,.47)),(a+.033,.06)],'858684')
                if -64<y<=-39 or y==58:
                    for a in (.28,.7):
                        for r,c,e in [(.082,shade,.051),(.065,ink,.072)]:
                            paint([(a+r*cos(i*pi/6),.245-r*sin(i*pi/6)) for i in range(12)],c,e)
                if y==53:
                    # Narrow block paint follows the rake on both bows.
                    for i,ch in enumerate('F807'):
                        rows={'F':(7,4,6,4,4),'8':(7,5,7,5,7),'0':(7,5,5,5,7)}
                        if ch=='7':
                            paint([(.5+s*(4.5+u)*.049,.175+v*.108)
                                   for u,v in [(0,0),(0,1),(1.95,1),(.43,5),(1.5,5),(3,1),(3,0)]][::s],ink,.094)
                            continue
                        for j,row in enumerate(rows[ch]):
                            for a,b in {7:[(0,3)],4:[(0,1)],6:[(0,2)],5:[(0,1),(2,3)],1:[(2,3)]}[row]:
                                l=.5+s*(4*i+a-7.5)*.049
                                r=l+s*(b-a)*.049
                                top=.175+.108*j
                                paint([(l,top),(l,top+.108),(r,top+.108),(r,top)][::s],ink,.094)
        else:add(frame[::-1],steel)
        previous=frame
    add(frame,mist)
    rail((-4.62,-65.24,4.4),(4.62,-65.24,4.4))

def access(s,x,y,z):
    box(s*x,y,z+.09,.16,1.14,2.14,slate)
    box(s*(x+.092),y,z+.17,.09,.98,1.97,mist)
    box(s*(x+.14),y,z+1.47,.04,.5,.38,glass)
    box(s*(x+.18),y-.31,z+1,.1,.28,.064,black)
    for j in range(3):box(s*(x+.14),y+.47,z+.43+j*.69,.12,.155,.125,steel)

def grille(s,x,y,z,w):
    box(s*x,y,z,.15,w,1.55,coal)
    for i in range(7):
        box(s*(x+.08),y,z+.09+i*.21,.14,w-.09,.091,steel,top=mist)

def rescue(s,x,y,z):
    def pt(i):
        return (s*x,y+.36*cos(i*pi/8),z+.36*sin(i*pi/8))
    for i in range(16):
        rod(pt(i),pt(i+1),.099,milk if i%4==0 else orange,5)

def garage():
    # Full-depth workshop. Twin skins hide the two telescoping door tracks.
    box(0,-17,4.4,12.4,2,6,steel,.42)
    box(0,-27.5,10.4,12.94,23.4,.34,mist,.28,slate)
    box(0,-38.54,9.72,12.56,1.2,.68,ash)
    box(0,-39.16,9.78,8.17,.12,.21,slate)
    for s in sides:
        box(s*5.34,-28.04,4.4,1.91,20.08,6,ash)
        box(s*6.22,-38.54,4.4,.15,1.02,6,steel)
        box(s*5.14,-39,4.4,2.28,.28,5.32,mist)
        box(s*4.08,-39.16,4.4,.16,.095,5.32,shade)
        for j in range(7):
            box(s*4.09,-39.22,4.57+j*.39,.14,.05,.2,ochre)
        box(s*5.2,-39.19,5.05,1.04,.19,1.55,steel)
        box(s*5.2,-39.31,5.14,.88,.09,1.37,'b3422d')
        box(s*5.2,-39.37,6,.62,.04,.22,milk)
        for j in range(3):
            box(s*(2+j*1.33),-39.24,10,.72,.22,.25,coal)
            box(s*(2+j*1.33),-39.36,10.04,.57,.04,.17,'fff4c3')
        for j in range(6):
            y=-36+j*3.19
            box(s*4.28,y,4.4,.32,.18,6,shade)
            box(s*3.92,y,9.78,.81,.23,.62,steel)
            box(s*3.85,y,9.7,.84,.24,.1,milk)
            box(s*6.31,y,6.96,.09,.16,3.36,mist)
            if j%2:grille(s,6.3,y-1.52,8.17,2.41)
            if j%3==0:access(s,6.3,y+1.4,4.4)
        rod((s*6.41,-38.64,6.94),(s*6.41,-17.97,6.94),.11,steel,6)
        rescue(s,6.48,-37,5.83)
        rail((s*6.28,-38.81,10.74),(s*6.28,-16.46,10.74))
        for j in range(4):
            y=-34+j*3.23
            box(s*3.45,y,4.4,1.04,2.72,1.1,teal)
            box(s*3.45,y,5.5,1.11,2.79,.14,milk)
            for k in range(3):box(s*2.92,y,4.65+k*.29,.06,2.45,.082,steel)
        for i in range(2):
            x=s*(1.006+i*2)
            y=-38.76+i*.39
            with moving(('Port' if s<0 else 'Starboard')+(' inner shutter' if i==0 else ' outer shutter'),
                        (x,y,4.4),'tx',s*(4-2*i),12,2.5):
                box(x,y,4.43,1.99,.14,5.32,shade)
                for k in range(12):
                    box(x,y-.084,4.52+k*.426,1.9,.06,.382,ash)
                box(x,y-.121,6.68,1.52,.042,.58,slate)
                box(x,y-.148,6.74,1.37,.023,.45,glass)
                box(x,y-.167,7.1,1.37,.02,.09,teal)
                box(x,y-.138,4.56,1.9,.04,.21,ochre)
    for j in range(6):
        box(0,-36+j*3.19,10.14,8.6,.21,.26,shade)
    rail((-6.19,-38.96,10.74),(6.19,-38.96,10.74))

def tractor():
    # One shared cosine profile for door aperture, tyre roll and chassis.
    y=-28
    with moving('Apron tug',(0,y,4.4),'ty',-24,12,2.5):
        enamel='be772f'
        faded='da9c4b'
        grime='87512e'
        rubber='202629'
        # Box frame, dropped step wells and separate pressed wheel guards.
        box(0,y,4.68,1.23,3.56,.66,deck,.09)
        box(0,y,5.34,1.51,3.47,.13,grime,.08)
        for a in sides:
            box(0,y+a*1.22,5.35,2.19,1.29,.105,enamel,.12,faded)
            box(0,y+a*1.78,4.81,2.01,.22,.54,enamel,.06)
            box(0,y+a*1.89,4.77,2.08,.15,.18,rubber,.045,slate)
            for s in sides:
                box(s*.74,y+a*1.898,5.04,.39,.055,.215,coal)
                box(s*.74,y+a*1.93,5.077,.29,.03,.14,'ffefbd' if a<0 else 'ac4027')
                box(s*1.066,y+a*1.22,5.326,.06,1.05,.044,deck)
                box(s*1.101,y+a*1.53,5.37,.02,.26,.066,milk)
        for z in (4.83,5.035):
            box(0,y+1.97,z,.39,.35,.066,slate,.045,steel)
        post(0,y+2.032,4.78,.064,.37,black)
        post(0,y+2.032,5.15,.091,.042,grime)
        # Louvered power pack ahead of the driver.
        box(0,y-1.015,5.455,1.56,1.55,.25,enamel,.09,faded)
        box(0,y-1.01,5.705,1.41,1.45,.043,ochre,.055)
        box(0,y-1.1,5.748,1.12,.81,.02,coal)
        for i in range(7):
            box(0,y-1.43+i*.108,5.766,1.07,.052,.027,slate,top=shade)
            box(0,y-1.895,4.97+i*.057,.95,.04,.035,black)
        # Raked windshield, rubber seals, split sliding side lights.
        box(0,y+.457,5.455,1.59,1.39,.247,enamel,.05)
        box(0,y+.457,5.702,1.57,1.39,.756,black,.05,dy=.105)
        box(0,y+.562,6.458,1.75,1.59,.053,deck,.08)
        box(0,y+.562,6.511,1.76,1.61,.071,'b7aa8a',.084,'d5cfb6',t=.96)
        post(.54,y+.94,6.582,.119,.066,coal)
        post(.54,y+.94,6.648,.096,.161,'ef6925',8,.83)
        post(.54,y+.94,6.809,.08,.025,'ffb347')
        for s in sides:
            def panel(x,points,c):
                add([(s*x,y+u,z) for u,z in points][::s],c)
            def patch(x,u,z,w,h,c):
                panel(x,[(u,z),(u+w,z),(u+w,z+h),(u,z+h)],c)
            box(s*.71,y,4.78,.15,1.15,.56,grime)
            for i in range(2):
                box(s*(.94-.07*i),y,4.72+.302*i,.38,.97,.066,deck,top=steel)
            box(s*.79,y+.26,5.28,.045,.941,.431,black)
            box(s*.819,y+.26,5.305,.032,.875,.378,faded)
            box(s*.853,y+.56,5.56,.055,.187,.046,coal)
            box(s*.85,y-.12,5.344,.04,.06,.29,grime)
            box(s*.8,y+.925,5.47,.04,.37,.235,enamel)
            for u in (-.19,.727,1.1):
                rod((s*.79,y+u,5.695),(s*.79,y+u+.105,6.47),.037,faded,5)
            for l,r in [(-.125,.657),(.79,1.04)]:
                panel(.798,[(l,5.757),(r,5.757),(r+.09,6.393),(l+.09,6.393)],'294350')
                panel(.8,[(l+.056,6.139),(r+.069,6.241),(r+.09,6.393),(l+.09,6.393)],'47636d')
            patch(.803,-.205,5.696,1.325,.035,steel)
            patch(.805,.342,5.75,.037,.646,black)
            patch(.786,-1.575,5.481,1.114,.187,grime)
            for j in range(8):
                patch(.793,-1.526+j*.125,5.51,.067,.131,black)
            for u,w in [(-1.41,.15),(-.99,.27),(.81,.13),(1.13,.24)]:
                panel(1.099,[(u,5.45),(u+.047,5.411),(u+w,5.45)],grime)
            rod((s*.79,y-.139,6.25),(s*1.024,y-.274,6.21),.023,deck)
            box(s*1.026,y-.272,6.04,.139,.055,.233,black)
            box(s*1.026,y-.239,6.059,.112,.024,.194,steel)
            box(0,y+.468+s*.695,5.771,1.371,.021,.616,glass,dy=.085)
            box(0,y+.457+s*.695,5.702,.054,.052,.756,enamel,dy=.105)
        rod((.52,y-.254,5.75),(-.12,y-.199,6.152),.022,black)
    for a in sides:
        b=y+1.18*a
        with moving(('Front' if a<0 else 'Rear')+' wheels',(0,b,4.855),'ty',-24,12,2.5,radius=.46):
            for s in sides:
                def point(x,r,i):
                    angle=s*tau*i/16
                    return (s*x,b+r*cos(angle),4.855+r*sin(angle))
                # Shoulder, sidewall, silver lip, inset dish and axle cap.
                last=None
                for x,r,c in [(.625,.41,rubber),(.69,.45,black),(1,.45,rubber),
                              (1.06,.389,'30383b'),(1.074,.274,rubber),(1.085,.238,ash),
                              (1.039,.208,deck),(1.061,.108,steel),(1.118,.091,slate)]:
                    row=[point(x,r,i) for i in range(16)]
                    if last:join(last,row,c)
                    else:add(row[::-1],rubber)
                    last=row
                add(last,deck)
                for i in range(16):
                    add([point(x,r,i+j) for x,r,j in [(1,.46,0),(1,.46,.36),
                         (1.067,.377,.61),(1.067,.377,.25)]],rubber)
                    add([point(x,.46,i+j) for x,j in [(.69,0),(.69,.32),(1,.32),(1,0)]],deck)
                for i in range(6):
                    add([point(1.07,r,i*16/6+j) for r,j in
                         [(.13,-.29),(.172,-.29),(.172,.29),(.13,.29)]],black)
                add([point(1.077,r,j) for r,j in [(.317,0),(.38,0),(.38,.42),(.317,.42)]],ash)

def apron():
    circle(0,-52,4.42,4.49,.19,milk)
    for s in sides:
        stripe(s*5.15,-59.1,4.43,s*5.15,-39.3,.135,milk)
        stripe(s*1.27,-54.32,4.44,s*1.27,-49.68,.43,milk)
        stripe(s*4.83,-52,4.44,s*6.37,-52,.32,milk)
        for i in range(8):
            stripe(s*1.69,-47.44+i,4.45,s*1.69,-46.87+i,.11,ochre)
        for i in range(8):
            post(s*5.76,-56.8+i*2.27,4.4,.115,.092,steel)
    stripe(-1.13,-52,4.46,1.13,-52,.4,milk)
    stripe(-5.21,-59.1,4.42,5.21,-59.1,.18,milk)
    post(0,-63.3,4.4,.088,5.05,mist,6,.53)
    with moving('Dutch tricolour',(0,-63.3,9.27),'z',24,3):
        def ripple(i,j):
            return (.035+i*.158,-63.3+.091*sin(i*.63+j*.33),9.27-j*.57-i*.021+.105*sin(i*.59))
        for j,c in enumerate(('ae2034',milk,'244985')):
            for i in range(16):
                q=[ripple(i,j),ripple(i+1,j),ripple(i+1,j+1),ripple(i,j+1)]
                add(q,c)
                add(q[::-1],c)

def house(a,b,w,z,h):
    box(0,(a+b)/2,z,w,b-a,h-.19,mist,.62)
    box(0,(a+b)/2,z+h-.19,w+.41,b-a+.31,.19,pale,.66,slate)
    for s in sides:
        x=w/2
        for j in range(int((b-a-1.1)/2.72)):
            y=a+1.87+j*2.72
            if j%5==0:access(s,x,y,z)
            elif j%5==1:grille(s,x,y,z+.59,2.28)
            else:
                for k in sides:
                    rod((s*x,y+.55*k,z+1.59),(s*(x+.12),y+.55*k,z+1.59),.247,steel,10)
                    rod((s*(x+.12),y+.55*k,z+1.59),(s*(x+.15),y+.55*k,z+1.59),.176,ink,10)
        rail((s*(x+.14),a+.82,z+h),(s*(x+.14),b-.82,z+h))

def bridgework():
    house(-16,28,9.61,4.4,2.81)
    house(5,26,8.55,7.21,2.71)
    box(0,20,9.92,9.44,8.77,1.34,ash,1.83)
    box(0,20,11.26,9.45,8.78,1.05,'183746',1.83,dy=.31,t=1.04)
    box(0,20.31,12.31,10.29,9.66,.28,mist,2,slate)
    for j in range(-3,4):
        box(j*.96,24.39,11.26,.11,.14,1.05,mist,dy=.49)
    for s in sides:
        for j in range(6):
            box(s*4.83,17.4+j,11.26,.23,.11,1.05,mist,dy=.31)
        for j in range(1,3):
            box(s*(2.89+j*.61),24.39-j*.61,11.26,.19,.19,1.05,mist,dy=.57)
        box(s*5.4,19.4,9.71,2.58,5.2,.21,mist,.4,slate)
        box(s*5.62,21.84,9.92,2.12,.25,1.22,ash)
        box(s*6.55,19.47,9.92,.25,4.8,1.22,ash)
        box(s*6.55,21.55,11.14,.32,.49,.22,'258865' if s>0 else 'b62436')
        rescue(s,6.75,20,10.61)
        for y in (17.4,21.4):
            rod((s*4.24,y,7.43),(s*6.44,y,9.74),.14,steel)
        for j in range(5):
            y=6.68+j*1.61
            box(s*5.52,y,6.68,1.74,.92,.42,shade)
            rod((s*4.97,y,7.52),(s*6.56,y,7.52),.52,milk,12)
            for x in (5.21,6.17):rod((s*x,y,7.52),(s*(x+.12),y,7.52),.54,steel,12)
        post(s*4.6,18,12.59,.068,5.94,mist,6,.37)
    box(0,19.33,12.59,5.08,5.06,1.28,steel,.84,t=.85)
    box(0,19.33,13.87,4.69,4.66,.22,pale,.77,slate)

def skyline():
    house(-13,3,6.73,7.21,3.19)
    box(0,-4,10.4,6.39,9.8,6.53,ash,1.39,dy=-1.94,t=.83)
    box(0,-5.94,16.93,5.31,8.14,1.51,coal,1.15,dy=-.45,t=.95)
    for s in sides:
        for j in sides:post(s*1.18,-6.39+j*1.68,18.44,1,.27,black,12)
        for j in range(2):grille(s,3.37,-7+j*4,8.37,3.56)
    # Aft roof gallery overhangs the workshop.
    box(0,-25,10.74,8.72,9.59,1.58,ash,.69)
    box(0,-25,12.32,10.59,10.84,.29,mist,.94,slate)
    for s in sides:
        rail((s*5.24,-29.45,12.61),(s*5.24,-20.55,12.61))
        for j in range(4):
            y=-34.88+j*1.23
            box(s*4.62,y,10.74,2.05,.76,.35,steel)
            rod((s*3.55,y,11.39),(s*5.68,y,11.39),.48,milk,10)
            for x in (3.99,5.19):rod((s*x,y,11.39),(s*(x+.126),y,11.39),.51,steel,10)
        for y in (-28,-25,-22):
            rod((s*4.29,y,11.26),(s*5.21,y,12.39),.14,steel,4)
    # Dark upright behind the pale foremast.
    post(0,-5.64,18.44,.42,8.59,coal,8,.53)
    for s in sides:
        for j in range(2):
            rod((0,-5.64,23.38+j*1.26),(s*2.37,-5.64,25.54+j*1.26),.087,coal)
    for y,z,h,w in [(10,9.92,20,3.2),(-24,12.61,8,2.27)]:
        spar=mist if y>0 else coal
        box(0,y,z,2*w,6,h*.47,steel,.74,dy=-1.36,t=.52)
        box(0,y-1.36,z+h*.47,w*1.42,4,.32,mist,.48,slate)
        rod((0,y-1.36,z+h*.47),(0,y-2.5,z+h),.53,spar,8,.28)
        for k in (.58,.77,.94):
            u=y-1.36-1.14*(k-.47)/.53
            a=z+h*k
            r=w*2.53*(1.23-k)
            box(0,u,a,2*r,.58,.23,spar)
            for s in sides:
                rod((0,u,a-1.37),(s*r,u,a),.09,shade)
                rod((s*r,u,a),(s*w*.64,y,z),.031,black,3)
                post(s*r,u,a,.054,1.12,mist)
        post(0,y-2.5,z+h,.072,1.82,pale)

def foredeck():
    for y,z,w in [(32,4.46,6.62),(39,4.78,4.95),(47,5.45,3.53)]:
        box(0,y,z-.18,w,4.57,1.46,ash,.67,t=.9)
        box(0,y,z+1.28,w*.95,4.39,.18,mist,.62,slate)
        for i in range(-2,3):box(i*w*.146,y,z+1.46,.134,3.66,.081,steel)
    for s in sides:
        for y,x,z in [(55,2.42,6.51),(50,3.71,5.89),(-61,3.89,4.4)]:
            box(s*x,y,z,.94,1.78,.19,steel)
            for j in sides:
                post(s*x,y+j*.49,z+.19,.23,.64,black)
                post(s*x,y+j*.49,z+.83,.295,.105,shade)
        post(s*1.07,53,6.26,.61,1.19,shade,12)
        post(s*1.07,53,7.45,.69,.14,ash,12)
        for j in range(4):circle(s*1.07,53,7.61,.19+j*.105,.099,'b99967')
    post(0,62,7.51,.078,3.21,mist)

if __name__=='__main__':
    begin('kortenaer',130.5)
    shell()
    garage()
    apron()
    tractor()
    bridgework()
    skyline()
    foredeck()
    bake(base)
    print('moving tris',sum(len(f)-2 for part in parts for f in part[-2]))
    finish((0,-46,6))
