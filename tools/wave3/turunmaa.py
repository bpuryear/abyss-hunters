"""Finnish Turunmaa, late 1980s study. Gust on the after deck."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,waterline_fade,soft_patch
from leygues import sheer_rail

fog='96a6a9'
slate='52646a'
pine='52645e'
rubber='283635'
navy='253851'
blaze='f86621'
line='cca578'


def shell():
    last=None
    for y,w,b,z in [
        (-37.05,2.74,2.38,2.35),(-33,3.11,2.83,2.35),(-29,3.43,3.15,2.35),
        (-24,3.68,3.57,2.35),(-18,3.83,3.76,2.35),(-12,3.9,3.84,2.35),
        (-6,3.9,3.86,2.35),(0,3.9,3.86,2.35),(6,3.9,3.85,2.35),
        (12,3.88,3.8,2.35),(18,3.81,3.61,2.35),(22,3.69,3.24,2.47),
        (27,3.24,2.54,2.82),(31,2.48,1.75,3.27),(34,1.48,.88,3.84),
        (37.05,.026,.016,4.51)]:
        u=y-3.91*max(0,y/37.05)**5
        d=2.57-1.98*(abs(y)/37.05)**5
        side=[(w,y,z),(w,y,z-.14),(b,u,.45),(.995*b,u,.31),(.991*b,u,-.27),
              (.87*b,u,-d*.71),(.58*b,u,-d*.94),(.22*b,u,-d)]
        row=side+[(-x,a,h) for x,a,h in side[::-1]]
        if not last:
            add(row[::-1],fog)
            rail((-w,y,z),(w,y,z),.82)
            last=row
            continue
        c=[pale,fog,shade,black,'974138',red,'793733']
        join(last,row,[pine]+c+['672e28']+c[::-1])
        waterline_fade(base,.7)
        for s in sides:
            x,a,h=last[0]
            sheer_rail((s*x,a,h),(s*w,y,z),.82)
            def skin(i,j,e=.038):
                p=V(last[1]).lerp(V(last[2]),j)
                q=V(row[1]).lerp(V(row[2]),j)
                r,l,t=p.lerp(q,i)
                return (s*(r+e),l,t)
            def paint(coords,col,e=.038):
                add([skin(i,j,e) for i,j in coords][::s],col)
            if y in (-33,-24,-12,0,6,18,22):
                paint([(.04,0),(.33,.99),(.86,.99),(.67,.36),(.96,0)],slate)
            if y<=22:
                for i in (.18,.47,.76):
                    paint([(i,.04),(i,.127),(i+.073,.127),(i+.073,.04)],rubber,.061)
                    paint([(i,.127),(i+.019,random.uniform(.29,.6)),(i+.05,.127)],'807d73',.057)
            if y==31:
                # Stencilled 03 with narrow shadow.
                for n,rows in enumerate(('111101101101111','111001111001111')):
                    for j,k in enumerate(rows):
                        if k=='0':continue
                        i=.5+s*((4*n+j%3-3)*.066)-.033
                        t=.178+.117*(j//3)
                        for u,v,col,e in [(i-.014*s,t+.023,black,.102),(i,t,white,.139)]:
                            paint([(u,v),(u,v+.117),(u+.066,v+.117),(u+.066,v)],col,e)
            if y==34:
                for r,col,e in [(.21,pale,.07),(.164,deck,.105),(.12,ink,.131)]:
                    paint([(.5+r*cos(i*pi/6),.36-.72*r*sin(i*pi/6)) for i in range(12)],col,e)
        last=row
    add(row,fog)


def houses():
    for a,b,w in [(-22,-11,5.46),(-10.8,14.6,6.04)]:
        mid=(a+b)/2
        box(0,mid,2.35,w,b-a,2.3,fog,.61)
        box(0,mid,4.65,w+.36,b-a+.29,.19,pale,.69,pine)
        for s in sides:
            x=s*w/2
            for i in range(int((b-a)/2.44)):
                y=a+1.61+i*2.44
                if i%4==1:
                    box(x,y,2.52,.14,1.04,1.99,shade)
                    box(x+s*.082,y,2.61,.08,.91,1.82,pale)
                    rod((x,y,3.97),(x+s*.156,y,3.97),.186,glass,9)
                    box(x+s*.161,y-.23,3.39,.082,.29,.077,black)
                elif i%4==2:
                    box(x,y,3.03,.14,1.93,1.26,deck)
                    for j in range(6):
                        box(x+s*.091,y,3.12+j*.199,.087,1.94,.083,ash)
                else:
                    for d in sides:
                        rod((x,y+d*.47,3.94),(x+s*.08,y+d*.47,3.94),.233,shade,10)
                        rod((x+s*.08,y+d*.47,3.94),(x+s*.099,y+d*.47,3.94),.166,ink,10)
            rail((x,a+.6,4.84),(x,min(b-.6,5),4.84),.79)
    box(0,8.94,4.84,5.53,9.39,2.23,steel,.65)
    box(0,8.93,7.07,7.35,9.77,.18,pale,.92,pine)
    box(0,9.96,7.25,5.46,7.37,1.24,fog,1.04)
    box(0,9.96,8.49,5.46,7.37,.98,glass,1.04,dy=.249)
    box(0,10.21,9.47,5.94,7.78,.17,pale,1.16,slate)
    for i in range(-3,4):
        box(i*.56,13.65,8.49,.097,.12,.98,ash,dy=.249)
        if i<3:
            box(i*.56+.28,13.862,9.19,.46,.067,.211,'54808c',dy=.054)
            rod((i*.56+.426,13.72,8.56),(i*.56+.122,13.944,9.32),.022,black,4)
    for s in sides:
        for i in range(7):
            box(s*2.73,7.32+i*.881,8.49,.098,.092,.98,ash,dy=.249)
        box(s*2.21,13.13,8.49,.138,.139,.98,pale,dy=.249)
        box(s*3.19,9.21,7.25,.98,6.41,.96,steel,.26,pine)
        box(s*3.61,11.86,8.21,.29,.47,.27,'33aa79' if s>0 else 'd43826')
        for y in (6.62,9.51,12.41):
            box(s*2.78,y,6.03,.09,1.07,.61,glass)
            rod((s*2.69,y,5.73),(s*3.62,y,7.08),.102,shade)
        rail((s*3.59,5.01,7.25),(s*3.59,6.1,7.25),.81)
    rail((-1.71,13.96,9.64),(1.71,13.96,9.64),.74)


def skyline():
    # Narrow waist between the bridge and a broad, raked funnel.
    box(0,-4.51,4.84,4.39,6.46,2.18,steel,.63,deck)
    box(0,-4.51,7.02,3.87,5.41,3.74,fog,.78,dy=-.95,t=.74)
    box(0,-5.46,10.76,2.87,4.01,1.05,black,.58,dy=-.26,t=.96)
    box(0,-5.72,11.81,2.99,4.11,.16,shade,.64,ink)
    for s in sides:
        post(s*.656,-5.91,11.97,.6,.211,black,10)
        post(s*.656,-5.91,12.18,.516,.019,ink,10)
        box(s*2.2,-4.51,5.12,.13,4.81,1.68,black)
        for i in range(8):
            box(s*2.29,-4.51,5.19+i*.219,.13,4.85,.082,ash)
        rod((s*1.97,-6,7.02),(s*1.51,-6.94,11.71),.098,shade)
    box(0,2.77,4.84,4.01,4.67,4.62,steel,.59,deck,t=.79)
    def leg(s,d,i):
        return (s*(1.32-i*.2),2.77+d*(1.43-i*.222)-.24*i,9.46+1.79*i)
    for s in sides:
        for d in sides:
            rod(leg(s,d,0),leg(s,d,4),.139,shade,6,.72)
            for i in range(4):
                rod(leg(s,d,i),leg(-s,d,i+1),.054,ash,4)
                rod(leg(s,d,i),leg(s,-d,i+1),.052,steel,4)
        for i,w in [(2,3.74),(3,2.66)]:
            x,y,z=leg(s,0,i)
            rod((0,y,z),(s*w,y,z),.097,shade)
            rod(leg(s,0,i-.75),(s*w,y,z),.062,steel)
            post(s*w,y,z,.039,1.27,deck)
            post(s*w,y,z+1.27,.073,.2,white)
        rod((s*3.74,2.29,13.04),(s*3,-10.12,4.84),.023,line,3)
    post(0,1.81,16.56,1.49,.23,deck,12)
    post(0,1.81,16.79,.612,.64,ash)
    with moving('Mast rotation',(0,1.81,17.38),'z',360,6):
        post(0,1.81,17.32,.43,.51,steel)
        box(0,1.81,17.83,4.11,1.14,1.51,shade,.34,deck,t=.91)
        box(0,2.38,17.94,3.46,.088,1.29,slate)
        for i in range(-6,7):
            box(i*.28,2.43,17.94,.041,.076,1.29,ash)
    post(0,9.24,9.64,1.22,1.06,shade,12)
    oval(0,9.24,11.39,1.36,1.36,1.46,'d3d7ce',14)
    rod((0,-7.04,6.92),(0,-10.4,16.65),.28,slate,7,.46)
    rod((0,-10.22,4.84),(0,-9.51,14.12),.156,steel)
    post(0,-10.4,16.57,.068,3.81,black,6,.45)
    for z in (13.9,15.13,16.59):
        y=-10.4+(16.65-z)*.345
        rod((-1.7,y,z),(1.7,y,z),.069,shade)
        for s in sides:
            post(s*1.7,y,z,.045,.79,ash)


def equipment():
    for s in sides:
        for x,y,z in [(2.28,-34,2.35),(2.7,-28,2.35),(3,19,2.35),(2.52,26,2.78),(1.62,31,3.27)]:
            box(s*x,y,z-.19,.58,1.31,.36,shade)
            for d in sides:
                post(s*x,y+d*.33,z+.17,.137,.38,black)
                post(s*x,y+d*.33,z+.55,.184,.085,deck)
        post(s*1.08,29.64,2.98,.39,.87,shade)
        post(s*1.08,29.64,3.85,.49,.14,deck)
        rod((s*1.08,29.64,3.78),(s*.57,33.75,3.91),.093,rubber)
        for y in (-20.29,-17.97):
            x=s*1.91
            rod((x,y-.98,5.51),(x,y+.98,5.51),.46,white,10)
            for d in sides:
                box(x,y+d*.63,4.84,.98,.111,.38,shade)
                rod((x,y+d*.6,5.51),(x,y+d*.72,5.51),.495,slate,10)
        for y in (-24.51,-32.14):
            box(s*1.47,y,2.35,1.36,2.27,.68,steel,.19)
            box(s*1.47,y,3.03,1.51,2.36,.12,ash,.22,pine)
        for y in (-15.26,11.86):
            def point(j):
                return (s*3.15,y+.37*cos(j*pi/8),3.49+.37*sin(j*pi/8))
            for i in range(16):
                rod(point(i),point(i+1),.081,white if i%4==0 else blaze,5)
            box(s*2.95,y,3.81,.52,.23,.151,shade)
        rod((s*.48,-23.53,2.35),(s*.48,-22.13,5.41),.054,ash)
        rod((s*.48,-23.29,2.35),(s*.48,-22.11,4.83),.101,shade)
    for i in range(9):
        box(0,-23.19+i*.13,2.56+i*.27,1.04,.198,.082,ash)
    for i in range(4):
        circle(0,-29.41,2.361,.54+.079*i,.073,line)
    box(0,21.4,2.34,3.91,5.26,.81,shade,.77)
    box(0,21.4,3.15,4.07,5.61,1.98,slate,1.03,pine,t=.74)
    for d in sides:
        y=21.4+d*.87
        box(0,y,5.13,3.03,.094,.044,line)
        for s in sides:
            rod((s*2.06,y,3.15),(s*1.5,y,5.16),.042,line,4)
    post(0,34.11,3.74,.071,4.37,steel,6,.61)
    # Finnish cross and three swallowtails, flying inboard of the transom.
    post(0,-32.7,2.35,.075,4.84,pale,7,.58)
    oval(0,-32.7,7.2,.099,.099,.099,gold)
    def cloth(u,h):
        return (.26*sin(3.5*u),-32.7-u,6.99-h-.113*u)
    blue='154679'
    for i,(a,b) in enumerate([(0,.66),(.66,1.06),(1.06,1.56),(1.56,1.96)]):
        for j,(c,d) in enumerate([(0,.53),(.53,.93),(.93,1.46)]):
            color=blue if i==1 or j==1 else white
            for s in sides:
                add([cloth(a,c),cloth(b,c),cloth(b,d),cloth(a,d)][::s],color)
    for a,b,h in [(0,.53,0),(.53,.93,.73),(.93,1.46,1.46)]:
        for s in sides:
            add([cloth(1.96,a),cloth(2.66,h),cloth(1.96,b)][::s],blue if a==.53 else white)
    for s in sides:
        for r,e,color in [(.19,.025,'b7332c'),(.095,.042,gold)]:
            add([(x+s*e,y,z) for x,y,z in
                 [cloth(.86+r*i,.73+r*j) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]][::s],color)
    # Small launch on the port side.
    for y in (-15.71,-12.39):
        box(-1.46,y,4.84,1.91,.17,.39,shade)
        rod((-.35,y,4.84),(-.35,y,7.73),.127,shade)
        rod((-.35,y,7.69),(-1.46,y,8.01),.132,pale)
        post(-1.46,y,6.32,.036,1.69,line)
    box(-1.46,-14.05,5.12,1.21,4.18,.82,rubber,.55,t=1.34)
    box(-1.46,-14.05,5.94,1.74,5.69,.17,white,.76)
    box(-1.46,-14.05,6.11,1.65,5.59,.34,'7c8263',.74,t=.71)


def gust():
    def p(x,y,z):
        return (1.84+x,-13.51+y,4.84+z)
    soft_patch(base,*p(0,0,.009),.47,.49,'2b3832',pine)
    for s in sides:
        box(*p(.061,s*.168,0),.347,.178,.135,rubber,.043)
        rod(p(0,s*.168,.116),p(.071,s*.156,.48),.093,navy,7,1.21)
        rod(p(.071,s*.156,.46),p(0,s*.113,.91),.112,navy,7,1.16)
    post(*p(0,0,.82),.221,.39,navy)
    post(*p(0,0,.991),.218,.45,blaze,10,1.22)
    post(*p(0,0,1.121),.244,.078,white,10,1.04)
    post(*p(0,0,1.419),.21,.074,navy)
    oval(*p(.05,0,1.606),.149,.147,.189,'ce8d68',10)
    box(*p(.191,0,1.589),.057,.063,.073,'e5a079',.021)
    post(*p(.053,0,1.716),.179,.117,white,10,.91)
    box(*p(.188,0,1.711),.21,.241,.042,navy,.049)
    rod(p(0,-.203,1.347),p(.18,-.331,1.039),.108,navy)
    rod(p(.18,-.331,1.039),p(.327,-.109,1.252),.096,navy)
    oval(*p(.327,-.105,1.261),.084,.091,.089,white,7)
    with moving('Steady cap',p(.008,.205,1.351),'y',51,6,.51):
        rod(p(.008,.205,1.351),p(.378,.325,1.379),.109,navy,7)
        rod(p(.378,.325,1.379),p(.272,.149,1.681),.096,navy,7,.85)
        oval(*p(.267,.147,1.71),.083,.08,.095,white,8)
    x,y,z=p(-.21,-.88,0)
    post(x,y,z,.249,.116,slate,10)
    post(x,y,z+.116,.063,2.37,pale)
    post(x,y,z+2.31,.095,.14,gold)
    with moving('Striped windsock',(x,y,z+2.45),'z',43,4):
        hub=V((x,y,z+2.45))
        post(*hub,.085,.156,deck)
        along=V((-.366,-.93,0))
        across=V((.93,-.366,0))
        up=V((0,0,1))
        for j in range(6):
            r=.296-.033*j
            center=hub+along*(.43+.32*j)+up*(.092-.014*j*j)
            row=[center+r*(across*cos(i*pi/6)+up*sin(i*pi/6)) for i in range(12)]
            if j:
                join(prev,row,blaze if j%2 else white)
            else:
                for i in range(12):
                    rod(row[i-1],row[i],.021,white,4)
                    if i%3==0:rod(hub+.092*up,row[i],.014,line,4)
            prev=row


begin('turunmaa',74.1)
for build in (shell,houses,skyline,equipment,gust):
    build()
bake(base,1.8)
finish((1.84,-14.59,6.26))
