"""Skerry and Lofn. Two fictional short-sea traders, Norwegian Sea c. 1987.
From the repository root run blender -t 2 -b --python models/atlantic/coaster.py
Dimensions in metres. Blender X starboard, Y forward, sea at Z=0.
"""
import bpy
from math import sin, cos, pi, ceil, sqrt
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
from random import Random

OUT = Path(__file__).resolve().parents[2]/'results/atlantic'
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

def panel(p,c,smooth=False,reverse=False):
    verts,faces,paint,soft=parts['Windows' if isinstance(c,str) and c in glaze else 'Enamel']
    ids=list(dict.fromkeys(verts.setdefault(tuple(round(k,5) for k in v),len(verts)) for v in p))
    if len(ids)<3:return
    key=tuple(sorted(ids))
    finish=isinstance(c,str) and c in glaze
    if (finish,key) in emitted:return
    emitted.add((finish,key))
    if reverse:ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([(*tone(c,1),1.)]*len(ids))

def connect(a,b,c,soft=False,cap=True):
    for i in range(len(a)):
        panel([a[i-1],a[i],b[i],b[i-1]],c,soft)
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

def rod(a,b,r,c,n=8,tip=None,cap=True):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    connect([a+r*p for p in ring],[b+(tip or r)*p for p in ring],c,n>=7,cap)

def wire(a,b,c=ink,r=.036):
    rod(a,b,r,c,4,cap=False)

def rail(a,b,c=white,step=2.6):
    a,b=Vector(a),Vector(b)
    n=ceil((b-a).length/step)
    for i in range(n+1):
        u=a.lerp(b,i/n)
        wire(u,u+Vector((0,0,1)),c,.049)
    for h in [.49,.98]:
        up=Vector((0,0,h))
        wire(a+up,b+up,c,.053 if h>.5 else .034)
    if ferry and a.z>deck+5:
        wire(a+Vector((0,0,.23)),b+Vector((0,0,.23)),steel,.032)
        wire(a+Vector((0,0,1.05)),b+Vector((0,0,1.05)),cork,.067)

def stripe(x,y,z,u,v,w,h,c):
    # Vertical stencil plane facing outwards.
    panel([(x+a*v,y+a*u,z+b*h) for a,b in [(-w/2,-.5),(w/2,-.5),(w/2,.5),(-w/2,.5)]],c)

def legend(x,y,z,s,text,h,c):
    # Centreline paths on a 6 by 8 signwriter's grid, read bowwards on starboard.
    letters={
        'S': [[(6,8),(1,8),(0,7),(0,5),(1,4),(5,4),(6,3),(6,1),(5,0),(0,0)]],
        'K': [[(0,0),(0,8)],[(0,3),(6,8)],[(2,4.67),(6,0)]],
        'E': [[(6,0),(0,0),(0,8),(6,8)],[(0,4),(5,4)]],
        'R': [[(0,0),(0,8),(5,8),(6,7),(6,5),(5,4),(0,4)],[(2,4),(6,0)]],
        'Y': [[(0,8),(3,4),(6,8)],[(3,4),(3,0)]],
        'L': [[(0,8),(0,0),(6,0)]],
        'O': [[(1,0),(0,1),(0,7),(1,8),(5,8),(6,7),(6,1),(5,0),(1,0)]],
        'F': [[(0,0),(0,8),(6,8)],[(0,4),(5,4)]],
        'N': [[(0,0),(0,8),(6,0),(6,8)]],
    }
    for k,char in enumerate(text):
        for path in letters[char]:
            for (a,b),(d,e) in zip(path,path[1:]):
                length=sqrt((d-a)**2+(e-b)**2)
                dy,dz=(e-b)/length*.56,-(d-a)/length*.56
                panel([(x,y+s*h*((k-(len(text)-1)/2)*1.13+(u-3+t*dy-l*dz)/8),
                        z+h*((v-4+t*dz+l*dy)/8))
                       for u,v,t,l in [(a,b,1,-.5),(d,e,1,.5),(d,e,-1,.5),(a,b,-1,-.5)]],c,reverse=s<0)

# Stations store longitudinal fraction of half-length, waterline breadth
# fraction, freeboard breadth fraction, draft ratio, sheer rise.
def hull():
    global rows
    aft=.90 if ferry else .76
    stations=[(-1,aft-.10,aft,.14,.34),(-.96,aft-.06,aft+.05,.21,.23),
        (-.91,.88 if ferry else .81,.964,.43,.14),(-.84,.923,.98,.67,.06),
        (-.77,.969,1,.84,.02),(-.68,.993,1,.97,0),(-.58,1,1,1,0),
        (.37,1,1,1,0),(.50,.988,1,1,0),(.61,.929,.975,1,.08),
        (.71,.815,.914,.98,.36),(.80,.636,.79,.92,.91),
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
        h=deck+r
        draft=D*d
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
            accent,hullpaint,hullpaint]
    for a,b in zip(rows,rows[1:]):
        for s in sides:
            A=[(s*x,y,z) for x,y,z in a]
            C=[(s*x,y,z) for x,y,z in b]
            for i,col in enumerate(colors):
                panel([A[i],C[i],C[i+1],A[i+1]],tone(col,rng.uniform(.958,1.044)),True,s<0)
            # Deck, capping strake, and bulwark above sheer.
            x,y,z=A[-1]
            p,q,r=C[-1]
            panel([(0,y,z),A[-1],C[-1],(0,q,r)],walk,False,s<0)
            bits=[A[-1],C[-1],(p,q,r+.66),(x,y,z+.66)]
            panel(bits,white if ferry else hullpaint,False,s<0)
            inner=[(u-s*.12,v,w) for u,v,w in bits]
            panel(inner,cream if ferry else green,False,s>0)
            panel([inner[3],bits[3],bits[2],inner[2]],ink,False,s<0)
            wire((x,y,z+.66),(p,q,r+.66),ink,.09)
            if not ferry or y>34 or y<-41:
                rail((x,y,z+.66),(p,q,r+.66),cream,3.6)
    for k in (0,-1):
        row=rows[k]
        for i,col in enumerate(colors):
            if not i:continue
            x,y,z=row[i];p,q,r=row[i+1]
            panel([(-x,y,z),(x,y,z),(p,q,r),(-p,q,r)],col,False,k!=0)
    # Arched afterbody, lugs, shaft housings and fixed rudder blades.
    for s in (sides if ferry else [0]):
        x=s*B*.44
        rod((x,-.327*L,-.70*D),(x,-.424*L,-.70*D),.72,rust,10,.39)
        rod((x,-.423*L,-.70*D),(x,-.443*L,-.70*D),.39,ochre,10,.12)
        for i in range(4):
            a=i*pi/2
            def blade(r,u,v):
                return (x+r*cos(a)-u*sin(a),-.434*L+v,-.70*D+r*sin(a)+u*cos(a))
            panel([blade(.19,-.17,-.08),blade(.32*D,-.21,-.14),blade(.31*D,.43,.07),
                   blade(.20*D,.63,.14),blade(.15,.15,.07)],ochre)
        box(x,-.46*L,-.58*D,.36,2.15,.81*D,rust,.12)
    for s in sides:
        # Painted scale marks, abrasion streaks and deck fittings.
        for j in range(9):
            stripe(s*(B+.022),-L*.259,-1.05+j*.30,s,0,.32 if j%2 else .19,.056,cream)
        # A continuous turn of bilge and intermittent laps on the level midbody.
        for a,b in zip(rows,rows[1:]):
            for j,detail in [(5,'722f2a'),(8,'39434a'),(11,hullpaint)]:
                x,y,z=a[j]
                X,Y,Z=b[j]
                if j==5 and (y<-.358*L or Y>.367*L):continue
                wire((s*x,y,z),(s*X,Y,Z),tone(detail,.7),.043 if j==5 else .024)
        # Vertical butt seams, boot topping scuffs and oxide beneath freeing ports.
        for j in range(-5,5):
            y=j*5.81
            x=s*(B+.014)
            if abs(y)>4:stripe(x,y,1.64,s,0,.024,2.27,tone(hullpaint,.6))
            if not ferry:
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
        for j in range(23):
            y=rng.uniform(-L*.264,L*.175)
            h=rng.uniform(.19,1.04)
            stripe(s*(B+.012),y,deck-.015-h/2,s,0,rng.uniform(.025,.13),h,tone(hullpaint,.68))
        for i in [0,1,2,3]:
            y=.402*L+i*1.25
            box(s*2.35,y,deck+2.1,.53,.59,3.14,gray)
            rod((s*2.35,y,deck+3.65),(s*2.35,y,deck+3.82),.48,ink)
        # Drop cable leads and paired mooring drums on the raised bow.
        box(s*1.62,L*.387,deck+1.26,2.6,2.4,2.05,steel,.28)
        rod((s*.48,L*.387,deck+2.7),(s*2.7,L*.387,deck+2.7),.68,ink,12)
        for w in [.5,1.04,2.23,2.7]:
            rod((s*w,L*.387,deck+2.7),(s*(w+.08),L*.387,deck+2.7),.81,gray,12)
        legend(s*(B+.032),-1,deck*.48,s,name.upper(),1.55 if ferry else 1.39,white)
    mast(L*.453,deck+1.74,6.5,cream,False)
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
    if not ferry:
        rail((-B*.75,-.5*L,deck+.34),(B*.75,-.5*L,deck+.34))
    for s in sides:
        if ferry:continue
        x=B*.52*s
        y=-.473*L
        box(x,y,deck+.71,1.36,1.91,1.12,gray,.26)
        rod((x,y-.75,deck+1.31),(x,y+.75,deck+1.31),.48,ink,10)
        for v in [-.75,.6]:
            rod((x,y+v,deck+1.31),(x,y+v+.15,deck+1.31),.58,steel,10)


def mast(y,z,h,c,bridge=True):
    rod((0,y,z),(0,y,z+h),.22,c,8,.081)
    for ratio,span in [(.42,2.36),(.66,1.7),(.90,.95)]:
        u=z+ratio*h
        box(0,y,u,span*2,.21,.13,c)
        for s in sides:
            wire((0,y,u-.77),(span*s,y,u),c,.064)
            rod((span*s,y,u),(span*s,y,u+.32),.105,amber if ratio>.7 else white)
    if bridge:
        for s in sides:
            wire((s*1.45,y,z+h*.66),(s*1.45,y,z+h*.66+1.8),cream,.037)
            wire((s*2.22,y,z+h*.42),(s*2.22,y,z+h*.42+2.24),ink,.027)
            rod((s*1.52,y-1,z),(s*.07,y,z+.61*h),.17,c,6,.10)
            wire((s*3.8,y+1,z),(0,y,z+.78*h),ink,.027)
        box(0,y+.62,z+h*.57,.87,1.92,.18,c)
        box(0,y+1.14,z+h*.57+.32,3.07,.34,.45,white,.09)

def house(x,y,z,w,l,h,c,step=2.05,bridge=False):
    # Angled bridge corners and projecting visor.
    r=min(1.2,l*.165) if bridge else .32
    box(x,y,z+h*.5,w,l,h,c,r)
    box(x,y,z+h-.15,w+.38,l+.4,.28,white,r+.08)
    box(x,y,z+h+.018,w+.15,l+.19,.08,walk,r+.04)
    for s in sides:
        for face,span in [(0,l),(1,w)]:
            count=max(2,int((span-r*2)/step))
            pitch=(span-2*r-.65)/count
            for i in range(count):
                pos=(i-(count-1)*.5)*pitch
                if i==0 and not face and not bridge:continue
                a,b= (s*w/2+s*.026,pos) if not face else (pos,s*l/2+s*.026)
                width=pitch*(.91 if bridge else .65)
                height=h*(.54 if bridge else .39)
                u,v=(s,0) if not face else (0,-s)
                stripe(x+a,y+b,z+h*.57,u,v,width,height,rng.choice(glaze))
                if ferry and not bridge:
                    # The glazing sits inside a raised metal surround. Rain
                    # hoods throw a narrow shadow under the passenger deck.
                    px,py,pz=x+a,y+b,z+h*.57
                    depth=.12
                    def frame(dx,dy,t):
                        return [(px+v*dx*j+u*t,py+u*dx*j-v*t,pz+dy*k)
                                for j,k in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                    w2,h2=width*.5,height*.5
                    outer=frame(w2+.063,h2+.063,depth)
                    connect(frame(w2+.063,h2+.063,-.026),outer,steel,cap=False)
                    inner=frame(w2,h2,depth)
                    connect(outer,inner,gray,cap=False)
                    connect(inner,frame(w2,h2,0),ink,cap=False)
                    stripe(px+u*.017,py-v*.017,pz+h2*.64,u,v,width,.17,'476979')
                    if not face and i%4==1:
                        stripe(px+u*.03,py,pz,u,v,.054,height,steel)
                if bridge:
                    # Reflected sky along the top of each pane, with one wiper.
                    px,py=x+a+u*.015,y+b-v*.015
                    stripe(px,py,z+h*.57+height*.4,u,v,width,.18,'507587')
                    base=Vector((px+u*.014,py-v*.014,z+h*.57-height*.5))
                    wire(base,base+Vector((v*width*.29,u*width*.29,height*.74)),ink,.036)
                if not face:
                    stripe(x+a,y+b,z+h*.57+height*.5+.067,u,v,width+.11,.087,steel)
        if ferry and not bridge:
            box(x+s*(w*.5+.15),y,z+h*.805,.41,l-.68,.095,cream)
            box(x+s*(w*.5+.05),y,z+.77,.17,l-.65,.105,'41676d')
            for i in range(int(l//7)):
                box(x+s*(w*.5+.092),y-l/2+3.07+7*i,z+.42,.18,.84,.63,gray)
        if bridge:
            # Narrow sunshade, housings and the sidelights on the bridge wings.
            a=x+s*(w*.5-.29)
            box(a,y,z+h+.24,.62,2.13,.42,cream,.16)
            rod((a,y+.47,z+h+.45),(a,y+.47,z+h+.73),.22,'3c9160' if s>0 else red,10)
            rod((a,y-.38,z+h+.41),(a,y-.38,z+h+2.81),.041,ink,6)
            for sign in sides:
                a=x+s*w*.5
                b=y+sign*l*.5
                stripe(a-s*r*.49,b-sign*r*.49,z+.57*h,s*.707,-sign*.707,r*1.31,h*.54,glaze[1])
        else:
            # Side access door, porthole and handle.
            v=y-l*.5+r+.58
            box(x+s*(w*.5+.05),v,z+1.08,.08,.89,2.01,steel)
            stripe(x+s*(w*.5+.097),v,z+1.58,s,0,.42,.41,glaze[1])
            stripe(x+s*(w*.5+.099),v+.29,z+1.11,s,0,.19,.073,ink)

def ring(x,y,z,s):
    # Life ring on the outboard railing.
    n=16
    for i in range(n):
        a,b=i*2*pi/n,(i+1)*2*pi/n
        def p(t):return (s*x,y+.389*sin(t),z+.389*cos(t))
        wire(p(a),p(b),cream if i%4==0 else orange,.105)
        if i%4==0:wire((s*(x-.14),p(a)[1],p(a)[2]),p(a),ink,.041)

def boat(x,y,z):
    for s in sides:
        p=y+s*2.66
        rod((x*.82,p,z),(x*.82,p,z+2.68),.12,cream)
        rod((x*.82,p,z+2.68),(x,p,z+3.15),.14,cream)
        wire((x,p,z+3.15),(x,p,z+.65),ink)
    points=[(-3.52,0),(-3.05,.77),(-2.31,1.11),(1.86,1.12),(2.78,.84),(3.61,0)]
    shape=[(x+a,y+b) for b,a in points]+[(x-a,y+b) for b,a in points[-2:0:-1]]
    rings=[[(x+(u-x)*k,y+(v-y)*k,z+h) for u,v in shape] for k,h in [(.59,.19),(1,.83),(1,1.11),(.76,1.62),(.5,1.66)]]
    for j,c in enumerate([orange,cream,orange,'bf5525']):
        connect(rings[j],rings[j+1],c,cap=False)
    panel(rings[0],orange,reverse=True)
    panel(rings[-1],orange)
    box(x,y,z+1.79,1.3,2.04,.66,orange,.28)
    for s in sides:
        stripe(x+s*.66,y,z+1.86,s,0,1.15,.26,glaze[1])

def stack(x,y,z,w,l,h,c):
    def shape(r):
        return footprint(x,y-.18*h*r,z+h*r,w*(1-r*.12),l*(1-r*.12),.39)
    for r,v,color in [(0,.64,c),(.64,.74,cream),(.74,.84,c),(.84,1,rubber)]:
        connect(shape(r),shape(v),color,cap=False)
    panel(shape(1),ink)
    for i in [-.17,.17]:
        rod((x+w*i,y-.18*h,z+h-.1),(x+w*i,y-.19*h,z+h+.47),w*.13,ink,10)
    for s in sides:
        x1=x+s*(w*.482+.02)
        for k in [-1,1]:
            stripe(x1,y-.072*h+k*.19*l,z+.37*h,s,0,.10*l,.34*h,cream)

def hatch(x,y,z,w,l):
    box(x,y,z+.14,w,l,.28,ink,.12)
    box(x,y,z+.28,w-.09,l-.09,.13,gray,.11)
    for j in range(4):
        box(x,y+(j-1.5)*l*.197,z+.36,w*.94,.09,.075,steel)

def cargo():
    palette=['9a4639','a45740','884232','d4d0b9','30506a','395868','bb8435','2f6558','973a2c']
    # Port and starboard rails remain passable. Two open wells between holds.
    for y,levels in [(-23,[2,2,2,2,2,1]),(-5.25,[1,2,2,2,2,2]),(7.5,[2,3,3,3,3,2]),(25.25,[1,2,2,2,2,2])]:
        box(0,y,deck+.43,15.8,12.68,.85,hullpaint,.21)
        box(0,y,deck+.91,15.9,12.56,.17,steel)
        for i,count in enumerate(levels):
            x=(i-2.5)*2.51
            for j in range(count):
                z=deck+1.02+2.61*j
                short=(j+i+int(y))%3==0
                length=6.04 if short else 12.19
                for q in ([-3.075,3.075] if short else [0]):
                    p=y+q
                    c=tone(rng.choice(palette),rng.uniform(.86,1.065))
                    box(x,p,z+1.28,2.44,length,2.56,c)
                    for s in sides:
                        if (0<=i+s<len(levels)) and levels[i+s]>j:continue
                        a=x+s*1.232
                        for k in range(int(length/.33)):
                            stripe(a,p+(k-(int(length/.33)-1)*.5)*.33,z+1.28,s,0,.126,2.24,tone(c,.61))
                        for h in [.09,2.47]:
                            stripe(a,p,z+h,s,0,length,.085,tone(c,.46))
                        stripe(a+s*.01,p-s*(length*.5-.72),z+1.94,s,0,.86,.42,cream)
                        for k in range(3):
                            stripe(a+s*.021,p-s*(length*.5-.98+.26*k),z+1.94,s,0,.114,.26,c)
                    if j==count-1:
                        for s in sides:
                            wire((x+s*1.15,p-length*.5,z+2.57),(x+s*1.15,p+length*.5,z+2.57),tone(c,1.26),.045)
                    for s in sides:
                        if s*q<0:continue
                        b=p+s*(length*.5+.013)
                        stripe(x,b,z+1.26,0,-s,2.21,2.32,tone(c,.8))
                        for k in [-.89,-.24,.24,.89]:
                            stripe(x+k,b+s*.012,z+1.26,0,-s,.047,2.34,steel)
                        stripe(x+.58,b+s*.02,z+1.88,0,-s,.44,.2,cream)

def crane(y,s):
    z=deck
    h=10.82
    # Keep the shorter after boom clear of the wheelhouse silhouette.
    reach,rise=(10.0,2.94) if s<0 else (16,.71)
    def height(f):
        return z+h-.38+(rise+.38)*(f*reach-.3)/(reach-.3)
    rod((0,y,z),(0,y,z+h-3.2),1.39,ochre,16,.99)
    for h1,h2,r,c in [(h-3.2,h-2.88,1.2,ink),(h-2.88,h-2.6,1.65,yellow)]:
        rod((0,y,z+h1),(0,y,z+h2),r,c,16)
    box(0,y,z+h-1.65,3.35,3.86,1.87,yellow,.29)
    box(0,y-s*1.17,z+h-.14,2.81,1.52,2.57,ochre,.25)
    for k in sides:
        for i in range(6):
            stripe(k*1.69,y-s*.39,z+h-2.21+i*.17,k,0,1.64,.079,ink)
        rod((k*.56,y+s*.8,z+h-.32),(k*.44,y+s*7.81,height(7.81/reach)-.23),.15,ink,8)
        rod((k*.56,y+s*.8,z+h-.32),(k*.49,y+s*4.81,height(4.81/reach)-.17),.21,ochre,8)
    for k in sides:
        rod((-s*.71+k*.33,y+.99*s,z+.27),(-s*.71+k*.33,y+.99*s,z+h-2.67),.062,white,6)
    for i in range(19):
        wire((-s*.71-.33,y+.99*s,z+.48+i*.39),(-s*.71+.33,y+.99*s,z+.48+i*.39),white,.044)
    box(1.36*s,y+s*.32,z+h-.04,1.49,1.72,2.18,cream,.22)
    stripe(s*2.12,y+s*.32,z+h+.27,s,0,1.18,1.07,glaze[3])
    stripe(1.36*s,y+s*1.2,z+h+.27,0,-s,1.03,1.07,glaze[0])
    for k in sides:
        rod((k*1.05,y-.81*s,z+h+.5),(k*.40,y-1.08*s,z+h+4.5),.26,yellow,6,.17)
        rod((k*.94,y+.49*s,z+h-1.07),(k*.40,y-1.08*s,z+h+4.5),.21,ochre,6,.15)
        for fac in [.67,1]:
            wire((k*.34,y-s*1.09,z+h+4.5),(k*.23,y+s*reach*fac,height(fac)+.18),ink,.048)
    rod((-.64,y-s*1.09,z+h+4.5),(.64,y-s*1.09,z+h+4.5),.39,rubber,12)
    rod((0,y+.3*s,z+h-.38),(0,y+reach*s,z+h+rise),.74,yellow,6,.31)
    rod((-.54,y+reach*s,z+h+rise),(.54,y+reach*s,z+h+rise),.42,ochre,12)
    for k in sides:
        wire((k*.22,y+reach*s,z+h+rise),(k*.10,y+reach*s,z+h+rise-1.52),ink,.044)
    rod((-.28,y+reach*s,z+h+rise-1.52),(.28,y+reach*s,z+h+rise-1.52),.32,rubber,8)

def skerry():
    cargo()
    for s,y in [(-1,-14.125),(1,16.375)]:crane(y,s)
    house(0,-40,deck,16.41,17.6,3,cream)
    house(0,-40,deck+3,11.45,15.8,3,cream)
    house(0,-38,deck+6,11.45,11.44,3,cream)
    house(0,-35.15,deck+9,16.8,6.74,2.95,cream,1.43,True)
    stack(0,-45.71,deck+6,4.55,4.21,8.3,red)
    mast(-35.17,deck+12,7.79,cream)
    for s in sides:
        boat(7.31*s,-42,deck+3)
        ring(8.32,-35.55,deck+3.68,s)
        ring(8.32,-46.52,deck+3.68,s)
        for h,a,b,x in [(3,-48.35,-31.65,8.15),(6,-47.5,-32.5,5.68),(9,-43.23,-38.6,5.65)]:
            rail((x*s,a,deck+h),(x*s,b,deck+h))
        rod((s*5.66,-34.95,deck+6),(s*7.67,-34.95,deck+9),.16,cream)
        box(4.18*s,-45.4,deck+6.72,1.91,3.96,1.43,steel,.24)
        hatch(4.92*s,-34.47,deck+12,1.83,3.57)
        hatch(4.01*s,35.7,deck+.31,2.65,3.42)
        for y in [-50.06]:
            rod((s*4.37,y,deck+.21),(s*4.37,y,deck+1.49),.39,ink,8)
            rod((s*4.37,y,deck+1.49),(s*4.37,y,deck+1.68),.55,gray,8)

def ramp():
    y=-L/2+.62
    z=deck+.32
    box(0,y,z+4.57,12.27,.63,9.15,'495760',.18)
    # Raised loading ramp, anti-slip tyre tracks and hinged steel landing lip.
    for s in sides:
        for k in [1.26,3.46]:
            box(s*k,y+.36,z+4.61,.98,.11,8.73,rubber)
            for j in range(24):
                box(s*k,y+.45,z+.51+j*.35,.96,.094,.062,gray)
    for s in sides:
        box(s*5.66,y+.42,z+4.62,.51,.24,9.04,yellow)
        for j in range(12):
            wire((s*5.87,y+.558,z+j*.71+.21),(s*5.45,y+.558,z+j*.71+.63),rubber,.13)
        for j in range(3):
            a=z+[.32,3.11,6.24][j]
            b=z+[2.94,6.12,8.94][j]
            wire((s*5.75,y-.51,a),(s*2.86,y-.51,b),steel,.096)
            wire((s*2.86,y-.51,b),(0,y-.51,a),steel,.096)
        for j in range(4):
            x=s*(j*1.41+.73)
            box(x,y+.32,z+9.15,1.36,.98,.31,ochre,.13)
            rod((x-.53,y+.81,z+9.15),(x+.53,y+.81,z+9.15),.144,ink,8)
    for i in range(13):
        x=(i-6)*.96
        box(x,y-.38,z+4.56,.18,.21,9.11,steel)
        sign=1 if x<0 else -1
        wire((x-sign*.34,y-.54,z+7.84),(x+sign*.34,y-.54,z+8.64),yellow,.13)
    for h in [.26,3.02,6.2,9.02]:
        box(0,y-.49,z+h,12.25,.15,.21,gray)
    for s in sides:
        # Stern gate towers and cross-pins carry each cylinder back to the deck.
        box(s*7.38,-40.54,deck+4.52,1.68,2.52,8.69,cream,.27)
        box(s*7.38,-40.54,deck+8.88,1.89,2.66,.27,orange,.22)
        box(s*7.38,-40.54,deck+9.24,.88,.83,.46,ink)
        stripe(s*7.38,-40.98,deck+9.25,0,1,.65,.34,amber)
        for h in [3.2,5.47,7.74]:
            rod((s*7.14,-40.54,deck+h),(s*8.29,-40.54,deck+h),.37,steel,10)
            rod((s*8.29,-40.54,deck+h),(s*8.33,-40.54,deck+h),.25,ink,10)
        rod((s*6.48,y,z+.46),(s*6.48,y+5.89,z+5.12),.24,ink,8)
        rod((s*6.48,y+5.89,z+5.12),(s*7.26,y+5.89,z+5.12),.43,gray,10)
        wire((s*6.21,y,z+8.62),(s*7.24,-40.67,deck+8.89),ink,.08)
        rod((s*6.21,y,z+8.62),(s*5.69,y,z+8.62),.29,gray,8)
        rod((s*6.48,y,z+6.16),(s*6.48,y+2.3,z+3.79),.22,steel,8)
        rod((s*6.48,y+2.3,z+3.79),(s*6.48,y+4.9,z+.63),.37,ochre,8)
        for h in [.72,2.16,3.6,5.04,6.48,7.92]:
            box(s*6.02,y+.01,z+h,.26,.97,.72,orange)
        box(7.49*s,-42.54,deck+1.53,1.67,6.55,2.64,white,.34)
    rod((-5.86,y,z+.21),(5.86,y,z+.21),.49,rubber,14)

def lofn():
    ramp()
    # Enclosed car deck with a shaded promenade beneath the saloon overhang.
    box(0,-3.5,deck+2.58,17.81,71.34,5.15,white,1.36)
    box(0,-3.5,deck+4.63,17.94,71.43,.58,accent,1.43)
    box(0,-3.5,deck+5.17,18.23,71.55,.34,white,1.52)
    box(0,-3.5,deck+5.36,18.08,71.41,.11,walk,1.5)
    for s in sides:
        for y in [-34.5,-31.5,-28.5,-25.5,-16,-13,-10,-7,-4,-1,2,5,8,11,14,17,25.8,28.8]:
            rod((s*8.89,y,deck+3.52),(s*8.98,y,deck+3.52),.47,steel,10)
            rod((s*8.98,y,deck+3.52),(s*9.02,y,deck+3.52),.36,glaze[1],10)
        for y in [-20.62,21.54]:
            box(s*8.98,y,deck+2.14,.16,5.27,4.27,gray)
            box(s*9.09,y,deck+2.1,.09,4.98,4.01,cream)
            for h in [.44,1.31,2.18,3.05,3.92]:
                stripe(s*9.157,y,deck+h,s,0,4.96,.081,gray)
        for y in range(-33,30,5):
            box(s*9.07,y,deck+.92,.48,3.94,.61,rubber,.16)
            box(s*8.64,y,deck+6.97,.27,.3,3.16,white)
        rail((8.93*s,-37.2,deck+5.4),(8.93*s,30.1,deck+5.4))
    house(0,-2.91,deck+5.4,14.62,64.51,3.1,cream,1.87)
    box(0,-2.91,deck+8.4,17.96,64.88,.32,white,.77)
    box(0,-2.91,deck+8.57,17.71,64.68,.11,walk,.76)
    house(0,4.8,deck+8.62,11.62,46.1,3.06,white,1.69)
    house(0,19.55,deck+11.68,12.43,15.75,2.8,cream)
    house(0,23.67,deck+14.48,17.66,7.46,2.91,white,1.55,True)
    mast(23.5,deck+17.39,7.69,cream)
    mast(-27.76,deck+8.62,10.51,white,False)
    for y,w,h in [(-38.95,7.37,5.4),(31.9,7.26,5.4),(29.28,7.91,8.62),(-17.95,5.33,11.68),(11.95,5.67,14.48)]:
        rail((-w,y,deck+h),(w,y,deck+h),cream,1.71)
    for s in sides:
        rail((7.37*s,-38.95,deck+5.4),(8.93*s,-37.2,deck+5.4))
        rail((7.26*s,31.9,deck+5.4),(8.93*s,30.1,deck+5.4))
        rail((7.91*s,29.28,deck+8.62),(8.73*s,28,deck+8.62))
        rail((8.5*s,-34.8,deck+8.62),(8.73*s,-34,deck+8.62))
        rail((5.67*s,11.95,deck+14.48),(5.92*s,19.6,deck+14.48))
        box(3.12*s,15.12,deck+14.82,2.46,3.41,.69,steel,.24)
        for i in range(5):
            box(3.12*s,14.01+i*.55,deck+15.21,2.33,.32,.21,cream)
        rail((s*8.73,-34,deck+8.62),(s*8.73,28,deck+8.62))
        rail((s*5.76,-17.41,deck+11.68),(s*5.76,11.33,deck+11.68))
        for y in [-32,-16,-4.52,5,19.57]:
            ring(8.92,y,deck+9.24,s)
            ring(9.08,y,deck+6.02,s)
        for y in [-11.73,.38]:
            boat(s*7.42,y,deck+8.62)
        for y in [8,10.3,12.6,14.9,17.2]:
            box(7.45*s,y,deck+8.94,2.31,1.31,.59,gray)
            rod((s*6.67,y,deck+9.89),(s*8.24,y,deck+9.89),.62,cream,12)
            for u in [6.91,7.91]:
                rod((s*u,y,deck+9.89),(s*(u+.12),y,deck+9.89),.66,orange,12)
        box(s*4.64,-22.53,deck+10.27,5.82,7.42,3.31,cream,.54)
        for k in range(7):
            stripe(s*7.58,-22.53,deck+9.72+k*.26,s,0,5.72,.155,ink)
        stack(s*4.64,-22.53,deck+11.93,4.31,6.65,7.05,'c53424')
        for y in [-9,-1,7]:
            hatch(s*2.87,y,deck+11.7,3.24,5.39)
        rod((s*5.44,24,deck+11.68),(s*8.15,24,deck+14.48),.18,white)
        hatch(s*4.87,24,deck+17.4,2.81,3.76)
        for y in [-30.96,-28.43]:
            for k in [-1,1]:
                box(s*4.71+k*1.52,y,deck+8.93,.094,.62,.62,steel)
                box(s*4.71+k*1.52,y-.31,deck+9.24,.094,.09,1.11,steel)
            for i in range(4):
                box(s*4.71,y-.23+.15*i,deck+9.21,4.01,.129,.107,cork)
            for i in range(3):
                box(s*4.71,y-.34,deck+9.42+i*.17,4.01,.132,.142,cork)
    rail((-8.5,-34.8,deck+8.62),(8.5,-34.8,deck+8.62))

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
        shader.inputs['Metallic'].default_value=.24 if key=='Windows' else .08
        shader.inputs['Roughness'].default_value=.24 if key=='Windows' else .62
        node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Finish'
        mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.collection.objects.link(obj)
        print(name,key,sum(len(f)-2 for f in faces),'triangles',sum(p.area<1e-9 for p in mesh.polygons),'degenerate faces')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_vertex_color='MATERIAL',export_animations=False)

for name,L,B,D,deck,hullpaint,accent,walk in [
        ('skerry',108,9.25,5.35,4.35,'155256','eeac4b','65726b'),
        ('lofn',94,9.1,4.4,4.5,'193b56','ed6124','51746e')]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    emitted=set()
    parts=defaultdict(lambda: ({},[],[],[]))
    ferry=name=='lofn'
    rng=Random(1987+L)
    hull()
    (lofn if ferry else skerry)()
    write()
