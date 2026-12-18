"""1944 Pacific class impressions. Run in Blender with -- OUTPUT_DIR [--review]."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yard import *

navy='364b5f'
blue='586e80'
mist='91a1a8'
rim='b3bdba'
tar='24313b'
paint='d5d5bb'
teak='9f8666'
line='50565a'

def shell(length,beam,draft,z,kind):
    # Fractional half-breadth at sheer and boot, fractional immersed depth.
    stations={
        'cv':[(-1,.31,.11,.1),(-.96,.59,.41,.22),(-.87,.76,.63,.5),(-.71,.89,.81,.83),(-.45,.98,.96,.99),(-.21,1,1,1),(.24,1,1,1),(.48,.963,.91,.94),(.68,.83,.71,.79),(.81,.66,.48,.65),(.91,.42,.234,.48),(.97,.17,.081,.27),(1,.005,.004,.14)],
        'cve':[(-1,.27,.08,.12),(-.96,.61,.36,.19),(-.87,.8,.63,.52),(-.72,.93,.84,.87),(-.53,1,.98,1),(-.22,1,1,1),(.27,1,1,1),(.55,.96,.92,.99),(.73,.81,.675,.89),(.86,.55,.41,.63),(.95,.24,.16,.43),(1,.01,.005,.15)],
        'ao':[(-1,.13,.051,.11),(-.986,.38,.21,.16),(-.94,.62,.41,.32),(-.83,.8,.67,.72),(-.64,.96,.92,.96),(-.46,1,1,1),(-.14,1,1,1),(.22,1,1,1),(.54,1,.99,1),(.71,.91,.856,.94),(.84,.655,.58,.78),(.93,.342,.28,.61),(1,.012,.009,.31)],
        'lst':[(-1,.84,.79,.37),(-.947,.93,.89,.54),(-.81,.99,.98,1),(-.6,1,1,.97),(-.2,1,1,.81),(.25,1,1,.65),(.65,1,1,.52),(.8,.97,.95,.42),(.9,.85,.81,.34),(.96,.56,.53,.26),(1,.06,.04,.16)]
    }[kind]
    prev=None
    for index,(u,g,b,d) in enumerate(stations):
        y=length*.5*u
        rake=max(u,0)**6*length*(.004 if kind=='lst' else .019)
        aft=max(-u,0)**11*length*.038
        h=z+(max(0,u-.8)*6 if kind!='lst' else 0)
        w,m=beam*g*.5,beam*b*.5
        k=draft*d
        flat=.92 if kind=='lst' else .68
        p=[(w,y,h),(w,y,h-.23),(.35*w+.65*m,y-rake*.68,h*.39),
           (m,y-rake,.48),(m*.987,y-rake+aft*.05,-.11),
           (m*.96,y-rake+aft*.48,-k*.66),(m*flat,y-rake+aft*.85,-k*.95),(m*flat*.82,y-rake+aft,-k)]
        p+=[(-a,b,c) for a,b,c in p[::-1]]
        if prev:
            tint=[blue,mist,blue,navy,blue,mist,navy][index%7] if kind!='ao' else blue
            cs=[mist,tint,navy,tar,'a55443',red,'773934']
            join(prev,p,[deck]+cs+['692f30']+cs[::-1])
            for s in sides:
                def point(t,f,offset=.075):
                    a,b,c=V(prev[1]).lerp(V(p[1]),t).lerp(V(prev[2]).lerp(V(p[2]),t),f)
                    return s*(a+offset),b,c
                if kind!='ao':
                    add([point(t,f,.033) for t,f in [(.03,.001),(.67,.999),(.03,.999)]][::s],navy)
                for j in range(max(1,int((y-prev[0][1])/3))):
                    t=(j+.48)/max(1,int((y-prev[0][1])/3))
                    for a,b,c,l in [(.06,.16,ink,.39),(.16,random.uniform(.25,.69),'616669',.14)]:
                        q=l/(y-prev[0][1])
                        add([point(i,f) for i,f in [(t,a),(t,b),(t+q,b),(t+q,a)]][::s],c)
                a=(s*prev[0][0],*prev[0][1:]);b=(s*w,y,h)
                if kind in ('ao','lst'):rail(a,b)
                else:rod(a,b,.12,rim)
        else:add(p[::-1],blue)
        prev=p
    add(p,blue)
    for s in sides:
        x=beam*.19*s
        rod((x,-length*.31,-draft*.54),(x,-length*.438,-draft*.69),.29,red,8)
        for side in sides:
            rod((x,-length*.423,-draft*.672),(x+side*beam*.082,-length*.391,-draft*.22),.194,red)
        post(x,-length*.463,-draft*.45,.26,draft*.48,red)
        for i in range(4):
            a=tau*i/4
            rod((x,-length*.438,-draft*.69),(x+draft*.27*cos(a),-length*.438-.36,-draft*.69+draft*.27*sin(a)),draft*.055,'ab8760',6,.51)
        box(x,-length*.463,-draft*.97,.41,draft*.52,draft*.83,red,.13,dy=.62)

def launch(x,y,z,s,landing=False):
    for d in sides:
        a=(x-s*1.8,y+d*2.7,z-1.46)
        b=(x-s*1.52,y+d*2.7,z+3.25)
        c=(x+s*.24,y+d*2.7,z+3.63)
        rod(a,b,.14,mist);rod(b,c,.12,mist);rod(c,(x,y+d*2.7,z+.25),.046,tar)
    k=.23 if landing else 1.09
    loft([ring(x,y,z,2.15,7.66,k*.85),ring(x,y,z+1.18,2.88,8.84,k)],navy if landing else mist,tar)
    box(x,y,z+1.19,2.37,7.98,.08,blue if landing else teak,k*.93)
    for j in range(-3,4):
        box(x,y+j,z+1.27,2.16 if abs(j)<3 else 1.65,.28,.11,ash)
    if landing:box(x,y+4.34,z+.15,2.63,.24,1.63,mist)
    else:box(x,y-1.68,z+1.34,1.97,3.9,.41,paint,.36)

def cabin(x,y,z,w,l,h,bridge=False):
    box(x,y,z,w,l,h-.25,blue,.65,deck)
    if bridge:
        box(x,y,z+h-1.48,w+.19,l+.19,1.16,glass,.73,dy=.32)
        for i in range(-int(w/2-1),int(w/2)):
            rod((x+i,y+l/2+.1,z+h-1.5),(x+i,y+l/2+.43,z+h-.26),.085,rim)
        for s in sides:
            for i in range(-int(l/2-1),int(l/2)):
                box(x+s*(w/2+.1),y+i,z+h-1.5,.16,.13,1.28,rim,dy=.32)
    box(x,y+.12,z+h-.31,w+1.35,l+1.38,.31,mist,.76,deck)
    if not bridge and l>10:
        for i in range(-1,2):
            box(i*w*.19+x,y-l/2,z+.54,1.39,.28,1.5,navy)
            for j in range(4):
                box(i*w*.19+x,y-l/2-.19,z+.66+j*.35,1.42,.15,.092,mist)
    for s in sides:
        a=x+s*w/2
        for i in range(int((l-1)/2)):
            t=y-l/2+1.45+i*2
            if i%4==1:
                box(a,t,z+.11,.19,.97,2.04,navy)
                box(a+s*.1,t,z+.15,.17,.76,1.89,mist)
            elif not bridge:box(a,t,z+1.57,.19,.61,.44,ink)
        rail((a+s*.53,y-l/2+.4,z+h),(a+s*.53,y+l/2-.4,z+h))
    if not bridge:
        for i in range(-int(w/2-1),int(w/2)):box(x+i,y+l/2,z+1.57,.52,.13,.44,ink)

def signal(x,y,z,h):
    post(x,y,z,.33,h,blue,8,.46)
    for s in sides:
        rod((x+s*1.65,y-1.53,z),(x,y,z+h*.71),.17,mist)
        rod((x,y,z+h*.94),(x+s*4.7,y,z+h*.59),.05,tar)
        for j in range(3):
            a=x+s*(2.2+j*.89)
            rod((a,y,z+h*.59),(x+s*1.9,y+1,z),.042,line,3)
            if s==1:box(a,y-.48,z+h*.59-1.06-j*.48,.07,1,.7,[gold,'b74231',paint][j])
    for f,w in [(.59,9.6),(.8,6.4)]:
        a=z+h*f
        box(x,y,a,w,.39,.18,mist)
        for s in sides:post(x+s*w*.47,y,a,.075,1.34,ash)
    post(x,y,z+h-1,.73,.33,deck)
    post(x,y,z+h,.08,2.6,ink)

def funnel(x,y,z,w,l,h):
    def ellipse(a,b,c):
        return [(x+w*c*cos(i*tau/16)/2,y-b+l*c*sin(i*tau/16)/2,z+a) for i in range(16)]
    loft([ellipse(0,0,1),ellipse(h-1,1,.94)],blue)
    loft([ellipse(h-1,1,.95),ellipse(h,1.12,.96),ellipse(h,1.12,.78),ellipse(h-.8,1,.78)],tar,ink)
    for s in sides:
        rod((x+s*w*.49,y,z),(x+s*w*.46,y-1.12,z+h+.23),.18,mist)
        for j in range(3):box(x+s*w*.47,y-.32,z+h*.22+j*.53,.31,l*.56,.22,tar)

def carrier(big):
    length,b,d,z,h,w,l=(266,28.4,8.7,9.1,17.4,32.9,262) if big else (156.1,19.9,6.3,6.8,13.4,24.4,144)
    shell(length,b,d,z,'cv' if big else 'cve')
    a=b*.42
    box(0,0,z-.37,a*2,l*.73,h-z-1.1,navy,3,deck)
    for s in sides:
        x=s*(w/2+.52)
        for j in range(-5,6):
            y=j*l*.062
            t=l*.062
            box(s*a,y,z,.35,t-.42,h-z-1.22,blue if j%3==0 else tar)
            for i in sides:
                rod((s*a,y+i*t*.46,z),(x,y+i*t*.46,h-1.36),.26,blue,4)
            box(s*(a+.23),y-t*.46,z,.84,.96,h-z-1,steel)
            box(s*(a+1),y,z,2,t,.27,mist,top=deck)
            if j%3==0:launch(s*(a+1.61),y,z+.48,s)
            elif j%3==1:
                for i in range(5):box(s*(a+.23),y,z+.66+i*.74,.24,t*.85,.18,blue)
        box(x,0,h-2.14,1.92,l*.87,.41,blue,.28,deck)
        box(x+s*.86,0,h-1.75,.19,l*.87,.96,mist)
        for j in range(-6,7):
            y=l*j*.063
            if j%3==0:
                box(x+s*.89,y,h-2.36,4.38,6.86,.78,navy,.91,deck)
                for k in range(4):
                    box(x+s*2.77,y+k*1.22-1.83,h-1.55,.56,.94,.71,ash,.17)
            for k in range(4):box(x+s*.96,y+k*.86,h-1.62,.06,.55,.28,tar)
        for sign in sides:
            for j in range(3):
                y=sign*l*(.363+j*.037)
                foot=s*b*(.29-j*.09)
                rod((foot,y,z-.21),(s*(w/2-2.6),y,h-1.04),.35,blue)
                rod((foot,y,z-.21),(foot,y,h-1.04),.38,mist)
                rod((foot,y,z),(foot,y+sign*.035*l,h-1.04),.21,shade)
                box(0,y,h-1.59,w-3,.58,.79,shade)
    box(0,0,h-1.27,w,l,1.27,blue,4,'455462')
    # Stained transverse wood, contrasting lift seams and guide stripes.
    for j in range(int(l)-9):
        y=j-l/2+5
        stripe(-w/2+.18,y,h+.018,w/2-.18,y,.986,random.choice(['485969','455565','435465','475869']))
    for y in [-l*.261,l*.286]:
        box(0,y,h+.021,13,15,.037,tar,.53)
        box(0,y,h+.06,12.46,14.46,.031,'596c78',.51)
    for j in range(int(l/3)-4):
        y=j*3-l/2+6
        for k in [-.46,-.41,-.29,-.21,-.13,-.06,.06,.13,.21,.29,.41,.46]:
            add(ring(k*w,y,h+.116,.18,.19),tar)
    for s in sides:
        stripe(s*w*.34,-l/2+.54,h+.121,s*w*.34,l/2-.54,.29,paint)
        stripe(s*w*.37,-l/2+2,h+.12,s*w*.37,l/2-2,.14,paint)
        for j in range(8):
            y=s*(l*.23+j*l*.022)
            stripe(-w*.43,y,h+.152,w*.43,y,.13,tar)
    for i in range(-int(l*.052),int(l*.052)+1):
        stripe(0,i*7-1.85,h+.135,0,i*7+1.85,.29,paint)
    for s in sides:
        for i,num in enumerate('12' if big else '55'):
            for j,r in enumerate({'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'5':['111','100','111','001','111']}[num]):
                for k,c in enumerate(r):
                    if c=='1':add(ring(s*((i-.5)*5.9+(k-1)*1.42),s*(l/2-7-j*1.94),h+.16,1.422,1.941),paint)
    if big:
        box(-21,1,h-1.16,9.8,18.5,1.16,steel,1.5,shade)
        for y in [-6,8]:rod((-12,y,z),(-24,y,h-1),.34,blue)
        x=15.4
        cabin(x,16,h,6.3,37,4.3)
        cabin(x,25,h+4.3,6.2,16,3.3)
        cabin(x,28,h+7.6,7.3,10,3,True)
        cabin(x,27,h+10.6,5.6,6,2.94,True)
        signal(x,26,h+13.54,13)
        funnel(x,10,h+4.3,6.1,12.3,13)
        signal(x,0,h+4.3,13.5)
        rod((x,26,h+25),(x,0,h+17),.058,tar)
    else:
        x=12.9
        box(x,16,h-2.46,5.2,15,2.46,blue,1,deck)
        cabin(x,16,h,4.4,12,3.1)
        cabin(x,18,h+3.1,5,7,2.97,True)
        signal(x,17,h+6.07,11)
        for s in sides:
            for y in [-24,-17]:
                rod((s*9,y,z+1.69),(s*14.45,y-1,h-.7),1.03,blue,10)
                post(s*14.45,y-1,h-1,1.03,1.58,tar,10)
    for s in sides:
        for y in [-l*.38,-l*.28,l*.29]:
            rod((s*w*.51,y,h-1),(s*w*.71,y-4,h+4),.084,steel)

def derrick(y,z,h,w):
    post(0,y,z,.52,h,ash,8,.54)
    post(0,y,z+h-.6,.81,.46,deck)
    for s in sides:
        a=(0,y,z+h-.91)
        b=(s*w,y-5,z+h*.56)
        rod((0,y,z+1.1),b,.22,mist,6,.67)
        rod(a,b,.059,tar)
        rod(b,(s*w,y-5,z+1),.063,line)
        rod(a,(s*w*.73,y+4,z),.048,tar)
        post(s*1.67,y,z,1,.72,navy)

def tanker():
    z=4.52
    shell(169,22.9,9.6,z,'ao')
    box(0,-57,z,16,26,3.1,blue,2,deck)
    cabin(0,-57,z+3.1,12.3,18,3.28)
    funnel(0,-59,z+6.38,4.6,6.33,8.48)
    cabin(0,14,z,17,14,3.35)
    cabin(0,14,z+3.35,13,12,3.2)
    cabin(0,16,z+6.55,14,7,3.2,True)
    signal(0,16,z+9.75,12)
    for s in sides:
        launch(s*7.83,-55,z+3.52,s)
        launch(s*8.21,14,z+3.48,s)
        for j in range(3):
            x=s*(1.31+j*.7)
            for a,b in [(-44,7),(21,70)]:rod((x,a,z+.58),(x,b,z+.58),.249,[ash,shade,'877463'][j],7)
        for y in [-39,-31,-23,-15,-7,1,26,34,42,50,58,66]:
            x=s*(5.64 if y<58 else 4.34)
            post(x,y,z,1.65,.25,navy,10)
            post(x,y,z+.25,1.06,.55,mist,10)
            post(x,y,z+.8,1.2,.16,ash,10)
            rod((s*1.45,y-2,z+.94),(x,y-2,z+.94),.16,steel)
            post(x,y-2,z,.24,1.47,blue)
            post(x,y-2,z+1.47,.39,.12,'ac633c')
    for a,b in [(-44,7),(21,70)]:
        box(0,(a+b)/2,z+2.45,1.91,b-a,.25,steel,top=teak)
        for s in sides:
            rail((s*.88,a,z+2.7),(s*.88,b,z+2.7))
            for y in range(a,b,5):post(s*.83,y,z,.11,2.56,shade)
    for y,h in [(-37,17),(-6,14),(37,15),(63,18)]:derrick(y,z,h,9)
    for s in sides:
        for y in (-28,-13,32,49):
            x=8.67*s
            box(x,y,z,2.31,3.6,.17,navy)
            for i in sides:
                rod((x-.85,y+i*.79,z+.88),(x+.85,y+i*.79,z+.88),.58,tar,10)
                for j in sides:
                    rod((x+j*.85,y+i*.79,z+.88),(x+j*.97,y+i*.79,z+.88),.71,steel,10)
        for y in (-71,73):
            post(s*2.5,y,z,.86,1.1,blue)
            post(s*2.5,y,z+1.1,.94,.22,mist)
            rod((s*2.5,y,z+.26),(s*.71,y*1.104,z+.96),.18,tar)
    for a,b in [(-37,-6),(37,63)]:
        rod((0,a,z+(17 if a<0 else 15)),(0,b,z+(14 if b<0 else 18)),.058,tar)

def landing_ship():
    z=4.88
    shell(100,15.2,4.3,z,'lst')
    cabin(0,-29,z,10,21,3.04)
    cabin(0,-27,z+3.04,7,11,2.85)
    cabin(0,-24,z+5.89,8.2,5,2.85,True)
    signal(0,-25,z+8.74,9)
    # Stern capstan, cable reels and deck chocks.
    for y in [-44,-40]:
        rod((-1.42,y,z+.97),(1.42,y,z+.97),.67,line,10)
        for x in sides:
            rod((x*1.19,y,z+.97),(x*1.39,y,z+.97),.91,steel,10)
            box(x*1.49,y,z,.18,.89,1.2,blue)
    for s in sides:
        funnel(s*3.53,-35,z+3.04,1.52,2.06,3.1)
        for y in [-12,2]:launch(s*6.68,y,z+1.3,s,True)
        box(s*5.84,26,z,2.73,31,1.21,blue,.61,deck)
        rail((s*5.02,11,z+1.21),(s*5.02,40,z+1.21))
        for i in range(7):
            box(s*5.82,14+i*4,z+1.21,1.42,1.85,.28,ash,.32,blue)
        for y in range(-15,40,3):
            stripe(s*3.48,y,z+.045,s*3.48,y+1.48,.17,paint)
        for x,y in [(7,-42),(6.8,37)]:
            post(s*x,y,z,.23,2.4,mist)
    # Paired blunt doors, coaming and ramp well.
    box(0,27,z,6.42,19,.24,navy,.32)
    for j in range(23):box(0,18.3+j*.78,z+.24,6.06,.69,.08,blue)
    for s in sides:
        a=(s*4.32,48,0)
        b=(s*.09,49.91,0)
        q=[(x,y,h) for (x,y,_),h in [(a,-.26),(b,-.26),(b,6.92),(a,6.92)]]
        add(q[::s],mist)
        for i in range(6):
            rod((a[0],a[1],.53+i*1.22),(b[0],b[1],.53+i*1.22),.123,blue)
        rod((s*.15,49.82,.1),(s*.15,49.82,6.95),.16,tar)
        box(s*4.31,45,z,.41,6.46,2.07,steel)
        post(s*4.31,48,0,.24,7.31,blue)
        for y in [-43,-39,12,16]:
            post(s*3.15,y,z,.72,.9,navy)
            post(s*3.15,y,z+.9,.79,.14,ash)
    derrick(9,z,10,6.4)
    rod((0,9,z+10),(0,-25,z+16),.047,tar)

if __name__=="__main__":
    for key,length,draw in [('essex',266,lambda:carrier(True)),('casablanca',156.1,lambda:carrier(False)),('cimarron',169,tanker),('lst',100,landing_ship)]:
        begin(key,length)
        draw()
        save()
