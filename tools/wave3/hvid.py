"""Hvidbjørnen F348. Approximate late-eighties Greenland patrol silhouette.
Metres, bow +Y. A fictional ice reconnaissance flight warms up on deck.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

sea='455f60'
ice='afbec2'
signal='ff6e29'
flag='c92737'
blue='29445e'
D=4.8

def lynx():
    # Faceted canopy and stepped chin. Local origin below the rotor shaft.
    def p(x,y,z):return (x,y-23,D+z)
    prev=None
    for j,(y,b,z,h) in enumerate([
        (-3.3,.39,1.72,.41),(-2.23,.97,1.68,.92),(-1.61,1.05,1.63,1.03),
        (.45,1.06,1.63,1.03),(1.68,1,1.57,.96),(2.59,.79,1.32,.57),
        (3.22,.42,1.23,.32),(3.37,.19,1.21,.19)]):
        frame=[p(x*b,y,z+k*h) for x,k in [(1,0),(.93,-.67),(.64,-1),(-.64,-1),
              (-.93,-.67),(-1,0),(-.92,.69),(-.62,1),(0,1),(.62,1),(.92,.69)]]
        if prev:
            cols=[blue]*11
            if j in (3,4,5):
                cols[6]=cols[0]='548798' if j==3 else '82b7c4'
                if j==5:cols[7:11]=['548695','92c0cd','74a7bb','477486']
                for i in (0,5,6,10):
                    rod(prev[i],frame[i],.036,steel,4)
                for i in [5,6,9,10]:rod(frame[i],frame[(i+1)%11],.045,blue,4)
            if j==5:rod(prev[8],frame[8],.054,blue,4)
            if j==2:cols=[signal]*11
            join(prev,frame,cols)
        else:add(frame[::-1],blue)
        prev=frame
    add(frame,ink)
    for s in sides:
        oval(*p(.49*s,-.66,2.56),.49,1.47,.49,blue,8)
        rod(p(s*.53,-1.41,2.63),p(s*.56,-2.31,2.71),.29,shade,8)
        rod(p(s*.56,-2.31,2.71),p(s*.56,-2.34,2.71),.234,ink,8)
        box(*p(s*1.046,-.7,1.36),.067,1.49,.102,gold)
        box(*p(s*1.058,.093,1.74),.058,.086,.54,blue)
        rod(p(s*1.05,-1.42,.68),p(s*1.05,.21,.68),.054,pale)
        for y in (-1.42,.21):rod(p(s*.82,y,1.03),p(s*1.05,y,.68),.041,steel)
        for x,r,c in [(1.04,.265,flag),(1.09,.157,white)]:
            rod(p(s*(x-.05),-1.88,1.65),p(s*x,-1.88,1.65),r,c,12)
        rod(p(.69*s,-1.32,1.25),p(1.32*s,-1.58,.35),.12,steel)
        for x,y in [(1.32,-1.58),(.18,2.01)]:
            rod(p(s*(x-.13),y,.36),p(s*(x+.13),y,.36),.34,black,10)
            rod(p(s*(x+.13),y,.36),p(s*(x+.16),y,.36),.18,steel,8)
            for d in sides:box(*p(s*x,y+d*.36,.036),.36,.22,.19,gold,t=.73)
        rod(p(.87*s,-1.26,.96),p(2.47*s,-2.25,.06),.028,gold,4)
    post(*p(0,2.01,.29),.12,.78,pale)
    rod(p(0,-2.8,1.75),p(0,-8.26,2.26),.51,blue,9,.34)
    rod(p(0,-6.56,2.1),p(0,-7,2.14),.266,signal,9,.93)
    box(*p(0,-8.06,2),.36,1.23,1.69,blue,dy=-.52,t=.61)
    box(*p(0,-8.58,3.69),.23,.76,.39,signal,dy=-.1)
    box(*p(1.02,-7.97,2.35),2.17,.61,.115,blue)
    box(*p(2.05,-7.97,2.46),.089,.68,.31,signal)
    post(*p(0,0,2.57),.134,1.08,pale)
    rod(p(-.46,-8.52,3.49),p(.16,-8.52,3.49),.11,steel)
    for tail in (False,True):
        pivot=V(p(-.49,-8.52,3.49) if tail else p(0,0,3.78))
        with moving('Tail fan' if tail else 'Ice patrol rotor',pivot,'x' if tail else 'z',
                    -360 if tail else 360,2 if tail else 3):
            scale=.19 if tail else 1
            for j in range(4):
                a=.42+j*pi/2
                def point(r,u=0,h=0):
                    x=r*cos(a)-u*sin(a)
                    y=r*sin(a)+u*cos(a)
                    return pivot+scale*V((h,x,y) if tail else (x,y,h))
                rod(point(0),point(1.03),.137*scale,steel,5)
                for lo,hi,c in [(.88,4.96,ink),(4.96,5.45,'fff4ce'),(5.45,5.72,ink),(5.72,6.31,signal)]:
                    loft([[point(r,k-.029*r,h) for r,k in [(lo,-.21),(hi,-.21),(hi,.21),(lo,.21)]]
                          for h in (-.053,.053)],c)
            rod(point(0,0,-.19),point(0,0,.22),.359*scale,steel,8)

def shell():
    prev=None
    for y,b,m,z in [(-36.4,3.31,2.2,3.36),(-35,4.11,3,3.36),(-32,4.71,3.89,3.36),
                    (-27,5.22,4.69,3.36),(-21,5.61,5.29,3.36),(-15,5.75,5.54,3.36),
                    (-8,5.75,5.61,3.36),(0,5.75,5.65,3.36),(8,5.75,5.6,3.36),
                    (15,5.61,5.21,3.36),(20,5.22,4.66,3.76),(27,4.14,3.15,4.53),
                    (31,2.95,1.92,5.14),(34,1.63,.82,5.69),(36.4,.046,.03,6.15)]:
        bow=max(0,y/36.4)**5
        stern=max(0,-y/36.4)**8
        depth=3.63-2.62*stern-1.64*bow
        u=y-3.42*bow+.6*stern
        side=[(b,y,z),(b,y,z-.17),(m,u,.47),(m*.985,u,-.45),(m*.94,u,-depth*.63),
              (m*.74,u+stern,-depth*.89),(m*.38,u+2*stern,-depth)]
        frame=side+[(-x,l,h) for x,l,h in side[::-1]]
        if prev:
            colors=[pale,'94a5ad',black,'ac5341',red,'77393a']
            join(prev,frame,[sea]+colors+['683835']+colors[::-1])
            for s in sides:
                if y>15 or y<=-32:rail((s*prev[0][0],*prev[0][1:]),(s*b,y,z))
                def paint(a,d,w,h,c,e=.03):
                    def vertex(i,j):
                        x,l,k=V(prev[1]).lerp(V(frame[1]),i).lerp(V(prev[2]).lerp(V(frame[2]),i),j)
                        return (s*(x+e),l,k)
                    add([vertex(i,j) for i,j in [(a,d),(a,d+h),(a+w,d+h),(a+w,d)]][::s],c)
                for i in (random.uniform(.12,.27),random.uniform(.62,.83)):
                    w=random.uniform(.04,.082)
                    paint(i,.04,w,.069,shade)
                    if y not in (27,34):
                        tint=random.choice(['878788','888688','908a81','839398'])
                        paint(i,.11,w*.45,random.uniform(.09,.36),tint)
                        paint(i+w*.56,.11,w*.19,random.uniform(.07,.21),tint)
                if y==27:
                    strokes=[(0,0,4,1),(0,3,3,1),(0,1,1,2),(0,4,1,3),
                             (5,0,4,1),(6,3,3,1),(8,1,1,2),(8,4,1,2),(5,6,4,1),
                             (10,0,1,4),(11,3,2,1),(13,0,1,7),(16,3,2,1),
                             (15,0,4,1),(15,1,1,5),(18,1,1,5),(15,6,4,1)]
                    for x,k,w,h in strokes:
                        a=.5+(s*(x+w/2-9.5)-w/2)*.042
                        d=.23+.076*k
                        paint(a-.004*s,d+.009,.042*w,.076*h,deck,.033)
                        paint(a,d,.042*w,.076*h,'cbd1c9',.047)
                if y==34:
                    paint(.21,.21,.36,.19,shade,.1)
                    paint(.27,.24,.24,.13,ink,.12)
        else:add(frame[::-1],ash)
        prev=frame
    add(frame,ash)
    for s in sides:
        for y,z,x in [(18,3.58,4.14),(26,4.42,3.18),(31,5.12,1.97),(-34,3.36,2.72)]:
            box(s*x,y,z-.15,.88,1.52,.36,steel)
            for a in (-.35,.35):
                post(s*x,y+a,z+.21,.17,.61,black,6)
                post(s*x,y+a,z+.82,.24,.09,pale,6)
        post(s*1.23,28,4.47,.57,.48,shade)
        post(s*1.23,28,4.95,.38,.42,ink)
        post(s*1.23,28,5.37,.46,.1,pale)
        rod((s*1.23,28,5.04),(s*1.46,33,5.69),.096,black)
    post(0,35.67,6,.079,2.85,ash,5,.5)
    box(0,21,3.77,4.23,4.24,.68,ash,.52,deck)
    box(0,21,4.45,3.95,4,.83,'9a937c',.56,t=.78)
    for x in (-1,0,1):
        rod((x,19,4.44),(.78*x,19.44,5.29),.043,shade)
        rod((.78*x,19.44,5.29),(.78*x,22.56,5.29),.043,shade)

def landing():
    box(0,-22,3.36,8.37,16,1.17,shade,.51)
    box(0,-23,4.53,11.36,18,.27,ash,.74,sea)
    soft_patch(base,0,-23,D+.009,2.62,4,'132b35',sea)
    for s in sides:
        stripe(s*5.04,-31.54,D+.02,s*5.04,-14.44,.142,white)
        stripe(s*1.54,-25.54,D+.025,s*1.54,-20.46,.41,white)
        for y in range(-31,-14,2):
            rod((s*4.11,max(y,-29),3.36),(s*5.48,y,4.56),.135,steel,4)
            rod((s*5.57,y,4.62),(s*6.26,y,4.94),.061,pale,4)
            post(s*5.43,y,D,.111,.1,'88e8bf',4)
        rod((s*6.26,-31,4.94),(s*6.26,-15,4.94),.047,steel,4)
        for y in (-29,-26,-23,-20,-17):
            for x in (3.34,4.62):
                post(x*s,y,D+.022,.109,.023,black,4)
    stripe(-1.34,-23,D+.026,1.34,-23,.43,white)
    circle(0,-23,D+.034,4.13,.197,gold)
    for y in (-31.54,-14.44):stripe(-5.11,y,D+.02,5.11,y,.142,white)
    for y in (-30,-28.43,-18,-16.43):stripe(0,y,D+.02,0,y+1,.17,white)
    post(0,-35.54,3.36,.082,4.56,ash)
    with moving('Dannebrog',(0,-35.54,7.86),'z',17,4):
        def cloth(x,z):
            return (-x,-35.54+.18*sin(3*x)-.11*x,7.86-z-.079*x)
        for a,b in [(0,.52),(.52,.71),(.71,1.14),(1.14,1.54),(1.54,1.93),(1.93,2.36)]:
            for k,(c,d) in enumerate([(0,.52),(.52,.71),(.71,1.23)]):
                if k==1 and a>=1.54:continue
                u=max(0,a-1.54)*.44
                v=max(0,b-1.54)*.44
                for s in sides:
                    add([cloth(a,c+(u if k==2 else 0)),cloth(b,c+(v if k==2 else 0)),
                         cloth(b,d-(v if k==0 else 0)),cloth(a,d-(u if k==0 else 0))][::s],
                        white if a==.52 or k==1 else flag)

def topsides():
    box(0,0,3.36,9.18,29,2.74,ash,.35,sea)
    box(0,0,6.1,10.61,29.22,.21,pale,.42,sea)
    box(0,-9.54,6.31,7.94,10,3.28,ice,.38,sea)
    box(0,-9.54,9.59,8.25,10.39,.23,pale,.46,sea)
    box(0,-14.66,D,6.34,.17,4.5,black)
    for i in range(14):box(0,-14.78,D+.07+.313*i,5.99,.11,.266,steel)
    box(0,-14.85,9.18,6.12,.17,.16,gold)
    box(0,9.32,6.31,8.17,9.31,2.41,ice,.69)
    box(0,9.32,8.72,10.93,9.66,.23,pale,.8,sea)
    box(0,10,8.95,7.91,7.71,1.11,ash,.97)
    box(0,10,10.06,7.91,7.71,1.21,ink,.97,dy=.31,t=1.04)
    box(0,10.31,11.27,8.64,8.27,.26,pale,1.11,sea)
    for i in range(-4,5):
        x=i*.748
        rod((x,13.88,10.06),(x*1.04,14.35,11.28),.065,pale,4)
    for s in sides:
        rail((s*5.59,-14,3.36),(s*5.59,15,3.36))
        rail((s*5.22,-14,6.31),(s*5.22,14,6.31))
        rail((s*4,-14,9.82),(s*4,-5,9.82))
        for y in range(7,14):
            rod((s*3.97,y,10.06),(s*4.13,y+.33,11.27),.062,pale,4)
        rod((s*3.47,13.4,10.06),(s*3.61,13.84,11.27),.073,pale)
        box(5.26*s,9.43,8.95,.29,7.84,.99,ash)
        box(4.51*s,13.22,8.95,1.58,.27,.99,ash)
        post(5*s,12.86,9.85,.143,.66,shade)
        post(5*s,12.86,10.51,.195,.26,flag if s<0 else '38d3a7')
        for y in (-12.3,-5.6,1.7,6.2,12.4):
            box(s*4.61,y,3.49,.114,.99,2.13,shade)
            box(s*4.69,y,3.61,.088,.84,1.91,pale if y>0 else ice)
            if y!=-5.6:box(s*4.75,y,4.83,.048,.45,.43,glass)
            box(s*4.75,y+.22,4.46,.076,.26,.066,deck)
        for y in (-9.3,-1.48,9.4):
            if y==-1.48:
                box(4.62*s,y,4.14,.11,2.31,1.33,deck)
                for k in range(4):
                    box(4.71*s,y,4.29+k*.29,.11,2.21,.09,steel)
            else:
                for u in (-.77,0,.77):
                    rod((4.58*s,y+u,5.04),(4.66*s,y+u,5.04),.254,glass,7)
        for y in range(6,14):box(s*4.11,y,7.56,.11,.62,.54,glass)
        for y in (-12,-7):
            box(s*4,y,7.05,.11,2.46,1.77,deck)
            for j in range(6):box(s*4.08,y,7.16+j*.27,.112,2.31,.104,steel)
        for y in (-13,-9,-6):
            rod((s*2.36,y,10.29),(s*3.81,y,10.29),.441,white,8)
            for x in (2.64,3.43):rod((s*x,y,10.29),(s*(x+.08),y,10.29),.46,shade,8)
        # Boat deck, open cutters slung on paired davits.
        for y in (-2.44,2.53):
            rod((s*2.72,y,6.31),(s*3.31,y,9.33),.149,steel)
            rod((s*3.31,y,9.33),(s*4.46,y,9.71),.135,pale)
            post(s*4.28,y,8.07,.054,1.59,black,4)
        box(4.22*s,0,7.04,1.39,5.17,.95,signal,.57,dy=.22,t=1.37)
        box(4.22*s,.22,7.99,1.94,7.12,.18,ink,.8,deck)
        for y in (-1.62,0,1.62):box(4.22*s,y,8.17,1.76,.45,.13,'b99569')
    box(0,-1.97,6.31,4.29,5.31,5.77,ash,.89,dy=-.74,t=.75)
    box(0,-2.71,12.08,3.25,4.02,1.49,black,.67,dy=-.19)
    for s in sides:post(.76*s,-3,13.57,.66,.31,ink)
    for y,z,h,r,c in [(5,8.95,12.34,1.53,steel),(-9,9.82,7,.93,black)]:
        def foot(i,j,k):return (i*r*(1-.81*k),y+j*r*(1-.81*k)-.59*k,z+h*k)
        for i in sides:
            for j in sides:
                rod(foot(i,j,0),foot(i,j,1),.146,c,5,.51)
                for q in range(5):
                    rod(foot(i,j,q/5),foot(j,-i,(q+1)/5),.069,c,3)
                    rod(foot(i,j,q/5),foot(j,-i,q/5),.056,c,3)
        for k,w in [(.4,3.67),(.8,2.72),(1,1.53)]:
            a=y-.59*k
            b=z+h*k
            box(0,a,b,w*2,.61,.16,c)
            for s in sides:
                rod((0,a,b-1.34),(s*w,a,b),.074,c,4)
                post(s*w,a,b,.059,1.17,c,4)
        post(0,y-.59,z+h,.11,2.45,c,6)
        for s in sides:rod(foot(s,-1,1),(s*3.65,y-5,9.82 if y<0 else 6.31),.039,deck,3)

if __name__=='__main__':
    begin('hvid',72.8)
    shell()
    landing()
    topsides()
    lynx()
    bake(base)
    finish((0,-23,7.29))
    print('Total',sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
