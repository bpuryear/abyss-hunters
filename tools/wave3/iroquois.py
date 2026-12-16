"""HMCS Iroquois, 1987 silhouette study. Fictional deck call, slow loop."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch
from kortenaer import rescue, grille

mist='b2c2c2'
maple='c92532'
coal='303b42'
forest='53655f'
amber='ffac26'

def leaf(x,y,z,r,s):
    # Half outlines meet down the stem.
    for t in sides:
        edge=[(0,10),(2,6),(4,7),(3,1),(6,4),(6,2),(10,3),(9,0),
              (10,-1),(5,-5),(6,-7),(1,-6),(1,-9),(0,-9)]
        add([(x,y+t*u*r/10,z+v*r/10) for u,v in edge][::-t*s],maple)

def shell():
    last=None
    for y,w,b,h in [(-64.9,5.31,4.16,4.7),(-63,5.92,4.65,4.7),(-58,6.52,5.51,4.7),
            (-51,6.99,6.36,4.7),(-44,7.32,7,4.7),(-35,7.51,7.38,4.7),
            (-24,7.6,7.55,4.7),(-12,7.6,7.6,4.7),(0,7.6,7.6,4.7),
            (11,7.6,7.55,4.7),(21,7.51,7.32,4.7),(29,7.31,6.89,4.7),
            (36,6.91,6.18,4.9),(43,6.23,5.23,5.38),(49,5.25,4.08,5.98),
            (55,3.76,2.58,6.73),(60,2.08,1.27,7.45),(64.9,.05,.03,8.33)]:
        aft=max(0,-y/64.9)**9
        fwd=max(0,y/64.9)**5
        k=y+1.24*aft-5.4*fwd
        d=4.55-3.19*aft-2.31*fwd
        a=[(w,y,h),(w,y,h-.21),(b,k,.66),(.99*b,k,.28),(.97*b,k,-.42),
           (.91*b,k+aft,-.56*d),(.78*b,k+2*aft,-.82*d),(.55*b,k+3*aft,-.96*d),
           (.23*b,k+4*aft,-d)]
        q=a+[(-x,l,z) for x,l,z in a[::-1]]
        if last:
            colors=[pale,mist,shade,black,'a15042',red,'793732','713531']
            join(last,q,[deck]+colors+['602d2a']+colors[::-1])
            for s in sides:
                p=(s*last[0][0],*last[0][1:])
                if y<=-35:rod(p,(s*w,y,h),.11,pale)
                else:rail(p,(s*w,y,h))
                def paint(points,c,e=.046):
                    vs=[]
                    for i,j in points:
                        x,l,z=V(last[1]).lerp(V(last[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        vs.append((s*(x+e),l,z))
                    add(vs[::s],c)
                def patch(i,j,u,v,c,e=.046):
                    paint([(i,j),(i,j+v),(i+u,j+v),(i+u,j)],c,e)
                for j in range(4):
                    i=(j+random.uniform(.18,.58))/4
                    patch(i,.017,.038,.055,shade)
                    paint([(i,.07),(i+.012,random.uniform(.17,.49)),(i+.028,.07)],random.choice(('94877c','889995')))
                if -63<y<=-44:
                    patch(.03,.09,.94,.41,shade)
                    patch(.046,.12,.91,.345,black,.08)
                    for i in (.34,.68):patch(i,.11,.025,.39,mist,.106)
                if y==29:
                    for n,rows in enumerate([('111','001','111','100','111'),
                                             ('111','101','111','101','111'),
                                             ('111','101','101','101','111')]):
                        for j,row in enumerate(rows):
                            for m,bit in enumerate(row):
                                if bit=='1':
                                    i=.5+s*(4*(n-1)+m-1)*.054
                                    patch(i-.027,.232+j*.097,.054,.097,ink,.08)
                if y==60:
                    for r,c in [(.22,shade),(.166,ink)]:
                        paint([(.54+r*cos(t*pi/6),.29+.64*r*sin(t*pi/6)) for t in range(12)],c,.17-r*.35)
        else:add(q[::-1],mist)
        last=q
    add(q,mist)

def houses():
    house(5,30,4.7,11.4,3.3)
    house(7,24,8,9.8,3.1)
    bridge(18,11.1,9.4)
    box(0,15,13.79,5.5,4.6,1.32,mist,.6,deck)
    house(-35,-16,4.7,13.1,7)
    house(-16,5,4.7,7.1,3)
    for s in sides:
        rescue(s,6.93,19,11.94)
        rescue(s,6.74,-21,6.16)
        for y in (16,20):rod((s*4.7,y,8.44),(s*6.79,y,11),.14,steel)
        post(s*3.81,19,13.79,.093,6,pale,6,.35)
        # Twin ribbed doors under the hangar brow
        x=s*3.09
        box(x,-35.13,4.7,5.94,.27,5.93,coal)
        box(x,-35.3,4.77,5.62,.13,5.64,steel)
        for j in range(16):box(x,-35.39,4.91+j*.34,5.6,.083,.087,mist)
        for i in range(4):box(x-1.8+i*1.2,-35.46,7.96,.98,.09,.43,ink)
        box(x,-35.34,10.56,6,.95,.32,pale)
        leaf(s*6.607,-18,10.02,1.12,s)
        for y in (-31,-27,-23):box(s*6.59,y,9.64,.15,.57,.55,glass)
        for j in range(5):
            y=-2+j*1.37
            box(5.3*s,y,4.7,1.87,.8,.66,steel)
            rod((s*4.32,y,5.72),(s*6.29,y,5.72),.54,white,10)
            for i in (4.68,5.81):rod((s*i,y,5.72),(s*(i+.12),y,5.72),.56,shade,10)
        for y,x,z in [(52,3.15,6.32),(57,2.02,6.97),(-61,4.91,4.7)]:
            box(s*x,y,z-.16,.97,1.8,.36,steel)
            for j in sides:
                post(s*x,y+j*.47,z+.2,.22,.6,black)
                post(s*x,y+j*.47,z+.8,.29,.11,shade)
        post(s*1.31,51,6.06,.66,1.29,shade,12)
        for j in range(4):circle(s*1.31,51,7.36,.16+j*.12,.111,'b19673')
    post(0,63.5,7.97,.073,3.06,pale)
    for y,z,w in [(34,4.72,7.1),(44,5.02,5.32)]:
        box(0,y,z,w,5.61,1.88,mist,.71,deck,t=.88)
        for j in range(-3,4):box(j*.59,y,z+1.88,.21,3.94,.09,steel)

def skyline():
    box(0,-10,7.7,8.7,9.76,3.52,ash,.82,deck)
    for s in sides:
        grille(s,4.36,-10,8.73,6.76)
        # Diverging, swept stacks with soot-black crowns
        def section(t):
            return ring(s*(2+3.38*t),-9.79-3.37*t,11.22+9.68*t,3.98-1.08*t,8.76-2.64*t,.91)
        for a,b,c in [(0,.75,mist),(.75,.78,shade),(.78,1,coal)]:
            loft([section(a),section(b)],c,black)
        for j in sides:post(s*5.38,-13.16+j*1.42,20.9,1.03,.29,black,12)
    for y,z,h,r in [(8.79,11.1,12,1.92),(-1,7.7,21,2.04)]:
        for s in sides:
            for t in sides:
                def leg(i):return (s*(r-.227*i),y+t*(r-.227*i)-.28*i,z+h*i/6)
                rod(leg(0),leg(6),.157,steel,6,.69)
                for i in range(6):
                    x,l,k=leg(i+1)
                    rod(leg(i),(-x,l,k),.071,ash,4)
                    rod(leg(i),(x,2*(y-.28*(i+1))-l,k),.063,steel,4)
        for t,w in [(.5,4.1),(.84,6.86),(1,3.55)]:
            box(0,y-1.68*t,z+t*h,w,2,.24,mist,.29,deck)
        post(0,y-1.68,z+h,.12,3.71,coal)
        for s in sides:
            post(s*3.2,y-1.41,z+.84*h,.066,1.72,pale)
            rod((s*3.2,y-1.41,z+.84*h),(s*5.31,y+2,z),.034,black,3)

def flight():
    y=-49
    circle(0,y,4.72,5.38,.23,white)
    for s in sides:
        stripe(s*5.87,-60,4.71,s*5.87,-36,.11,amber)
        stripe(s*1.5,y-3,4.72,s*1.5,y+3,.48,white)
        for j in range(12):
            stripe(s*5.84,-59+2*j,4.73,s*5.33,-58.5+2*j,.16,amber)
    stripe(-1.5,y,4.72,1.5,y,.54,white)
    # Rounded boat belly and segmented blue canopy
    last=None
    for u,w,z,h in [(-5,.39,7.3,.49),(-4,.92,7.01,1.09),(-3,1.28,6.88,1.41),
                    (1.7,1.28,6.88,1.41),(2.34,1.27,6.87,1.4),(3.52,1.13,6.75,1.26),
                    (4.36,.89,6.51,.96),(4.92,.62,6.39,.68),(5.21,.27,6.33,.33)]:
        a=[(i*w,y+u,z+j*h) for i,j in [(.43,1),(.88,.86),(1,.62),(1,-.35),(.83,-.69),(.38,-1)]]
        q=a+[(-x,l,k) for x,l,k in a[::-1]]
        if last:
            colors=[forest,forest,forest,shade,ash]
            if 2.34<u<=4.92:colors=['294e61',glass,ink,shade,steel]
            join(last,q,[forest]+colors+[pale]+colors[::-1])
            if u>=2.34:
                for i in range(-3,4):rod(q[i-1],q[i],.052,forest,4)
                rod(last[3],q[3],.045,forest)
                rod(last[-4],q[-4],.045,forest)
        else:add(q[::-1],forest)
        last=q
    add(q,coal)
    rod((0,y-4.25,7.19),(0,y-11.63,7.81),.67,forest,12,.46)
    box(0,y-11.25,7.47,.36,2.06,2.37,forest,.15,dy=-1.14,t=.58)
    box(0,y-12.39,9.84,.21,1.19,.2,amber,dy=-.09)
    box(0,y-10.24,7.76,4.47,.79,.13,forest,.26)
    for j in range(3):
        l=7+j*.4
        rod((0,y-l,7.42+.084*(l-7)),(0,y-l-.4,7.454+.084*(l-7)),.559-j*.019,white if j==1 else maple,12,.97)
    for s in sides:
        oval(.62*s,y,8.19,.61,2.42,.66,forest)
        rod((s*.62,y+1.79,8.38),(s*.62,y+2.21,8.4),.37,coal,12)
        rod((s*.62,y+2.21,8.4),(s*.62,y+2.24,8.4),.29,ink,12)
        rod((s*.62,y-1.71,8.46),(s*.62,y-2.6,8.48),.32,black,12)
        for l in (-2.53,-1.73):
            rod((s*1.27,y+l,7.25),(s*1.32,y+l,7.25),.32,black,14)
            rod((s*1.32,y+l,7.25),(s*1.34,y+l,7.25),.25,glass,14)
        leaf(s*1.316,y-2.13,6.67,.29,s)
        oval(s*1.71,y+1.56,5.94,.45,1.58,.44,forest)
        rod((s*1.1,y+2,6.57),(s*1.71,y+1.56,5.12),.13,steel)
        rod((s*1.11,y+.64,5.96),(s*1.71,y+1.56,5.12),.086,pale)
        for l,x,r in [(1.56,1.71,.42),(-4.27,.145,.28)]:
            for a,b,k,c in [(-.13,.13,1,black),(.13,.151,.64,steel),(.151,.169,.32,coal)]:
                rod((s*(x+a),y+l,4.7+r),(s*(x+b),y+l,4.7+r),r*k,c,16)
            for t in sides:box(s*x,y+l+t*r*.85,4.73,.38,.16,.14,amber)
        # Open threshold with recessed-look straps behind a sliding door
        box(s*1.286,y-.38,6.04,.046,1.62,1.64,ink)
        for j in range(4):box(s*1.32,y-.93+j*.37,6.1,.043,.093,1.44,rust)
        for z in (5.99,7.69):box(s*1.36,y-1.12,z,.21,3.55,.054,pale)
        with moving('Boarding door '+str(s),(s*1.47,y-.38,6.04),'ty',-1.57,12,3*s):
            box(s*1.47,y-.38,6.04,.1,1.65,1.63,forest)
            box(s*1.53,y-.38,6.77,.042,1.37,.73,black)
            box(s*1.56,y-.38,6.83,.035,1.23,.61,glass)
            box(s*1.59,y+.17,6.57,.078,.26,.061,white)
            box(s*1.53,y-.38,6.1,.043,1.64,.21,amber)
            leaf(s*1.57,y-.38,6.52,.19,s)
        for j in range(5):
            x=1.68+.31*j
            z=5.86-.267*j
            box(s*x,y-.38,z-.12,.32,1.25,.12,steel,top=coal)
            box(s*(x+.14),y-.38,z,.059,1.25,.028,amber)
        for t in sides:
            u=y-.38+t*.58
            rod((s*1.51,u,5.87),(s*3.08,u,4.74),.063,amber)
            rod((s*1.77,u,6.79),(s*3.08,u,5.73),.041,amber)
            for x,z in [(1.77,5.81),(3.08,4.74)]:post(s*x,u,z,.043,.99,amber)
    post(0,y-4.27,4.98,.12,1.35,steel)
    post(0,y,8.41,.21,1.095,coal)
    post(0,y,9.11,.41,.22,steel,12)
    rod((0,y-12,8.89),(.562,y-12,8.89),.145,steel)
    for tail in (True,False):
        p=V((.61,y-12,8.89) if tail else (0,y,9.55))
        with moving('Tail rotor' if tail else 'Main rotor',p,'x' if tail else 'z',360,2 if tail else 6):
            for j in range(5):
                a=tau*j/5
                def pt(i,k,z):
                    r=i*(1.41 if tail else 9.24)
                    d=k*(.089 if tail else .228)
                    b=r*cos(a)-d*sin(a)
                    c=r*sin(a)+d*cos(a)
                    return p+(V((z,b,c)) if tail else V((b,c,z)))
                for l,h,c in [(0,.12,steel),(.12,.88,coal),(.88,.92,white),(.92,1,amber)]:
                    loft([[pt(i,k,z) for i,k in [(l,-1),(h,-1),(h,1),(l,1)]] for z in (-.043,.043)],c)

if __name__=='__main__':
    begin('iroquois',129.8)
    shell()
    houses()
    skyline()
    flight()
    print('static corners',len(base.v))
    bake(base)
    soft_patch(base,0,-49,4.715,2.63,4.81,'222b34',deck)
    finish((0,-49,7))
