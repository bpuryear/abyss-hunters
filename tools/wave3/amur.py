"""Project 304 workshop ship. Approximate period outfit, based on sister PM-56."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from service import *

haze='758694'
oxide='844e40'
trim='c6cdcc'
iron='48505a'

def shell():
    begin('amur',121.7)
    last=None
    for y,w,m,z in [(-60.85,3,1,6),(-60,5.6,3.6,6),(-57,7,5,6),
        (-52,7.8,6.5,6),(-43,8.27,7.94,6),(-34,8.44,8.39,6),
        (-20,8.46,8.5,6),(-7,8.46,8.45,6),(4,8.46,8.45,6),(13,8.46,8.45,6),
        (13.45,8.46,8.45,9.3),(26,8.37,8.2,9.3),(34,7.94,7.39,9.3),
        (41,7.12,6.23,9.6),(48,5.83,4.34,10.3),(54,3.76,2.3,11.3),
        (58,1.84,.98,12),(60.85,.06,.03,12.6)]:
        r=5.5*max(y/60.85,0)**5
        a=max(-y/60.85,0)**13
        d=4.62-3*a-.35*r
        p=[(w,y,z),(w,y,z-.25),(m,y-r,.57),(m*.998,y-r,.35),(m*.99,y-r,-.59),
           (m*.94,y-r+2*a,-d*.72),(m*.79,y-r+4*a,-d*.92),(.43*m,y-r+5*a,-d)]
        q=p+[(-x,b,c) for x,b,c in reversed(p)]
        if last:
            colors=[steel,haze,trim,black,'994637',red,'713734']
            join(last,q,[oxide]+colors+['632c2b']+colors[::-1])
            for s in sides:
                if y==13.45:continue
                rail((s*(last[0][0]-.04),max(-60.8,last[0][1]),last[0][2]),(s*(w-.04),min(y,60.8),z))
                def paintmark(u,v,b,h,c,e=.015):
                    def pt(i,j):
                        x,l,k=V(last[1]).lerp(V(last[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        return (s*(x+e),l,k)
                    add([pt(u,v),pt(u,v+h),pt(u+b,v+h),pt(u+b,v)][::s],c)
                length=y-last[0][1]
                for j in range(int(length/2)):
                    u=(j+.34)*2/length
                    paintmark(u,.018,.36/length,.04,iron)
                    paintmark(u,.058,.11/length,random.uniform(.05,.31),'796e68')
                    if -43<=y<=41:
                        paintmark(u,.24 if y<14 else .49,.34/length,.37/(z-.82),ink,.023)
                if y==26:
                    glyph=['111101101101101','1000111011101011000110001','111','010110010010111','111001111001111','111101111101111']
                    start=0
                    for g in glyph:
                        cols=len(g)//5 if g!='111' else 3
                        for i,t in enumerate(g):
                            if t=='1':
                                row=i//cols if g!='111' else 2
                                paintmark(.51+s*(start+i%cols-12)*.035,.148+row*.056,.035,.056,white,.039)
                        start+=cols+1
                if y==54:
                    paintmark(.18,.28,.55,.34,iron,.095)
                    paintmark(.21,.31,.49,.28,black,.14)
                    for u in (.32,.53):paintmark(u,.377,.067,.041,pale,.16)
        else:add(q[::-1],haze)
        last=q
    add(q,haze)

def derrick(name,x,y,z,d,angle,delay):
    # Slewing tables with a low lattice jib and a hanging yellow purchase.
    post(x,y,z,1.36,1.7,haze,12,.77)
    post(x,y,z+1.7,1.17,.31,black,12)
    with moving(name,(x,y,z+2),'z',angle,12,delay):
        post(x,y,z+1.94,1.12,.36,ash,12)
        box(x,y-.44*d,z+2.28,2.5,2.9,1.54,steel,.34,deck)
        box(x,y-1.63*d,z+2.41,2.67,1.14,1.09,iron,.21)
        box(x+.85,y,z+3.82,1.07,1.64,.83,glass,.18)
        box(x+.85,y,z+4.65,1.24,1.79,.17,trim,.18)
        for s in sides:
            tip=(x+.61*s,y-.77*d,z+6.94)
            for b in [-1.55,.56]:rod((x+.72*s,y+b*d,z+3.71),tip,.14,ash)
            def beam(t,k):
                return (x+s*(.61-.29*t),y+d*(.92+9.1*t),z+3.24+1.45*t+k*(.94-.44*t))
            rod(tip,beam(1,1),.058,black)
            for k in (0,1):rod(beam(0,k),beam(1,k),.111,haze)
            for j in range(9):
                rod(beam(j/9,j%2),beam((j+1)/9,1-j%2),.073,ash,4)
                if s>0 and j%2==0:
                    a,b,c=beam(j/9,1)
                    rod((2*x-a,b,c),(a,b,c),.064,steel,4)
            rod(beam(1,0),(x+s*.18,y+d*10.02,z+2.3),.051,tar)
        box(x,y+d*10.02,z+4.56,.91,.72,.74,ochre,.14)
        box(x,y+d*10.02,z+1.74,.67,.51,.61,gold,.11)
        post(x,y+d*10.02,z+1.42,.14,.39,black)

def level(a,b,z,w):
    box(0,(a+b)/2,z,w,b-a,2.72,steel,.98)
    box(0,(a+b)/2,z+2.66,w+.48,b-a+.48,.34,ash,1.12,oxide)
    for s in sides:
        x=s*w/2
        rail((x,a+1,z+3),(x,b-1,z+3))
        for j in range(int((b-a-2)/2)):
            y=a+2+j*2
            if j%6==1:
                box(x,y,z+.12,.15,1.15,2.25,deck)
                box(x+s*.09,y,z+.21,.08,.98,2.08,ash)
                box(x+s*.15,y,z+1.58,.08,.48,.43,glass)
            else:
                box(x,y,z+1.38,.17,.79,.72,shade)
                box(x+s*.09,y,z+1.45,.08,.63,.56,ink)
        for j in range(5):box(s*(j+.5),b,z+1.5,.61,.12,.56,glass)
        # Gallery supports and shaded open walkways.
        for y in range(a+2,b-1,4):
            post(x+s*.77,y,z,.094,2.7,haze,5)
        box(x+s*.47,(a+b)/2,z+2.56,1.12,b-a-2,.43,haze,0,oxide)
        rail((x+s*.89,a+1,z+3),(x+s*.89,b-1,z+3))

def tender(s):
    x=s*5.33
    for y in [-49,-42]:
        box(x,y,9,2.56,.49,.68,shade)
        rod((3.56*s,y,9),(3.56*s,y,12.44),.19,steel)
        rod((3.56*s,y,12.44),(x,y,13.38),.19,ash)
        rod((x,y,13.38),(x,y,11),.054,black)
    loft([ring(x,-45.5,9.67,1.53,7.87,.66),ring(x,-45.5,10.77,2.74,9.54,1.22)],haze)
    box(x,-45.5,10.77,2.82,9.64,.24,tar,1.24)
    box(x,-45.5,11,2.66,9.28,.61,'b89b75',1.2,dy=.02,t=.74)
    for j in range(-3,4):
        for k in sides:
            rod((x+k*1.37,j-45.5,10.94),(x,j-45.5,11.68),.049,white,4)

def amur():
    shell()
    level(-53,-7,6,12.44)
    level(-39,-7,9,11.74)
    level(-37,-8,12,10.65)
    pilot(-12.7,15,11.9)
    # Broad sloping uptake with narrow pale band and a projecting black lip.
    box(0,-34,15,6.65,9,5,ash,1.8,dy=1.5,t=.86)
    box(0,-32.5,20,6,8.1,.52,black,1.6)
    for s in sides:
        post(s*1.3,-33,20.52,.88,.43,tar,12)
        box(s*3.07,-33,17, .21,1.37,1.96,white,dy=.53)
        box(s*3.17,-33,17.19,.11,.94,1.52,red,dy=.43)
        tender(s)
        for j in range(8):
            y=-36.22+1.46*j
            x=s*4.72
            box(x,y,15,1.53,.83,.53,shade)
            rod((x-.72,y,15.89),(x+.72,y,15.89),.54,trim,8)
            rod((x-.08,y,15.89),(x+.08,y,15.89),.562,shade,8)
        for j in range(4):
            y=-47+j*2.2
            box(s*2.26,y,9,1.47,1.82,.5,shade,.16,ash)
            for k in range(4):box(s*2.26,y-.54+k*.36,9.5,1.27,.17,.075,deck)
        derrick('Forecastle '+str(s),s*4.37,21,9.3,-1,s*66,2+s*2)
        derrick('Waist '+str(s),s*4.37,-3.9,6,1,-s*69,8+s*2)
    derrick('After workshop',0,-56.65,12.2,1,58,3)
    post(0,-56.65,6,1.58,6.2,steel,12)
    tower(-24,15,15)
    for s in sides:
        rod((4*s,-19,15),(0,-25,28),.039,black)
        rod((4*s,-29,15),(0,-25,27),.039,black)
    for y,z,l,w in [(5,6,11,6.3),(30.5,9.3,6.2,9)]:
        box(0,y,z,w,l,.72,haze,.47)
        box(0,y,z+.72,w+.26,l+.26,.25,shade,.5,green)
        for j in range(7):box(0,y+l*(j-3)/7,z+.97,w-.34,.14,.094,steel)
    for s in sides:
        for y in (16,25,37,42,46):
            x=5.27*s
            z=9.26+max(0,y-34)*.056
            box(x,y,z,1.28,2,.44,steel)
            for k in sides:
                post(x,y+k*.48,z+.43,.26,.74,tar)
                post(x,y+k*.48,z+1.16,.34,.13,iron)
        rod((s*2.07,44,9.91),(s*1.75,55,11.6),.132,black)
        for y in (44,48):
            post(s*2,y,9.74,.69,1.51,steel,10)
            post(s*2,y,11.25,.83,.24,tar,10)
    post(0,39,9.4,.32,10.6,haze,8,.45)
    for s in sides:
        rod((s*3,37,9.4),(0,39,19.3),.047,tar)
    # Orange rings with four canvas bands on the gallery rails.
    for s in sides:
        for x,y,z in [(7.21,-38,9.51),(7.21,-26,9.51),(7.21,-15,9.51),
                      (6.86,-22,12.51),(6.31,-19,15.51),(8.37,8,6.51)]:
            def point(j):
                return (s*x,y+.41*cos(j*pi/6),z+.41*sin(j*pi/6))
            for j in range(12):
                rod(point(j),point(j+1),.108,white if j%3==0 else orange,5)
        # Cable reels in contrasting finishes, sheeted spare parts on the waist.
        for x,y,z in [(s*2.28,36,9.36),(s*3.89,-57,6)]:
            box(x,y,z,2.59,2.38,.33,iron,.15)
            for k in sides:
                box(x+k*1.09,y,z+.33,.19,1.76,1.24,steel)
                rod((x+k*.86,y,z+1.41),(x+k*1.05,y,z+1.41),1,ochre,12)
            rod((x-.89,y,z+1.41),(x+.89,y,z+1.41),.73,tar,12)
            for j in range(8):
                u=x-.82+.21*j
                rod((u,y,z+1.41),(u+.14,y,z+1.41),.77,'82614b',10)
        for j in range(2):
            y=2.4+2.69*j
            x=6.1*s
            box(x,y,6,2.5,2.45,.22,iron)
            box(x,y,6.22,2.38,2.33,.88,'767562',.24,t=.91)
            for k in sides:box(x+.65*k,y,7.10,.13,2.09,.036,trim)
        # Climbing stair to the forecastle.
        x=6.6*s
        for j in range(15):
            box(x,9.35+.26*j,6+.22*j,1.19,.33,.14,ash)
        for k in sides:
            u=x+.53*k
            rod((u,9.35,6),(u,13.45,9.31),.1,shade)
            rod((u,9.35,6.86),(u,13.45,10.17),.06,pale)
            for y,z in [(9.35,6),(13.45,9.3)]:post(u,y,z,.063,.89,steel)
        x=4.1*s
        post(x,-12,17.78,.18,.85,haze)
        with moving('Roof lantern '+str(s),(x,-12,18.62),'z',95*s,6,2+s):
            post(x,-12,18.56,.24,.31,iron)
            rod((x,-12.5,19.16),(x,-11.54,19.16),.38,steel,12,1.31)
            rod((x,-11.54,19.16),(x,-11.46,19.16),.42,'f7e5b9',12)
    finish((6,16,12))

if __name__=='__main__':
    amur()
