"""Rubis S601. An imagined harbour greeting, 1987. +Y bow, Z up, metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('rubis',72.1)
smooth=[]
tar,coal,paint,edge,zinc='111923','202936','303b47','50606a','98a4aa'
bone,copper='e6e1cd','ac7c52'
D=2.18
Z=-2.12

def fair(rows, shade_at):
    """Share vertices for continuous normals across paint boundaries."""
    start=len(base.v)
    n=len(rows[0])
    for j,row in enumerate(rows):
        base.v.extend(row)
        if j:
            for i in range(n):
                a=start+(j-1)*n+i
                b=start+(j-1)*n+(i+1)%n
                smooth.append(len(base.f))
                base.f.append((a,b,b+n,a+n))
                c=shade_at(i,j)
                base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)
    add(rows[0][::-1],coal)
    add(rows[-1],paint)


def body():
    frames=[(-34.5,.42),(-34,.47),(-33,.61),(-32,.83),(-30,1.28),
            (-28,1.76),(-26,2.21),(-24,2.64),(-22,3.02),(-20,3.32),
            (-18,3.54),(-16,3.68),(-14,3.76),(-12,3.793)]
    frames+=[(y,3.8) for y in range(-10,22)]
    frames+=[(23,3.79),(25,3.75),(27,3.67),(29,3.55),(31,3.39),
             (32,3.27),(33,3.09),(34,2.86),(34.7,2.58),(35.2,2.24),
             (35.55,1.85),(35.81,1.37),(35.99,.77),(36.05,.13)]
    rows=[]
    for y,r in frames:
        a=acos(2.32/max(r,2.75))
        b=acos(1.94/max(r,2.75))
        half=[(r*sin(t),y,Z+r*cos(t)) for t in
              [i*a/10 for i in range(10)]+[a,a+.046]+[b+i*(pi-b)/24 for i in range(25)]]
        rows.append(half+[(-x,y,z) for x,y,z in half[-2:0:-1]])
    def coat(i,j):
        k=min(i,71-i)
        if frames[j][1]<2.75:return coal
        if k<10:return random.choice(['303b47','313b46','303a46'])
        if k==10:return '455758'
        if k==11:return tar
        return ['253039','212934','1b232d'][min(2,(k-12)//8)]
    fair(rows,coat)
    for s in sides:
        for j in [9,47]:
            for k in range(5,10):
                def tick(t,u):
                    def p(row):return V(row[k]).lerp(V(row[k+1]),u)
                    x,y,z=p(rows[j]).lerp(p(rows[j+1]),t)
                    return (s*(x+.015),y,z+.012)
                add([tick(.42,.1),tick(.42,.33),tick(.53,.33),tick(.53,.1)][::s],bone)

    # Raised flat promenade, chamfered shoulders and grouped dark recesses.
    prev=None
    for y,w,h in [(-27,.12,-.51),(-24,.62,.72),(-20,1.16,1.58),(-16,1.41,2),
                  (-12,1.5,D)]+[(y,1.5,D) for y in range(-10,25,2)]+[
                  (27,1.48,2.13),(30,1.42,2.01),(32,1.32,1.84),
                  (34,1.08,1.47),(35,.79,1.06),(35.53,.44,.47),(35.86,.06,-.65)]:
        a=[(.85*w,y,h),(.953*w,y,h-.044),(w,y,h-.15),(w,y,h-.49),(.95*w,y,h-1.37)]
        row=a+[(-x,y,z) for x,y,z in reversed(a)]
        if prev:
            cs=[edge,paint,coal,paint]
            join(prev,row,[paint]+cs+[coal]+cs[::-1])
            x0,y0,z0=prev[2]
            if -16<y<=32:
                for s in sides:
                    count=round((y-y0)/.39)
                    for i in range(count-1):
                        def patch(u,d,c,b,length):
                            def p(t,v):
                                t=(i+t)/count
                                return (s*(x0+(w-x0)*t+d),y0+(y-y0)*t,z0+(h-.15-z0)*t-v)
                            add([p(.17,b),p(.17,b+length),p(u,b+length),p(u,b)][::s],c)
                        patch(.92,.008,edge,.077,.165)
                        patch(.88,.015,tar,.07,.139)
                        if random.random()<.4:patch(.29,.009,'574e4a',.22,random.uniform(.07,.116))
            if -12<y<=24:
                for s in sides:
                    stripe(s*1.14,y0,D+.009,s*1.14,y,.035,'acafa5')
                    for j in range(4):
                        x=s*(.15+.273*j)
                        stripe(x,y0+.019,D+.006,x,y-.019,.251,random.choice(['38434c','36424a','34404a']))
                    post(s*1.205,y-.21,D,.029,.021,zinc,6)
        else:add(row[::-1],coal)
        prev=row
    add(row,coal)


def fins():
    rod((0,-34.42,Z),(0,-36.05,Z),.43,'836244',18,.26)
    for i in range(6):
        t=i*pi/3
        def blade(r,d,w):
            return [(r*cos(t)-(d+w*cos(a))*sin(t),-35.04+.13*sin(a)+.39*w*cos(a),
                     Z+r*sin(t)+(d+w*cos(a))*cos(t)) for a in [j*tau/14 for j in range(14)]]
        loft([blade(*r) for r in [(.2,0,.16),(.87,.12,.38),(1.32,.37,.42),(1.55,.63,.29),(1.61,.75,.09)]],copper)
    for i in range(4):
        t=i*pi/2
        h=[3.71,4.12,3.71,3.4][i]
        def fin(r,y,l,w):
            return [(r*cos(t)-w*sin(t)*cos(a),y+l*sin(a),Z+r*sin(t)+w*cos(t)*cos(a))
                    for a in [-j*tau/24 for j in range(24)]]
        fair([fin(.46,-30,2.64,.31),fin(h-.16,-31.05,1.49,.18),fin(h,-31.05,1.4,.12)],lambda i,j:paint if j==1 else edge)
    for s in sides:
        def wing(r,l,w):
            return [(s*r,9.53+l*cos(a),5.51+w*sin(a)) for a in [s*j*tau/24 for j in range(24)]]
        fair([wing(.79,1.55,.191),wing(3.57,1.08,.092),wing(3.66,1,.062)],lambda i,j:paint if j==1 else edge)


def sail():
    def section(z,a,b,w):
        return [(w*cos(i*pi/18),b+w*sin(i*pi/18),z) for i in range(19)]+[
                (-w*cos(i*pi/18),a-w*.49*sin(i*pi/18),z) for i in range(19)]
    rows=[section(*r) for r in [(2.06,2.1,10.15,1.27),(2.36,2.27,10.08,1.17),
        (2.72,2.49,10.03,1.095),(3.65,2.8,10,1.075),(5.2,3.16,10,1.06),
        (7.84,3.71,10,1.06),(8.14,3.8,9.99,1.05),(8.28,3.88,9.95,1),(8.34,3.94,9.91,.9)]]
    fair(rows,lambda i,j:['',coal,'27313a','283440','2b3640',paint,coal,paint,edge][j])
    glyph={'S':'473818070504344341301001','6':'473818070110304143341404','0':'103041473818070110','1':'062820 0040'}
    for s in sides:
        for j,ch in enumerate('S601'):
            for part in glyph[ch].split():
                pts=[(s*1.071,6.31+s*(j*6+int(a)-11)*.113,6.27+int(b)*.113)
                     for a,b in zip(part[::2],part[1::2])]
                for a,b in zip(pts,pts[1:]):rod(a,b,.064,bone,6)
        for i in range(12):
            z=3.91+i*.318
            rod((s*1.14,4.12,z),(s*1.14,4.51,z),.028,zinc)
            for y in (4.12,4.51):rod((s*1.04,y,z),(s*1.15,y,z),.022,edge)
        for z in (3.98,7.81):
            rod((s*1.11,4.02,z),(s*1.11,9.91,z),.024,edge)
            for i in range(11):
                y=4.02+i*.589
                rod((s*1.05,y,z),(s*1.13,y,z),.029,zinc)
                h=random.uniform(.09,.61)
                box(s*(1.062 if z>7 else 1.076),y,z-h,.01,.04,h,'42454a')
    for w,h,c in [(1.45,8.34,edge),(1.26,8.4,tar)]:
        box(0,9.25,h,w,1.97,.06,c,.46)
    for x,y,r,h in [(0,7.41,.17,3.61),(.31,6.3,.12,1.27),(-.31,5.84,.141,2.15),(0,4.97,.21,.63)]:
        post(x,y,8.33,r*1.5,.21,edge,12)
        post(x,y,8.54,r,h,coal,14,.73)
        post(x,y,8.54+h,r*.78,.18,zinc,12)
        post(x,y,8.72+h,r*.8,.106,tar,12)
    post(0,4,8.33,.036,2.12,zinc)
    with moving('Tricolore',(0,4,10.41),'z',34,3,.2):
        def pt(i,j):
            u=i/18
            return (u*(-.51+.275*sin(i*.77+j*.24)),3.97-1.99*u,10.41-.32*j-.19*u+.13*u*cos(i*.6+j*.27))
        for i in range(18):
            for j in range(4):
                for s in sides:add([pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)][::s],['214681',bone,'cb3934'][i//6])


def promenade():
    for y in (-10,-1,13.2,21):
        circle(0,y,D+.012,.61,.035,'ad8349')
        post(0,y,D+.008,.556,.034,tar,32)
        post(0,y,D+.042,.51,.047,edge,32)
        post(0,y,D+.089,.448,.022,paint,32)
        for i in range(12):
            a=i*tau/12
            post(.393*cos(a),y+.393*sin(a),D+.111,.027,.025,zinc,6)
        for s in sides:
            post(0,y+s*.14,D+.11,.029,.071,edge)
        rod((0,y-.18,D+.182),(0,y+.18,D+.182),.023,zinc)
    for y in (-7,19.3):
        for s in sides:
            x=.81*s
            box(x,y,D+.01,.44,.82,.082,tar,.06,edge)
            for t in sides:
                post(x,y+t*.202,D+.092,.128,.238,coal,12,.77)
                post(x,y+t*.202,D+.33,.144,.039,paint,12)
    # Scraped paint along the edges of the promenade.
    for i in range(460):
        x=random.choice(sides)*random.uniform(.38,1.25)
        y=random.uniform(-11.9,23.65)
        stripe(x,y,D+.014,x+random.uniform(-.033,.033),y+random.uniform(.026,.32),
               random.uniform(.005,.021),random.choice(['525c64','27313b','635543','414f57']))
    for y in (15,17):
        stripe(-1.06,y,D+.023,1.062,y,.042,'dab369')
    # A short rail with a life ring slung over it, opposite the sailor.
    for y in (13.65,15.62,17.6):
        post(-1.04,y,D+.01,.077,.12,coal)
        post(-1.04,y,D+.13,.038,.718,zinc)
    for z in (.39,.84):
        rod((-1.04,13.65,D+z),(-1.04,17.6,D+z),.025,zinc,8)
    for y in (14.04,14.55):
        rod((-1.04,y,D+.84),(-.892,y,D+.84),.037,coal)
        post(-.892,y,D+.68,.03,.16,coal)
    def buoy(t):
        return [(-.894+.079*cos(q),14.295+(.349+.079*sin(q))*cos(t),
                 D+.485+(.349+.079*sin(q))*sin(t)) for q in [j*tau/12 for j in range(12)]]
    for j in range(48):
        join(buoy(j*tau/48),buoy((j+1)*tau/48),bone if j%12 in (4,5,6) else 'ed5126')
    # A slatted wood crate and two lengths of coiled rope.
    add(ring(-.384,17.48,D+.021,.896,.668,.085),'293339')
    add(ring(-.384,17.48,D+.026,.834,.621,.045),'18222b')
    box(-.384,17.48,D+.013,.72,.52,.263,'664830',.021)
    for s in sides:
        for i in range(3):
            z=D+.041+.102*i
            box(-.384+s*.374,17.48,z,.035,.555,.088,'b18a5a')
            box(-.384,17.48+s*.269,z,.72,.034,.088,'97724a')
        for t in sides:
            box(-.384+s*.32,17.48+t*.222,D+.02,.065,.055,.361,'bf9c72')
    for i in range(2):
        for j in range(3):
            r=.057+.038*j
            loop=[]
            for k in range(25):
                t=tau*k/24
                loop.append([(-.54+.32*i+(r+.022*cos(q))*cos(t),17.48+(r+.022*cos(q))*sin(t),
                              D+.30+.022*sin(q)) for q in [-n*tau/6 for n in range(6)]])
            fair(loop,lambda n,k:('487870','679a90','478578')[(n+k)%3])


def greeting():
    ochre,coat,skin='cd4922','ef6627','c58761'
    X,Y=.58,16
    def p(x,y,z):return (X+x,Y+y,D+z)
    for s in sides:
        y=-.214 if s<0 else .153
        for w,l,z,color in [(.497,.31,.018,'29343c'),(.419,.244,.023,'202b33'),(.37,.19,.028,tar)]:
            add(ring(*p(.059,y,z),w,l,.078),color)
        box(*p(.06,y,.004),.326,.17,.049,'101721',.046)
        box(*p(.06,y,.05),.32,.164,.079,tar,.046)
        box(*p(.004,y,.114),.21,.187,.054,coal,.041)
        for i in range(3):
            rod(p(.13-i*.012,y-.051,.129+i*.009),p(.13-i*.012,y+.051,.129+i*.009),.008,edge)
        rod(p(0,y,.091),p(.089 if s<0 else .029,y,.5),.097,ochre,10,1.1)
        rod(p(.089 if s<0 else .029,y,.46),p(0,s*.106,.91),.111,coat,10,1.08)
        rod(p(.015,y,.214),p(.021,y,.27),.104,bone,10)
    box(*p(0,0,.82),.29,.418,.574,ochre,.086)
    box(*p(0,0,.948),.31,.426,.078,coal,.08)
    box(*p(.15,0,.96),.027,.087,.057,zinc)
    for s in sides:
        box(*p(.129,s*.096,1.16),.057,.133,.235,coat,.021)
        box(*p(.16,s*.096,1.28),.012,.116,.046,bone)
        with moving('Wave' if s<0 else 'Outstretched sleeve',p(0,s*.2,1.34),'x',s*(55 if s<0 else 23),2 if s<0 else 4,.37):
            a=p(0,s*.215,1.34)
            b=p(.084,s*(.51 if s<0 else .365),1.214 if s<0 else 1.046)
            c=p(.228,s*(.697 if s<0 else .561),1.491 if s<0 else .899)
            oval(*a,.104,.101,.111,coat)
            rod(a,b,.101,coat,10,.83)
            oval(*b,.088,.088,.09,ochre)
            rod(b,c,.086,coat,10,.71)
            rod(V(b).lerp(V(c),.53),V(b).lerp(V(c),.74),.078,bone,10,.94)
            oval(*c,.068,.111,.064,coal)
            oval(*(V(c)+V((.049,-s*.046,.033))),.028,.056,.039,tar,8)
    box(*p(.147,0,1.029),.01,.021,.364,'772e1e')
    box(*p(.154,0,1.315),.018,.023,.044,zinc)
    for i,color in enumerate(('1e3b69',bone,'c32f28')):
        box(*p(.162,-.14+i*.034,1.199),.013,.034,.055,color)
    box(*p(.162,.096,1.218),.013,.113,.039,'553932')
    for i in range(4):
        box(*p(.17,.063+i*.022,1.225),.004,.013,.02,bone)
    post(X,Y,D+1.37,.117,.123,coal,12)
    with moving('Looking along the quay',p(0,0,1.46),'z',-56,6,.37):
        oval(*p(0,0,1.576),.124,.116,.156,skin,14)
        oval(*p(.118,0,1.574),.034,.026,.038,skin,8)
        box(*p(.088,0,1.59),.081,.21,.047,tar,.032)
        oval(*p(0,0,1.683),.144,.141,.115,bone,14)
        for s in sides:
            oval(*p(0,s*.112,1.582),.029,.023,.044,skin,8)
            rod(p(.104,s*.09,1.613),p(-.042,s*.112,1.622),.013,tar)
        box(*p(.137,0,1.697),.013,.062,.046,'2b4054')
        post(X,Y,D+1.657,.169,.027,bone,16)

body()
fins()
sail()
promenade()
greeting()
finish((.5,16,3.15),smooth)
