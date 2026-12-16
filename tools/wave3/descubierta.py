"""Descubierta F31, circa 1987. Approximate exterior with fictional launch drill."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

sea='485e60'
mist='acb8b9'
fire='f56425'
navy='23384e'
sun='ffbd31'
scarlet='c62134'

def hull_lines():
    previous=None
    for y,b,w,h in [
        (-44.45,3.42,2.63,3.8),(-43,3.94,3,3.8),(-40,4.32,3.53,3.8),
        (-35,4.66,4.15,3.8),(-30,4.89,4.54,3.8),(-25,5.03,4.84,3.8),
        (-20,5.14,5,3.8),(-15,5.2,5.12,3.8),(-10,5.2,5.17,3.8),
        (-5,5.2,5.18,3.8),(.13,5.2,5.18,3.8),(1.49,5.2,5.18,6.5),(5,5.2,5.16,6.5),
        (10,5.19,5.06,6.5),(16,5.12,4.82,6.5),
        (23,4.87,4.2,6.5),(29,4.34,3.37,6.59),(33,3.73,2.62,6.73),
        (37,2.85,1.76,6.95),(40,1.96,1.06,7.18),(42,1.18,.59,7.37),
        (43.5,.52,.23,7.54),(44.45,.03,.018,7.67)]:
        rake=max(y/44.45,0)**5
        run=max(-y/44.45,0)**8
        u=y-4.3*rake+.48*run
        d=3.38-.96*rake-2.43*run
        side=[(b,y,h),(b,y,h-.16),(w,u,.46),(.994*w,u,-.34),
              (.92*w,u+.4*run,-.61*d),(.72*w,u+run,-.88*d),(.39*w,u+2*run,-d)]
        frame=side+[(-x,l,z) for x,l,z in reversed(side)]
        if previous:
            bands=[pale,'96a7af',black,'aa5042',red,'753834']
            join(previous,frame,[sea]+bands+['643236']+bands[::-1])
            for s in sides:
                rail((s*previous[0][0],*previous[0][1:]),(s*b,y,h))
                def mark(a,v,l,k,c,e=.027):
                    points=[]
                    for p,q in [(a,v),(a,v+k),(a+l,v+k),(a+l,v)]:
                        top=V(previous[1]).lerp(V(frame[1]),p)
                        low=V(previous[2]).lerp(V(frame[2]),p)
                        x,t,z=top.lerp(low,q)
                        points.append((s*(x+e),t,z))
                    add(points[::s],c)
                for a in (.22,.72):
                    mark(a,.036,.076,.063,deck)
                    if y!=23:
                        mark(a,.099,.034,random.uniform(.08,.28),'898885')
                        mark(a+.049,.099,.014,.12,'839096')
                if y==23:
                    for x,z,l,k in [(0,0,4,1),(0,1,1,6),(1,3,2,1),
                            (6,0,4,1),(9,1,1,5),(7,3,2,1),(6,6,4,1),
                            (12,1,1,1),(13,0,1,7),(12,6,1,1),(14,6,1,1)]:
                        a=.5+(s*(x+l/2-7.5)-l/2)*.052
                        mark(a+.012*s,.239+z*.077,l*.052,k*.077,shade,.052)
                        mark(a,.22+z*.077,l*.052,k*.077,'c4cecd',.081)
                if y==40:
                    mark(.17,.25,.52,.19,shade,.068)
                    mark(.22,.28,.42,.13,ink,.092)
        else:add(frame[::-1],steel)
        previous=frame
    add(frame,ash)
    rail((-3.4,-44.45,3.8),(3.4,-44.45,3.8))
    for s in sides:
        for x,y,z in [(2.88,-41,3.8),(3.64,-32,3.8),(4,20,6.5),(3,31,6.66),(1.82,37,6.95)]:
            box(s*x,y,z-.17,.8,1.43,.34,shade)
            for t in (-.31,.31):
                post(s*x,y+t,z+.17,.151,.47,black)
                post(s*x,y+t,z+.64,.211,.083,steel)
        for y,z in [(34,6.79),(-38,3.8)]:
            post(s*1.08,y,z-.12,.54,.52,steel)
            post(s*1.08,y,z+.4,.33,.57,deck)
            post(s*1.08,y,z+.97,.42,.087,pale)
        rod((s*1.08,34,7.32),(s*.93,40,7.3),.09,black)
        for i in range(6):
            stripe(s*(1.55+.29*i),-42,3.813,s*(1.55+.29*i),-39,.073,white)
    for y,z in [(-34,3.8),(27,6.56)]:
        box(0,y,z-.38,3.92,4,.97,steel,.75,deck)
        box(0,y,z+.59,3.71,3.74,.72,'9a9682',.67,t=.74)
        for x in (-1,0,1):
            rod((x,y-1.88,z+.59),(x*.74,y-1.4,z+1.33),.043,shade)
            rod((x*.74,y-1.4,z+1.33),(x*.74,y+1.4,z+1.33),.043,shade)

def houses():
    box(0,-19,3.8,7.5,20,2.48,mist,.51)
    box(0,-19,6.28,8.1,20.22,.22,pale,.63,sea)
    for s in sides:
        rail((s*3.97,-28.42,6.5),(s*3.97,-9.58,6.5))
        for y in (-26,-20,-13):
            box(s*3.75,y,3.91,.14,1.03,2.13,shade)
            box(s*3.84,y,4.03,.09,.84,1.89,pale)
            box(s*3.9,y,5.12,.074,.39,.41,glass)
            box(s*3.91,y+.2,4.81,.093,.23,.068,deck)
        for y in (-23,-16):
            box(s*3.75,y,4.54,.18,2.93,1.34,deck)
            for i in range(5):box(s*3.87,y,4.63+i*.26,.12,2.82,.094,steel)
        for x in (2.13,3.18):
            rod((s*x,-29.91,3.8),(s*x,-28.99,6.5),.074,steel)
            rod((s*x,-29.91,4.8),(s*x,-28.99,7.5),.045,pale)
            for y,z in [(-29.91,3.8),(-28.99,6.5)]:post(s*x,y,z,.052,1,pale,4)
        for i in range(9):
            box(s*2.65,-29.91+i*.103,3.97+i*.30,1.04,.26,.079,steel)
    box(0,-15.49,6.5,2.83,3.74,4.72,ash,.61,dy=-.54,t=.69)
    box(0,-16.03,11.22,3.16,3.15,.24,steel,.39,deck)
    post(0,-16.03,11.46,.34,5.28,shade,7,.28)
    for s in sides:
        rail((s*1.46,-17.14,11.46),(s*1.46,-14.92,11.46))
        rod((0,-16.03,13.98),(s*1.91,-16.03,13.98),.076,shade)
        rod((0,-16.03,12.23),(s*1.91,-16.03,13.98),.056,steel)
    box(0,9.5,6.5,6.6,13.2,2.32,ash,.53)
    box(0,9.5,8.82,10.14,13.68,.28,pale,.88,sea)
    box(0,11,9.1,7.12,9.53,1.14,mist,1.08)
    box(0,11,10.24,7.12,9.53,1.13,glass,1.08,dy=.35,t=1.04)
    box(0,11.35,11.37,7.89,10.52,.23,pale,1.19,sea)
    for i in range(-4,5):
        rod((.62*i,15.79,10.24),(.648*i,16.34,11.37),.064,pale,4)
    for s in sides:
        for y in range(8,15):
            rod((s*3.59,y,10.24),(s*3.74,y+.42,11.37),.074,mist,4)
            box(s*3.31,y,7.74,.12,.66,.52,glass)
        rod((s*3.07,15.27,10.24),(s*3.19,15.79,11.37),.066,pale,4)
        box(s*4.89,11,9.1,.34,8.6,1,mist)
        box(s*4.18,15.12,9.1,1.53,.36,1,mist)
        rail((s*4.94,3.6,9.1),(s*4.94,6.72,9.1))
        post(s*4.8,14.86,10.1,.159,.36,scarlet if s<0 else '57dbab')
        for y in (4,7,10,13,15):
            rod((s*3.26,y,7.47),(s*4.88,y,8.88),.144,steel,4)
        for y in (-27,-25,-16,-14):
            rod((s*2.14,y,7.01),(s*3.71,y,7.01),.47,white,8)
            for a in (2.48,3.3):
                rod((s*a,y,7.01),(s*(a+.1),y,7.01),.494,shade,8)
    # Narrow passage under the raked funnel.
    box(0,-3.8,3.8,3.18,10.4,2.7,steel,.28,sea)
    box(0,-9,6.5,3.97,6.61,5.63,mist,.84,dy=-1.18,t=.8)
    box(0,-10.18,12.13,3.21,5.34,1.58,black,.7,dy=-.33)
    for s in sides:
        post(s*.74,-10.8,13.71,.63,.29,ink)
        box(s*1.94,-8.76,7.01,.21,3.73,2.4,deck)
        for i in range(8):box(s*2.07,-8.76,7.12+i*.29,.11,3.61,.094,steel)

def skyline():
    def node(a,b,k):
        r=1.61-1.37*k
        return (a*r,4.51+b*r-k,9.1+13*k)
    for a in sides:
        for b in sides:
            rod(node(a,b,0),node(a,b,1),.142,steel,5,.52)
            for j in range(6):
                rod(node(a,b,j/6),node(b,-a,(j+1)/6),.063,shade,4)
                rod(node(a,b,j/6),node(b,-a,j/6),.07,steel,4)
        rod(node(a,-1,.83),(a*3.78,3.09,9.1),.033,black,3)
        post(a*3.41,-17.6,6.5,.17,9.14,steel,6,.35)
        rod((a*3.41,-17.6,15.57),node(a,-1,.88),.025,black,3)
    for k,w in [(2,3.98),(4,2.77),(6,1.29)]:
        x,y,z=node(0,0,k/6)
        box(0,y,z,w*2,.82,.18,shade)
        box(0,y,z+.18,w*.91,1.72,.19,pale,.21,sea)
        for s in sides:
            rod((0,y,z-1.4),(s*w,y,z),.09,steel)
            post(s*w,y,z,.059,1.17,black)
    post(0,3.51,22.1,.14,3.28,steel,6,.51)
    post(0,3.51,25.38,.131,.19,white)
    post(0,-41,3.8,.092,5.17,mist)
    with moving('Rojigualda',(0,-41,8.78),'z',24,3):
        def cloth(i,z):
            u=i*.28
            return (.18*sin(u*4)+u*.16,-41-u,8.78-z-.12*u+.09*sin(3*u))
        for i in range(10):
            for a,b,c in [(0,.41,scarlet),(.41,1.23,sun),(1.23,1.64,scarlet)]:
                for s in sides:
                    add([cloth(i,a),cloth(i+1,a),cloth(i+1,b),cloth(i,b)][::s],c)

def drill():
    for y in (-5.44,-1.36):
        post(1.98,y,3.8,.29,.54,shade)
        rod((1.98,y,4.31),(2.22,y,8.49),.202,mist,6,.73)
        rod((2.22,y,8.49),(3.58,y,8.81),.157,pale)
        rod((2.12,y,7.48),(3.14,y,8.72),.082,steel)
        rod((3.58,y-.12,8.81),(3.58,y+.12,8.81),.21,deck,8)
    with moving('Bote de servicio',(3.58,-3.4,8.81),'y',-15,6):
        def p(x,y,z):return (3.58+x,y-3.4,z)
        last=None
        for y,w,z in [(-3.31,.52,5.8),(-2.63,.86,5.73),(-1,.97,5.71),
                      (1,.94,5.74),(2.14,.73,5.86),(2.97,.34,6.06),(3.35,.04,6.18)]:
            frame=[p(w*a,y,z+h) for a,h in [(1,0),(1,-.17),(.84,-.57),(.53,-.84),
                   (-.53,-.84),(-.84,-.57),(-1,-.17),(-1,0),(-.84,0),(-.71,-.46),(.71,-.46),(.84,0)]]
            if last:join(last,frame,[fire,black,fire,white,navy,white,fire,black,fire,steel,deck,steel])
            else:add(frame[::-1],fire)
            last=frame
        add(frame,fire)
        for y in (-2.04,2.04):
            rod(p(0,y,8.81),p(0,y,6.84),.039,black)
            post(*p(0,y,6.65),.105,.27,sun)
            for s in sides:rod(p(0,y,6.7),p(s*.69,y,5.66),.037,'d3b179')
        for y in (-1.65,-.21,1.52):
            box(*p(0,y,5.45),1.62,.41,.1,'be8b59')
        box(*p(0,-2.65,5.28),.87,.83,.75,navy,.13,steel)
        box(*p(0,2.39,5.69),.69,.68,.19,white,.17)
        for y in (-1.65,1.52):
            d=1 if y<0 else -1
            for s in sides:
                rod(p(s*.13,y,5.63),p(s*.18,y+d*.47,5.58),.109,navy)
                rod(p(s*.18,y+d*.47,5.58),p(s*.18,y+d*.49,5.29),.094,black)
                rod(p(s*.19,y,6.02),p(s*.31,y+.24*d,5.75),.083,navy)
                rod(p(s*.31,y+.24*d,5.75),p(s*.21,y+.43*d,5.77),.081,sun)
            box(*p(0,y,5.57),.43,.37,.56,fire,.082,t=1.11)
            box(*p(0,y,5.91),.493,.423,.077,white,.092)
            oval(*p(0,y,6.29),.162,.158,.2,'b67550',8)
            post(*p(0,y,6.36),.203,.047,sun)
            oval(*p(0,y,6.43),.169,.172,.123,sun,8)

if __name__=='__main__':
    begin('descubierta',88.9)
    hull_lines()
    houses()
    skyline()
    drill()
    bake(base)
    soft_patch(base,3.58,-3.4,3.813,1.43,3.61,ink,sea)
    finish((3.94,-3.4,5.86))
    print('Total',sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
