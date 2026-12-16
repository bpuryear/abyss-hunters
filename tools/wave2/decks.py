"""Late eighties carriers. Independent station curves for shell and deck edges."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

# Port and starboard edges in metres, stations as fractions of half-length
plans={
'nimitz':[(-1,-13,13),(-.956,-16,19),(-.82,-20,28),(-.76,-20,30),(-.73,-23,31),(-.46,-23,32),(-.395,-38,32),(-.28,-39,32),(-.21,-39,36),(.23,-44.8,32),(.31,-44,32),(.36,-37,32),(.41,-24,32),(.48,-18,31),(.57,-18,22),(.94,-18,18),(1,-15,14)],
'forrestal':[(-1,-13,10),(-.94,-16,19),(-.75,-18,29),(-.69,-18,31),(-.57,-25,31),(-.27,-27,31),(-.21,-35,31),(.27,-45.8,31),(.35,-44,31),(.43,-22,31),(.57,-18,31),(.63,-18,21),(.91,-18,18),(1,-11,12)],
'kittyhawk':[(-1,-12,10),(-.955,-15,17),(-.79,-17,29),(-.72,-17,32),(-.62,-22,32),(-.46,-22,32),(-.38,-35,32),(-.29,-36,32),(.24,-44.8,32),(.34,-41,32),(.39,-32,32),(.44,-19,32),(.5,-18,30),(.61,-18,20),(.94,-17,17),(1,-14,14)],
'kiev':[(-1,-10,10),(-.93,-16,16),(-.76,-19,17),(-.59,-19,17),(-.5,-24,17),(.32,-36,17),(.38,-36,17),(.45,-21,17),(.54,-16,16),(.78,-12,12),(.92,-6,6),(1,-.21,.21)]}
def flight(u,s):
    for p,q in zip(plan,plan[1:]):
        if q[0]>=u-1e-6:
            i=1 if s<0 else 2
            return p[i]+(q[i]-p[i])*(u-p[0])/(q[0]-p[0])
def shell():
    last=None
    for u,b,w in [(-.98,.58,.36),(-.9,.83,.69),(-.79,.92,.84),(-.62,.97,.96),(-.45,1,1),(-.19,1,1),(.18,1,1),(.39,.99,.94),(.54,.94,.82),(.67,.84,.67),(.78,.72,.5),(.86,.57,.31),(.93,.32,.13),(.999,.009,.006)]:
        y=u*L
        rake=13*max(0,u)**4
        x=min(b*B*1.05,flight(u,1)-.1,-flight(u,-1)-.1)
        a=min(w*B,x)
        z=H-1.3
        r=[(x,y,z),(x,y,z-4),(.6*x+.4*a,y-rake*.44,6),(a,y-rake,1),(a*.99,y-rake,-.9)]
        d=D*(1-.82*abs(u)**10)
        for t,f in [(.93,.62),(.84,.85),(.64,.97),(.44,1)]:
            r.append((a*t,y-rake+7*f*abs(u)**7,-d*f))
        r += [(-i,j,k) for i,j,k in r[::-1]]
        if last:
            cs=[shade,steel,'82949c',black,'a24b3e',red,'793937','653638']
            join(last,r,[deck]+cs+['543334']+cs[::-1])
            for s in sides:
                for i in range(5):
                    t=random.random()*.89
                    def stain(v,h):
                        p=V(last[1]).lerp(V(r[1]),v).lerp(V(last[2]).lerp(V(r[2]),v),h)
                        return (s*(p.x+.04),p.y,p.z)
                    for c,f,g,m in [(deck,0,.086,.033),('808989',.086,random.uniform(.2,.75),.017)]:
                        add([stain(t,f),stain(t,g),stain(t+m,g),stain(t+m,f)][::s],c)
        else:add(r[::-1],steel)
        last=r
    add(last,steel)
    oval(0,L-13,-D*.5,3,9,D*.39,red,14)
    for s in sides:
        for i in [1,2]:
            x=s*i*B*.29
            y=-L*(.9-.067*i)
            rod((x*.8,y+39,-3),(x,y,-D*.63),.57,red,8)
            for j in range(5):
                t=j*tau/5
                rod((x,y,-D*.63),(x+2.9*cos(t),y-.84,-D*.63+2.9*sin(t)),.84,'987954',6,.54)
        box(s*B*.32,-L*.915,-D*.81,.74,6,D*.61,red,.31,dy=1)

# Two gallery stations per lift. Forrestal groups two aft of the
# island, Kitty Hawk two ahead. Keep the outline and recess together.
lifts={
    'forrestal':{-1:(3,),1:(-11,-6,6)},
    'kittyhawk':{-1:(-10,),1:(-10,2,6)}
}

def lift(s,i):
    y=(i+1)*L/17
    half=L/17
    x=flight(y/L,s)
    # A recessed dark back wall and a bright lower sill behind the truss
    box(s*(B+.85),y,H-10,1.1,2*half,8.55,ink)
    box(s*(B+2),y,H-10,4,2*half,.65,steel,.23,deck)
    for t in sides:
        a=y+t*(half-.55)
        rod((s*B,a,H-10),(x*.96,a,H-1.55),.79,steel,5)
        rod((x*.96,a,H-1.55),(s*B,a,H-2),.57,shade,4)
    for j in range(6):
        a=y-half+j*half/3
        b=a+half/3
        rod((x,a,H-4),(x,b,H-1.6),.23,ash,4)
        rod((x,a,H-4),(x*.94,a,H-1.6),.26,shade,4)
    box(x,y,H-4.35,.75,2*half,.48,steel)
    box(x,y,H-1.65,.8,2*half,1.65,ash,.22,deck)
    for t in sides:
        stripe(x,y+t*half,H+.08,x-s*13,y+t*half,.26,gold)
    stripe(x-s*13,y-half,H+.08,x-s*13,y+half,.26,gold)

def gallery():
    for (a,l,r),(b,m,n) in zip(plan,plan[1:]):
        p=[(r,a*L,H),(n,b*L,H),(m,b*L,H),(l,a*L,H)]
        q=[(x,y,H-1.5) for x,y,_ in p]
        join(q,p,'996550' if K else ash)
        add(q[::-1],deck)
        add(p,'53616b' if K else '394450')
        for s in sides:
            def edge(u,v,z):
                return (flight(u,s)-v*s,u*L,H-z)
            stripe(*edge(a,.72,-.032),*edge(b,.72,0)[:2],.25,white)
            if a<.63 and a>-.94:
                rod(edge(a,.26,1.64),edge(b,.26,1.64),.56,shade,4)
                rod(edge(a,.13,.72),edge(b,.13,.72),.19,pale,4)
                for j in range(int((b-a)*L/4)):
                    u=a+(j+.45)*4/L
                    box(*edge(u,.18,1.23),.56,2,.67,pale if j%4 else orange)
    for s in sides:
        bays=lifts[key][s] if key in lifts else ()
        for i in range(-14,14):
            if i in bays:lift(s,i)
            if i in bays or i-1 in bays:continue
            a=i/17
            b=(i+1)/17
            x=flight(a,s);y=flight(b,s)
            if min(abs(x),abs(y))<B*.97:continue
            p=[(x*.98,L*a,H-1.32),(y*.98,L*b,H-1.32),(s*B*.72,L*b,H-1.32),(s*B*.72,L*a,H-1.32)]
            q=[(s*B*.86,L*a,6),(s*B*.86,L*b,6),(s*B*.72,L*b,6),(s*B*.72,L*a,6)]
            if not bays and i%5==1 and abs(i)<11 and not K:
                # Deep setbacks at the gallery openings
                box(s*(B+.5),L*(a+b)/2,H-10,1,L*(b-a),8.55,ink)
                for h in (5,8):
                    rod((x*.94,L*a,H-h),(y*.94,L*b,H-h),.23,pale,4)
                for k in range(3):
                    rod((s*B,L*a+k*3,H-8),(x*.94,L*a+k*3,H-8),.23,shade,4)
            else:
                panel='506573' if i%3 else '657883'
                if bays:
                    # Light catches the shoulders, darkens under the lip.
                    panel='748891' if key=='forrestal' else '637985'
                    mid=[V(v).lerp(V(w),.77) for v,w in zip(q,p)]
                    join(q,mid,[shade,panel,shade,shade])
                    join(mid,p,[deck,'374955',deck,deck])
                else:
                    join(q,p,[shade,panel,shade,shade])
            if i%3==0:
                for k in range(3):
                    u=a+(b-a)*(.18+.28*k)
                    box(flight(u,s)*.967,L*u,H-2.66,.45,1.7,.8,black)
            rod(q[0],p[0],.42,ash,4)
            rod(q[0],p[1],.17,shade,4)
        for j in [-.61,-.17,.21,.55]:
            if any(abs(j*17-i-1)<1.6 for i in bays):continue
            x=flight(j,s)-s*2.2
            y=j*L
            box(x,y,H-6,4.3,10,1.35,steel,.75,deck)
            rail((x+s*2,y-4,H-4.65),(x+s*2,y+4,H-4.65))
            for i in range(-2,3):
                rod((x+s,y+1.5*i,H-3.94),(x+s*.96,y+1.5*i+1.21,H-3.94),.54,pale,7)

def tractor(x,y):
    box(x,y,H+.34,2.2,4.2,.86,gold,.21)
    for s in sides:
        for t in sides:
            rod((x+s*.83,y+t*1.28,H+.51),(x+s*1.26,y+t*1.28,H+.51),.49,black,8)
            box(x+s*.85,y+t*1.28,H+1.06,.68,1.39,.27,white)
    box(x,y+.15,H+1,1.6,1.26,.76,glass)
    box(x,y+.15,H+1.76,1.83,1.46,.15,gold)
    post(x+.5,y,H+1.91,.18,.28,orange)

# Seven-segment stencil
def digits(x,y,z,size,side=False):
    for i,d in enumerate(number):
        for j in {'6':'acdefg','9':'abcdfg','5':'acdfg','3':'abcdg'}[d]:
            a,b,c,e={'a':(-1,2,1,2),'b':(1,2,1,0),'c':(1,0,1,-2),'d':(-1,-2,1,-2),'e':(-1,0,-1,-2),'f':(-1,2,-1,0),'g':(-1,0,1,0)}[j]
            a,c=[(v+3.4*(i-.5))*size for v in [a,c]]
            b,e=b*size,e*size
            if side:box(x,y+copysign(1,x)*(a+c)/2,z+(b+e)/2,.23,abs(a-c)+size*.51,abs(b-e)+size*.51,white)
            else:stripe(x+a,y+b,z,x+c,y+e,size*.59,white)

def paint():
    z=H+.08
    if K:
        for j in range(7):
            y=-110+24*j
            x=-5-(y+110)*.115
            circle(x,y,z,8.2,.34,white)
            for s in sides:stripe(x+s*2,y-3,z,x+s*2,y+3,.5,white)
            stripe(x-2,y,z,x+2,y,.5,white)
        for s in sides:stripe(-3+s*9,-122,z,-23+s*9,44,.39,gold)
        for y in (-88,-62,-49):tractor(10,y)
        return
    digits(0,L-14,z,3.5)
    for x in [-9,10]:
        stripe(x,46,z,x-2,L-3,.87,black)
        stripe(x,46,z+.032,x-2,L-3,.24,pale)
        stripe(x-4,46,z,x+4,46,.35,white)
    for x in [-13,0,13]:
        y=-L+7 if x>=0 else -L+73 if key=="forrestal" else -L+48
        def line(t):return x-(t+L-7)*.141
        if x:
            stripe(line(y),y,z,line(47),47,.52,white)
            for t in range(round(y),44,5):stripe(line(t)-.67,t,z,line(t+3)-.67,t+3,.29,orange)
        else:
            stripe(line(y),y,z,line(47),47,1.04,black)
            for t in range(round(y),44,7):stripe(line(t),t,z+.03,line(t+5),t+5,.58,gold)
    for y in range(-110,-70,9):stripe(-18,y,z,4,y+3.4,.24,ink)
    for x in [-20,-14]:
        stripe(x,-53,z,x-11,48,.78,black)
        stripe(x,-53,z+.03,x-11,48,.23,pale)
    for y in [-86,-66,-58,38]:
        tractor(19,y)
        tractor(22,y+1)
    # Worn non-skid, interrupted tie-down rows and scuffs
    for i in range(150):
        y=random.uniform(-106,-35)
        x=random.gauss(-(y+L-7)*.14,2.2)
        stripe(x,y,H+.024,x-.85,y+6,random.uniform(.16,.57),random.choice(['303c46','343f49','424c56']))
    for i in range(-31,31):
        for x in range(-16,17,4):
            stripe(x,i*5,H+.042,x+.27,i*5,.27,'63707a')
    if key in lifts:return
    for y in [-95,39,64]:
        for s in sides:
            stripe(17,y+11*s,z,30,y+11*s,.26,gold)
            stripe(23.5+s*6.5,y-11,z,23.5+s*6.5,y+11,.26,gold)

def lattice(x,y,z,h,w):
    for s in sides:
        for t in sides:
            def leg(s,t,a):
                r=w*(1-a*.72)
                return x+s*r,y+t*r,z+h*a
            rod(leg(s,t,0),leg(s,t,1),.29,shade,5,.6)
            for j in range(4):
                rod(leg(s,t,j/4),leg(-t,s,(j+1)/4),.164,steel,4)
    post(x,y,z+h,.53,6,black,6,.44)
    for j in [0,.49,1]:
        box(x,y,z+h*j,w*3.6,w*2,.44,steel,.45,deck)
        for s in sides:post(x+w*1.58*s,y,z+h*j,.125,3.9,ash)
    box(x,y,z+h+3,8,1.5,1.48,black)
    post(x,y,z+h+5,.17,3.2,pale)
    for s in sides:
        rod((x,y,z+h+1),(x+s*6,y,z+h*.51),.068,black,4)

def funnel(x,y,z):
    # A broad, upright casing versus a lower, raked profile.
    if key=='forrestal':
        w,l,h,rake,cap=10.7,18,12.5,.6,4.15
    else:
        w,l,h,rake,cap=9.3,14,10,2.1,2.45
    box(x,y,z,w,l,h,ash,2,dy=-rake,t=.91)
    for s in sides:
        for j in range(6):
            f=.22+j*.084
            box(x+s*w*.5*(1-.09*f),y-rake*f,z+h*f,.3,l*.57,.53,deck)
    y-=rake
    box(x,y,z+h,w*.96,l*.96,cap,black,2,ink,t=.96)
    for s in sides:
        post(x+s*w*.17,y,z+h+cap-.1,1.57,.8,black)
    if key=='kittyhawk':
        # Project a separate open tower aft of the stack.
        a=y-21
        box(x,a+5,z-2.5,8,17,2.5,shade,1,deck)
        for s in sides:
            rod((x+s*3,a-2,z-2.5),(x+s*3,a+9,z-8),.66,steel,5)
        lattice(x,a,z,18,3.17)
    else:
        a=y-14
        post(x,a,z,2.45,8,steel)
        box(x,a,z+7.6,8,8,.66,shade,2,deck)
        oval(x,a,z+10.5,3.95,3.95,3.8)

def island():
    x,y,l,w={'nimitz':(27,-26,31,9),'kittyhawk':(26,-16,45,10),'forrestal':(25,3,50,11),'kiev':(8,-1,76,14)}[key]
    z=H+10
    box(x,y,H,w,l,10.1,steel,.9,deck)
    for s in sides:
        X=x+s*w/2
        if not K:digits(X,y+l/2-7,H+4.94,1.68,True)
        for j in range(3,int(l)-13,4):
            Y=y-l/2+j
            for i in range(3):
                box(X,Y,H+2+i*3,.24,3,1.28,shade)
                box(X+s*.12,Y,H+2.64+i*3,.18,3,.13,pale)
        for i in range(2):
            Y=y-l/2+1
            box(X,Y+5,H+4+i*3,3,13,.31,ash,.3,deck)
            rail((X+s*1.44,Y-1,H+4.29+i*3),(X+s*1.44,Y+11,H+4.29+i*3))
    Y=y+l/2-6
    for i in range(3):
        a=Y-i*1.64
        b=z+3.38*i
        W=w+4-i
        box(x,a,b,W+1,16,.42,ash,1.3,deck)
        box(x,a,b+.4,W,15,1.59,ash,1.31)
        box(x,a,b+1.98,W,15,1.42,glass,1.31,t=1.05)
        box(x,a,b+3.38,W+1.32,16.4,.34,pale,1.62,deck)
        for s in sides:
            for j in range(-5,6):
                box(x+s*W*.51,a+j,b+1.97,.41,.16,1.43,steel)
                box(x+j,a+s*7.67,b+1.97,.16,.54,1.43,steel)
    lattice(x,Y-3,z+10.3,16 if key=='nimitz' else 13,3.14)
    if key=='nimitz':
        lattice(x,y-25,H,29,3.31)
    elif key in lifts:
        funnel(x,y-6,z)
    else:
        sy=y-6
        box(x,sy,z,w-1,16,11.2,ash,1.53,dy=-1.5,t=.91)
        box(x,sy-1.5,z+11.2,w*.91,14.84,3.91,black,1.5,ink)
        for s in sides:
            post(x+s*w*.17,sy-1,z+15,1.67,.81,black)
            for j in range(8):box(x+s*(w/2-.66-j*.03),sy,z+j+.4,.31,10,.5,deck)
        lattice(x,y-27,z,17,3.74)
    for s in sides:
        for a,b in [(Y+1,z+10.4),(y-l/2+2,z)]:
            X=x+s*(w/2+1)
            box(X,a,b,5.5,4,.61,steel,.51,deck)
            post(X,a,b+.6,1.12,1.8,ash)
            oval(X,a,b+2.5,1.53,1.53,1.5)
    X=x+w/2+1
    A=Y-8
    box(X,A,z+10,5,4,.61,ash)
    post(X,A,z+10,.17,8,steel)
    return X,A,z+18

def foredeck():
    for a,w,l in [(49,20,13),(60,18,8),(78,16,15),(102,10,9)]:
        box(0,a,H,w,l,2.3,steel,1.8,'a76b4f')
        for s in sides:
            box(s*w*.25,a,H+2.3,w*.39,l*.89,1.59,ash,.61,shade)
    for s in sides:
        for a in (50,68,83,97):
            x=s*(flight(a/L,1)-2)
            post(x,a,H,1.35,1.5,shade)
            oval(x,a,H+1.66,1.29,1.29,1.24,pale)
        for a in (-30,-17,4,15):
            box(8+s*5,a,H+10,3,7,.5,ash)
            post(8+s*5,a,H+10.4,.83,1.42,steel)
            oval(8+s*5,a,H+12,1.35,1.35,1.24,pale)
    for j in range(4):
        post(0,114+4*j,H,.35,.74,steel)
    for s in sides:
        rod((s*.1,L-.6,H),(s*.1,L-.6,H+4),.09,steel)
    box(4,-53,H,12,20,.22,ash,.33,deck)

if __name__=='__main__':
    for key,length,beam,H,D,number in [('nimitz',333,40.8,19.8,11.3,'69'),('forrestal',325,39.4,19.2,10.5,'59'),('kittyhawk',323.8,39.6,19.4,11.4,'63'),('kiev',273,31,16,9.5,'')]:
        K=key=='kiev'
        plan=plans[key]
        L=length/2
        B=beam/2
        begin(key,length)
        shell()
        gallery()
        paint()
        if K:foredeck()
        finish(*island())
