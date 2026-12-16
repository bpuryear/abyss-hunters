"""F352 Peder Skram. Danish escort, imagined alongside with her brow working."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from kortenaer import access,grille,rescue

sea='485957'
mist='b0b9b8'
cloud='ced4cd'
lead='909ea1'
paint='b52136'
rope='ba915f'


def brow():
    # The brow folds down aft of a fixed landing. All rails clear the side
    # in every pose. The rotating cheek and its toothed sector share an axle.
    x,y,z=7,-9,4.1
    box(6.79,-7.95,3.84,1.74,1.86,.26,lead,.09,sea)
    for a in (-8.69,-7.23):
        rod((5.93,a,2.76),(7.56,a,3.89),.104,shade,4)
        box(6.79,a,3.76,1.73,.12,.13,pale)
    rail((7.59,-8.77,z),(7.59,-7.1,z),1.11)
    rail((5.97,-7.1,z),(7.59,-7.1,z),1.11)
    rescue(1,7.72,-7.74,4.69)
    for i in range(8):
        stripe(6.08+i*.18,-8.57,z+.018,6.21+i*.18,-8.84,.11,gold)
    for s in sides:
        a=x+.72*s
        box(a,y+.18,3.95,.12,.58,.39,steel,.04)
        rod((a-.08,y,z),(a+.08,y,z),.205,deck,10)
        rod((a-.11,y,z),(a+.11,y,z),.105,gold,8)
    with moving('Accommodation ladder',(x,y,z),'x',23,12):
        for j in range(20):
            a=y-.29-.39*j
            box(x,a,z-.077,1.08,.323,.107,shade,top=rope)
            box(x,a-.141,z-.031,1.08,.052,.078,gold if j%5==4 else cloud)
            for d in (-.055,.036):
                stripe(x-.45,a+d,z+.037,x+.45,a+d,.022,deck)
        for s in sides:
            a=x+s*.55
            box(a,y-4.045,z-.2,.106,8,.29,pale)
            box(a,y-4.045,z-.21,.143,8.01,.065,deck)
            for i in range(7):
                b=y-.18-1.27*i
                post(a,b,z+.07,.046,1.02,cloud,5)
                post(a,b,z+.07,.072,.184,orange,5)
                rod((a,b,z+.11),(a,b-.29,z+.11 if i==6 else z-.094),.043,steel,4)
                rod((a,b,z+.08),(a+s*.086,b,z+.08),.074,black,6)
            for h,r,c in [(.56,.028,ash),(1.09,.059,gold)]:
                rod((a,y-.18,z+h),(a,y-7.8,z+h),r,c)
            rod((a-.08,y-7.85,z-.25),(a+.08,y-7.85,z-.25),.202,black,10)
            rod((a-.092,y-7.85,z-.25),(a+.092,y-7.85,z-.25),.097,orange,8)
    # Powered hinge, indexed wheel and contrasting spokes.
    with moving('Brow reduction wheel',(7.87,y,z),'x',-210,12):
        rod((7.79,y,z),(7.95,y,z),.34,deck,16)
        rod((7.95,y,z),(8,y,z),.291,orange,16)
        for j in range(12):
            a=j*tau/12
            rod((7.89,y+.3*cos(a),z+.3*sin(a)),(7.89,y+.38*cos(a),z+.38*sin(a)),.062,steel,4)
            if j%3==0:
                rod((8,y,z),(8,y+.26*cos(a),z+.26*sin(a)),.039,white,4)
        rod((8,y,z),(8.08,y,z),.096,black,8)
    # Lifting guard at the inboard threshold.
    post(6,-7.31,z,.095,1.09,steel)
    with moving('Landing barrier',(6,-7.31,5.12),'x',-79,12):
        for i in range(8):
            box(6,-7.42-i*.191,5.065,.098,.191,.115,paint if i%2 else white)
        rod((5.84,-7.31,5.12),(6.16,-7.31,5.12),.13,gold,8)


def shell():
    last=None
    for y,w,m,h in [
        (-56.325,3.51,2.72,4.1),(-54,4,3.46,4.1),(-49,4.68,4.26,4.1),
        (-41,5.31,5.11,4.1),(-31,5.84,5.74,4.1),(-21,6,5.98,4.1),
        (-9,6,6,4.1),(-7,6,6,4.1),(3,6,6,4.1),(14,6,5.89,4.1),
        (22,5.86,5.58,4.22),(29,5.52,4.96,4.41),(35,5,4.21,4.72),
        (43,3.82,2.94,5.24),(49,2.49,1.63,5.74),(53,1.22,.72,6.16),
        (56.325,.038,.018,6.58)]:
        b=max(y/56.325,0)**4
        a=max(-y/56.325,0)**9
        d=4.6-2.3*b-3*a
        k=y-4.8*b+1.7*a
        side=[(w,y,h),(w,y,h-.18),(m,k,.71),(m*.998,k,.42),
              (m*.983,k,-.52),(m*.92,k+a,-.64*d),(m*.76,k+2*a,-.91*d),(m*.45,k+3*a,-d)]
        row=side+[(-x,Y,Z) for x,Y,Z in reversed(side)]
        if last:
            colors=[cloud,lead,shade,black,'9b483c',red,'733935']
            join(last,row,[sea]+colors+['633733']+colors[::-1])
            for s in sides:
                if y!=-7 or s<0:
                    rail((s*last[0][0],*last[0][1:]),(s*w,y,h))
                def decal(poly,c,lift=.036):
                    face=[]
                    for u,v in poly:
                        x,Y,Z=V(last[1]).lerp(V(last[2]),v).lerp(V(row[1]).lerp(V(row[2]),v),u)
                        face.append((s*(x+lift),Y,Z))
                    add(face[::s],c)
                for i in range(3):
                    u=(i+random.uniform(.18,.76))/3
                    decal([(u,0),(u,.052),(u+.04,.052),(u+.04,0)],deck)
                    decal([(u,.052),(u+.012,random.uniform(.19,.51)),(u+.032,.052)],'867f73')
                if y==35:
                    for u in (.14,.34,.54,.74):
                        decal([(u+.039*cos(j*pi/5),.29-.064*sin(j*pi/5)) for j in range(10)],ink)
                if y==43:
                    # Continuous stencil strokes with recessed shadow on the flare.
                    for j,paths in enumerate(['012 036 34','01258 45 678','210345876','012543678']):
                        for path in paths.split():
                            for p,q in zip(path,path[1:]):
                                def pt(v):
                                    return V((int(v)%3,int(v)//3*2,0))
                                r,t=pt(p),pt(q)
                                e=(t-r).normalized()*.167
                                n=V((-e.y,e.x,0))
                                # horizontal strokes point right or left, coordinates descend
                                for dx,dy,l,c in [(-.014,.024,.074,black),(0,0,.11,white)]:
                                    decal([(.51+s*((j*3.2+i-5.8)*.069+dx),.21+v*.115+dy)
                                          for i,v,_ in [r-e+n,t+e+n,t+e-n,r-e-n]][::s],c,l)
                if y==53:
                    for r,c in [(1,deck),(.77,ink)]:
                        decal([(.37+.17*r*cos(i*pi/6),.29-.107*r*sin(i*pi/6)) for i in range(12)],c,.19-r*.094)
        else:add(row[::-1],lead)
        last=row
    add(row,mist)
    rail((-3.5,-56.325,4.1),(3.5,-56.325,4.1))


def house(a,b,w,z,h):
    box(0,(a+b)/2,z,w,b-a,h-.19,mist,.55)
    box(0,(a+b)/2,z+h-.19,w+.28,b-a+.31,.19,cloud,.57,sea)
    for s in sides:
        x=w/2
        rail((s*x,a+.57,z+h),(s*x,b-.57,z+h))
        for j in range(int((b-a-1)/3.23)):
            y=a+2.14+j*3.23
            if j%4==0:access(s,x,y,z)
            elif j%4==1:grille(s,x,y,z+.56,2.29)
            else:
                for i in (-1,0,1):
                    rod((s*x,y+.92*i,z+1.68),(s*(x+.094),y+.92*i,z+1.68),.206,glass,8)
        rod((s*x,a+.61,z+h-.33),(s*x,b-.61,z+h-.33),.082,shade,4)


def bridgework():
    house(-18,23.3,9.2,4.1,2.76)
    house(1.1,19.7,7.98,6.86,2.7)
    house(-36,-20,7.13,4.1,2.76)
    box(0,12.49,9.56,7.32,8.76,1.33,mist,1.24)
    box(0,12.49,10.89,7.38,8.81,1.01,'16394b',1.24,dy=.31)
    box(0,12.8,11.90,8.1,9.56,.29,cloud,1.41,sea)
    for i in range(-3,4):
        box(i*.82,16.91,10.89,.11,.15,1.01,cloud,dy=.31)
        if i<3:
            box(i*.82+.41,16.98,11.05,.6,.078,.16,'396270',dy=.05)
    rail((-2.6,17.48,12.19),(2.6,17.48,12.19))
    for s in sides:
        for i in range(7):
            box(s*3.69,9.48+i,10.89,.14,.13,1.01,cloud,dy=.31)
        for i in (1,2):
            box(s*(3.69-i*.414),15.67+i*.414,10.89,.14,.14,1.01,cloud,dy=.31)
        box(4.68*s,12.8,9.39,2.45,5.39,.18,pale,.18,sea)
        box(5.79*s,12.8,9.57,.19,5.21,1.06,mist)
        box(4.68*s,15.36,9.57,2.37,.21,1.06,mist)
        box(5.79*s,15,10.63,.26,.64,.24,'28936f' if s>0 else paint)
        for y in (10.62,14.94):
            rod((s*4,y,7.11),(s*5.77,y,9.39),.127,lead,4)
        rescue(s,5.97,13,10.15)
        for i in range(4):
            y=18.5+i*1.23
            box(s*5.18,y,4.16,1.14,1,.56,shade)
            rod((s*4.69,y,5.1),(s*5.66,y,5.1),.421,cloud,8)
            rod((s*5.13,y,5.1),(s*5.24,y,5.1),.439,deck,8)
        for i in range(5):
            y=-14.5+i*2.5
            box(s*4.78,y,4.1,.34,.35,2.61,lead)
            box(s*4.98,y,6.11,.52,.44,.21,gold)
        rescue(s,4.84,-9.36,5.64)


def skyline():
    for y,z,r,h in [(5,9.56,2.03,14),(-23,6.86,1.61,10)]:
        def level(j):
            w=r*2*(1-.13*j)
            return ring(0,y-.2*j,z+h*j/6,w,w*.73)
        for i in range(6):
            low,high=level(i),level(i+1)
            for j in range(4):
                rod(low[j],high[j],.137,lead,5,.87)
                rod(low[j],low[j-1],.075,mist,4)
                rod(low[j],high[j-1],.065,mist,4)
                rod(low[j-1],high[j],.061,steel,4)
        for j,width in [(3,7.8),(5,5.6),(6,2.84)]:
            k=z+h*j/6
            b=y-.2*j
            box(0,b,k,width,1.5,.21,lead,.28,deck)
            for s in sides:
                rod((s*.97,b,k-1.49),(s*width*.48,b,k),.087,ash,4)
                post(s*width*.46,b,k+.21,.066,1.1,black,4)
        # Black mastheads and open rectangular signal yards.
        post(0,y-1.2,z+h,.21,5.7,deck,6,.33)
        post(0,y-.8,z+h*.55,.55,h*.46,black,8,.63)
        for j,width in [(3,9.7),(5,11.55)]:
            k=z+h*j/6+.38
            b=y-.2*j
            for height in (k,k+1.31):
                rod((-width/2,b,height),(width/2,b,height),.071,black,4)
            for m in range(-4,5):
                post(m*width/8,b,k,.053,1.31,deck,4)
        post(0,y-1.2,z+h+.19,.81,1.13,black,10)
        for j in range(4):
            box(0,y-1.2,z+h+1.22+j,2.68-j*.58,.17,.11,black)
        for s in sides:
            rod((0,y-1.2,z+h+.42),(s*3.29,y-5,z),.027,deck,3)
    for s in sides:
        rod((s*.45,3.8,23.54),(s*.39,-24.2,16.93),.036,black,3)
        post(s*3.49,9.28,12.19,.063,7.16,shade,5,.52)
    # Two raked oval casings with dark rims and raised grilles.
    for y in (-3.2,-13):
        def section(a,b,z):
            return [(a*cos(t*tau/16),y+b*sin(t*tau/16)-.17*(z-6.86),z) for t in range(16)]
        rim=section(1.68,2.22,11.95)
        join(section(1.98,2.71,6.86),rim,mist)
        loft([rim,section(1.64,2.18,13.74)],black,ink)
        for s in sides:
            post(s*.71,y-1.17,13.74,.629,.23,deck,10)
            post(s*.71,y-1.17,13.97,.526,.024,ink,10)
            post(s*2.14,y,6.86,.126,6.02,steel)
            for i in range(6):
                box(s*(1.94-i*.013),y-.29-i*.04,8.19+i*.26,.12,2.1,.13,deck)
    # Danish colours on the signal gaff
    rod((0,3.8,23.64),(0,.9,24.67),.09,ash)
    post(0,.9,22.89,.047,1.78,deck,4)
    with moving('Dannebrog',(0,.9,23.74),'z',19,4):
        for j in range(10):
            for k,(z,h) in enumerate([(23,.67),(23.67,.24),(23.91,.67)]):
                def pt(i,b):
                    return (.14*sin(i*.98),.86-i*.277,b+.06*cos(i*.77))
                for s in sides:
                    add([pt(j,z),pt(j,z+h),pt(j+1,z+h),pt(j+1,z)][::s],
                        white if k==1 or j==3 else paint)


def working_decks():
    for s in sides:
        for x,y,z in [(2.15,46,5.46),(3.58,38,4.89),(3.6,-47,4.1),(3,-53,4.1)]:
            box(s*x,y,z-.21,1.08,1.98,.39,shade,.12)
            for d in sides:
                post(s*x,y+d*.51,z+.18,.24,.61,black)
                post(s*x,y+d*.51,z+.79,.31,.097,steel)
        for y,z in [(-52,4.1),(48,5.52)]:
            post(s,y,z-.1,.53,.87,steel,10)
            post(s,y,z+.77,.69,.16,deck,10)
            for j in range(3):
                circle(s,y,z+.94,.28+.13*j,.106,rope)
        rod((s,48,6.32),(s*.87,52,6.39),.104,black)
        for j in range(4):
            y=-34+j*2.9
            x=s*4.54
            box(x,y,4.1,1.32,2.21,.34,deck,.11)
            box(x,y,4.44,1.26,2.14,1.09,rope,.18,t=.86)
            for d in sides:
                box(x,y+d*.58,4.44,1.31,.11,1.13,shade,t=.88)
    for y,z,w in [(-42,4.1,5.8),(29,4.41,6.3),(37,4.86,4.5)]:
        box(0,y,z-.33,w,6.38,1.47,mist,.85,t=.9)
        box(0,y,z+1.14,w*.94,6.12,.23,pale,.87,sea)
        box(0,y,z+1.37,w*.61,4.12,.36,lead,.42,shade)
        for j in range(7):
            box(0,y-1.75+j*.58,z+1.73,w*.53,.29,.088,mist)
        for s in sides:
            rail((s*w*.42,y-2.18,z+1.37),(s*w*.42,y+2.18,z+1.37))
    post(0,-55,4.1,.081,5.48,mist,6,.5)
    post(0,54,6.17,.091,3.51,cloud,6,.6)



def boats():
    # Matched clinker tenders under stitched canvas. Timber chocks and
    # transverse webbing leave daylight under each boat.
    for s in sides:
        x=3.25*s
        soft_patch(base,x,-8.55,6.878,1.27,4.17,'233637',sea)
        for y in (-10.46,-6.51):
            box(x,y,6.86,1.79,.24,.31,shade)
            for d in sides:
                box(x+.68*d,y,7.17,.36,.24,.37,rope,t=.76)
            post(s*2.25,y,6.86,.113,3.14,ash,6,.74)
            rod((s*2.25,y,10),(x,y,10.5),.104,cloud)
            rod((s*2.25,y,9.19),(x,y,10.5),.063,lead)
            post(x,y,8.67,.034,1.81,black,4)
            post(x,y,9.51,.12,.31,rope,6)
        prev=None
        for i,(b,r,h) in enumerate([(-3.54,.61,.12),(-2.4,.91,.04),(-1,1.02,0),
                                   (.3,1.04,0),(1.7,.91,.08),(2.81,.58,.29),(3.74,.05,.51)]):
            section=[(x+r*u,-8.55+b,7.11+h+v) for u,v in
                [(0,1.56),(.94,1.22),(1,1.14),(1,1),(.91,.94),(.81,.47),(.44,.13),
                 (0,.01),(-.44,.13),(-.81,.47),(-.91,.94),(-1,1),(-1,1.14),(-.94,1.22)]]
            if prev:
                tones=[rope,cloud,deck,orange,orange,cloud,sea]
                join(prev,section,[rope]+tones+tones[::-1][:-1])
            else:add(section[::-1],ash)
            if i in (1,2,4,5):
                for d in sides:
                    end=(x+d*.985*r,-8.55+b,8.37+h)
                    rod((x,-8.55+b,8.7+h),end,.042,'775538',4)
                    rod(end,(x+d*r,-8.55+b,8.02+h),.049,deck,4)
            prev=section
        add(section,mist)
        for i in range(3):
            y=-30+i*1.96
            box(2.16*s,y,6.86,1.51,1.68,.48,shade,.13)
            rod((1.39*s,y,7.81),(2.95*s,y,7.81),.57,mist,10)
            for j in sides:
                rod(((2.13+j*.43)*s,y,7.81),((2.24+j*.43)*s,y,7.81),.593,deck,10)
        # Bridge roof lamps, signal locker, speaking tube and deck lights.
        box(s*2.71,11.12,12.19,1.21,2.34,.69,lead,.15,sea)
        for i in range(4):
            box(s*2.71,10.34+i*.51,12.88,1.12,.42,.073,cloud)
        post(s*2.54,15.61,12.19,.198,1.07,steel)
        rod((s*2.54,15.24,13.41),(s*2.54,15.98,13.41),.313,ash,10,1.32)
        rod((s*2.54,15.98,13.41),(s*2.54,16.04,13.41),.352,'efd497',10)
        box(4.85*s,11.89,9.57,.68,.68,1.08,lead,.11,deck)
        post(4.85*s,11.89,10.65,.23,.24,black)
        rod((5.14*s,-7.08,6.49),(5.14*s,-6.01,6.49),.13,deck,6)
        post(s*5.14,-6.18,4.1,.095,2.42,cloud)
        for i in range(7):
            box(s*4.84,-6.18,4.32+i*.31,.64,.08,.08,ash)
    box(0,13.54,12.19,2.51,2.75,1.46,mist,.49,sea,t=.91)
    post(0,13.54,13.65,.75,.23,deck,12)
    oval(0,13.54,14.47,.81,.81,.83,white,12)


if __name__=='__main__':
    begin('skram',112.65)
    shell()
    bridgework()
    skyline()
    working_decks()
    boats()
    brow()
    print('static',sum(len(f)-2 for f in base.f),'moving',sum(len(f)-2 for p in parts for f in p[-2]),flush=True)
    bake(base)
    finish((7,-12.7,3.81))
