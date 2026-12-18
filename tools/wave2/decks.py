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
        if u>0:
            # Keep the forward boot-topping level into the stem. The forefoot
            # retains enough depth to fair into the top of the sonar bulb.
            d=D*(1-.58*u**10)
        for t,f in [(.93,.62),(.84,.85),(.64,.97),(.44,1)]:
            r.append((a*t,y-rake+7*f*abs(u)**7,-d*f))
        r += [(-i,j,k) for i,j,k in r[::-1]]
        if last:
            cs=[shade,steel,'82949c',black,'a24b3e',red,'793937','653638']
            start=len(base.f)
            palette=[deck]+cs+['543334']+cs[::-1]
            if key in ('forrestal','kittyhawk'):
                # The flared shell panels twist near the bow. Bake occlusion
                # on the actual triangles so a sample cannot start inside.
                for i,c in enumerate(palette):
                    add([last[i-1],last[i],r[i]],c)
                    add([last[i-1],r[i],r[i-1]],c)
                smooth.extend(range(start+2,len(base.f)))
            else:
                join(last,r,palette)
                if key=='nimitz':
                    smooth.extend(range(start+1,start+18))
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
    # End each strake separately. One non-planar cap over the raked stem
    # can otherwise bridge the waterline and cut through the boot stripe.
    for i,col in enumerate(cs):
        add([last[i],last[-i-1],last[-i-2],last[i+1]],col)
    rounded(0,L-13,-D*.53,3,9,D*.38,red)
    start=len(base.v)
    # Recessed starboard and port anchor pockets, set into the flare.
    for s in sides:
        x=s*10.45
        for shift,w,h,col in [(0,1.72,2.03,shade),(.06,1.42,1.7,ink),(.12,.66,.91,black)]:
            oval(x+shift*s,147,12.95,.6,w,h,col,10)
        rod((x+s*.76,147,13.32),(x+s*.76,146.86,10.98),.19,deck,6)
        for a in sides:
            rod((x+s*.76,146.86,11),(x+s*.76,146.86+a*.98,11.65),.24,deck,5,.5)
    # Short stern gallery with a recessed opening and two rail runs.
    box(0,-163.42,10.11,19.5,.54,3.83,shade)
    for i in range(-4,5):
        box(2.04*i,-163.72,10.45,1.76,.25,2.58,ink)
    box(0,-164.1,10.1,20.23,2.91,.26,ash,.4,deck)
    rail((-9.6,-165.44,10.36),(9.6,-165.44,10.36))
    box(0,-163.92,13.71,20.16,2.59,.31,steel,.31,deck)
    if key!='nimitz':
        for i in range(start,len(base.v)):
            x,y,z=base.v[i]
            base.v[i]=(x,y*L/166.5,z)
    for s in sides:
        for i in [1,2]:
            x=s*i*B*.29
            y=-L*(.9-.067*i)
            rod((x*.8,y+39,-3),(x,y,-D*.63),.57,red,8)
            for j in range(5):
                t=j*tau/5
                rod((x,y,-D*.63),(x+2.9*cos(t),y-.84,-D*.63+2.9*sin(t)),.84,'987954',6,.54)
        box(s*B*.32,-L*.915,-D*.81,.74,6,D*.61,red,.31,dy=1)

def nimitz_gallery():
    for (a,l,r),(b,m,n) in zip(plan,plan[1:]):
        p=[(r,a*L,H),(n,b*L,H),(m,b*L,H),(l,a*L,H)]
        q=[(x,y,H-1.5) for x,y,_ in p]
        join(q,p,ash)
        add(q[::-1],deck)
        add(p,'394450')
        for s in sides:
            def edge(u,v,z):
                return (flight(u,s)-v*s,u*L,H-z)
            stripe(*edge(a,.72,-.032),*edge(b,.72,0)[:2],.25,white)
    from cvn68_gallery import draw
    draw(H,L,B,flight)


def tractor(x,y):
    box(x,y,H+.34,2.2,4.2,.86,gold,.21)
    for s in sides:
        for t in sides:
            rod((x+s*.83,y+t*1.28,H+.51),(x+s*1.26,y+t*1.28,H+.51),.49,black,8)
            box(x+s*.85,y+t*1.28,H+1.06,.68,1.39,.27,white)
    box(x,y+.15,H+1,1.6,1.26,.76,glass)
    box(x,y+.15,H+1.76,1.83,1.46,.15,gold)
    post(x+.5,y,H+1.91,.18,.28,orange)

if __name__=='__main__':
    for key,length,beam,H,D,number in [('nimitz',333,40.8,19.8,11.3,'68'),('forrestal',325,39.4,19.2,10.5,'59'),('kittyhawk',323.8,39.6,19.4,11.4,'63'),('kiev',273,31,16,9.5,'')]:
        selected=sys.argv[sys.argv.index('--')+2:]
        if selected and key not in selected:continue
        plan=plans[key]
        # Overall length includes the ends of the bow bridle catchers.
        L=(length-(6.95 if key=='forrestal' else 0))/2
        B=beam/2
        begin(key,length)
        if key=='kiev':
            import kiev
            kiev.build(H,L,flight,plan)
            continue
        shell()
        if key in ('forrestal','kittyhawk'):
            import cv87
            cv87.build(key,H,L,B,flight,plan)
            continue
        nimitz_gallery()
        import cvn68_deck,cvn68_island,cvn68_mounts
        cvn68_deck.markings(H,L,flight)
        pin=cvn68_island.draw(H)
        cvn68_deck.air_group(H,tractor)
        finish(*pin,cvn68_mounts.draw(H,L,flight))
