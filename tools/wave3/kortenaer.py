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
                        rows={'F':(7,4,6,4,4),'8':(7,5,7,5,7),'0':(7,5,5,5,7),'7':(7,1,1,1,1)}
                        for j,row in enumerate(rows[ch]):
                            for a,b in {7:[(0,3)],4:[(0,1)],6:[(0,2)],5:[(0,1),(2,3)],1:[(2,3)]}[row]:
                                l=.5+s*(4*i+a-7.5)*.049
                                r=l+s*(b-a)*.049
                                top=.205+.094*j
                                paint([(l,top),(l,top+.094),(r,top+.094),(r,top)][::s],milk,.094)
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
        box(0,y,4.71,1.34,3.58,.65,'bc6323',.11)
        box(0,y,5.36,2.21,3.74,.19,ochre,.16)
        box(0,y+.65,5.55,1.84,1.79,1.09,glass,.14,dy=.12,t=.93)
        box(0,y+.77,6.64,1.95,1.94,.13,milk,.15)
        box(0,y-.94,5.55,1.72,1.35,.32,ochre,.11)
        post(.55,y+.77,6.77,.13,.21,orange)
        for i in range(-3,4):
            box(.14*i,y-1.79,4.97,.068,.064,.34,black)
            box(0,y-1.46+i*.148,5.87,.85,.055,.045,black)
        for s in sides:
            for a in sides:
                rod((s*.9,y+.65+a*.76,5.55),(s*.84,y+.77+a*.71,6.65),.063,ochre)
                box(s*.71,y+a*1.88,5.37,.29,.06,.16,milk if a<0 else red)
            box(s*.92,y+.7,5.57,.06,1.46,.26,ochre)
            box(s*.97,y+.7,5.72,.06,.33,.055,coal)
            box(s*.91,y,4.75,.44,.78,.08,steel)
            box(s*.74,y,4.81,.12,.75,.55,ochre)
    for a in sides:
        b=y+1.18*a
        with moving(('Front' if a<0 else 'Rear')+' wheels',(0,b,4.855),'ty',-24,12,2.5,radius=.46):
            for s in sides:
                for x,w,r,c in [(.69,.37,.46,'1c2327'),(1.06,.04,.302,steel),(1.1,.05,.24,ochre),(1.15,.03,.117,deck)]:
                    rod((s*x,b,4.855),(s*(x+w),b,4.855),r,c,16)
                for i in range(5):
                    box(s*1.156,b+.18*sin(tau*i/5),4.822+.18*cos(tau*i/5),.04,.066,.066,coal)
                box(s*1.07,b,5.189,.03,.09,.091,milk)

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
