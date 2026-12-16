"""Hamburg D181. A fictional 1987 exterior study and signal deck vignette."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch

fog='aab7bd'
sea='8b9eaa'
slate='43515e'
soot='242b32'
lemon='ffcb32'
flame='e63834'
blue='1464a3'

def hull():
    last=None
    for y,w,m,h in [(-66.85,4.42,3.49,4),(-65,4.86,4.01,4),(-60,5.37,4.59,4),
            (-54,5.85,5.29,4),(-46,6.22,5.94,4),(-36,6.56,6.41,4),
            (-26,6.7,6.62,4),(-16,6.7,6.69,4),(-6,6.7,6.7,4),
            (5,6.7,6.7,4),(15,6.7,6.64,4),(25,6.6,6.31,4),
            (33,6.26,5.78,4.27),(39,5.93,5.07,4.74),(43,5.5,4.49,5.06),
            (47,4.97,3.84,5.46),(51,4.31,3.16,5.92),(56,3.25,2.22,6.55),
            (60,2.18,1.4,7.09),(64,.96,.55,7.66),(66.85,.048,.03,8.1)]:
        if -6<=y<=39:h=6.55+max(0,y-25)*.026
        if y>=43:h=6.92+(y-39)*.043
        a=max(0,-y/66.85)**9
        b=max(0,y/66.85)**5
        u=y+1.3*a-5.3*b
        d=4.68-3.33*a-2.27*b
        edge=[(w,y,h),(w,y,h-.18),(m,u,.69),(.997*m,u,.41),
              (.98*m,u,-.46),(.89*m,u+2*a,-d*.67),(.64*m,u+3*a,-d*.92),
              (.21*m,u+4*a,-d)]
        q=edge+[(-x,l,z) for x,l,z in reversed(edge)]
        if last:
            cols=[pale,sea,shade,soot,'a04d3b',red,'793633']
            join(last,q,[deck]+cols+['673330']+cols[::-1])
            for s in sides:
                rail((s*last[0][0],*last[0][1:]),(s*w,y,h))
                def paint(poly,c,e=.045):
                    verts=[]
                    for i,j in poly:
                        x,l,z=V(last[1]).lerp(V(last[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        verts.append((s*(x+e),l,z))
                    add(verts[::s],c)
                for k in range(4):
                    i=(k+random.uniform(.15,.58))/4
                    paint([(i,.02),(i,.064),(i+.035,.064),(i+.035,.02)],slate)
                    paint([(i,.064),(i+.01,random.uniform(.12,.4)),(i+.03,.064)],'827c76')
                if y in (-60,-54,-46):
                    for i in (.18,.51):
                        for e,r,c in [(.05,.133,shade),(.069,.108,black)]:
                            paint([(i+r*cos(j*pi/6),.26+r*sin(j*pi/6)) for j in range(12)],c,e)
                if y==60:
                    for r,c in [(.21,slate),(.156,ink)]:
                        paint([(.44+r*cos(j*pi/7),.27+.64*r*sin(j*pi/7)) for j in range(14)],c,.16-r*.4)
                if y in (25,33):
                    # Outlined octagonal strokes, mirrored placement on the opposite side.
                    glyph={'D':[[(0,0),(0,1),(.73,1),(1,.81),(1,.19),(.73,0),(0,0)]],
                           '1':[[(.19,.21),(.56,0),(.56,1)],[(.14,1),(.98,1)]],
                           '8':[[(0,.1),(0,.41),(.16,.5),(0,.59),(0,.9),(.16,1),(.84,1),
                                 (1,.9),(1,.59),(.84,.5),(1,.41),(1,.1),(.84,0),(.16,0),(0,.1)],
                                [(.16,.5),(.84,.5)]]}
                    for k,ch in enumerate('D1' if (y==25)==(s>0) else '81'):
                        for path in glyph[ch]:
                            for a,b in zip(path,path[1:]):
                                def pt(p):return V((2*(k-.5)+1.18*(p[0]-.5),1.81*p[1]))
                                A,B=pt(a),pt(b)
                                v=(B-A).normalized()*.11
                                n=V((-v.y,v.x))
                                paint([(.5+s*(x+(3 if y==25 else -2))/(10 if y==25 else 8),.24+z/5.7) for x,z in
                                       (A-v+n,B+v+n,B+v-n,A-v-n)][::s],ink,.086)
        else:add(q[::-1],sea)
        last=q
    add(q,sea)

def room(a,b,w,z,h=2.6):
    box(0,(a+b)/2,z,w,b-a,h-.18,fog,.38)
    box(0,(a+b)/2,z+h-.18,w+.38,b-a+.34,.18,pale,.44,deck)
    for s in sides:
        x=s*w/2
        for i in range(int((b-a)/3.7)):
            y=a+2+i*3.7
            if i%4==0:
                box(x,y,z+.13,.25,1.14,2.16,shade)
                box(x+s*.14,y,z+.22,.11,.96,1.96,pale)
                box(x+s*.2,y,z+1.43,.08,.48,.39,glass)
                box(x+s*.23,y-.29,z+.94,.09,.24,.07,black)
            elif i%4==2:
                box(x,y,z+.58,.22,2.94,1.5,slate)
                for j in range(6):box(x+s*.13,y,z+.64+.24*j,.13,2.84,.092,steel)
            else:
                for j in (-1,0,1):
                    rod((x,y+j,z+1.58),(x+s*.13,y+j,z+1.58),.286,glass,8)
            if h>4:
                box(x,y,z+3.26,.19,2.91,1.3,shade)
                for j in range(4):box(x+s*.12,y,z+3.32+.31*j,.12,2.84,.102,ash)

def silhouette():
    room(-49,-17,8.39,4)
    room(-37,-22,6.8,6.6)
    room(-35,-30,5.6,9.2)
    room(-4,29,9.86,6.55)
    room(9,27,8.3,9.15)
    room(-3,7,6.7,9.15)
    room(10,19,6.4,11.75)
    # Panoramic bridge with overhanging wings and blue clerestory.
    box(0,22.7,11.75,11.92,8.7,1.47,fog,1.03)
    box(0,22.7,13.22,11.94,8.72,1.06,'183442',1.04,dy=.17,t=1.026)
    box(0,22.87,14.28,12.65,9.38,.27,pale,1.21,deck)
    for i in range(-6,7):
        box(i*.82,27.07,13.22,.111,.16,1.06,ash,dy=.286)
        if i<6:box(i*.82+.41,27.27,13.85,.69,.066,.24,'386376',dy=.065)
    for s in sides:
        for i in range(8):
            rod((s*5.99,19.4+i*.94,13.22),(s*6.14,19.52+i*.96,14.28),.084,fog,4)
        for y in (20,24.8):
            rod((s*4,y,9.38),(s*5.77,y,11.8),.164,shade)
        box(s*5.94,25.57,12.59,.34,.71,.33,'129267' if s>0 else flame)
        rail((s*6,19.6,14.55),(s*6,26,14.55))
        for y in (20,25):post(5.67*s,y,14.55,.063,5.3,steel,5,.27)
        for y in (9,10.38,11.76,13.14,14.52,15.9):
            box(5.42*s,y,9,1.77,1.08,.28,slate)
            rod((4.63*s,y,9.83),(6.3*s,y,9.83),.49,white,10)
            for u in (5,5.86):rod((u*s,y,9.83),((u+.11)*s,y,9.83),.51,steel,10)
    rail((-5,27.29,14.55),(5,27.29,14.55))
    room(19,23,5.9,14.55)
    for y,z,r in [(21,17.15,1.44),(-32,11.8,1.12)]:
        post(0,y,z,.81,.95,steel)
        oval(0,y,z+.74+r,r,r,r,white,14)
    for y,z in [(3.17,11.75),(-24.47,9.2)]:
        # Rounded raked funnels and rolled soot-black lips.
        def section(h,r):
            return [(2.27*r*cos(j*pi/10),y-.153*h+3.71*r*sin(j*pi/10),z+h)
                    for j in range(20)]
        loft([section(0,1.15),section(6.1,1)],ash)
        loft([section(6.1,1),section(8.37,.82),section(8.57,.85)],soot,ink)
        for h in (1.27,3.94,5.89):loft([section(h,1.19-.025*h),section(h+.1,1.19-.025*h)],pale)
        for s in sides:
            for j in range(5):
                box(2.53*s,y-.28,z+.48+j*.34,.11,2.54,.16,slate)
            post(0,y-1.3+s*1.24,z+8.57,1.17,.14,slate,14)
            post(0,y-1.3+s*1.24,z+8.71,1.03,.04,ink,14)

def masts():
    for y,z,h,w in [(14,14.35,14,1.87),(-17.8,6.6,13.85,1.78)]:
        def pt(s,t,k):
            r=w*(1-.74*k)
            return (s*r,y+t*r*.79-.95*k,z+h*k)
        for s in sides:
            for t in sides:
                rod(pt(s,t,0),pt(s,t,1),.188,slate,6,.64)
                u,v=(-s,t) if s==t else (s,-t)
                for j in range(6):
                    a,b=j/6,(j+1)/6
                    rod(pt(s,t,a),pt(u,v,a),.072,steel,4)
                    rod(pt(s,t,a),pt(u,v,b),.077,slate,4)
                    rod(pt(u,v,a),pt(s,t,b),.069,shade,4)
        for k in (.47,.83,1):
            box(0,y-.95*k,z+h*k,5.1-1.54*k,3.2,.2,shade,.39,slate)
        if y<0:
            post(0,y-1,z+h,.77,1.13,black)
            oval(0,y-1,z+h+1.91,2.68,1.42,1.31,shade,14)
            for s in sides:
                rod((0,y,z+h),(s*4,-33,6.6),.033,slate,3)
            continue
        post(0,13.05,28.35,.47,6.8,soot,8,.45)
        for level,width in [(26,6.3),(30.3,5.37),(33,3.4)]:
            rod((-width,13.05,level),(width,13.05,level),.107,slate)
            for s in sides:
                rod((0,13.05,level-1.38),(s*width,13.05,level),.062,shade,4)
                post(s*width,13.05,level,.045,1.1,slate)
                post(s*width,13.05,level+1.1,.09,.17,white)
        post(0,13.05,35.15,.1,1.87,ash)
        post(0,13.05,37.02,.17,.24,flame)

def cloth(x,y,z,w,h,pattern,phase=0):
    rows=len(pattern)
    def pt(i,j):
        u,v=i/16,j/rows
        wave=sin(10*u+1.2*v+phase)
        return (x+u*(.27+.33*wave),y-w*u-.042,z-h*v+u*(.141*cos(7*u+v+phase)-.22))
    for i in range(16):
        for j,row in enumerate(pattern):
            poly=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
            c=row[i*len(row)//16]
            add(poly,c)
            add(poly[::-1],c)

def signals():
    box(0,14.16,14.22,12.37,6.61,.25,pale,.29,deck)
    for s in sides:
        rail((s*5.99,11.13,14.47),(s*5.99,17.12,14.47))
        for y in (12,16):
            rod((s*3,y,11.87),(s*5.75,y,14.22),.129,steel)
            rod((0,y,23.55),(s*6.12,y,23.55),.142,shade,6,.67)
            rod((0,13.63,25.41),(s*5.97,y,23.55),.074,slate,4)
            rod((0,13.63,22.49),(s*4.28,y,23.55),.084,steel,4)
            if s<0:post(-5.4,y,14.47,.032,9.04,black)
        rod((s*6.03,12,23.55),(s*6.03,16,23.55),.09,steel)
    # Two colour-coded returns over spoke wheels. Both flags on a line
    # share its translation and the wheel follows the same cosine cycle.
    checks=[[blue,white]*2,[white,blue]*2]*2
    cross=[[flame,lemon,flame],[lemon],[flame,lemon,flame]]
    for y,delay,c,patterns,label in [(12,0,lemon,[checks,cross],'Aft'),
                                      (16,4,flame,[[[white,flame],[flame,white]],[[blue],[white],[blue]]],'Forward')]:
        x=5.56
        box(x,y,14.47,.73,.98,.87,steel,.11,slate)
        box(x,y,15.34,.79,1.04,.09,pale)
        for t in sides:
            post(x,y+t*.31,15.43,.034,7.48,slate)
            post(x,y+t*.31,15.43,.109,.21,c)
            box(x+t*.15,y,22.82,.073,.19,.75,steel)
        rod((x-.26,y,22.91),(x+.26,y,22.91),.067,slate)
        with moving(label+' sheave',(x,y,22.91),'x',-degrees(3.93/.31),12,delay):
            for i in range(12):
                def rim(j):return (x,y+.31*cos(j*pi/6),22.91+.31*sin(j*pi/6))
                rod(rim(i),rim(i+1),.041,c if i%3==0 else pale,4)
                if i%3==0:rod((x,y,22.91),rim(i),.034,slate,4)
            rod((x-.11,y,22.91),(x+.11,y,22.91),.103,c,8)
        with moving(label+' signal hoist',(x,y-.31,16.1),'tz',3.93,12,delay):
            for i,pattern in enumerate(patterns):
                z=16.97+1.39*i
                cloth(x,y-.31,z,2.34,1.09,pattern,i+delay)
                post(x,y-.31,z-1.09,.058,1.09,white)
                for h in (z-1.09,z):post(x,y-.31,h-.05,.09,.1,gold)
    post(6.03,14,23.55,.083,1.21,slate)
    with moving('Cup anemometer',(6.03,14,24.83),'z',360,2):
        post(6.03,14,24.72,.132,.22,lemon)
        for i in range(3):
            a=i*tau/3
            x,y=6.03+.66*cos(a),14+.66*sin(a)
            rod((6.03,14,24.83),(x,y,24.83),.042,pale)
            rod((x+.15*sin(a),y-.15*cos(a),24.83),(x-.09*sin(a),y+.09*cos(a),24.83),.069,black,8,2.7)
    post(0,-62,4,.102,7.11,steel,7,.63)
    with moving('Federal colours',(0,-62,10.85),'z',24,3):
        cloth(.066,-62,10.85,3.61,2.17,[[soot],[flame],[lemon]])
    post(5.99,16.95,14.47,.067,6.67,steel)
    with moving('Wind streamer',(5.99,16.95,21.04),'z',36,2,.37):
        cloth(6.04,16.95,21.04,2.17,.34,[[flame,white]*3])

def deckwork():
    # Launches and their davits on the sheltered waist.
    for s in sides:
        x=s*4.62
        for y in (-13,-8.48):
            foot=4+(16+y)*.255-.12
            box(x,y,foot,.47,.52,6.42-foot,steel,dy=.06)
            box(x,y,6.42,2.79,.41,.28,slate)
            rod((s*2.25,y,foot),(s*2.86,y,10.79),.21,steel)
            rod((s*2.86,y,10.79),(x,y,11.66),.19,pale)
            rod((x,y,11.66),(x,y,7.42),.043,black)
        box(x,-10.75,6.7,1.53,6.14,.92,slate,.73,t=1.38)
        box(x,-10.75,7.62,2.19,8.59,.29,orange,1.02,deck)
        box(x,-10.75,7.91,1.71,4.03,.92,glass,.4)
        box(x,-10.75,8.83,1.86,4.17,.15,white,.46)
        for j in range(4):box(x+s*.85,-12.21+j,7.91,.078,.093,.91,ash)
        for y in (-43,-36,-29,-21):
            box(5.1*s,y,4,1.31,2.63,1.11,steel,.17)
            box(5.1*s,y,5.11,1.43,2.75,.135,pale,.19,slate)
            for t in sides:box(5.1*s,y+t*.87,5.245,1.37,.097,.085,ash)
        for y,z,x in [(-59,4,3.94),(-54,4,4.46),(38,6.9,4.42),(51,7.44,3.18),(57,7.69,2.07)]:
            box(s*x,y,z-.14,.94,2.08,.34,shade)
            for t in sides:
                post(s*x,y+t*.55,z+.2,.264,.59,black)
                post(s*x,y+t*.55,z+.79,.321,.103,ash)
        for x,y,z in [(5.09,17.71,8), (4.38,-38.7,5.56),(6.2,22.4,12.48)]:
            def rim(i):return (x*s,y+.41*cos(i*pi/8),z+.41*sin(i*pi/8))
            for i in range(16):rod(rim(i),rim(i+1),.102,orange if i%4 else white,4)
    box(0,-17.7,4,5.84,6,2.6,ash,.3,deck)
    for y,z in [(33,6.75),(44,7.13),(-53,4)]:
        post(0,y,z-.26,2.94,.64,steel,16)
        post(0,y,z+.38,2.77,.17,pale,16)
        box(0,y,z+.55,4.24,4.68,2.12,fog,.85,dy=-.21,t=.8)
        box(0,y-.21,z+2.67,3.53,3.88,.16,pale,.69,slate)
        for j in range(7):box((j-3)*.36,y-.21,z+2.83,.121,2.41,.094,ash)
    for y,z in [(54,7.56),(59,7.78),(-61,4)]:
        post(0,y,z-.14,1.14,.48,slate,12)
        post(0,y,z+.34,.75,.86,steel,12,.76)
        post(0,y,z+1.2,.88,.17,pale,12)
    for s in sides:
        # Foredeck chain runs and the ladders at the aft gallery.
        for i in range(24):
            y=52+i*.36
            x=s*(2.16-.041*i)
            rod((x,y,7.54+.043*(y-52)),(x-.044*s,y+.34,7.56+.043*(y-52)),.112 if i%2 else .141,soot,5)
        for y in (-49,-37):
            z=4 if y==-49 else 6.6
            x=s*2.08
            for t in sides:
                rod((x+t*.45,y-1.5,z),(x+t*.45,y,z+2.63),.085,pale,4)
                rod((x+t*.45,y-1.5,z+.87),(x+t*.45,y,z+3.5),.056,ash,4)
                post(x+t*.45,y-1.5,z,.053,.87,ash)
                post(x+t*.45,y,z+2.6,.053,.9,ash)
            for i in range(8):
                box(x,y-1.46+i*.19,z+.22+i*.32,.94,.27,.098,steel)
        for y,z,x in [(-48,6.6,4),(-36,9.2,3.19)]:
            rail((s*x,y,z),(s*x,y+9,z))
        rod((0,-18.6,19.47),(4.4*s,-18.6,19.47),.104,slate)
        rod((0,-18.6,17.62),(4.4*s,-18.6,19.47),.072,shade)
        post(s*4.4,-18.6,19.47,.058,1.29,steel)
        rod((4.4*s,-18.6,19.47),(5.2*s,13.05,26),.032,slate,3)
        rod((3*s,13.05,33),(4*s,25,14.55),.029,slate,3)
        rod((s*4,-57,4),(0,-62,8.84),.033,slate,3)
    post(0,64,7.92,.084,3.9,ash,6,.51)

if __name__=='__main__':
    begin('hamburg',133.7)
    hull()
    silhouette()
    masts()
    signals()
    deckwork()
    print('Hull',sum(len(f)-2 for f in base.f),'moving',sum(len(f)-2 for p in parts for f in p[-2]),flush=True)
    bake(base)
    for s in sides:soft_patch(base,s*4.34,-32,4.011,1.89,4.75,'19232c',deck)
    finish((5.61,13,19.7))
