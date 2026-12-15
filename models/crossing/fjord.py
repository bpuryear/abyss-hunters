"""FJORD • 1987 geared liner, metres, +Y bow, Z=0 sea, 148 × 22 × 8.
Run blender -t 2 -b --python models/crossing/fjord.py
Shares the shipyard construction primitives and deck fittings of atlantic/coaster.py.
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

def panel(p,c,smooth=False,reverse=False):
    verts,faces,paint,soft=parts['Glass' if isinstance(c,str) and c in glaze else category]
    ids=list(dict.fromkeys(verts.setdefault(tuple(round(k,5) for k in v),len(verts)) for v in p))
    if len(ids)<3:return
    key=tuple(sorted(ids))
    finish=id(verts)
    if (finish,key) in emitted:return
    emitted.add((finish,key))
    if reverse:ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([tuple(min(1,k) for k in tone(c,1))+(1.,)]*len(ids))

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
    global category
    old=category
    if c==ink and r<.071:category='Rigging'
    rod(a,b,r,c,4,cap=False)
    category=old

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
        'J': [[(2,8),(6,8),(6,1),(5,0),(1,0),(0,1),(0,2)]],
        'D': [[(0,0),(0,8),(4,8),(6,6),(6,2),(4,0),(0,0)]],
        'R': [[(0,0),(0,8),(5,8),(6,7),(6,5),(5,4),(0,4)],[(2,4),(6,0)]],
        'O': [[(1,0),(0,1),(0,7),(1,8),(5,8),(6,7),(6,1),(5,0),(1,0)]],
        'F': [[(0,0),(0,8),(6,8)],[(0,4),(5,4)]],
    }
    for k,char in enumerate(text):
        for path in letters[char]:
            for (a,b),(d,e) in zip(path,path[1:]):
                length=sqrt((d-a)**2+(e-b)**2)
                dy,dz=(e-b)/length*.56,-(d-a)/length*.56
                panel([(x,y+s*h*((k-(len(text)-1)/2)*1.04+(u-3+t*dy-l*dz)/8),
                        z+h*((v-4+t*dz+l*dy)/8))
                       for u,v,t,l in [(a,b,1,-.5),(d,e,1,.5),(d,e,-1,.5),(a,b,-1,-.5)]],c,reverse=s<0)

# Stations store longitudinal fraction of half-length, waterline breadth
# fraction, freeboard breadth fraction, draft ratio, sheer rise.
def hull():
    global rows,category
    category='Hull'
    aft=.48
    stations=[(-1,aft-.10,aft,.14,.34),(-.96,.48,.63,.21,.23),
        (-.91,.69,.804,.43,.14),(-.84,.825,.92,.67,.06),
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
        draft=D*min(d,1)
        y=u*L/2
        stem=max(0,(u-.92)/.08)
        y0=y-stem*2.35
        fullness=max(.15,min(1,(.99-abs(u))*3.45))
        w,g=min(w,1),min(g,1)
        xs=w*B
        row=[(0,y0,-draft),(.61*xs*fullness,y0,-draft),(.83*xs*fullness,y0,-.968*draft),
             (xs*(.31+.64*fullness),y0,-.82*draft),(xs*(.69+.296*fullness),y0,-.58*draft),
             (xs*(.92+.079*fullness),y0,-.225*draft),(xs,y0,-.083*draft),(xs,y0,0)]
        for z in [.48,.89,h-1.35,h-.32,h]:
            t=z/h
            row.append((B*(w+(g-w)*t),y0+(y-y0)*t,z))
        rows.append(row)
    colors=['642e26','6c3029','823528','933d2e','a34632','97402e','442f2a','222f34','29485a',
            hullpaint,'16394f',cream]
    for a,b in zip(rows,rows[1:]):
        for s in sides:
            A=[(s*x,y,z) for x,y,z in a]
            C=[(s*x,y,z) for x,y,z in b]
            for i,col in enumerate(colors):
                panel([A[i],C[i],C[i+1],A[i+1]],tone(col,rng.uniform(.958,1.044)),True,s<0)
            # Tapered oxide drips, projected onto the flare of each shell plate.
            if A[9][1]>28 or C[9][1]<-43:
                for _ in range(int(abs(A[9][1]-C[9][1])*.87)+1):
                    t=rng.uniform(.12,.88)
                    width=min(.09,rng.uniform(.025,.13)/(C[9][1]-A[9][1]))
                    def mark(u,h):
                        low=Vector(A[9]).lerp(Vector(C[9]),u)
                        top=Vector(A[10]).lerp(Vector(C[10]),u)
                        return low.lerp(top,h)+Vector((s*.022,0,0))
                    h=rng.uniform(.45,.96)
                    panel([mark(t,h),mark(t+width*.22,h),mark(t+width,1),mark(t-width*.15,1)],
                          rng.choice(['573f34','674432','1b3442']),reverse=s<0)
            # Deck, capping strake, and bulwark above sheer.
            category='Detail'
            x,y,z=A[-1]
            p,q,r=C[-1]
            panel([(0,y,z),A[-1],C[-1],(0,q,r)],walk,False,s<0)
            bits=[A[-1],C[-1],(p,q,r+.66),(x,y,z+.66)]
            panel(bits,hullpaint,False,s<0)
            inner=[(u-s*.12,v,w) for u,v,w in bits]
            panel(inner,green,False,s>0)
            panel([inner[3],bits[3],bits[2],inner[2]],ink,False,s<0)
            wire((x,y,z+.66),(p,q,r+.66),ink,.09)
            rail((x,y,z+.66),(p,q,r+.66),cream,3.6)
            category='Hull'
    for k in (0,-1):
        row=rows[k]
        for i,col in enumerate(colors):
            if not i:continue
            x,y,z=row[i];p,q,r=row[i+1]
            panel([(-x,y,z),(x,y,z),(p,q,r),(-p,q,r)],col,False,k!=0)
    category='Detail'
    # Arched afterbody, lugs, shaft housings and fixed rudder blades.
    x=0
    rod((x,-.327*L,-.70*D),(x,-.424*L,-.70*D),.72,rust,10,.39)
    rod((x,-.423*L,-.70*D),(x,-.443*L,-.70*D),.39,ochre,10,.12)
    for i in range(4):
        a=i*pi/2
        def blade(r,u,v):
            return (x+r*cos(a)-u*sin(a),-.434*L+v,-.70*D+r*sin(a)+u*cos(a))
        # The bronze screw has pitched blades with a thickened leading edge.
        root=[(.16,-.2),(.93,-.42),(1.83,-.42),(2.22,-.21),(2.27,.23),(2.11,.62),(1.69,.79),(.68,.48),(.16,.21)]
        connect(*[[blade(r,u,u*.41+dy) for r,u in root] for dy in (.062,-.062)],ochre)
    box(x,-.46*L,-.58*D,.48,3.65,.81*D,rust,.12)
    for s in sides:
        category='Hull'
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
        for j in range(-7,5):
            y=j*5.81
            x=s*(B+.014)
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
        for j in range(23):
            y=rng.uniform(-L*.264,L*.175)
            h=rng.uniform(.19,1.04)
            stripe(s*(B+.012),y,deck-.015-h/2,s,0,rng.uniform(.025,.13),h,tone(hullpaint,.68))
        category='Detail'
        for i in [0,1,2,3]:
            y=.402*L+i*1.25
            box(s*2.35,y,deck+2.1,.53,.59,3.14,gray)
            rod((s*2.35,y,deck+3.65),(s*2.35,y,deck+3.82),.48,ink)
        # Drop cable leads and paired mooring drums on the raised bow.
        box(s*1.62,L*.387,deck+1.26,2.6,2.4,2.05,steel,.28)
        rod((s*.48,L*.387,deck+2.7),(s*2.7,L*.387,deck+2.7),.68,ink,12)
        for w in [.5,1.04,2.23,2.7]:
            rod((s*w,L*.387,deck+2.7),(s*(w+.08),L*.387,deck+2.7),.81,ochre if w in (.5,2.7) else gray,12)
        legend(s*(B+.032),18,deck*.54,s,name.upper(),1.92,'cbc8b7')
    rod((0,L*.422,deck),(0,L*.422,deck+1.85),.35,cream)
    mast(L*.422,deck+1.74,8.3,cream,False)
    for s in sides:
        wire((0,L*.422,deck+8.69),(s*3.71,L*.411,deck+1.6),ink,.024)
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
    box(0,-73.9,deck+.67,10.58,.22,.66,hullpaint)
    rail((-5.28,-74,deck+1),(5.28,-74,deck+1))
    for s in sides:
        x=B*.39*s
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
                if bridge:
                    # Reflected sky along the top of each pane, with one wiper.
                    px,py=x+a+u*.015,y+b-v*.015
                    stripe(px,py,z+h*.57+height*.4,u,v,width,.18,'507587')
                    base=Vector((px+u*.014,py-v*.014,z+h*.57-height*.5))
                    wire(base,base+Vector((v*width*.29,u*width*.29,height*.74)),ink,.036)
                if not face:
                    stripe(x+a,y+b,z+h*.57+height*.5+.067,u,v,width+.11,.087,steel)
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
        rod((x*.78,p,z),(x*.78,p,z+2.68),.12,cream)
        rod((x*.78,p,z+2.68),(x,p,z+3.15),.14,cream)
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

def crane(y,s,bay):
    z=deck
    h=11.4
    # Stowed hooks clear the highest tiers, varying the pitch between bays.
    reach,rise=((20.7,2.82),(20.36,4.77),(20.99,2.39))[bay]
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
        rod((k*.56,y+s*.8,z+h-.32),(k*.54,y+s*7.81,height(7.81/reach)-.23),.15,ink,8)
        rod((k*.56,y+s*.8,z+h-.32),(k*.49,y+s*4.81,height(4.81/reach)-.17),.21,ochre,8)
    for k in sides:
        rod((-s*1.13+k*.33,y+.92*s,z+.27),(-s*1.13+k*.33,y+.92*s,z+h-2.67),.062,white,6)
    for i in range(19):
        wire((-s*1.13-.33,y+.92*s,z+.48+i*.39),(-s*1.13+.33,y+.92*s,z+.48+i*.39),white,.044)
    box(1.36*s,y+s*.32,z+h-.04,1.49,1.72,2.18,cream,.22)
    stripe(s*2.12,y+s*.32,z+h+.27,s,0,1.18,1.07,glaze[3])
    stripe(1.36*s,y+s*1.2,z+h+.27,0,-s,1.03,1.07,glaze[0])
    for k in sides:
        rod((k*1.05,y-.81*s,z+h+.5),(k*.40,y-1.08*s,z+h+5.6),.26,yellow,6,.17)
        rod((k*.94,y+.49*s,z+h-1.07),(k*.40,y-1.08*s,z+h+5.6),.21,ochre,6,.15)
        for fac in [.67,1]:
            wire((k*.34,y-s*1.09,z+h+5.6),(k*.23,y+s*reach*fac,height(fac)+.18),ink,.048)
    rod((-.64,y-s*1.09,z+h+5.6),(.64,y-s*1.09,z+h+5.6),.39,rubber,12)
    rod((0,y+.3*s,z+h-.38),(0,y+reach*s,z+h+rise),.74,yellow,6,.31)
    rod((-.54,y+reach*s,z+h+rise),(.54,y+reach*s,z+h+rise),.42,ochre,12)
    for k in sides:
        wire((k*.22,y+reach*s,z+h+rise),(k*.10,y+reach*s,z+h+rise-1.52),ink,.044)
    rod((-.28,y+reach*s,z+h+rise-1.52),(.28,y+reach*s,z+h+rise-1.52),.32,rubber,8)


def cargo():
    palette=['a84831','823e31','3a6069','346e69','b37238','d4cab0','ac4d3a','365166','9b482e','717979']
    for bay,y in enumerate((-12,15,42)):
        box(0,y,7.56,16.2,20.54,1.12,ink,.16)
        box(0,y,8.26,16.55,20.72,.36,gray,.24)
        for s in sides:
            for j in range(-6,7):
                box(s*8.12,y+j*1.5,7.55,.32,.18,1.11,hullpaint)
            rail((8.36*s,y-10,7),(8.36*s,y+10,7),steel)
        # Each hold has room for eighteen twenty-foot cans per tier.
        heights=[
            [[2,2,1,2,2,1],[2,3,3,3,2,2],[1,2,2,2,1,2]],
            [[1,2,1,2,1,1],[2,2,2,2,1,2],[2,2,2,2,2,2]],
            [[1,2,1,1,1,1],[1,1,1,1,0,0],[2,2,3,3,3,2]],
        ][bay]
        for row in range(3):
            p=y+(row-1)*6.28
            levels=heights[(row+bay)%3][:]
            for i,count in enumerate(levels):
                x=(i-2.5)*2.5
                for j in range(count):
                    z=8.46+j*2.61
                    c=tone(rng.choice(palette),rng.uniform(.84,1.04))
                    box(x,p,z+1.28,2.44,6.08,2.56,c)
                    for side in sides:
                        if 0<=i+side<6 and levels[i+side]>j:continue
                        a=x+side*1.235
                        # Rolled corrugations and raised corner posts
                        for k in range(-7,8):
                            u=p+k*.369
                            for t1,d1,t2,d2,f in [(-.15,0,-.09,.052,.53),(-.09,.052,.09,.052,1.02),(.09,.052,.15,0,.70)]:
                                panel([(a+side*d,u+side*t,z+h) for t,d,h in [(t1,d1,.15),(t2,d2,.15),(t2,d2,2.41),(t1,d1,2.41)]],tone(c,f))
                        for h in [.12,2.44]:
                            stripe(a,p,z+h,side,0,6.03,.091,tone(c,.48))
                        stripe(a+side*.07,p-side*2.29,z+1.95,side,0,.88,.48,cream)
                        for k in range(3):
                            stripe(a+side*.08,p-side*(2.29+(k-1)*.26),z+1.95,side,0,.13,.31,c)
                    for side in sides:
                        if 0<=row+side<3 and heights[(row+side+bay)%3][i]>j:continue
                        b=p+side*3.053
                        stripe(x,b,z+1.26,0,-side,2.21,2.32,tone(c,.71))
                        for k in [-.89,-.24,.24,.89]:
                            stripe(x+k,b+side*.013,z+1.26,0,-side,.058,2.34,steel)
                        stripe(x,b+side*.013,z+1.26,0,-side,.062,2.34,ink)
                        stripe(x+.58,b+side*.02,z+1.88,0,-side,.44,.2,cream)
                    if j==count-1:
                        for side in sides:
                            wire((x+side*1.15,p-3,z+2.58),(x+side*1.15,p+3,z+2.58),tone(c,1.28),.043)
        crane(y-13.5,1,bay)

def accommodation():
    for j in range(5):
        z=7+3*j
        w,l=16.48-j*.86,19.9-j
        house(0,-42,z,w,l,3,cream,2.13)
        box(0,-42,z+2.91,w+1.19,l+1.15,.18,steel,.38)
        for s in sides:
            x=s*(w*.5+.46)
            rail((x,-42-l/2,z+3),(x,-42+l/2,z+3))
            if j in (0,2):ring(abs(x)+.06,-37,z+3.49,s)
    house(0,-36,22,19.74,6.89,2.94,white,1.27,True)
    box(0,-36,22,20.31,7.41,.28,hullpaint,.6)
    box(0,-36,24.89,20.92,8.05,.21,cream,1.22)
    box(0,-36,25.02,20.72,7.94,.09,walk,1.18)
    stack(0,-46.8,22,5.37,5.6,7.1,red)
    mast(-36,25,6.72,cream)
    for s in sides:
        boat(s*9.47,-45,13.24)
        rod((s*5.42,-36,19.23),(s*9.64,-36,21.94),.19,white)
        for i in range(4):
            x=s*(2+i*1.42)
            box(x,-52,8.32,1.15,.18,1.7,gray)
            for j in range(5):
                box(x,-52.12,7.78+.27*j,1.14,.12,.08,steel)
        for y,x,z in [(-64,6.58,7.26),(56,6.72,7.4)]:
            box(s*x,y,z,.98,3,.35,ink)
            for k in sides:
                u=y+k*.81
                rod((s*x,u,z),(s*x,u,z+1),.36,gray)
                rod((s*x,u,z+1),(s*x,u,z+1.14),.45,yellow)
    box(0,-60,8.29,11.42,10.17,2.45,gray,.38)
    box(0,-60,9.54,11.78,10.47,.25,walk,.47)
    for s in sides:
        rail((5.65*s,-64.9,9.66),(5.65*s,-55.1,9.66))

def bake_shade():
    # Short-range visibility at face corners. Sample inward from the edge so
    # deck seams and hard corners on the hull cast no false self-shadows.
    from mathutils.bvhtree import BVHTree
    meshes=[o.data for o in bpy.context.scene.objects if o.name!='Rigging']
    vertices,faces=[],[]
    for mesh in meshes:
        offset=len(vertices)
        vertices.extend(v.co for v in mesh.vertices)
        faces.extend([i+offset for i in p.vertices] for p in mesh.polygons if p.area>.06)
    tree=BVHTree.FromPolygons(vertices,faces)
    rays=[]
    for i in range(18):
        r=sqrt((i+.5)/18)
        rays.append((r*cos(i*2.4),r*sin(i*2.4),sqrt(1-r*r)))
    for mesh in meshes:
        paint=mesh.color_attributes['Finish'].data
        for p in mesh.polygons:
            if p.area<.11:continue
            normal=p.normal
            u=normal.orthogonal().normalized()
            v=normal.cross(u)
            directions=[u*x+v*y+normal*z for x,y,z in rays]
            for k,vid in zip(p.loop_indices,p.vertices):
                point=mesh.vertices[vid].co.lerp(p.center,.085)+normal*.039
                occlusion=0
                for direction in directions:
                    distance=tree.ray_cast(point,direction,4.6)[3]
                    if distance is not None:occlusion+=1-distance/4.6
                factor=1-.66*occlusion/len(rays)
                paint[k].color=tuple(a*factor for a in paint[k].color[:3])+(1.,)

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
        obj=bpy.data.objects.new(key,mesh)
        bpy.context.collection.objects.link(obj)
        print(name,key,sum(len(f)-2 for f in faces),'triangles',sum(p.area<1e-9 for p in mesh.polygons),'degenerate faces')
    bake_shade()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_vertex_color='MATERIAL',export_animations=False)


bpy.ops.wm.read_factory_settings(use_empty=True)
emitted=set()
parts=defaultdict(lambda: ({},[],[],[]))
rng=Random(1987)
name,L,B,D,deck,hullpaint,walk='fjord',148,11,8,7,'19415b','526560'
hull()
cargo()
accommodation()
write()
