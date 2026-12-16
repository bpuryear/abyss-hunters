"""F801 Tromp, Netherlands, nominal 1987. Exterior silhouette study.
Interpretive proportions, livery and fictional harbour stores scene. Metres, bow +Y.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

mist='aebdc1'
cloud='ccd4d2'
slate='425968'
sand='dcb680'
umber='8d5b3e'
smooth=[]

def hull():
    last=None
    for y,w,m,h in [
        (-69,4.68,3.44,5),(-68,5.15,4.18,5),(-64,5.68,4.93,5),
        (-58,6.11,5.55,5),(-51,6.48,6.17,5),(-45,6.75,6.52,5),
        (-37,7.03,6.87,5),(-28,7.26,7.2,5),(-18,7.4,7.39,5),
        (-7,7.4,7.39,5),(4,7.4,7.39,5),(14,7.4,7.33,5),
        (24,7.29,7.05,5),(32,7.05,6.56,5),(38,6.69,5.95,5.26),
        (44,6.13,5.11,5.68),(52,4.99,3.69,6.43),(57,3.91,2.68,6.96),
        (62,2.54,1.61,7.53),(66,1.22,.65,8.01),(69,.04,.025,8.39)]:
        a=max(-y/69,0)**10
        b=max(y/69,0)**5
        u=y-4.53*b+.6*a
        d=4.75-3.72*a-1.16*b
        half=[(w,y,h),(w,y,h-.21),(m,u,.63),(.995*m,u,.31),(.98*m,u,-.4),
              (.91*m,u+2*a,-.68*d),(.78*m,u+3*a,-.87*d),(.52*m,u+4*a,-.98*d),
              (.24*m,u+5*a,-d)]
        q=half+[(-x,l,z) for x,l,z in half[::-1]]
        if last:
            colors=[pale,'91a4ad',slate,black,'9e5341',red,'803f34','703831']
            join(last,q,[deck]+colors+['603430']+colors[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                if y<=-45:rod(p,(s*w,y,h),.116,pale,6)
                else:rail(p,(s*w,y,h))
                def mark(points,c,offset=.05):
                    def surface(t,r):
                        x,l,z=V(last[1]).lerp(V(last[2]),r).lerp(V(q[1]).lerp(V(q[2]),r),t)
                        return s*(x+offset),l,z
                    add([surface(*v) for v in points][::s],c)
                for i in range(4):
                    t=.23*i+random.uniform(.02,.17)
                    mark([(t,0),(t,.047),(t+.034,.047),(t+.034,0)],slate)
                    mark([(t,.047),(t+.01,random.uniform(.11,.39)),(t+.021,.047)],'838581')
                if y==62:
                    for r,c in [(.149,slate),(.116,ink)]:
                        mark([(.58+r*cos(i*pi/8),.26-r*.65*sin(i*pi/8)) for i in range(16)],c,.2-r)
                if y==52:
                    loop=[(.19,0),(.81,0),(1,.13),(1,.87),(.81,1),(.19,1),(0,.87),(0,.13),(.19,0)]
                    for k,path in enumerate([[(1,0),(0,0),(0,1),None,(0,.45),(.78,.45)],
                                              loop+[None,(0,.5),(1,.5)],loop,[(.22,.23),(.61,0),(.61,1)]]):
                        for j,(a,b) in enumerate(zip(path,path[1:])):
                            if None in (a,b):continue
                            def xy(t):return V(((k-1.5)*1.79+(t[0]-.5)*1.17,t[1]*2.12))
                            r,v=xy(a),xy(b)
                            e=(v-r).normalized()*.113
                            n=V((-e.y,e.x))
                            mark([(.5+s*x/8,.18+z/5.18) for x,z in [r-e+n,v+e+n,v+e-n,r-e-n]][::s],ink,.091+j*.002)
        else:add(q[::-1],steel)
        last=q
    add(last,ash)

def buoy(x,y,z):
    def pt(i):return x,y+.38*cos(i*pi/8),z+.38*sin(i*pi/8)
    for i in range(16):rod(pt(i),pt(i+1),.09,orange if i%4 else white,5)

def tier(a,b,w,z,h=2.8):
    mid=(a+b)/2
    box(0,mid,z,w,b-a,h-.21,mist,.72)
    box(0,mid,z+h-.21,w+.37,b-a+.37,.21,cloud,.78,slate)
    for s in sides:
        x=s*w/2
        for j in range(int((b-a-1.2)/2.34)):
            y=a+1.84+j*2.34
            if j%5==0:
                box(x,y,z+.13,.21,1.09,2.08,slate)
                box(x+.12*s,y,z+.22,.12,.93,1.91,pale)
                box(x+.19*s,y,z+1.55,.046,.45,.32,ink)
                box(x+.21*s,y+.23,z+1.02,.11,.31,.07,black)
                for k in range(3):box(x+.2*s,y-.41,z+.38+.69*k,.09,.15,.13,steel)
            elif j%5==1 or h>4:
                box(x,y,z+.74,.12,1.95,1.51,slate)
                for k in range(6):box(x+s*.11,y,z+.82+k*.234,.16,1.94,.106,pale)
            else:
                rod((x,y,z+1.74),(x+s*.1,y,z+1.74),.25,shade,10)
                rod((x+s*.1,y,z+1.74),(x+s*.14,y,z+1.74),.18,ink,10)
        rail((x,a+.66,z+h),(x,b-.66,z+h))
        rod((x+s*.24,a+.76,z+.63),(x+s*.24,b-.76,z+.63),.049,steel)
        for i in range(ceil((b-a)/3)):
            y=a+.76+3*i
            if y<b-.72:rod((x,y,z+.63),(x+s*.24,y,z+.63),.046,shade)

def bridge():
    tier(5,32,11,5)
    tier(7,28,9.6,7.8)
    box(0,20,10.6,9.26,12.6,1.27,mist,1.51)
    box(0,20,11.87,9.26,12.6,1.14,'19374a',1.51,t=1.055,dy=.16)
    box(0,20.16,13.01,10.26,13.76,.26,cloud,1.7,deck)
    for i in range(-4,5):
        box(i*.76,26.31,11.87,.109,.139,1.14,pale,dy=.5)
    for s in sides:
        for i in range(8):
            y=17.03+i*1.1
            rod((s*4.64,y,11.87),(s*4.9,y+.29,13.01),.084,pale)
        rod((s*3.9,25.55,11.87),(s*4.11,26.01,13.01),.087,mist)
        box(s*5.47,21.83,10.38,2.99,5.92,.22,pale,.47,slate)
        box(s*6.84,21.84,10.6,.23,5.02,1.22,mist)
        box(s*5.61,24.63,10.6,2.31,.26,1.22,mist)
        box(s*6.84,24.11,11.82,.35,.48,.24,'21785b' if s>0 else 'c63427')
        for y in (19.5,21.83,24.15):rod((s*4.65,y,8.39),(s*6.68,y,10.47),.14,steel)
        buoy(s*7.06,21.39,11.25)
        post(s*4.19,23,13.27,.079,5.18,steel,6,.32)
    box(0,16,13.27,9.18,9.43,3.73,mist,1.98,t=.91)
    post(0,16,17,3.39,.34,slate,28)
    post(0,16,17.34,4.42,.26,pale,28)
    # Porcelain globe with a cool shadow along its lower arc.
    first=len(base.f)
    last=None
    for j in range(21):
        a=-1.08+j*.132
        r=5.56*cos(a) if a>-.4 else 5.14+(a+.4)*1.48
        q=[(r*cos(i*pi/18),16+r*sin(i*pi/18),22.55+5.83*sin(a)) for i in range(36)]
        if last:join(last,q,['adc0c4','b9c9ca','c9d4d3','d6ddda','dfe3dc'][min(j-1,4)])
        last=q
    add(last,white)
    smooth.extend(range(first,len(base.f)))

def skyline():
    tier(-7,5,7.4,5)
    box(0,-1,7.8,6.59,9.84,7.31,mist,1.49,dy=-1.31,t=.83)
    box(0,-2.31,15.11,5.47,8.17,1.48,black,1.24,dy=-.26)
    for s in sides:
        post(s*1.18,-2.57,16.59,1.08,.48,ink,14)
        for j in range(9):
            z=8.49+j*.29
            box(s*(3.3-.077*(z-7.8)),-1.27,z,.14,5.77,.17,shade)
        for j in range(5):
            y=7+j*1.37
            rod((s*4.96,y,8.39),(s*6.54,y,8.39),.52,white,10)
            for x in (5.26,6.11):
                rod((s*x,y,8.39),(s*(x+.11),y,8.39),.54,shade,10)
            box(s*5.67,y,7.59,1.71,.87,.31,steel)
    tier(-44,-23,10.8,5,5.6)
    tier(-35,-24,6.77,10.6)
    box(0,-44,5,7.86,.18,4.97,slate)
    box(0,-44.11,5.03,7.42,.09,3.53,ink)
    for i in range(5):box(0,-44.12,8.57+i*.271,7.41,.09,.228,steel)
    for s in sides:
        box(s*3.87,-44.15,5,.18,.15,4.92,pale)
        buoy(s*5.67,-40.41,6.56)
    for y,h,z in [(5.75,21,10.6),(-28,6,13.4)]:
        def spine(a):return (0,y-.087*a,z+a)
        if y>0:
            box(0,y,7.8,3.51,3.49,20.61,black,.77,dy=-1.54,t=.44)
            for a in (8,14,19):
                post(*spine(a),2.04,.16,ink,12)
        rod(spine(0),spine(h),.61,slate,8,.26)
        for s in sides:
            rod((s*2.93,y+1,z),spine(h*.61),.19,steel,6,.46)
            rod((s*3,y+1,z),spine(h),.026,ink,4)
        for k,w in [(.42,4.9),(.67,6.11),(.91,2.87)]:
            t=k*h
            x,u,v=spine(t)
            box(0,u,v,w*2,.51,.18,steel)
            for s in sides:
                rod(spine(t-1.63),(s*w,u,v),.087,slate)
                post(s*w,u,v,.061,1.56,pale)
                for j in range(3):rod((s*(w-j*.52),u,v),(s*(3-j*.39),y,z),.023,deck,3)
        post(*spine(h),.091,2.58,steel,5,.39)
    post(0,-66,5,.115,6.61,steel,6,.58)
    with moving('Dutch ensign',(0,-66,11.45),'z',24,3):
        def pt(i,j):
            return .11+.17*sin(i*.44),-66-.131*i,11.45-.74*j-.024*i+.091*sin(.48*i)
        for i in range(22):
            for j,c in enumerate(('b72935',white,'234580')):
                p=[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)]
                add(p,c)
                add(p[::-1],c)

def cargo():
    # A single travelling assembly keeps the four sling ends on their cleats.
    x,y=3.41,-15
    post(x,y,5,1.19,.36,shade,16)
    post(x,y,5.36,.84,2.62,mist,16,.69)
    post(x,y,7.98,.82,.26,black,16)
    # Bolt circle and an anti-slip tread around the crane pedestal.
    for j in range(12):
        a=j*pi/6
        post(x+cos(a),y+sin(a),5.36,.079,.081,black,6)
    for j in range(9):
        box(x-1.21,y+.52,5.4+j*.29,.13,.51,.055,sand)
    for i in (-1,1):
        post(x-1.21,y+.52+i*.243,5.02,.048,3.42,steel,6)
        rod((x-1.21,y+.52+i*.243,6.91),(x-.43,y+.52+i*.243,6.91),.049,steel,5)
    with moving('Stores crane and drum pallet',(x,y,8.24),'z',-93,12):
        post(x,y,8.24,.86,.37,orange,16)
        box(x,y-.72,8.61,1.48,2.53,1.37,mist,.24)
        for j in range(5):box(x,y-2,8.75+j*.22,1.01,.08,.12,slate)
        for s in sides:
            u=x+.51*s
            rod((u,y,9.2),(u,y+5,12.34),.251,gold,6,.49)
            rod((u,y,9.2),(u,y-.29,12.9),.15,steel)
            rod((u,y-.29,12.9),(u,y+5,12.34),.051,ink)
            rod((u,y-.29,12.9),(u,y-1.59,9.97),.085,shade)
            for j in range(5):
                rod((u,y+j,9.2+j*.628),(2*x-u,y+j+1,9.828+j*.628),.078,sand)
        for s in sides:
            # Duplex sheaves, hoist drum, dark hoses and inspection covers.
            u=x+s*.54
            rod((u-.15,y+5,12.34),(u+.15,y+5,12.34),.325,slate,12)
            rod((u-.18,y+5,12.34),(u+.18,y+5,12.34),.167,gold,10)
            box(x+s*.74,y-.92,8.91,.06,1.34,.8,shade)
            box(x+s*.78,y-.92,8.95,.043,1.21,.7,steel)
            for j in range(4):box(x+s*.81,y-.89,9.13+.105*j,.025,.84,.045,ink)
            rod((x+s*.59,y+.24,9.6),(x+s*.59,y+3.45,11.64),.048,black,6)
        rod((x-.55,y-1.12,10.5),(x+.55,y-1.12,10.5),.43,ink,12)
        for j in range(9):
            u=x-.52+.12*j
            rod((u,y-1.12,10.5),(u+.076,y-1.12,10.5),.443,slate,10)
        y+=5
        rod((x-.69,y,12.34),(x+.69,y,12.34),.24,black,10)
        for s in sides:post(x+s*.14,y,9.31,.065,3.03,black,6)
        box(x,y,9.12,.51,.37,.62,orange,.08)
        for s in sides:
            for a in sides:
                rod((x+.15*s,y+.11*a,9.16),(x+1.07*s,y+1.07*a,6.74),.042,sand,5)
            box(x+s*.89,y,6.49,.19,2.26,.21,umber)
        for i in range(9):box(x,y-1+i*.25,6.7,2.26,.221,.087,sand if i%2 else 'bf8959')
        for s in sides:
            for a in sides:
                u,v=x+s*.42,y+a*.42
                c=orange if a==s else '296975'
                post(u,v,6.787,.39,1.15,c,16)
                for z in (6.81,7.18,7.55,7.91):post(u,v,z,.404,.046,white if z==7.55 else slate,16)
                post(u,v,7.956,.354,.018,c,16)
                post(u+.21,v,7.974,.066,.04,black)
                box(u+s*.379,v,7.26,.018,.196,.176,white)
                box(u+s*.397,v,7.33,.024,.133,.028,slate)
                # Bind the load to the pallet with webbing across the lids.
                box(u,v+a*.401,6.69,.105,.029,1.32,'b58247')
                box(u,v,7.99,.077,.83,.031,'977755')
                box(u,v+a*.426,7.07,.147,.04,.151,shade)
        bake(base,radius=1.6,samples=16)
    circle(x,-10,5.024,1.61,.13,gold)
    for s in sides:stripe(x+s*2,-12,5.03,x+s*2,-8,.091,white)

def transom():
    # Painted recesses follow the transom rake.
    def panel(x,z,w,h,c,d):
        def pt(u,v):return u,-69+(4.79-v)*.6/4.16-d,v
        add([pt(x-w/2,z),pt(x+w/2,z),pt(x+w/2,z+h),pt(x-w/2,z+h)],c)
    for x,w in [(-2.71,2.32),(0,1.51),(2.71,2.32)]:
        panel(x,2.55,w+.18,2.02,shade,.16)
        panel(x,2.66,w,1.8,ink,.19)
        box(x,-68.76,2.53,w+.21,.48,.12,pale)
        rail((x-w/2,-68.97,2.65),(x+w/2,-68.97,2.65))
    for i,ch in enumerate('F801'):
        x=(i-1.5)*1.17
        def bar(t,h,w,l):panel(x+t,h,w,l,white,.21)
        if ch!='1':
            bar(0,2.27,.79,.13)
            bar(-.33,1.16,.13,1.15)
        if ch in '80':
            bar(0,1.13,.79,.13)
            bar(.33,1.16,.13,1.15)
        if ch in 'F8':bar(0,1.71,.72,.13)
        if ch=='1':
            bar(0,1.13,.14,1.27)
            bar(-.09,2.22,.23,.13)
    for s in sides:
        for y,z in [(10,5)]:
            x=s*6.25
            box(s*6,13.84,7.59,1.65,1.63,.21,mist,top=deck)
            for k in range(13):
                box(x,y+k*.259,z+.18+k*.21,.91,.28,.13,pale)
            for a in sides:
                u=x+.42*a
                for h in (.19,1.03):rod((u,y,z+h),(u,y+3.11,z+h+2.52),.052,steel)
                for k in (0,6,12):post(u,y+k*.259,z+.18+k*.21,.043,.88,mist)
        for i in range(4):
            x=s*5.9
            y=-31+i*1.51
            box(x,y,10.33,1.63,1.09,.27,steel)
            rod((x-.76,y,11.14),(x+.76,y,11.14),.54,white,12)
            for a in sides:
                u=x+a*.47
                rod((u,y,11.14),(u+.1,y,11.14),.56,slate,12)
        buoy(s*6.03,2.84,6.4)
        box(s*5.59,2.84,5,.62,1.07,1.94,mist)
        post(s*2.09,57,6.73,.57,.52,steel,12)
        for j in range(4):circle(s*2.09,57,7.26,.19+j*.088,.077,sand)

def deckwork():
    circle(0,-56,5.018,4.45,.24,white)
    circle(0,-56,5.021,2.71,.14,gold)
    stripe(0,-44.45,5.023,0,-68.56,.16,white)
    for s in sides:
        stripe(s*5.31,-45,5.02,s*5.31,-64,.15,white)
        stripe(s*1.22,-54,5.023,s*1.22,-58,.39,white)
        for i in range(9):
            for x in (2,4):post(x*s,-47-2.1*i,5,.104,.032,shade,6)
        for x,y,z in [(3.32,-66,5),(5.71,-21,5),(4.77,39,5.33),(3.64,51,6.34),(1.45,62,7.53)]:
            box(s*x,y,z-.18,.89,1.77,.36,slate)
            for a in sides:
                post(s*x,y+.44*a,z+.18,.21,.53,black)
                post(s*x,y+.44*a,z+.71,.26,.09,steel)
        for i in range(6):
            x=s*(.46+i*.91)
            y=48.03-.41*i
            box(x,y,5.72,.94,.22,1.65,mist)
            rod((x,y,7.29),(x,y-1.41,5.79),.081,steel)
    for y in (-19,-16,-13,-10):
        box(-3.84,y,5,3.37,2.49,.93,steel,.28)
        box(-3.84,y,5.93,3.51,2.65,.18,mist,.31,deck)
        for j in range(6):box(-3.84,y-.95+.38*j,6.11,3.07,.22,.09,ash)
    stripe(-1.22,-56,5.031,1.22,-56,.39,white)
    for y,z in [(39,5.1),(34,4.98),(56,6.63)]:
        box(0,y,z,4.31,4.5,1.41,mist,.59,t=.86)
        box(0,y,z+1.41,3.94,4.1,.19,pale,.58,deck)
        for j in range(8):box(0,y-1.45+j*.41,z+1.6,3.24,.18,.092,steel)
    post(0,65,7.8,.092,5.2,steel,6,.43)

if __name__=='__main__':
    begin('tromp',138)
    hull()
    bridge()
    skyline()
    cargo()
    deckwork()
    transom()
    bake(base)
    finish((6,-12,8),smooth)
    print([(o.name,len(o.data.loop_triangles)) for o in bpy.context.scene.objects if o.type=='MESH'])
