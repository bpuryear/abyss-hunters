"""Fleet auxiliaries. Stations and pivots in metres, positive Y forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *

paint='9dafb5'
tar='252e32'
ochre='cc9249'
green='475e60'

def plating(key,length,beam,z,draft,stern,shoulder,code):
    begin(key,length)
    l,b=length/2,beam/2
    uk=key in ('olna','rover')
    fast=key=='algol'
    old=None
    for u,w,m in [(-1,stern,stern*.66),(-.98,stern+.09,stern*.77),(-.93,stern+.18,stern*.95),(-.84,.96,.86),(-.69,.997,.98),(-.55,1,1),(-.3,1,1),(-.05,1,1),(.17,1,1),(shoulder,1,.997),(.59,.97,.908),(.71,.875,.765),(.83,.656,.497),(.91,.4,.253),(.965,.196,.097),(1,.016,.009)]:
        y=u*l
        rake=max(u,0)**6*l*.057
        aft=max(0,-u)**16
        h=z+max(0,(u-shoulder)/(1-shoulder))**2*3
        d=draft*(1-aft*.62-max(0,u)**14*.32)
        section=[(w*b,y,h),(w*b,y,h-.29),(m*b,y-rake,.7),(m*b*.993,y-rake,.25),(m*b*.98,y-rake,-.58),(m*b*.954,y-rake+aft*2,-d*.68),(m*b*.804,y-rake+aft*4,-d*.95),(m*b*.46,y-rake+aft*6,-d)]
        q=section+[(-x,Y,Z) for x,Y,Z in reversed(section)]
        if old:
            tones=[ash,'798e99' if fast else ('a2afb1' if uk else '879ba5'),deck,tar,'974534','8d4036','713b38']
            join(old,q,[green if uk else deck]+tones+['673735']+tones[::-1])
            for s in sides:
                rail((s*old[0][0],*old[0][1:]),(s*w*b,y,h))
                def patch(a,c,W,H,color,e=.06):
                    def pt(i,j):
                        x,y,z=V(old[1]).lerp(V(q[1]),i).lerp(V(old[2]).lerp(V(q[2]),i),j)
                        return (s*(x+e),y,z)
                    add([pt(a,c),pt(a,c+H),pt(a+W,c+H),pt(a+W,c)][::s],color)
                for i in range(3):
                    a=random.uniform(.02,.89)
                    patch(a,.046,.036,.062,deck)
                    patch(a,.108,.02,random.uniform(.07,.36),random.choice(['87776b','808888','7e898b']))
                    patch(a+.003,.108,.006,.09,rust,.078)
                if u==.83:
                    for j,ch in enumerate(code):
                        glyph={'A':'010101111101101','1':'010110010010111','2':'111001111100111','3':'111001111001111','6':'111100111101111','9':'111101111001111','8':'111101111101111','7':'111001010010010'}[ch]
                        for n,v in enumerate(glyph):
                            if v=='1':
                                patch(.48+s*((j-len(code)/2)*4+n%3+.75)*.047,.218+n//3*.069,.047,.069,black if uk else white,.18)
                if u==.965:
                    patch(.22,.16,.33,.18,deck,.13)
                    patch(.26,.19,.25,.12,tar,.15)
                    patch(.35,.34,.035,.35,rust,.16)
        else:add(q[::-1],steel)
        old=q
    add(old,steel)
    oval(0,.92*l,-draft*.69,b*.18,l*.07,draft*.29,red,12)
    for s in sides:
        for i in range(3):
            x=s*(1.7+1.8*i)
            post(x,l*.735,z,.5,2.7,shade)
            post(x,l*.735,z+2.66,.69,.23,black)
        rod((s*2,l*.748,z+1.6),(s*b*.31,l*.91,z+2.56),.14,tar)
    post(0,l*.895,z+1,.17,10,pale,6,.47)
    rod((-3,l*.895,z+9),(3,l*.895,z+9),.11,shade)

def tower(y,z,h):
    for s in sides:
        rod((2*s,y+1.5,z),(0,y-1,z+h*.72),.29,steel,6,.6)
        for j in (0,.2,.45):
            foot=V((2*s,y+1.5,z)).lerp(V((0,y-1,z+h*.72)),j/.72)
            rod(foot,(0,y-1,z+h*(j+.18)),.093,shade)
    rod((0,y-1,z),(0,y-1,z+h),.57,ash,8,.18)
    for j,w in [(.55,10),(.76,7),(.94,4)]:
        box(0,y-1,z+h*j,w,.74,.23,pale)
        for s in sides:
            rod((0,y-1,z+h*j-1.5),(s*w*.46,y-1,z+h*j),.094,steel)
            post(s*w*.48,y-1,z+h*j,.085,1,black)
    post(0,y-1,z+h,.11,2.4,tar)

def pilot(y,z,w):
    box(0,y,z,w,7,1.24,paint,1.24)
    box(0,y,z+1.24,w+.14,7.15,1.19,glass,1.24,dy=.39)
    for s in sides:
        for j in range(-2,3):box(s*(w/2+.07),y+j,z+1.24,.17,.14,1.2,pale,dy=.39)
        for i in range(-6,7):box(i*(w-2.4)/12,y+s*3.58,z+1.24,.18,.18,1.21,pale,dy=.39)
        box(s*(w/2+1),y,z,2.5,5,.25,ash,.24,deck)
        box(s*(w/2+1),y+2.4,z,2.5,.25,1.26,paint)
        rail((s*(w/2+2),y-2.3,z+.25),(s*(w/2+2),y+2.3,z+.25))
    box(0,y+.25,z+2.43,w+.76,8,.35,pale,1.32,deck)
    rail((-w*.44,y+3.9,z+2.78),(w*.44,y+3.9,z+2.78))

def crane(name,x,y,z,height,reach,d,side,delay,color,rise=8):
    post(x,y,z,1.69,height,steel,12,.86)
    post(x,y,z+height-.4,1.74,.4,black,12)
    h=z+height
    with moving(name,(x,y,h),'z',-d*side*71,12,delay):
        box(x,y-d,h,3.55,5,3.14,color,.51,deck)
        box(x,y-2.5*d,h+.51,3.8,2.5,2,shade,.26)
        box(x+1.55,y+.46*d,h+1.2,1.54,2,1.42,glass,.28)
        box(x+1.55,y+.46*d,h+2.62,1.72,2.14,.22,pale)
        for s in sides:
            a=x+s*.79
            rod((a,y-2*d,h+3),(a,y,h+8),.24,color)
            rod((a,y+d,h+3),(a,y,h+8),.15,color)
            rod((a,y,h+8),(x+.39*s,y+reach*d,h+2+rise),.073,tar)
            def chord(i,top):
                return (x+s*(.91-i*.46),y+d*reach*i,h+2+i*rise+top*(1.54-i*.86))
            for j in (0,1):rod(chord(0,j),chord(1,j),.153,color)
            for i in range(10):
                rod(chord(i/10,i%2),chord((i+1)/10,1-i%2),.094,color)
                if s==1:
                    p=chord(i/10,1)
                    rod((2*x-p[0],*p[1:]),p,.088,color)
            rod((x+s*.35,y+d*reach,h+2+rise),(x+s*.21,y+d*reach,h+rise-4.8),.076,tar)
        box(x,y+d*reach,h+1.86+rise,1.52,1.28,1.08,ochre,.24)
        box(x,y+d*reach,h+rise-5.53,.97,.76,1,orange,.19)
        post(x,y+d*reach,h+rise-6,.18,.55,tar)

def platform(y,z,w,l,base):
    for s in sides:
        for j in range(-2,3):
            a=y+j*l*.217
            rod((s*w*.34,a,base),(s*w*.46,a,z),.26,steel)
            rod((s*w*.34,a,base),(s*w*.17,a,z),.17,shade)
    box(0,y,z-.6,w,l,.6,ash,1,green)
    circle(0,y,z+.04,w*.34,.24,white)
    for s in sides:
        stripe(s*1.56,y-2.4,z+.05,s*1.56,y+2.4,.47,gold)
        stripe(s*(w/2-.63),y-l*.45,z+.05,s*(w/2-.63),y+l*.45,.19,white)
    stripe(-1.5,y,z+.05,1.5,y,.42,gold)

def oildeck(a,b,z,w):
    for k in range(-2,3):
        x=k*.76
        rod((x,a,z+.75),(x,b,z+.75),.31,ash if k%2 else shade,7)
        for i in range(a+2,b,14):
            rod((x,i,z+.75),(x,i+.35,z+.75),.39,ochre if k==0 else steel,7)
    for i in range(a+4,b-1,11):
        box(0,i,z,4.4,.45,.64,black)
        for s in sides:
            x=w*.58*s
            rod((x,i,z+.7),(x,i,z+1.84),.24,shade)
            rod((x,i,z+1.84),(1.8*s,i,z+1.84),.24,paint)
            post(x,i,z,.86,.72,shade)
            post(x,i,z+.68,.95,.16,pale)
            post(x,i,z+1.82,.36,.21,orange)
            rod((x-s*.97,i,z+.84),(x-s*.97,i,z+1.78),.09,shade)
    box(0,(a+b)/2,z+2.1,2.36,b-a,.22,ash,0,green)
    rail((1,a,z+2.31),(1,b,z+2.31))
    for i in range(a+3,b,8):post(0,i,z+1,.21,1.2,shade)

def rig(name,y,z,w,h,delay):
    box(0,y,z+3.52,w*2+1.9,3.2,.56,steel,.32,deck)
    box(0,y,z+h-3,w*2+.61,.67,.6,shade)
    for s in sides:
        x=s*w
        box(x,y,z,1.2,1.6,h,shade,.19)
        rod((x,y,z+h),(x+s*1.7,y,z+h+2.9),.34,steel,6,.62)
        rod((x,y-5,z),(x,y,z+h-1),.18,steel)
        rod((x,y+5,z),(x,y,z+h-1),.18,steel)
        rod((x,y,z+h),(0,y,z+h-3),.071,tar)
        for k in range(5):box(x,y,z+5+k*2.44,1.38,1.74,.22,pale)
        # Stand the vertical guide clear of the post and its collars.
        for end in (4,h-.28):
            box(x+s*.92,y,z+end-.16,1.05,.55,.32,steel)
        x+=s*1.45
        rod((x,y,z+4),(x,y,z+h),.19,tar)
        with moving(name+(' starboard saddle' if s==1 else ' port saddle'),(x,y,z+6),'tz',h-8,6,delay+s):
            box(x,y,z+5,1.28,1.83,1.62,ochre,.24,shade)
            rod((x+s*.52,y,z+5.9),(x+s*2.8,y,z+5.9),.41,steel,8)
            rod((x+s*2.48,y,z+5.9),(x+s*2.9,y,z+5.9),.57,orange,8)
            rod((x+s*2.9,y,z+5.9),(x+s*2.97,y,z+5.9),.36,black,8)
            def hose(i):
                a=i*pi/12
                return (x+s*(1.87+.73*cos(a)),y+sin(a)*(1.32+.56*cos(a)),z+5.89-(3.21+.17*s)*sin(a))
            for j in range(12):
                rod(hose(j),hose(j+1),.22,tar,7)
                if j in (2,9):rod(hose(j),hose(j+.28),.25,ochre,7)
        x=s*(w-2.24)
        box(x,y-3,z,3.1,3,.66,shade)
        for k in sides:
            box(x+k*1.45,y-3,z+.66,.18,1.43,1.63,steel,t=.74)
        rod((x-1.51,y-3,z+2.15),(x+1.51,y-3,z+2.15),.19,shade,8)
        with moving(name+(' starboard reel' if s==1 else ' port reel'),(x,y-3,z+2.15),'x',-325,6,delay+s):
            rod((x-1,y-3,z+2.15),(x+1,y-3,z+2.15),1.11,tar,14)
            for k in sides:
                rod((x+k,y-3,z+2.15),(x+k*1.17,y-3,z+2.15),1.28,steel,14)
                for j in range(4):
                    axis=(x+k*1.19,y-3,z+2.15)
                    rod(axis,(axis[0],y-3+1.19*cos(j*pi/2),axis[2]+1.19*sin(j*pi/2)),.095,ochre)

def passage(y1,y2,w,z):
    box(0,(y1+y2)/2,z,w,y2-y1,.42,paint,.42,deck)
    for s in sides:
        box(s*w*.411,(y1+y2)/2,z-.53,.34,y2-y1,.54,deck)
        rail((s*w*.49,y1+1,z+.42),(s*w*.49,y2-1,z+.42))
        for i in range(y1+1,y2,5):
            post(s*w*.46,i,z-3.4,.14,3.4,ash)
            rod((s*w*.46,i,z-1.35),(s*w*.39,i,z),.12,shade)

def rover():
    plating('rover',140.6,19.2,5.9,6.5,.71,.43,'A269')
    platform(-52,10,18.6,32,5.9)
    passage(9,40,18.5,9.3)
    # Leave open bays between the casings, with continuous pipes behind the posts.
    for s in sides:
        for y in (13,25,36):
            box(s*5.86,y,5.9,1.56,5.72,3.4,shade,.24,deck)
            for k in range(4):
                box(s*6.65,y,7.47+.27*k,.15,3.56,.16,deck)
        for height,r,color in [(6.74,.21,steel),(7.32,.16,ash)]:
            rod((s*7.1,9.4,height),(s*7.1,39.6,height),r,color,8)
            for i in range(10,40,5):
                rod((s*7.1,i,height),(s*7.1,i+.28,height),r+.07,shade,8)
        for i in range(10,40,5):
            post(s*7.44,i,5.9,.14,3.4,steel)
            rod((s*7.44,i,6.15),(s*7.44,i+4.4,9.2),.12,steel)
    house(-35,-11,5.9,15,6)
    house(-31,-14,11.9,11,5.8)
    pilot(-16,17.7,14.8)
    tower(-21,17.7,13)
    stack(0,-26,17.7,8,5)
    for s in sides:
        boat(7.12*s,-28,11.9)
        rail((s*7,-23,11.9),(s*7,-13,11.9))
    oildeck(-10,38,5.9,9)
    rig('Forward',17,9.72,6.5,15.4,1)
    # Low ventilator casing leaves the aft bridge alone on the skyline.
    box(0,24,9.72,6,5,1.7,steel,.3,green)
    for s in sides:
        for j in range(4):
            box(3*s,24,10.01+j*.31,.18,3.83,.18,deck)
        post(s*1.75,24,11.42,.47,.73,shade)
        post(s*1.75,24,12.09,.66,.22,paint)
    tower(44,6,10)
    crane('Stores crane',6,-6,5.9,5,12,1,1,0,ash)
    finish((8,16,18))

def olna():
    plating('olna',195.1,25.6,6.8,10.2,.63,.48,'A123')
    platform(-80,12.6,21.6,30,6.8)
    house(-65,-42,6.8,20,5.8)
    house(-64,-44,12.6,16,6)
    passage(-65,-42,23,15.4)
    stack(0,-57,18.6,9.6,7.4)
    tower(-46,18.6,10)
    house(22,43,6.8,20,5.8)
    house(26,43,12.6,17,6)
    pilot(40,18.6,20)
    tower(33,18.6,16)
    for s in sides:
        boat(s*9.84,-49,15.82)
        boat(s*10.1,31,12.6)
        post(s*5,62,7, .5,12,paint)
        rod((s*5,62,10),(s*5,50,14),.26,ochre)
        rod((s*5,62,18.8),(s*5,50,14),.066,tar)
    oildeck(-42,22,6.8,12)
    for s in sides:
        box(8.1*s,-10,6.8,1.1,64,3.52,tar)
        box(9.15*s,-10,10.04,6.45,64,.31,shade,0,green)
        rail((12.28*s,-42,10.35),(12.28*s,22,10.35))
        for y in range(-41,22,5):
            post(11.98*s,y,6.8,.13,3.3,steel)
    oildeck(44,72,6.8,11)
    for i,y in enumerate([-30,-10,10]):
        rig(['Aft','Waist','Forward'][i],y,10.35,9.94,15.5,2*i)
        house(y+4,y+8,6.8,5,4)
    finish((11,-10,16))

def spear():
    plating('spear',196.3,25.9,10.3,8,.65,.37,'36')
    house(-34,52,10.3,19.4,6)
    passage(-36,53,24,13.3)
    house(-20,49,16.3,16.5,3.2)
    passage(-24,49,21,19.1)
    house(26,48,19.5,15,3)
    pilot(45,22.5,19)
    tower(36,22.5,14)
    stack(0,8,19.5,9.4,6.9)
    for s in sides:
        for y in (18,30,-11):boat(s*10.48,y,16.3)
        for y in [-69,-53,-39,-21,-4,22]:
            x=s*12.96
            box(x,y,5.6,.21,5.2,3.65,deck)
            for j in range(4):box(x+s*.13,y,5.76+j*.86,.13,4.96,.76,shade)
            box(x+s*.27,y,5.46,.94,5.74,.27,ash)
        crane(('Starboard' if s>0 else 'Port')+' service crane',s*8,-43,10.3,8,22,-1,s,2*s,steel)
        post(s*6,-69,10.3,.47,13,steel)
        rod((s*6,-69,14),(s*6,-83,19),.26,paint)
        rod((s*6,-69,23),(s*6,-83,19),.08,black)
    for y in (-81,-62,-50,62):
        box(0,y,10.29,9,8,1.31,shade,.28,steel)
        for j in range(-3,4):box(j*1.26,y,11.6,.18,8,.15,pale)
    crane('Fore hatch crane',4,57,10.3,5,15,1,1,3,ash)
    finish((17,-53,24))

def algol():
    plating('algol',288.4,32.3,10.8,11,.72,.34,'287')
    house(83,102,10.8,23,5.8)
    house(87,100,16.6,17,3)
    pilot(97,19.6,24)
    tower(91,19.6,12)
    house(-48,-24,10.8,28,6)
    house(-48,-25,16.8,23,11)
    passage(-48,-24,30,22)
    stack(0,-32,27.8,9,7.4)
    tower(-44,27.8,6)
    box(0,14,10.8,32.18,76,5.7,'8196a1',.72,deck)
    for s in sides:
        boat(s*13.23,-36,22.42)
        rail((s*15.94,-23,16.5),(s*15.94,51,16.5))
        label='Starboard' if s>0 else 'Port'
        crane(label+' aft heavy lift',s*5.5,-85,10.8,10,29,1,s,s,steel,3)
        crane(label+' forward heavy lift',s*5.5,52,10.8,9,22 if s>0 else 10,1,s,3+s,shade,16 if s>0 else 21)
        for y in (0,37):
            x=s*16.16
            box(x,y,4,.24,12.8,9.5,deck)
            box(x+s*.14,y,4.2,.17,12.24,8.93,steel)
            for j in range(-4,5):box(x+s*.27,y+j*1.32,4.32,.25,.24,8.66,shade)
        for j in range(7):
            box(s*11.51,-34,23+j*.63,.17,10,.34,deck)
        for j in range(5):
            box(s*14,-44+4*j,12,.22,2,1.39,black)
    for y in [-124,-109,-94,-73,-58,-15,0,15,30,45,64,77]:
        h=16.5 if -22<y<50 else 10.8
        cover=steel if y<0 else shade
        box(0,y,h,18,11,.68,deck,.4,cover)
        for i in range(-5,6):box(i*1.6,y,h+.68,.19,11,.16,ash if y<0 else steel)
        for s in sides:box(s*8.25,y,h+.68,.31,10,.21,shade)
    finish((15,61,33))

if __name__=="__main__":
    rover()
    olna()
    spear()
    algol()
