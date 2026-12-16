"""HMS Leeds Castle P258, artistic patrol ship exterior circa 1987.
Bow +Y, metres. Fittings, paint and flag drill interpreted for the scene.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake
from leygues import sheer_rail

sea='415c5b'
fog='a8b7bd'
chalk='ebe9d5'
signal='fc4922'
sun='ffbf32'
night='192c3b'

def hullform():
    prev=None
    for y,w,m,h in [
        (-40.5,4.1,3.12,4.4),(-39,4.65,3.74,4.4),(-36,5.04,4.18,4.4),
        (-31,5.41,4.94,4.4),(-24,5.68,5.47,4.4),(-17,5.75,5.71,4.4),
        (-10,5.75,5.75,4.4),(0,5.75,5.75,4.4),(10,5.75,5.75,4.4),
        (18,5.75,5.59,4.4),(23,5.71,5.26,4.77),(26,5.58,4.94,5.07),
        (33,4.11,2.92,5.96),(36,2.92,1.75,6.43),(39,1.23,.61,6.95),(40.5,.07,.04,7.24)]:
        a=max(0,-y/40.5)**9
        b=max(0,y/40.5)**5
        u=y-3.6*b+.86*a
        d=3.45-2.36*a-1.95*b
        edge=[(w,y,h),(w,y,h-.19),(m,u,.64),(.997*m,u,.41),(.985*m,u,-.34),
              (.89*m,u+a,-d*.68),(.68*m,u+2*a,-d*.89),(.31*m,u+3*a,-d)]
        row=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if prev:
            palette=[pale,fog,shade,night,'a44b3a',red,'773634']
            for i,color in enumerate(palette+['642e2b']+palette[::-1]):
                add([prev[i],prev[i+1],row[i+1],row[i]],color)
            if y!=-10:
                add([prev[-1],prev[0],row[0],row[-1]],sea)
            else:
                # Subdivide this plate so contact shade is part of the deck itself.
                xs=(-5.75,-1,-.48,-.26,0,.26,.48,1,5.75)
                ys=(-17,-14.4,-14,-13.78,-13.53,-13.1,-10)
                for a,b in zip(xs,xs[1:]):
                    for c,d in zip(ys,ys[1:]):
                        patch=[(a,c,h),(b,c,h),(b,d,h),(a,d,h)]
                        add(patch,sea)
                        for j,(x,l,z) in enumerate(patch):
                            shadow=.53*exp(-((abs(x)-.26)/.215)**2-((l+13.78)/.28)**2)
                            for t in range(3):base.colors[4*(j-4)+t]*=1-shadow
            for s in sides:
                if y==0:
                    sheer_rail((s*5.75,-10,4.4),(s*5.75,-5.87,4.4),.91)
                elif y<=-10:
                    # Folded landing nets run along the deck outer edge.
                    for j in (0,.55):
                        x,l,z=V(prev[0]).lerp(V(row[0]),j)
                        rod((s*x,l,z-.14),(s*(x+.63),l,z+.16),.056,pale,4)
                    for j in (.5,1):
                        rod((s*(prev[0][0]+.63*j),prev[0][1],4.26+.3*j),
                            (s*(w+.63*j),y,4.26+.3*j),.042,steel,4)
                def paint(points,c,e=.036):
                    def surface(i,j):
                        x,l,z=V(prev[1]).lerp(V(prev[2]),j).lerp(V(row[1]).lerp(V(row[2]),j),i)
                        return s*(x+e),l,z
                    add([surface(*p) for p in points][::s],c)
                for i in (random.uniform(.09,.24),random.uniform(.51,.71)):
                    if random.random()<.21:continue
                    paint([(i,.02),(i,.08),(i+.068,.08),(i+.068,.02)],deck)
                    if random.random()<.72:
                        paint([(i,.08),(i+random.uniform(.01,.04),random.uniform(.11,.34)),
                               (i+random.uniform(.021,.063),.08)],random.choice(['928f86','919da0','a79e90']))
                    if -39<y<=-17:
                        paint([(i,.21),(i,.43),(i+.21,.43),(i+.21,.21)],night)
                        paint([(i,.39),(i,.43),(i+.21,.43),(i+.21,.39)],shade,.062)
                if y==33:
                    # P258, stroke widths follow the flare.
                    for k,g in enumerate(['abefg','abged','afgcd','abcdefg']):
                        for t,ch in enumerate(g):
                            x,r,l,v=dict(a=(0,0,1,.1),b=(.84,0,.16,.5),
                                c=(.84,.5,.16,.5),d=(0,.9,1,.1),e=(0,.5,.16,.5),
                                f=(0,0,.16,.5),g=(0,.45,1,.1))[ch]
                            i=.51+s*((k-1.5)*.204+(x-.5)*.146)
                            j=.18+.39*r
                            paint([(i,j),(i,j+.39*v),(i+s*.146*l,j+.39*v),(i+s*.146*l,j)][::s],ink,.107+t*.002)
                if y==39:
                    for r,c,e in [(1.14,pale,.096),(1,shade,.131),(.81,night,.158)]:
                        paint([(.48+r*i,.34+r*j) for i,j in
                               [(-.32,-.166),(-.29,.014),(.31,.19),(.27,-.166)]],c,e)
                    paint([(.24,.21),(.27,.31),(.68,.44),(.61,.33)],steel,.18)
                if y>=23:
                    # Swept solid bulwark above the forward sheer.
                    a,l,z=prev[0]
                    p,q=(s*a,l,z),(s*w,y,h)
                    r,t=(s*w,y,h+.87),(s*a,l,z+.87)
                    add([p,q,r,t][::s],fog)
                    add([t,r,q,p][::s],steel)
                    rod(t,r,.072,pale,5)
                    for j in (.13,.61):
                        x,u,k=V(p).lerp(V(q),j)
                        rod((x-s*.36,u,k-.02),(x,u,k+.87),.065,shade,4)
        else:add(row[::-1],fog)
        prev=row
    add(row,fog)
    rail((-4,-40.5,4.4),(4,-40.5,4.4),.36)
    for s in sides:
        for x,y,z in [(4,21,4.61),(2,34,6.11)]:
            box(x*s,y,z-.18,.81,1.62,.35,steel)
            for j in sides:
                post(x*s,y+.4*j,z+.17,.21,.61,night,6)
                post(x*s,y+.4*j,z+.78,.26,.1,steel,6)
        post(s*1.42,30.9,5.45,.71,.48,steel,10)
        post(s*1.42,30.9,5.93,.47,.72,night,10)
        post(s*1.42,30.9,6.65,.56,.11,pale,10)
        rod((s*1.42,31,6.06),(s*1.59,36.7,6.71),.128,black)
        rod((s*4.9,22,4.66),(0,24,4.8),.13,steel)
        face=[(s*4.9,22,4.66),(0,24,4.8),(0,24,6.13),(s*4.9,22,5.78)]
        add(face,fog)
        add(face[::-1],steel)
        rod(face[2],face[3],.083,pale)
    post(0,39.42,6.94,.067,3.21,pale)
    box(0,26.9,4.78,3.44,3.82,1.07,fog,.53,deck)
    for i in range(-2,3):box(i*.58,26.9,5.85,.084,3,.09,steel)

def drill():
    # Marshaller stands at the forward end of the painted landing area.
    for s in sides:
        stripe(s*4.57,-37.2,4.424,s*4.57,-11.2,.14,chalk)
        stripe(s*4.57,-11.2,4.424,s*3.46,-10.2,.14,chalk)
        stripe(s*4.57,-37.2,4.424,s*3.66,-38.1,.14,chalk)
        for y in range(-36,-14,3):
            post(s*4.83,y,4.4,.128,.11,'81cbb7',6)
            for x in [2.86,3.92]:
                stripe(s*x-.09,y,4.42,s*x+.09,y,.18,night)
        stripe(s*1.05,-29.6,4.44,s*1.05,-25.4,.35,chalk)
        stripe(s*3.2,-27.5,4.438,s*4.52,-27.5,.18,chalk)
    stripe(-3.69,-38.1,4.424,3.69,-38.1,.14,chalk)
    stripe(-1,-27.5,4.44,1,-27.5,.35,chalk)
    circle(0,-27.5,4.433,3.68,.19,chalk)
    for y in [-36,-34,-22,-20,-18,-16]:
        stripe(0,y,4.428,0,y+1.15,.16,chalk)
    y=-13.7
    box(0,y,5.15,.44,.36,.64,night,.09,t=1.13)
    box(0,y,5.33,.51,.42,.49,signal,.08)
    box(0,y,5.44,.52,.43,.08,sun,.08)
    post(0,y,5.81,.168,.33,'aa6e4b',8)
    post(0,y,5.92,.182,.09,glass,8)
    post(0,y,6.01,.226,.094,sun,10)
    post(0,y,6.1,.192,.122,sun,10,.68)
    for s in sides:
        rod((s*.15,y,5.92),(s*.224,y,5.92),.088,night,8)
        rod((s*.219,y,5.92),(s*.235,y,5.92),.069,sun,8)
        x=.264*s
        box(x,y-.053,4.395,.214,.36,.18,ink,.048)
        rod((x,y,4.52),(.13*s,y,5.23),.121,'294458',6,1.11)
        box(s*.14,y-.218,5.58,.068,.025,.23,chalk)
        with moving(('Left' if s>0 else 'Right')+' signal flag',(x,y,5.71),'y',
                    -s*(102 if s>0 else 76),4 if s>0 else 6,1 if s>0 else 0):
            def pt(d,z=0,u=0):return (x+s*d,y+u,5.71-.46*d+z)
            elbow=pt(.239,-.141 if s>0 else -.078,-.052)
            wrist=pt(.493,0,-.194)
            rod(pt(-.08),elbow,.122,'294458',7,.84)
            rod(elbow,wrist,.115,'355267',7,.71)
            rod(pt(.425,-.028,-.157),wrist,.089,sun,7)
            rod(wrist,pt(.64,.015,-.194),.094,chalk,7)
            rod(pt(.55,.035,-.238),pt(.624,.069,-.239),.046,chalk,6)
            rod(pt(.58,0,-.194),pt(1.64,0,-.194),.035,'c99b6a',6)
            rod(pt(1.6,0,-.194),pt(1.67,0,-.194),.046,chalk,6)
            for i in range(6):
                def cloth(t,f):return pt(.88+.12*t+.12*f,-.445*f,-.194+.117*f*sin(t+f))
                for color,q in [(signal,[cloth(i,0),cloth(i+1,0),cloth(i+1,(i+1)/6),cloth(i,i/6)]),
                                (sun,[cloth(i,i/6),cloth(i+1,(i+1)/6),cloth(i+1,1),cloth(i,1)])]:
                    q=list(dict.fromkeys(q))
                    add(q,color)
                    add(q[::-1],color)

def housework():
    # High forward shoulders and recessed side passages below the bridge.
    from kortenaer import grille,access,rescue
    box(0,4,4.4,7.24,27.8,2.66,steel,.38)
    box(0,5.1,7.06,10.86,25.8,.21,pale,.44,sea)
    box(0,8.4,7.27,7.92,17.4,2.66,fog,.59)
    box(0,8.4,9.93,10.94,18,.26,pale,.81,deck)
    box(0,10.77,10.19,8.38,6.34,1.15,fog,1.1)
    box(0,10.77,11.34,8.38,6.34,1.19,'173347',1.1,dy=.31,t=1.05)
    box(0,11.08,12.53,9.22,7.21,.28,pale,1.22,sea)
    for j in range(-3,4):
        rod((j*1.03,13.95,11.32),(j*1.0815,14.42,12.55),.079,pale,5)
        if j<3:box(j*1.03+.52,14.26,12.03,.84,.083,.21,'487485',dy=.08)
    rail((-3.34,14.58,12.81),(3.34,14.58,12.81))
    for s in sides:
        box(s*5.5,6,4.4,.48,23.9,.98,fog)
        box(s*5.5,15,5.38,.48,6,1.83,fog)
        box(s*5.5,6,7.02,.47,24,.25,pale)
        for y in [-5.78,-3,0,4,8,11.81]:
            post(s*5.48,y,5.38,.115,1.66,ash,5)
        for y in [1,7,11,15]:access(s,3.62,y,4.4)
        for y in [1.5,5]:grille(s,3.98,y,7.93,2.48)
        for y in [8,10.2,12.4,14.6]:
            box(s*3.97,y,8.68,.16,.82,.62,pale)
            box(s*4.06,y,8.76,.055,.68,.48,glass)
        rail((s*5.23,-7.11,7.27),(s*5.23,17.4,7.27))
        rail((s*5.27,.22,10.19),(s*5.27,7.5,10.19))
        box(s*5.24,10.66,10.19,.34,6.36,1.05,fog)
        box(s*4.41,13.73,10.19,1.89,.24,1.05,fog)
        box(s*4.62,10.65,11.24,1.91,6.6,.21,pale,.29,deck)
        for j in range(5):
            rod((s*4.2,8.7+j,11.33),(s*4.42,8.91+j*1.05,12.54),.081,pale)
        rail((s*4.41,8.9,12.81),(s*4.41,13.26,12.81))
        post(s*5.08,12.81,11.45,.118,.73,steel)
        post(s*5.08,12.81,12.18,.162,.26,signal if s<0 else '37b899')
        for y in [7.35,8.77,10.19]:
            box(s*4.62,y,7.27,1.19,1.19,.22,shade)
            rod((s*4.62,y,7.47),(s*4.62,y,8.86),.456,white,8)
            for z in [7.77,8.47]:post(s*4.62,y,z,.48,.093,steel,8)
        rescue(s,5.37,4,10.74)
        rescue(s,5.41,-6,7.86)
        # Recessed sliding entrance, flanked by painted ladders.
        box(s*2.22,-9.94,4.55,1.22,.16,2.23,shade)
        box(s*2.22,-10.04,4.65,1.03,.121,2.04,pale)
        box(s*2.22,-10.11,5.92,.65,.055,.51,glass)
        for z in [4.63,6.92]:
            box(s*3.25,-9.98,z,.62,.34,.08,shade)
        for x in [2.98,3.52]:
            post(s*x,-10.12,4.4,.042,3.08,pale,4)
        for j in range(10):
            rod((s*2.98,-10.12,4.61+j*.29),(s*3.52,-10.12,4.61+j*.29),.043,steel,4)
        box(s*3.22,-8.78,7.06,.89,2.13,.21,pale)
    box(0,-9.97,4.4,2.61,.24,2.56,night)
    for j in range(10):box(0,-10.15,4.46+j*.23,2.44,.14,.201,ash)
    box(0,-10.15,6.77,2.44,.14,.17,sun)
    rail((-3.31,-9.77,7.27),(3.31,-9.77,7.27))
    box(0,-8.78,7.06,5.68,2.16,.21,pale,top=sea)
    for s in sides:
        # Short row of raft capsules under securing straps.
        for y in [-5.18,-3.71,-2.24]:
            box(s*3.79,y,7.27,1.97,1.04,.27,shade)
            rod((s*2.91,y,7.99),(s*4.67,y,7.99),.502,white,8)
            for x in [3.21,4.27]:
                rod((s*x,y,7.99),(s*(x+.12),y,7.99),.519,steel,8)
        box(s*2.23,-5.19,7.27,.34,.41,1.38,steel)
        post(s*2.23,-5.19,8.65,.101,3.51,pale,6)
        rod((s*2.23,-5.19,11.98),(s*1.36,-4.16,10.85),.081,steel,4)
        rod((s*2.23,-5.19,12.16),(s*2.23,-5.74,11.99),.19,shade,8,1.28)
        rod((s*2.23,-5.74,11.99),(s*2.23,-5.78,11.98),.21,chalk,8)
    # White dome and elliptical platform abaft the bridge.
    box(0,-2.44,7.27,4.11,5.31,3.42,fog,.81,deck)
    post(0,-3.3,10.69,2.56,.23,pale,12)
    post(0,-3.3,10.92,.46,1.42,steel)
    oval(0,-3.3,12.86,1.01,1.01,1.19,white,12)
    box(0,4.36,10.19,3.6,4.21,6.31,fog,.4,deck,-.39,.74)
    box(0,3.97,16.5,3.75,4,.23,pale,.58,deck)
    for s in sides:
        rod((s*1.32,4,16.73),(s*.19,3.42,25.71),.119,steel,5,.49)
        rod((s*2.3,2.31,10.19),(s*.36,3.53,23),.036,night,3)
        for j in range(5):
            box(s*1.68,4.28,11.42+j*.27,.19,2.42,.14,shade)
    rod((0,4,16.73),(0,3.41,26.28),.391,night,8,.37)
    for z,w in [(18.7,4.23),(21.49,3.38),(24.27,2.24)]:
        y=4-.062*(z-16.73)
        box(0,y,z,2*w,.33,.19,steel)
        for s in sides:
            rod((0,y,z-1.23),(s*w,y,z),.076,ash)
            post(s*w,y,z,.063,1.06,pale,4)
            post(s*w,y,z+1.06,.113,.23,white,5)
    post(0,3.41,26.28,.077,1.37,pale)
    post(0,9.58,12.81,.72,1.24,steel)
    box(0,9.58,14.05,4.88,1.15,.53,white,.41)

if __name__=='__main__':
    begin('castle',81)
    hullform()
    drill()
    housework()
    bake(base)
    finish((0,-13.7,5.63))
