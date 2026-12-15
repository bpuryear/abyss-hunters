"""Bergen, a 1987 geared bulk carrier. Metres, +Y forward, Z=0 loaded waterline.
Run blender -b -t 2 --python models/crossing/bergen.py from repository root.
Mesh helpers, station interpolation and UV packing adapted from atlantic/coaster.py.
"""
import bpy
from math import sin, cos, pi, ceil, sqrt
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
from random import Random

OUT = Path(__file__).resolve().parents[2]/'results/crossing'
OUT.mkdir(parents=True, exist_ok=True)
ink, rubber, gray, steel, cream = '15232c','232727','738086','adb6b1','ebe8d5'
red, white, ochre, yellow, cork = 'b63425','f4f2e4','c08032','ebad46','bb8e68'
blue, green, amber, orange, rust = '14455d','466b62','ffb144','eb612b','894432'
glaze = ('103449','1b4351','244853','163f4d','254e61')
sides=(-1,1)

@lru_cache(None)
def rgb(c):
    return Vector([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]])

def tone(c,s):
    return (rgb(c) if isinstance(c,str) else c)*s

def panel(p,c,smooth=False,reverse=False,kind=None):
    finish=kind or ('Glass' if isinstance(c,str) and c in glaze else 'Detail')
    verts,faces,paint,soft=parts[finish]
    ids=list(dict.fromkeys(verts.setdefault(tuple(round(k,5) for k in v),len(verts)) for v in p))
    if len(ids)<3:return
    key=tuple(sorted(ids))
    if (finish,key) in emitted:return
    emitted.add((finish,key))
    if reverse:ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([(*tone(c,1),1.)]*len(ids))

def connect(a,b,c,soft=False,cap=True,kind=None):
    for i in range(len(a)):
        panel([a[i-1],a[i],b[i],b[i-1]],c,soft,kind=kind)
    if cap:
        panel(a,tone(c,.61),reverse=True)
        panel(b,c)

def footprint(x,y,z,w,l,r=0):
    a,b=w/2,l/2
    points=[(-a,-b),(a,-b),(a,b),(-a,b)]
    if r:
        points=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    return [(x+i,y+j,z) for i,j in points]

def box(x,y,z,w,l,h,c,r=0):
    connect(footprint(x,y,z-h/2,w,l,r),footprint(x,y,z+h/2,w,l,r),c)

def rod(a,b,r,c,n=8,tip=None,cap=True,kind=None):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    connect([a+r*p for p in ring],[b+(tip or r)*p for p in ring],c,n>=7,cap,kind)

def wire(a,b,c=ink,r=.036):
    rod(a,b,r,c,4,cap=False,kind='Rigging' if r<.08 else 'Detail')

def rail(a,b,c=white,step=2.6):
    a,b=Vector(a),Vector(b)
    n=ceil((b-a).length/step)
    for i in range(n+1):
        u=a.lerp(b,i/n)
        wire(u,u+Vector((0,0,1)),c,.049)
    for h in [.49,.98]:
        up=Vector((0,0,h))
        wire(a+up,b+up,c,.053 if h>.5 else .034)
def stripe(x,y,z,u,v,w,h,c):
    # Vertical stencil plane facing outwards.
    panel([(x+a*v,y+a*u,z+b*h) for a,b in [(-w/2,-.5),(w/2,-.5),(w/2,.5),(-w/2,.5)]],c)

def legend(x,y,z,s,text,h,c):
    # Centreline paths on a 6 by 8 signwriter's grid, read bowwards on starboard.
    letters={
        'B': [[(0,0),(0,8),(5,8),(6,7),(6,5),(5,4),(0,4)],[(5,4),(6,3),(6,1),(5,0),(0,0)]],
        'G': [[(6,7),(5,8),(1,8),(0,7),(0,1),(1,0),(6,0),(6,4),(3,4)]],
        'E': [[(6,0),(0,0),(0,8),(6,8)],[(0,4),(5,4)]],
        'R': [[(0,0),(0,8),(5,8),(6,7),(6,5),(5,4),(0,4)],[(2,4),(6,0)]],
        'N': [[(0,0),(0,8),(6,0),(6,8)]],
    }
    for k,char in enumerate(text):
        for path in letters[char]:
            for i,((a,b),(d,e)) in enumerate(zip(path,path[1:])):
                length=sqrt((d-a)**2+(e-b)**2)
                dy,dz=(e-b)/length*.56,-(d-a)/length*.56
                panel([(x+s*(.002*i+.0019*path[0][1]),y+s*h*((k-(len(text)-1)/2)*1.13+(u-3+t*dy-l*dz)/8),
                        z+h*((v-4+t*dz+l*dy)/8))
                       for u,v,t,l in [(a,b,1,-.5),(d,e,1,.5),(d,e,-1,.5),(a,b,-1,-.5)]],c,reverse=s<0)

# Stations store longitudinal fraction of half-length, waterline breadth
# fraction, freeboard breadth fraction, draft ratio, sheer rise.
def hull():
    aft=.77
    stations=[(-1,aft-.10,aft,.14,.34),(-.96,aft-.06,aft+.05,.21,.23),
        (-.91,.84,.964,.31,.14),(-.84,.923,.98,.67,.06),
        (-.77,.969,1,.84,.02),(-.68,.993,1,.97,0),(-.58,1,1,1,0),
        (-.39,1,1,1,0),(-.2,1,1,1,0),(0,1,1,1,0),(.2,1,1,1,0),(.37,1,1,1,0),(.50,.988,1,1,0),(.61,.929,.975,1,0),
        (.71,.815,.914,.98,.1),(.80,.636,.79,.92,.91),
        (.87,.43,.642,.84,1.54),(.92,.228,.478,.72,2.06),
        (.947,.116,.357,.59,2.35),(.966,.047,.254,.42,2.55),
        (.977,.009,.182,.29,2.66),(1,.004,.008,.02,2.9)]
    # Piecewise cubic interpolation softens plating along the turn of the bow.
    rows=[]
    control=stations
    stations=[]
    for k,(a,b) in enumerate(zip(control,control[1:])):
        stations.append(a)
        if b[0]-a[0]>.2 or k in [0,len(control)-2]:continue
        p,q=control[k-1],control[k+2]
        stations.append(tuple((A+B)*.5+(b[0]-a[0])*.125*((B-P)/(b[0]-p[0])-(Q-A)/(q[0]-a[0]))
                       for P,A,B,Q in zip(p,a,b,q)))
    stations.append(control[-1])
    for j,(u,w,g,d,r) in enumerate(stations):
        # Keep the stem raked; the freeboard lines fan away from the immersed bow.
        w,g=min(w,1),min(g,1)
        h=deck+max(0,r)
        draft=D*min(d,1)
        y=u*L/2
        stem=max(0,(u-.92)/.08)
        y0=y-stem*2.35
        fullness=max(.15,min(1,(.99-abs(u))*3.45))
        xs=w*B
        row=[(0,y0,-draft),(.61*xs*fullness,y0,-draft),(.83*xs*fullness,y0,-.968*draft),
             (xs*(.31+.64*fullness),y0,-.82*draft),(xs*(.69+.296*fullness),y0,-.58*draft),
             (xs*(.92+.079*fullness),y0,-.225*draft),(xs,y0,-.083*draft),(xs,y0,0)]
        for z in [.48,h-1.37,h-.99,h-.32,h]:
            t=z/h
            row.append((B*(w+(g-w)*t),y0+(y-y0)*t,z))
        rows.append(row)
    colors=['642e26','6c3029','823528','933d2e','a34632','97402e','442f2a','222f34',hullpaint,
            hullpaint,hullpaint,accent]
    for a,b in zip(rows,rows[1:]):
        for s in sides:
            A=[(s*x,y,z) for x,y,z in a]
            C=[(s*x,y,z) for x,y,z in b]
            for i,col in enumerate(colors):
                panel([A[i],C[i],C[i+1],A[i+1]],tone(col,rng.uniform(.958,1.044)),True,s<0,'Hull')
            # Deck, capping strake, and bulwark above sheer.
            x,y,z=A[-1]
            p,q,r=C[-1]
            panel([(0,y,z),A[-1],C[-1],(0,q,r)],walk,False,s<0)
            bits=[A[-1],C[-1],(p,q,r+.66),(x,y,z+.66)]
            panel(bits,hullpaint,False,s<0,'Hull')
            inner=[(u-s*.12,v,w) for u,v,w in bits]
            panel(inner,green,False,s>0)
            panel([inner[3],bits[3],bits[2],inner[2]],ink,False,s<0)
            wire((x,y,z+.66),(p,q,r+.66),ink,.09)
            rail((x,y,z+.66),(p,q,r+.66),cream,3.6)
    for k in (0,-1):
        row=rows[k]
        for i,col in enumerate(colors):
            if not i:continue
            x,y,z=row[i];p,q,r=row[i+1]
            panel([(-x,y,z),(x,y,z),(p,q,r),(-p,q,r)],col,False,k!=0,'Hull')
    # Arched afterbody, lugs, shaft housings and fixed rudder blades.
    rod((0,-46,-5.2),(0,-66.71,-5.2),1.32,rust,14,.69)
    rod((0,-66.58,-5.2),(0,-68.49,-5.2),.66,'b97f39',14,.43)
    rod((0,-68.41,-5.2),(0,-68.92,-5.2),.45,ochre,14,.19)
    # Cambered bronze blades with a broad chord and swept tips.
    for i in range(4):
        a=i*pi/2+.31
        previous=None
        for r,offset,chord,pitch in [(.3,0,.26,.81),(.93,-.08,.61,.59),
                (1.6,.1,.74,.50),(2.16,.31,.47,.46),(2.44,.45,.1,.36)]:
            def blade(u,v):
                t=offset+u*chord
                return (r*cos(a)-t*sin(a),-67.64-pitch*u*chord+v,-5.2+r*sin(a)+t*cos(a))
            ring=[blade(u,v) for u,v in [(-1,0),(-.43,.064),(.37,.072),(1,0),(.38,-.095),(-.43,-.065)]]
            if previous:connect(previous,ring,'c98c40',True,False)
            previous=ring
        panel(previous,ochre)
    rod((0,-71,-.57),(0,-71,-4.4),.48,rust)
    box(0,-71,-4.87,.56,3.1,5.95,rust,.23)
    for s in sides:
        # Painted scale marks, abrasion streaks and deck fittings.
        # A continuous turn of bilge and intermittent laps on the level midbody.
        for a,b in zip(rows,rows[1:]):
            for j,detail in [(5,'722f2a'),(8,'39434a'),(11,hullpaint)]:
                x,y,z=a[j]
                X,Y,Z=b[j]
                if j==5 and (y<-.358*L or Y>.367*L):continue
                wire((s*x,y,z),(s*X,Y,Z),tone(detail,.7),.043 if j==5 else .024)
        # Vertical butt seams, boot topping scuffs and oxide beneath freeing ports.
        for j in range(-7,5):
            y=j*5.81
            x=s*(B+.033)
            if abs(y)>4:stripe(x,y,1.64,s,0,.024,2.27,tone(hullpaint,.6))
            stripe(x,y+.92,deck+.26,s,0,1.49,.27,ink)
            stripe(x,y+.92,deck+.08,s,0,1.69,.085,steel)
            for k in [0,1]:
                p=y+.92+(k-.5)*1.36
                stripe(x,p,deck-.29,s,0,.09,.67,'72412d')
                stripe(x,p-.07,deck-.21,s,0,.04,.45,'a55d36')
        for j in range(46):
            y=rng.uniform(-L*.265,L*.17)
            h=rng.uniform(.04,.15)
            stripe(s*(B+.027),y,rng.uniform(.05,.37),s,0,rng.uniform(.09,1.23),h,tone('222f34',rng.uniform(.7,1.55)))
        for j in range(71):
            y=rng.uniform(-L*.264,L*.175)
            h=rng.uniform(.19,2.12)
            stripe(s*(B+.012),y,deck-.015-h/2,s,0,rng.uniform(.025,.13),h,tone(hullpaint,.68))
        for i in [0,1]:
            y=.402*L+i*1.25
            box(s*2.35,y,deck+1.25,.53,.59,1.7,gray)
            rod((s*2.35,y,deck+2.1),(s*2.35,y,deck+2.32),.48,ink)
        # Drop cable leads and paired mooring drums on the raised bow.
        box(s*1.62,L*.387,deck+1.26,2.6,2.4,2.05,steel,.28)
        rod((s*.48,L*.387,deck+2.7),(s*2.7,L*.387,deck+2.7),.68,ink,12)
        for w in [.5,1.04,2.23,2.7]:
            rod((s*w,L*.387,deck+2.7),(s*(w+.08),L*.387,deck+2.7),.81,gray,12)
        legend(s*(B+.032),-1,deck*.53,s,name.upper(),2.13,white)
    rod((0,67,8.54),(0,67,15.4),.16,cream,8,.1)
    for s in sides:
        wire((0,L*.453,deck+7.19),(s*3.71,L*.411,deck+1.6),ink,.024)
        # Slanted hawse pipes project just past the flaring upper strake.
        y=L*.428
        height=deck-.05
        i=next(i for i,a in enumerate(rows) if a[-1][1]>=y)
        def at(a):
            x1,_,z1=a[7]
            x2,_,z2=a[-1]
            return x1+(x2-x1)*height/z2
        a,b=rows[i-1],rows[i]
        x=at(a)+(at(b)-at(a))*(y-a[-1][1])/(b[-1][1]-a[-1][1])
        p=Vector((s*x,y,height))
        unit=Vector((s,.4,-.4)).normalized()
        rod(p-unit*.6,p+unit*.17,.68,gray,14)
        rod(p+unit*.17,p+unit*.21,.49,ink,14)
        rod(p+unit*.20,p+unit*.54,.27,rubber,10)
        rod(p+unit*.54+Vector((-.31*s,.81,0)),p+unit*.54-Vector((-.31*s,.81,0)),.17,rubber,8)
    panel([(-8.47,-74,7.34),(8.47,-74,7.34),(8.47,-74,8),(-8.47,-74,8)],hullpaint,kind='Hull')
    wire((-8.47,-74,8),(8.47,-74,8),ink,.09)
    rail((-8.42,-74,8),(8.42,-74,8))

def holds():
    for s in sides:
        box(9.16*s,-14,7.18,.61,82,.36,ink)
        box(9.16*s,-14,7.39,.27,82,.09,steel)
        wire((10.16*s,-54,7.56),(10.16*s,28,7.56),gray,.19)
    for i,y in enumerate([16,-4,-24,-44]):
        box(0,y,8,15,18,2,hullpaint,.27)
        for j in range(6):
            p=y-7.5+j*3
            box(0,p,9.23,15.62,2.89,.49,'644e3c',.12)
            connect(footprint(0,p,9.46,15.42,2.79),footprint(0,p,9.65,15.05,2.51),'89735e',cap=False)
            panel(footprint(0,p,9.65,15.05,2.51),rng.choice(['b7a68f','99826d','af9577','ad987d']))
            for s in sides:
                box(7.08*s,p+(-1)**j*1.22,9.67,.68,.54,.22,ink)
                box(7.77*s,p,9.13,.32,.48,.68,accent)
                box(7.54*s,p,8,.33,.34,2,green)
                box(10.16*s,p,7.24,.3,.29,.55,steel)
        for s in sides:
            box(6.28*s,y,9.71,.16,17.81,.18,gray)
            box(7.51*s,y,8.71,.26,18,.16,steel)
            box(7.6*s,y,7.11,.4,18.14,.24,ink)
    for y in [6,-34]:
        for s in sides:
            x=9.16*s
            box(x,y,8,1.5,10.4,1.18,ink,.18)
            box(x,y,8.55,1.61,10.4,.34,orange)
            for t in sides:
                a,b=y+4*t,y+1.6*t
                connect(footprint(x,a,8.7,1.04,1.04),footprint(x,b,18,.8,1.29),accent)
                for d in [-.47,.47]:
                    wire((x+s*.52,a+d,8.7),(x+s*.4,b+d,18),'e9b661',.098)
                for i in [0,1]:
                    rod((x,a-t*i,7.99),(x+s*.8,a-t*i,7.99),.5,gray)
                    rod((x+s*.78,a-t*i,7.99),(x+s*.84,a-t*i,7.99),.23,ink)
            wire((x,y-3.1,12),(x,y+3.1,12),ochre,.21)
            wire((x,y-2.9,12),(x,y+1.6,17.7),ochre,.19)
            box(x,y,18,1.67,4.81,1.84,orange,.18)
            box(0,y+s*1.6,18,17.1,.94,1.55,accent)
            for h in [17.26,18.77]:
                box(0,y+s*1.6,h,17.21,1.18,.17,ochre)
            for j in range(-5,6):
                box(j*1.48,y+s*2.09,18,.11,.13,1.47,ochre)
            rail((-8.41,y+s*2.1,18.83),(8.41,y+s*2.1,18.83),accent)
            for m in sides:
                wire((1.45*s,y+m*.91,19),(1.27*s,y+m*.39,13.31),ink,.061)
        box(0,y,19.31,5.16,4.53,1.01,gray,.26)
        box(0,y,19.91,4.72,3.97,.24,cream)
        box(0,y,13.01,3.62,1.33,.71,orange,.2)
        for i in range(-3,4):
            box(i*.47,y,13,.21,1.34,.69,ink)
        box(-6,y,16.14,2.41,3.39,2.24,accent,.23)
        box(-6,y,16.41,2.45,3.45,1.11,glaze[0],.22)
        for s in sides:
            box(-6+s*1.13,y,16.41,.19,3.44,1.14,ochre)
            box(-6,y+s*1.72,16.41,.15,.15,1.14,ochre)

def house():
    for i in range(5):
        z=8.5+i*3
        w,l,y=(18.1,7.5,44) if i==4 else (16-i*1.5,21-i*2,39)
        box(0,y,z,w,l,3,cream,.53)
        box(0,y,z+1.45,w+.93,l+.88,.27,hullpaint,.68)
        box(0,y,z+1.59,w+.69,l+.64,.073,green,.54)
        for s in sides:
            count=int((l-2)//1.75)
            for j in range(count):
                p=y+(j-(count-1)*.5)*1.74
                stripe(s*(w/2+.018),p,z+.11,s,0,1.23,1.08,gray)
                stripe(s*(w/2+.034),p,z+.11,s,0,1.02,.89,rng.choice(glaze))
            count=11 if i==4 else 7
            for j in range(count):
                x=(j-(count-1)*.5)*1.49
                stripe(x,y+s*(l/2+.021),z+.11,0,-s,1.43 if i==4 else 1.1,1.43 if i==4 else .95,rng.choice(glaze))
            rail((s*(w/2+.37),y-l/2,z+1.62),(s*(w/2+.37),y+l/2,z+1.62))
            rail((-w/2,y+s*(l/2+.37),z+1.62),(w/2,y+s*(l/2+.37),z+1.62))
    box(0,44,18.91,19.19,8.8,.38,hullpaint,.58)
    for s in sides:
        x=8.9*s
        for q in [32,38]:
            wire((x,q,7),(x,q,14.8),cream,.15)
            wire((x,q,14.8),(9.96*s,q,14.8),cream,.14)
        def boat(z,w,l):
            return footprint(s*9,35,z,w,l,w*.48)
        connect(boat(11.41,1.16,6.6),boat(12.51,2.43,8.5),orange)
        connect(boat(12.51,2.47,8.54),boat(12.71,2.47,8.54),ink)
        connect(boat(12.71,2.42,8.49),boat(13.63,1.65,6.53),orange)
        for p in [33,37]:
            box(s*9,p,13.18,2.26,.17,1.04,cream)
        box(s*9.41,44,22.36,.53,.57,.65,'279958' if s>0 else red)
        wire((s*3.5,42,22.1),(0,42,26),cream,.119)
        wire((s*7.32,42,22.18),(0,42,28),ink,.032)
        box(s*5.53,43,22.61,2.05,2.85,.93,gray,.19)
    rod((0,42,22),(0,42,28.94),.34,cream,10,.14)
    for z,w in [(24,8),(26.61,6),(28,3.5)]:
        box(0,42,z,w,.41,.26,cream)
        for s in sides:
            wire((s*w*.46,42,z),(s*w*.46,42,z+1.41),ink,.045)
    box(0,42.89,25.74,4.11,.77,.38,white)
    wire((0,42,25.41),(0,42.89,25.74),cream,.21)

def engine():
    box(0,-61,8.79,14,11,3.62,cream,.54)
    box(0,-61,10.6,14.6,11.61,.36,hullpaint,.53)
    for s in sides:
        for j in range(-3,4):
            box(7*s,-61+j*1.35,9,.27,1.12,1.87,gray)
            for k in range(5):
                stripe(7.17*s,-61+j*1.35,8.3+k*.34,s,0,.92,.2,ink)
        rail((7*s,-66,10.78),(7*s,-56,10.78))
        box(s*4.91,-61,11.46,2.24,6.65,1.32,gray,.19)
        for i in range(8):
            box(s*4.91,-63.8+i*.8,12.16,1.91,.41,.14,ink)
        for y in [-69,-71]:
            rod((s*6,y,7.18),(s*6,y,8.3),.42,ink)
            rod((s*6,y,8.28),(s*6,y,8.44),.53,accent)
    for z,h,c in [(10.77,16.49,hullpaint),(16.49,17.91,accent),(17.91,20.31,ink)]:
        rod((0,-61,z),(0,-61,h),2.36,c,24)
    for x in [-.94,.94]:
        rod((x,-61,20.29),(x,-61,20.83),.81,gray,14)
        rod((x,-61,20.81),(x,-61,20.85),.68,ink,14)

def fittings():
    for s in sides:
        # Twin gravity davits, winch falls and pads under the boats.
        for y in [32,38]:
            box(s*8.94,y,9.3,.56,.54,4.57,cream,.11)
            box(s*8.94,y,7.29,1.04,1.09,.51,green,.16)
            box(s*9.35,y,11.53,1.62,.71,.42,ink)
            wire((s*8.87,y,7.6),(s*9.87,y,11.49),steel,.18)
            wire((s*9.88,y,14.8),(s*9.88,y,13.22),ink,.057)
            wire((s*9.89,y,14.8),(s*8.93,y,13.39),cream,.121)
            wire((s*8.22,y,9.88),(s*9.87,y,11.88),cream,.17)
            rod((8.88*s,y-.36,10.7),(8.88*s,y+.36,10.7),.42,gray,10)
        for y in [41.6,45.64]:
            wire((5.57*s,y,16.14),(8.91*s,y,18.84),cream,.23)
            wire((5.7*s,y,16.8),(7.17*s,y,18.94),steel,.13)
        for i in range(4):
            w,l,z=16-i*1.5,21-i*2,8.5+i*3
            for y in [39-l/2+1.51,39+l/2-1.51]:
                x=(w/2+.054)*s
                box(x,y,z-.27,.13,1.45,2.49,gray)
                box(x+s*.081,y,z-.27,.103,1.17,2.29,white)
                stripe(x+s*.16,y,z+.17,s,0,.62,.62,glaze[2])
                box(x+s*.21,y+.23,z-.29,.105,.39,.064,ink)
                box(x+s*.21,y,z+.97,.48,1.6,.094,hullpaint)
            # Inclined companionways across the after face of the accommodation.
            for t in sides:
                wire((5.1*s,38.1-l/2+.46*t,z-1.54),(2.13*s,39.13-l/2+.46*t,z+1.53),cream,.092)
                rail((5.1*s,38.1-l/2+.46*t,z-1.54),(2.13*s,39.13-l/2+.46*t,z+1.53),cream,2)
            for j in range(10):
                box(s*(4.95-j*.297),38.15-l/2+j*.103,z-1.39+j*.307,.31,1.07,.1,steel)
        # Bridge signal gear, radar pedestal, sunshade and engine order repeater.
        box(8.62*s,44,22.8,.14,1.71,1.26,hullpaint)
        rod((4*s,43,22),(4*s,43,24.67),.15,white,8)
        wire((4*s,43,24.67),(4*s,43,27.39),ink,.044)
        box(0,44+s*3.84,21.47,17.4,.49,.16,green)
        for j in range(6):
            box(5.53*s,42+j*.41,23.14,1.76,.18,.19,ink)
        # Mooring equipment, bow leads and deck mooring lines.
        for y in [53,55]:
            box(6.4*s,y,7.32,1.34,1.42,.4,gray)
            rod((6.4*s,y,7.5),(6.4*s,y,8.51),.48,ink,10)
            rod((6.4*s,y,8.51),(6.4*s,y,8.7),.62,accent,10)
        wire((s*1.47,57.31,9.52),(s*2.41,63.65,9.04),ink,.19)
        rod((s*2.41,63.65,8.1),(s*2.41,63.65,9.19),.61,gray,10)
        for y in [52,-70]:
            box(2.48*s,y,7.59,3.3,2.58,.93,green,.27)
            rod((s*1.17,y,8.36),(s*3.74,y,8.36),.7,'a08962',12)
            for x in [1.17,2.51,3.74]:
                rod((s*x,y,8.36),(s*(x+.12),y,8.36),.86,gray,12)
        # Deck tie-down sockets and cable reels.
        for j in range(12):
            y=-51+6.48*j
            box(s*8.24,y,7.11,.53,.67,.19,ochre)
            wire((s*8.24,y-.18,7.2),(s*8.24,y+.18,7.2),gray,.119)
        for y in [6,-34]:
            x=s*9.79
            for t in sides:
                wire((x,y-4+t*.35,8.41),(x,y-1.6+t*.35,17.36),accent,.063)
            for i in range(23):
                wire((x,y-4.35+i*.104,8.41+i*.39),(x,y-3.65+i*.104,8.41+i*.39),steel,.054)
            for j in range(7):
                box(s*10.018,y-1.83+j*.61,18,.074,.24,1.34,ochre)
            box(s*10.088,y,18,.11,3.71,.54,ink)
            for j in range(9):
                box(s*10.16,y-1.57+j*.39,18,.06,.19,.48,accent)
        # Aft ventilation piping, service hatch and funnel cap.
        for x in [2.78,3.21]:
            rod((s*x,-61,10.61),(s*x,-61,15.71-x*.63),.19,gray)
            rod((s*x,-61,15.71-x*.63),(s*1.64,-61,15.71-x*.63),.19,gray)
        for y in [-66.38,-55.63]:
            box(s*3.5,y,8.66,1.57,.38,2.73,gray)
            box(s*3.5,y,8.66,1.22,.46,2.51,cream)
            box(s*3.5,y,9.22,.7,.55,.64,glaze[1])
        rail((-6.78,-61+s*5.5,10.78),(6.78,-61+s*5.5,10.78))
    for z in [15.99,18.21,20.29]:
        rod((0,-61,z),(0,-61,z+.14),2.52,ink if z>18 else green,24)
    for t in sides:
        wire((t*.41,-63.52,10.91),(t*.41,-63.52,20.51),gray,.055)
    for i in range(24):
        wire((-.44,-63.52,11+i*.41),(.44,-63.52,11+i*.41),gray,.049)

def weather():
    # Tapering iron oxide and salt streaks track each side's actual flare.
    for s in sides:
        for j in range(-7,5):
            for end in sides:
                y=j*5.81+.92+end*.68
                h=rng.uniform(.62,3.52)
                w=rng.uniform(.086,.29)
                for k in range(3):
                    u=y+k*.066
                    v=h/(1+.42*k)
                    x=s*(B+.024+k*.002)
                    panel([(x,u-w,6.87),(x,u-.3*w,6.91-v),(x,u+.26*w,6.7-v),
                           (x,u+w,6.87)],['395850','685043','865133'][k],reverse=s<0,kind='Hull')
                    w*=.6
        # Irregular fading along the loaded waterline.
        for j in range(123):
            y=rng.uniform(-42,26)
            z=rng.uniform(.44,.87)
            l=rng.uniform(.21,2.94)
            x=s*(11.014+j*.0001)
            panel([(x,y,.42),(x,y+l,.44),(x,y+.71*l,z),(x,y-.6,z-.11)],
                  rng.choice(['325651','344f4b','395a52','205954']),reverse=s<0,kind='Hull')
        for y in [-38,21]:
            # Load marks and ladder of draft graduations.
            x=s*(B+.041)
            for j in range(13):
                stripe(x,y,.28+j*.23,s,0,.36 if j%2 else .18,.081,cream)
            for j in range(18):
                def arc(k,r):
                    t=2*pi*k/18
                    return (x,y+s*(1.22+r*cos(t)),1.42+r*sin(t))
                panel([arc(j,.38),arc(j+1,.38),arc(j+1,.29),arc(j,.29)],cream)
            stripe(x+s*.004,y+s*1.22,1.42,s,0,1.14,.084,cream)
        # Worn seams along the hatch crowns, chips around dogging handles.
        for y in [16,-4,-24,-44]:
            for i in range(6):
                p=y-7.5+i*3
                for j in range(8):
                    x=(.49+j*.88+rng.uniform(-.18,.18))*s
                    q=p+(-1)**(i+j)*rng.uniform(.94,1.12)
                    panel(footprint(x,q,9.663,rng.uniform(.11,.77),rng.uniform(.05,.18)),rng.choice(['8e765c','7c6047','917963']))
        for j in range(7):
            # Offset white lozenge on the curved uptake.
            a,b=(j-3.5)*.161,(j-2.5)*.161
            def logo(u,z):
                return (s*2.39*cos(u),-61+s*2.39*sin(u),14.15+z)
            for sign in sides:
                def border(u,h):
                    return logo(u,sign*(1.43-abs(u)*2.2+h))
                panel([border(a,-.17),border(b,-.17),border(b,.17),border(a,.17)],cream)
        for y in [54,56,58,60]:
            wire((s*3.45,y,7.35),(s*3.45,y,8.66),gray,.146)
        wire((s*3.45,54,8.57),(s*3.45,60,8.57),cream,.104)
        box(s*4.77,57.36,7.85,2.05,2.78,1.22,green,.23)
        rod((s*4.77,56.51,8.81),(s*4.77,58.21,8.81),.82,'97866a',12)
        for y in [56.51,58.21]:
            rod((s*4.77,y-.1,8.81),(s*4.77,y+.1,8.81),.99,gray,12)
            rod((s*4.77,y-.17,8.81),(s*4.77,y+.17,8.81),.39,ink,12)
        wire((s*4.77,58.2,8.93),(s*4.41,62.5,8.91),ink,.12)
        rod((s*4.41,62.5,8.01),(s*4.41,62.5,9.14),.46,ochre,10)
        for i in range(5):
            y=33.57+i*.72
            panel([(s*10.174,y-.25,12.84),(s*10.174,y+.25,12.84),
                   (s*10.049,y+.25,13.14),(s*10.049,y-.25,13.14)],glaze[2],reverse=s<0)
    # Drainage lines below the transom rubbing strip.
    for i in range(31):
        x=rng.uniform(-7.7,7.7)
        h=rng.uniform(.22,2.69)
        stripe(x,-74.023,6.94-h/2,0,1,rng.uniform(.045,.22),h,rng.choice(['454c41','325954','306555']))

def bake_ao():
    # Cosine-weighted contact shadows at the corners of every triangle.
    from mathutils.bvhtree import BVHTree
    verts,faces=[],[]
    for points,polys,_,_ in parts.values():
        base=len(verts)
        verts.extend(points)
        faces.extend([[i+base for i in f] for f in polys])
    tree=BVHTree.FromPolygons(verts,faces)
    rays=[]
    for j in range(16):
        r=sqrt((j+.5)/16)
        rays.append((r*cos(j*2.4),r*sin(j*2.4),sqrt(1-r*r)))
    for obj in bpy.context.scene.objects:
        if obj.name.endswith(('Rigging','Glass')):continue
        mesh=obj.data
        paint=mesh.color_attributes[0].data
        for p in mesh.polygons:
            n=p.normal.copy()
            u=n.orthogonal().normalized()
            v=n.cross(u)
            dirs=[u*a+v*b+n*c for a,b,c in rays]
            center=p.center
            for j in p.loop_indices:
                co=mesh.vertices[mesh.loops[j].vertex_index].co
                origin=co.lerp(center,.052)+n*.038
                shade=0
                for ray in dirs:
                    dist=tree.ray_cast(origin,ray,4.1)[3]
                    if dist is not None:shade+=(1-dist/4.1)
                color=paint[j].color
                paint[j].color=(*(component*(1-.71*shade/16) for component in color[:3]),1.)

def write():
    tile=0
    n=ceil(sqrt(sum(len(f) for _,f,_,_ in parts.values())))
    for key,(verts,faces,paint,soft) in parts.items():
        mesh=bpy.data.meshes.new(name+' '+key)
        mesh.from_pydata(list(verts),[],faces)
        mesh.polygons.foreach_set('use_smooth',soft)
        mesh.update()
        if mesh.validate() or any(poly.area<1e-9 for poly in mesh.polygons):
            raise ValueError('Invalid geometry in '+mesh.name)
        attr=mesh.color_attributes.new(name='Finish',type='FLOAT_COLOR',domain='CORNER')
        attr.data.foreach_set('color',[v for col in paint for v in col])
        uv=mesh.uv_layers.new(name='Plate')
        # Unshared UV plates, global across finishes for later detailing.
        for p in mesh.polygons:
            normal=p.normal
            u=normal.orthogonal().normalized()
            v=normal.cross(u)
            coords=[mesh.vertices[i].co for i in p.vertices]
            a=[u.dot(t) for t in coords]
            b=[v.dot(t) for t in coords]
            left,base=min(a),min(b)
            scale=.92/max(max(a)-left,max(b)-base,.001)
            for i,x,y in zip(p.loop_indices,a,b):
                uv.data[i].uv=((tile%n+.04+(x-left)*scale)/n,(tile//n+.04+(y-base)*scale)/n)
            tile+=1
        mat=bpy.data.materials.new(key)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Metallic'].default_value=.24 if key=='Glass' else .08
        shader.inputs['Roughness'].default_value=.24 if key=='Glass' else .62
        node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Finish'
        mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.collection.objects.link(obj)
        print(name,key,sum(len(f)-2 for f in faces),'triangles',sum(p.area<1e-9 for p in mesh.polygons),'degenerate faces')
    bake_ao()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_vertex_color='MATERIAL',export_animations=False)


name,L,B,D,deck,hullpaint,accent,walk='bergen',148,11,8,7,'17675b','e5ac47','596863'
bpy.ops.wm.read_factory_settings(use_empty=True)
emitted=set()
parts=defaultdict(lambda: ({},[],[],[]))
rng=Random(1987)
hull()
holds()
house()
engine()
fittings()
weather()
write()
