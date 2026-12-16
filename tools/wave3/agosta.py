"""Agosta S620. Painted harbour study, French service, 1987.
Estimated contours and fittings. The shore party's equipment is imagined.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

begin('agosta',67.6)
smooth=[]
pitch='101b24'
wet='1c2a33'
blue='293946'
slate='374953'
rim='54666c'
zinc='839597'
bone='dbd8c5'
brass='b18a53'
D=1.98


def fair(rows,color):
    n=len(rows[0])
    add(rows[0][::-1],wet)
    add(rows[-1],slate)
    for j,row in enumerate(rows):
        start=len(base.v)
        base.v.extend(row)
        if j:
            for i in range(n):
                a,b=start+i,start+(i+1)%n
                smooth.append(len(base.f))
                base.f.append((a-n,b-n,b,a))
                c=color(min(i,n-i-1),j)
                base.colors.extend(([int(c[k:k+2],16)/255 for k in (0,2,4)]+[1])*4)


def shell():
    # Full shoulders drawn in gradually to a rounded prow.
    frames=[(-32.6,.31),(-32,.45),(-31,.61),(-30,.79),(-29,.99),(-28,1.19),
            (-26,1.61),(-24,2.03),(-22,2.41),(-20,2.74),(-18,3.01),(-16,3.2),
            (-14,3.32),(-12,3.38)]+[(y,3.4) for y in range(-10,19,2)]+[
            (20,3.39),(22,3.35),(24,3.27),(26,3.14),(28,2.97),(29,2.84),
            (30,2.67),(31,2.43),(32,2.1),(32.6,1.8),(33,1.49),(33.35,1.13),
            (33.58,.795),(33.74,.42),(33.8,.05)]
    rows=[]
    for y,r in frames:
        z=-2+.48*max(0,(y-20)/13.8)**2
        a=acos(min(.992,(.14-z)/r))
        b=max(a+.07,acos(min(1,(-.19-z)/r)))
        angles=[u+(v-u)*i/m for u,v,m in ((0,a,12),(a,b,3),(b,pi,25)) for i in range(m)]+[pi]
        half=[(r*sin(t),y,z+r*cos(t)) for t in angles]
        rows.append(half+[(-x,u,h) for x,u,h in half[-2:0:-1]])
    def paint(k,j):
        if frames[j][1]<2:return wet
        if k<12:return random.choice(['31434e','30414c','30424d'])
        if k==12:return '52605e'
        if k<15:return '1b272d'
        return ['2a373e','253039','202c36','1d2830'][min((k-15)//6,3)]
    fair(rows,paint)
    for s in sides:
        for j in (10,33):
            for k in range(5,13):
                def pt(u,v):
                    def at(row):return V(row[k]).lerp(V(row[k+1]),v)
                    x,y,z=at(rows[j]).lerp(at(rows[j+1]),u)
                    return (s*(x+.012),y,z+.013)
                t=.41 if k%2 else .46
                add([pt(t,.16),pt(t,.39),pt(.56,.39),pt(.56,.16)][::s],bone)


def casing():
    path=[(-27,.09,-.67),(-25,.56,.02),(-23,.96,.68),(-21,1.26,1.24),
          (-19,1.42,1.63),(-17,1.51,1.86),(-15,1.54,1.96)]
    path.extend((y,1.55,D) for y in range(-13,24,2))
    path.extend([(25,1.51,1.95),(27,1.42,1.84),(29,1.26,1.64),(31,.95,1.26),
                 (32.2,.67,.78),(33,.31,.08),(33.46,.08,-.67)])
    prev=None
    for y,w,h in path:
        a=[(.79*w,y,h),(.921*w,y,h-.06),(.98*w,y,h-.17),(w,y,h-.32),
           (w,y,h-.68),(.96*w,y,h-1.01),(.68*w,y,h-1.36)]
        row=a+[(-x,u,z) for x,u,z in reversed(a)]
        if prev:
            colors=[rim,slate,blue,blue,wet,wet]
            join(prev,row,[slate]+colors+[pitch]+colors[::-1])
            x0,y0,h0=prev[3]
            for s in sides:
                if -21<=y<=31:
                    for i in range(4):
                        def patch(t,z,l,d,c,off):
                            def p(a,b):
                                return (s*(x0+(w-x0)*a+off),y0+(y-y0)*a,h0+(h-.32-h0)*a-b)
                            add([p(t,z),p(t,z+d),p(t+l,z+d),p(t+l,z)][::s],c)
                        t=(i+.15)/4
                        patch(t,.092,.17,.181,rim,.005)
                        patch(t+.004,.084,.162,.165,pitch,.011)
                        if random.random()<.42:patch(t,.26,.023,.085,'675749',.009)
                if -13<y<=23:
                    for i in range(6):
                        x=s*(.084+i*.174)
                        stripe(x,y0+.022,D+.007,x,y-.022,.157,random.choice(['40525a','3b4f57','3c5058']))
                    stripe(s*1.12,y0+.024,D+.01,s*1.12,y-.024,.04,zinc)
        else:add(row[::-1],wet)
        prev=row
    add(prev,wet)


def sail():
    def section(z,a,b,w):
        return [(w*cos(i*pi/16),b+w*sin(i*pi/16),z) for i in range(17)]+[
                (-w*cos(i*pi/16),a-w*sin(i*pi/16),z) for i in range(17)]
    rows=[section(*r) for r in [(1.83,-1.5,8.72,1.34),(2.28,-1.4,8.72,1.27),
          (3.47,-1.14,8.75,1.18),(5.36,-.69,8.75,1.18),(7.83,-.08,8.75,1.18),
          (8.1,-.04,8.75,1.18),(8.26,-.25,8.75,1.18),(8.84,-.22,8.75,1.18),
          (9.08,-.12,8.73,1.12),(9.27,.04,8.68,.96),(9.35,.15,8.66,.72)]]
    fair(rows,lambda k,j:['',wet,'21303a','23323c','25343f','23313a',wet,'273842',blue,slate,rim][j])
    for s in sides:
        glyphs={'S':'473818070504344341301001','6':'4738180701103041433404','2':'0718384745010040','0':'103041473818070110'}
        for j,ch in enumerate('S620'):
            g=glyphs[ch]
            pts=[(1.19*s,4.32+s*(j*6+int(a)-11)*.124,6.18+int(b)*.124) for a,b in zip(g[::2],g[1::2])]
            for a,b in zip(pts,pts[1:]):rod(a,b,.067,'bdc2bb',6)
        for y in (1.12,2.46,6.16,7.53):
            box(1.182*s,y,3.48,.009,.024,5.29,wet)
        for z in (7.14,8.04):
            for i in range(7):
                def p(j,h):return (s*1.196*cos(j*pi/14),8.75+1.196*sin(j*pi/14),z+h)
                add([p(i,0),p(i+1,0),p(i+1,.24),p(i,.24)][::s],pitch)
                add([p(i+.09,.04),p(i+.91,.04),p(i+.91,.2),p(i+.09,.2)][::s],'41606a')
        for y in range(10):
            rod((1.18*s,y,3.59),(1.26*s,y,3.59),.038,rim)
        rod((1.26*s,0,3.59),(1.26*s,9,3.59),.033,zinc)
        for i in range(16):
            z=3.86+i*.346
            rod((1.267*s,7.97,z),(1.267*s,8.42,z),.026,zinc)
            for y in (7.97,8.42):rod((1.09*s,y,z),(1.27*s,y,z),.026,rim)
        box(s*1.18,.64,8.28,.16,.72,.31,wet,.06)
        box(s*1.27,.64,8.33,.04,.46,.17,'34846e' if s>0 else '993d36')
    box(0,7.82,9.34,1.37,2.41,.118,rim,.32,pitch)
    for x,y,h,r in [(0,6.05,1.77,.14),(-.36,5.1,.88,.18),(.27,4.33,1.18,.17),(0,2.57,.54,.24)]:
        post(x,y,9.34,r*1.56,.25,slate,12)
        post(x,y,9.59,r,h,wet,12,.82)
        post(x,y,9.59+h,r,.16,zinc,12)
        post(x,y,9.75+h,r,.11,pitch,12)
    post(0,.73,9.34,.047,2.46,zinc)
    post(0,.73,11.8,.077,.09,brass)
    with moving('Pavillon national',(0,.73,11.66),'z',34,2,.32):
        def p(t,u):
            return (-.81*t+.29*t*sin(12*t+u),.69-2.24*t,11.66-u*1.52-.26*t+.16*t*sin(9*t+u))
        for i,c in enumerate(('234b85','f2eee0','bc3934')):
            for j in range(5):
                t=(0,.3,.63)[i]
                dt=(.3,.33,.37)[i]/5
                a=t+j*dt
                for s in sides:add([p(a,0),p(a,1),p(a+dt,1),p(a+dt,0)][::s],c)


def ends():
    rod((0,-32.55,-2),(0,-33.8,-2),.348,brass,18,.21)
    for i in range(6):
        t=i*tau/6
        def p(r,u,v):return (r*cos(t)-u*sin(t),-33.04+v,-2+r*sin(t)+u*cos(t))
        loft([[p(r,u+w*cos(t),.08*sin(t)+w*.48*cos(t)) for t in [j*tau/12 for j in range(12)]]
              for r,u,w in [(.22,0,.13),(.89,.16,.35),(1.41,.34,.32),(1.64,.52,.16),(1.7,.61,.05)]],'937347')
    for i in range(4):
        t=i*pi/2
        def row(r,y,w,h):
            return [(r*cos(t)-sin(t)*h*cos(q),y+w*sin(q),-2+r*sin(t)+cos(t)*h*cos(q))
                    for q in [-tau*j/20 for j in range(20)]]
        r=[3.35,3.8,3.35,3.19][i]
        loft([row(.5,-29,2.44,.23),row(r-.16,-30,1.61,.134),row(r,-30,1.51,.072)],blue,slate)
    for s in sides:
        loft([[(s*x,y+w*cos(t),.29+s*h*sin(t)) for t in [j*tau/18 for j in range(18)]]
              for x,y,w,h in [(1.41,23,1.64,.175),(3.29,22.71,1.33,.107),(3.4,22.7,1.27,.06)]],blue,rim)


def quay():
    for y in (-12,-6,12.2,20.6,22.1):
        post(0,y,D+.015,.566,.047,pitch,24)
        post(0,y,D+.062,.509,.061,rim,24)
        post(0,y,D+.123,.437,.035,slate,24)
        for i in range(8):
            a=i*tau/8
            post(.39*cos(a),y+.39*sin(a),D+.158,.032,.032,zinc,6)
        box(0,y,D+.158,.34,.072,.046,zinc)
    for y in (-11.93,-9.2,-3.84,10.98,22.33):
        for s in sides:
            x=.74*s
            box(x,y,D+.01,.42,.79,.062,wet,.092,slate)
            for t in sides:
                post(x,y+.218*t,D+.072,.104,.17,blue,10)
                post(x,y+.218*t,D+.242,.136,.053,rim,10)
    for y in (-12.91,-10.83,-4.94,11.56,21.4):
        for s in sides:
            x=.78*s
            box(x,y,D+.012,.54,.31,.023,pitch,.05)
            for i in range(8):
                xx=x-.219+i*.063
                stripe(xx,y-.13,D+.04,xx,y+.13,.031,rim)
    # Twin trolley rails, timber end stops and a striped lifting bar.
    for x in (-.46,.46):
        box(x,16,D+.01,.17,5.44,.069,wet,.035)
        box(x,16,D+.079,.095,5.44,.053,rim,.018,zinc)
        for y in (13.46,18.54):box(x,y,D+.129,.22,.29,.16,'966046',.042)
    with moving('Sail loft trolley',(0,14.635,D+.47),'ty',2.32,6):
        box(0,14.635,D+.476,1.34,1.28,.117,'426665',.067)
        for i in range(7):
            box((i-3)*.178,14.635,D+.587,.167,1.22,.055,'ae8053',.013)
        for i in range(3):
            x=(i-1)*.37
            rod((x,14.131,D+.835),(x,15.139,D+.835),.187,'c1ae85',12)
            for s in sides:
                y=14.635+s*.34
                rod((x,y-.04,D+.835),(x,y+.04,D+.835),.194,'437a76',12)
            # Rolled canvas with a darker core and folded edges.
            for s in sides:
                y=14.635+s*.504
                rod((x,y,D+.835),(x,y+s*.009,D+.835),.062,'644634',10)
                rod((x,y,D+.835),(x,y+s*.014,D+.835),.041,pitch,10)
                def curl(j):
                    t=j*pi/7
                    r=.061+.125*j/32
                    return (x+r*cos(t),y+s*.006,D+.835+r*sin(t))
                for j in range(32):rod(curl(j),curl(j+1),.008,'886949',4)
        for s in sides:
            x=s*.529
            rod((x,14.05,D+.58),(x,13.91,D+1.32),.033,zinc,8)
            rod((x,13.91,D+1.32),(.44*s,13.89,D+1.4),.034,zinc)
            box(.668*s,14.635,D+.495,.019,.516,.065,'e6ad4c')
            for j in range(5):
                box(.682*s,14.45+j*.092,D+.495,.012,.044,.065,wet,dy=.037)
        rod((-.44,13.89,D+1.4),(.44,13.89,D+1.4),.039,zinc,8)
        rod((-.29,13.89,D+1.4),(.29,13.89,D+1.4),.051,'865336',10)
    for y in (14.29,14.98):
        with moving('Quay roller %.2f'%y,(0,y,D+.302),'ty',2.32,6,radius=.17):
            rod((-.56,y,D+.302),(.56,y,D+.302),.17,wet,16)
            for s in sides:
                rod((s*.56,y,D+.302),(s*.581,y,D+.302),.13,brass,12)
                rod((s*.581,y,D+.302),(s*.59,y+.11,D+.302),.029,bone)
    for s in sides:
        for i in range(14):
            y=13.39+i*.401
            for x in (.397,.523):
                post(s*x,y,D+.079,.021,.026,zinc,6)
            if i%2==0:
                stripe(.78*s,y,D+.018,.935*s,y+.095,.057,'cd984e')
                stripe(1.09*s,y,D+.018,.935*s,y+.095,.057,'cd984e')
        for y in (13.46,18.54):
            for j in (-1,0,1):
                stripe(s*.46-.085,y+.065*j,D+.292,s*.46+.085,y+.065*j,.031,'deb071')
        for i in range(89):
            x=random.uniform(.06,1.156)*s
            y=random.uniform(13.05,19.4)
            stripe(x,y,D+.014,x+random.uniform(-.029,.029),y+random.uniform(.035,.353),
                   random.uniform(.005,.023),random.choice(['616c6a','635f56','273b41','314046']))
    box(.99,18.94,D+.01,.334,.387,.076,wet,.053,rim)
    for s in sides:
        for j in sides:post(.99+.112*s,18.94+.131*j,D+.086,.026,.026,zinc,6)
    post(.99,18.94,D,.081,.49,rim)
    with moving('Landing barrier',(.99,18.94,D+.49),'y',77,6,1.41):
        for i in range(9):
            box(.89-.2*i,18.94,D+.42,.2,.105,.14,bone if i%2 else 'c24931')
        rod((.99,18.81,D+.49),(.99,19.07,D+.49),.104,brass,12)


shell()
casing()
sail()
ends()
quay()
finish((0,16.29,2.27),smooth)
