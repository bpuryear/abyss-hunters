"""ORP Wodnik, Project 888 training ship. Late Cold War impression.
The colours drill and the arrangement of minor fittings are conjectural.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake,soft_patch
from leygues import sheer_rail

grey='98a8af'
walk='765752'
wood='b18351'
navy='233351'
cream='f1efe2'
carmine='d62339'
smooth=[]


def hull():
    last=None
    for y,w,m in [(-36.1,2.83,1.53),(-35.3,4.05,2.86),(-33,4.91,4.09),
                  (-29,5.52,5.06),(-24,5.82,5.65),(-18,5.95,5.92),
                  (-10,5.95,5.95),(0,5.95,5.95),(10,5.95,5.92),
                  (16,5.86,5.61),(21,5.49,4.81),(26,4.72,3.68),
                  (30,3.58,2.3),(33,2.16,1),(36.1,.05,.02)]:
        a=max(0,-y/36.1)**9
        b=max(0,y/36.1)**5
        h=4.68+2.39*max(0,(y-16)/20.1)**1.63
        u=y+1.78*a-3.35*b
        d=4.23-2*a-1.95*b
        half=[(w,y,h),(w,y,h-.17),(m,u,.59),(.994*m,u,.32),(.978*m,u,-.46),
              (.92*m,u+a,-.58*d),(.776*m,u+2*a,-.83*d),(.44*m,u+3*a,-d)]
        row=half+[(-x,l,z) for x,l,z in reversed(half)]
        if not last:
            add(row[::-1],steel)
            sheer_rail((-w,y,h),(w,y,h),.91)
        else:
            colors=[ash,grey,white,black,'ae4c3e',red,'713336']
            smooth.extend(len(base.f)+j for j in (2,5,6,7,9,10,11,14))
            join(last,row,[walk]+colors+['592f31']+colors[::-1])
            for s in sides:
                x,l,z=last[0]
                sheer_rail((s*x,l,z),(s*w,y,h),.91)
                rod((s*x,l,z-.22),(s*w,y,h-.22),.072,shade,4)
                def pt(i,j,e=.055):
                    p=V(last[1]).lerp(V(last[2]),j).lerp(V(row[1]).lerp(V(row[2]),j),i)
                    return (s*(p.x+e),p.y,p.z)
                def patch(i,j,r,t,col,e=.055):
                    add([pt(a,b,e) for a,b in [(i,j),(i,j+t),(i+r,j+t),(i+r,j)]][::s],col)
                for i in (.22,.67):
                    patch(i,0,.048,.07,deck)
                    add([pt(i,.07),pt(i+.023,random.uniform(.18,.47)),
                         pt(i+.042,.07)][::s],random.choice(['838b8c','877a70']))
                if -33<y<=21:
                    n=round((y-l)/1.88)
                    for i in range(n):
                        for j in (.206,.681):
                            for r,c,e in [(.191,pale,.074),(.147,ink,.088)]:
                                add([pt((i+.5+r*cos(k*pi/4)/1.88)/n,j-r*sin(k*pi/4)/4,e)
                                     for k in range(8)][::s],c)
                if y==30:
                    for i,num in enumerate(['1010111','1111100','0001010']):
                        for k,(a,b,r,t) in enumerate([(0,0,4,1),(0,0,1,4),(0,3,4,1),
                                                       (3,3,1,4),(0,6,4,1),(3,0,1,4),(0,3,1,4)]):
                            if num[k]=='1':
                                patch(.5+s*((i-1)*5+a-2)*.053-(r*.053 if s<0 else 0),
                                      .21+b*.045,r*.053,t*.045,cream,.13)
                if y==33:
                    patch(.18,.19,.4,.15,deck,.12)
                    patch(.22,.21,.31,.109,ink,.16)
                    rod(pt(.38,.28,.23),pt(.38,.53,.23),.1,black)
                    rod(pt(.16,.49,.23),pt(.61,.49,.23),.127,shade)
        last=row
    add(last,grey)
    for s in sides:
        x=s*1.95
        rod((x,-22,-2.56),(x,-31,-2.8),.213,red)
        box(x,-33,-4,.32,2.09,2.94,red,.09,dy=.61)
        for j in range(4):
            t=j*pi/2+.36
            rod((x,-31,-2.8),(x+1.21*cos(t),-31.23,-2.8+1.21*sin(t)),.304,wood,6,.56)


def cabins(a,b,z,w):
    y=(a+b)/2
    box(0,y,z,w,b-a,2.37,ash,.58)
    box(0,y,z+2.37,w+.47,b-a+.51,.23,pale,.68,walk)
    for s in sides:
        x=s*w/2
        sheer_rail((x+s*.2,a+.48,z+2.6),(x+s*.2,b-.48,z+2.6),.88)
        for i in range(int((b-a)/1.77)):
            l=a+1.27+i*1.77
            if i%7==1:
                box(x,l,z+.08,.13,.99,2.14,shade)
                box(x+s*.08,l,z+.14,.09,.86,1.99,pale)
                box(x+s*.15,l+.17,z+1.08,.1,.34,.07,ink)
            elif i%7==4:
                box(x,l,z+.46,.17,1.31,1.41,deck)
                for j in range(5):
                    box(x+s*.1,l,z+.56+j*.27,.1,1.29,.071,steel)
            else:
                box(x,l,z+1.31,.18,.75,.56,shade)
                box(x+s*.105,l,z+1.36,.054,.65,.46,glass)
    for i in range(-2,3):
        box(i*1.28,a,z+1.32,.73,.14,.56,glass)


def school():
    cabins(-22.74,16,4.68,9.2)
    cabins(-14.7,14.92,7.28,6.23)
    box(0,10.7,9.88,8.32,7.72,1.22,ash,.91)
    box(0,10.7,11.1,8.32,7.72,1.08,glass,.91,dy=.36)
    box(0,11.06,12.18,8.87,8.34,.26,pale,.99,walk)
    for j in range(-4,5):
        x=j*.81
        box(x,14.56,11.1,.122,.14,1.08,pale,dy=.36)
        if j<4:
            box(x+.405,14.847,11.87,.68,.052,.23,'59808e',dy=.077)
            rod((x+.14,14.68,11.22),(x+.61,14.94,12.09),.027,black)
    for s in sides:
        for j in range(7):
            box(s*4.16,7.8+.97*j,11.1,.135,.125,1.08,pale,dy=.36)
        box(s*4.77,11.42,9.62,2.31,5.45,.26,pale,.24,walk)
        box(s*4.93,14,9.88,2,.32,1.16,ash)
        box(s*5.8,11.42,9.88,.25,5.41,.99,ash)
        for y in (9.2,13.21):
            rod((s*4.43,y,7.28),(s*5.72,y,9.7),.128,steel)
        for j in range(3):
            y=1.63+j*2.21
            x=4.12*s
            box(x,y,7.28,.87,1.68,.35,shade)
            rod((x,y-.96,8),(x,y+.96,8),.46,cream,9)
            for k in sides:
                rod((x,y+k*.47,8),(x,y+k*.59,8),.48,shade,9)
        # Open whalers with canvas covers
        x=s*4.51
        for y in (-10.21,-4.89):
            rod((s*3.46,y,7.28),(s*3.53,y,10.85),.146,steel)
            rod((s*3.53,y,10.85),(x,y,11.54),.137,ash)
            post(x,y,8.74,.043,2.8,black)
        box(x,-7.55,7.95,1.41,5.62,.76,'964632',.61,t=1.41)
        box(x,-7.55,8.71,2.11,8.02,.23,white,.96)
        box(x,-7.55,8.94,2.06,7.93,.44,'df652a',.96,t=.84)
        for j in range(4):
            y=-10.18+1.75*j
            rod((x-s*.93,y,9.21),(x+s*.93,y,9.21),.054,wood)
        for j in range(9):
            box(s*3.48,-26.4+.391*j,4.86+.288*j,1.17,.44,.118,steel)
        for k in sides:
            x=s*3.48+k*.57
            for z in (4.68,5.61):
                rod((x,-26.56,z),(x,-22.71,z+2.6),.061,pale)
            post(x,-26.56,4.68,.064,.98,pale)


def profile():
    for z,h,c in [(9.88,3.36,grey),(13.24,.44,carmine),(13.68,.44,cream),(14.12,1.54,black)]:
        box(0,-5.95-.19*(z-9.88),z,4.1,5.47,h,c,1.14,dy=-.19*h)
    for s in sides:
        post(.85*s,-7.53,15.66,.59,.4,ink)
        for j in range(6):
            box(2.05*s,-6.17,10.34+j*.36,.14,2.62,.18,deck)
        for k in sides:
            foot=V((s*1.46,3.54+k*1.32,9.88))
            head=V((s*.38,2.34+k*.4,20.94))
            rod(foot,head,.161,steel,6,.6)
            for j in range(6):
                p=foot.lerp(head,j/6)
                q=foot.lerp(head,(j+1)/6)
                rod(p,(-q.x,q.y,q.z),.069,ash)
        rod((s*3.65,7.66,12.44),(0,2.34,21),.043,deck)
        rod((s*3,0,9.88),(0,2.34,21),.042,deck)
        rod((s*2.96,-12.44,9.88),(s*3,-13.54,20.88),.082,ink,5,.47)
        for j in range(3):
            rod((s*(2.54+.84*j),2.67,17),(s*2.75,.36+j*.24,9.88),.024,wood,4)
    post(0,2.34,20.72,.19,5.38,ink,7,.47)
    for y,z,w in [(2.67,17,9.33),(2.55,19.31,6.87),(2.34,20.86,3.11)]:
        box(0,y,z,w,.89,.18,grey)
        for s in sides:
            rod((s*.63,y,z-1.22),(s*w*.464,y,z),.074,steel)
            post(s*w*.473,y,z+.18,.051,.93,black)
    box(0,3.53,20.86,1.21,3.61,.29,ash)
    post(0,4.85,21.15,.246,.56,steel)
    with moving('Bridge scanner',(0,4.85,21.65),'z',360,4):
        post(0,4.85,21.65,.32,.3,deck)
        box(0,4.85,21.95,3.66,.41,.34,white,.13)
    # After training mast with long signal yard
    rod((0,-17.41,7.28),(0,-18.81,19.93),.266,ash,8,.37)
    box(0,-18.38,15.96,8.12,.38,.19,steel)
    rod((0,-18.81,19.81),(0,2.34,24.1),.025,black,4)
    for s in sides:
        rod((s*4,-20.94,7.28),(0,-18.44,16.6),.042,deck)
        rod((0,-18.2,14.31),(s*3.22,-18.38,15.96),.092,steel)
        for j in range(4):
            rod((s*(1.88+j*.66),-18.38,16),(s*3.71,-17+j*.22,7.28),.024,wood,4)
        for x,y,z in [(3.94,-32,4.68),(4.64,19,4.79)]:
            box(x*s,y,z-.07,.88,1.54,.25,deck)
            for k in sides:
                post(x*s,y+.38*k,z+.18,.18,.46,black)
                post(x*s,y+.38*k,z+.64,.23,.12,shade)
        x=1.4*s
        post(x,25,5.21,.71,1.26,shade)
        post(x,25,6.47,.77,.17,ink)
        rod((x,25,6.26),(2.11*s,30.91,6.55),.126,black)
        for j in range(3):
            circle(3.24*s,-33.78,4.7,.39+j*.116,.103,'d0ab7c')
    box(0,19.73,4.69,4.12,3.3,.78,shade,.39)
    box(0,19.73,5.47,4.33,3.48,.18,steel,.38)
    post(0,35.45,6.82,.064,2.31,pale)


def cadet(x,y,i):
    # Face aft and slightly outboard. Shoulder axis points to the cadet's left.
    def p(a,b,h):
        return x+.8*a+.6*b,y+.6*a-.8*b,4.68+h
    soft_patch(base,x,y,4.698,.51,.49,'2c1e22',walk)
    for s in sides:
        rod(p(s*.12,-.086,.078),p(s*.15,.154,.078),.091,black,7)
        rod(p(s*.12,0,.11),p(s*.098,0,.87),.119,navy,7,.87)
    post(*p(0,0,.81),.218,.19,navy)
    post(*p(0,0,.96),.194,.49,cream,9,1.22)
    post(*p(0,0,1.37),.238,.077,navy)
    rod(p(-.15,.158,1.42),p(0,.215,1.21),.033,navy)
    rod(p(.15,.158,1.42),p(0,.215,1.21),.033,navy)
    oval(*p(0,0,1.58),.143,.14,.191,'c78860',8)
    post(*p(0,0,1.658),.158,.075,navy,9)
    post(*p(0,0,1.733),.17,.105,cream,9,1.17)
    rod(p(.2,0,1.37),p(.277,0,.92),.093,cream,7,.77)
    oval(*p(.277,0,.87),.069,.067,.111,'c78860',6)
    # Right elbow moves outward around the shoulder.
    with moving('Salute '+str(i),p(-.2,0,1.37),'x',-49,12,-.22*i):
        rod(p(-.188,0,1.37),p(-.51,.11,1.22),.09,cream,7)
        rod(p(-.51,.11,1.22),p(-.33,.321,1.407),.084,cream,7,.83)
        rod(p(-.33,.321,1.407),p(-.282,.281,1.528),.051,'c78860',7)


def colours():
    for i in range(2):
        cadet(3.35-i*1.29,-28.02-i*.78,i)
    x,y=3.88,-30.39
    post(x,y,4.68,.31,.32,deck)
    post(x,y,5,.09,5.22,pale,8,.66)
    oval(x,y,10.24,.128,.126,.131,gold,7)
    rod((x,y-.24,10.01),(x,y+.21,10.01),.066,steel)
    for s in sides:
        post(x,y+s*.165,4.94,.021,5.07,'e0c59c')
    with moving('Morning colours',(x,y-.165,6.1),'tz',2.51,12):
        for z in (6.09,7.26):
            post(x,y-.165,z,.051,.123,gold)
        def cloth(i,j):
            return (x+.11*i+.126*sin(i*.86+j*.24)-.126*sin(j*.24),
                    y-.165-i*.209,7.33-j*.306-i*.034+.062*sin(i*.75))
        for i in range(9):
            for j in range(4):
                panel=[cloth(i,j),cloth(i,j+1),cloth(i+1,j+1),cloth(i+1,j)]
                for s in sides:
                    add(panel[::s],cream if j<2 else carmine)


begin('wodnik',72.2)
for build in (hull,school,profile,colours):
    build()
bake(base,1.83)
finish((3.45,-29.66,6.96),smooth)
