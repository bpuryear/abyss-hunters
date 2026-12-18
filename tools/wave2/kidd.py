"""USS Kidd DDG-993, late 1987. Before the New Threat Upgrade."""
from slip import *
from cg47 import hatch, lifering, director
from frigate_pair import bake_recesses, vents
from kidd_masts import mast
from kidd_funnels import funnel
from kidd_flight import pad
from kidd_mounts import draw as batteries


def dodger(a,b,lacing=False):
    # Port canvas below the top rail. Slightly billowed cloth between
    # stanchions, a turned hem and short ties visible from the gallery.
    along=(b-a).normalized()
    out=V((-along.y,along.x,0))
    up=V((0,0,1))
    left=a+along*.048
    right=b-along*.048
    count=6 if lacing else 2
    for i in range(count+1):
        t=i/count
        sag=.042*sin(pi*t)
        q=left.lerp(right,t)+out*(.052+sag)
        edge=[q+up*(h-sag)+out*bow for h,bow in
              ((.12,0),(.16,.004),(.49,sag),(.84,.004),(.88,0))]
        if i:
            for k in range(4):
                face=[previous[k],previous[k+1],edge[k+1],edge[k]]
                add(face,'c7cac3' if k in (0,3) else white)
        if lacing and i%2==0:
            loop=left.lerp(right,t)+up*.955
            rod(edge[-1]-up*.03+out*.005,loop,.013,shade,4)
        previous=edge


def walkway(x, y, end, z):
    box(x,(y+end)/2,z-.19,1.16,abs(end-y),.19,ash,top=deck)
    a=V((x+copysign(.52,x),y,z))
    b=V((a.x,end,z))
    rail(a,b)
    if x<0 and z>15:
        # Match the existing stanchion spacing on the two upper runs.
        count=ceil((b-a).length/2.9)
        for i in range(count):
            dodger(a.lerp(b,i/count),a.lerp(b,(i+1)/count))


def companionway(x,y,z,dy,dz):
    # A pair of stringers with exposed treads and continuous handrails.
    n=ceil(dz/.28)
    for j in range(n):
        b=y+j*dy/n
        h=z+(j+1)*dz/n
        add(ring(x,b+.5*dy/n,h,1.01,dy/n+.04),steel)
        add([(x-.5,b,h-.09),(x+.5,b,h-.09),(x+.5,b,h),(x-.5,b,h)],shade)
    for s in sides:
        start=V((x+s*.51,y,z))
        rise=V((0,dy,dz))
        rod(start,start+rise,.095,shade,4)
        for i in (0,.5,1):
            a=start+rise*i
            rod(a,a+V((0,0,.93)),.046,pale,4)
        a=start+V((0,0,.93))
        rod(a,a+rise,.053,pale,4)


def aa_gallery(x,y,z):
    # Outboard ends stay clear of the barrels. Recessed steel grating and
    # diagonal knees carry the slightly overhanging platform.
    s=1 if x>0 else -1
    box(x,y,z-.42,4.28,5.11,.42,ash,.7,deck)
    circle(x,y,z+.019,1.72,.081,'ccab64')
    for j in sides:
        rod((x-s*.42,y+j*1.34,z-1.87),(x+s*1.78,y+j*1.34,z-.33),.134,shade,4)
        rail((x-s*1.78,y+j*2.39,z),(x+s*1.49,y+j*2.39,z))
    box(x-1.7*s,y,z,.52,1.85,.75,steel,.09,shade)
    box(x-1.7*s,y,z+.75,.61,1.9,.085,pale)
    if s < 0:
        # Port quarter, Norfolk, Dec 1987. Two long canvas dodgers
        # and short returns around the clipped ends of the gallery.
        box(x,y,z+.004,1.92,1.92,.046,shade,.1,steel)
        box(x,y,z-.109,4.32,5.15,.085,steel,.71,pale)
        for j in sides:
            # Upper gusset on the existing diagonal brace.
            a=y+j*1.34
            web=[(x-.88,a,z-.46),(x-1.73,a,z-.4),(x-.88,a,z-.99)]
            add(web,steel)
            post(x-2.04,y+j*1.84,z,.037,.93,steel,4)
        post(x-2.04,y,z,.037,.93,steel,4)
        run=[V((x+dx,y+dy,z)) for dx,dy in
             [(-1.49,-2.39),(-2.04,-1.84),(-2.04,0),(-2.04,1.84),(-1.49,2.39)]]
        for a,b in zip(run,run[1:]):
            for h,r in [(.46,.018),(.93,.032)]:
                lift=V((0,0,h))
                rod(a+lift,b+lift,r,pale,4)
            dodger(a,b,True)


def pilothouse(z):
    # Slab front and chamfered bridge corners. The long horizontal
    # window band sits high above the nearly unbroken forward bulkhead.
    box(0,23,z,15.46,15,8.47,steel,1.75,shade)
    box(0,23,z+8.47,15.59,15.12,.29,ash,1.79)
    box(0,23,z+8.76,15.47,15,.65,ash,1.75)
    sill=ring(0,23,z+9.41,15.47,15,1.75)
    lintel=ring(0,23.1,z+10.43,15.9,15.25,1.8)
    for i,n in enumerate([1,12,3,15,3,12,1,1]):
        a,b,c,d=[V(v) for v in (sill[i-1],sill[i],lintel[i-1],lintel[i])]
        for j in range(n):
            for lo,hi,color in [(0,.21,ash),(.21,1,ink if j%3 else glass)]:
                add([p.lerp(q,(j+t)/n) for p,q,t in [(a,b,lo),(a,b,hi),(c,d,hi),(c,d,lo)]],
                    color if n>1 else steel)
    box(0,23.13,16.57,16.42,15.73,.33,pale,1.97,deck)
    box(0,20,16.9,9.24,7.68,.6,steel,.21,deck)
    box(0,27.91,16.88,5.57,5.99,1.52,ash,.63,deck)
    post(0,27.58,18.4,1.94,1.76,steel,16,.94)
    post(0,27.58,20.16,2.19,.17,pale,16)
    director(0,27.58,20.33,1.06,-.19)
    # Signal lamps, wing repeaters, blue-black navigation boards.
    for s in sides:
        x=s*8.21
        box(x,25.54,14.56,2.59,5.65,.26,steel,.32,deck)
        box(s*9.37,25.54,14.82,.19,5.27,.78,ash)
        box(s*9.46,26.82,14.93,.11,2.11,.5,ink)
        box(s*9.53,27.35,15.01,.11,.38,.29,red if s<0 else '488371')
        box(s*8.42,28.13,14.82,1.93,.22,.74,ash)
        post(s*8.67,26.4,14.8,.18,1.28,shade)
        rod((s*8.67,26,16.07),(s*8.67,26.8,16.07),.37,steel,10)
        rod((s*8.67,26.8,16.07),(s*8.67,26.88,16.07),.32,white,10)
        hatch(s*7.74,26.81,z+.04,s)
        vents(s*7.74,18.67,z+2,s,3.51)
        lifering(s*7.72,24.7,z+1.32,s)
        for y in (23.38,25.54,27.74):
            rod((s*7.67,y,12.47),(s*9.19,y,14.58),.126,shade,4)
        rail((s*7.76,25.01,16.9),(s*7.76,28.82,16.9))
        rail((s*7.76,28.82,16.9),(s*5.79,30.76,16.9))
        rail((s*5.79,30.76,16.9),(s*2.87,30.76,16.9))
        post(s*5.06,28.19,16.88,.147,1.09)
        oval(s*5.06,28.19,18.22,.43,.43,.42,pale,8)
    box(-6.01,20.54,16.86,2.64,4.78,1.3,steel,.23,deck)
    for a in (19.26,21.62):
        post(-6.01,a,18.16,.39,.31)
        box(-6.01,a,18.47,1.57,1.36,1.22,ash,.22,pale)
    aa_gallery(6.23,22,17.56)
    return mast(True,20,17.5)


def canisters(s,x,y,z):
    for i in range(3):
        b=y+1.04*i
        box(s*x,b,z,1.91,.3,.18,steel)
        rod((s*(x-.91),b,z+.62),(s*(x+.91),b,z+.62),.433,pale,8)
        for j in sides:
            a=x+j*.51
            rod((s*(a-.067),b,z+.62),(s*(a+.067),b,z+.62),.452,shade,8)
            rod((s*(x-.77),b,z-1.19),(s*(x+.72),b,z),.091,shade,4)


def launch(s,y=-15.47,z=9.84):
    x=s*6.28
    # Suspended motor whaleboat, shouldered bow, rubbing strake and cabin.
    for a in (y-2.98,y+2.57):
        rod((s*4.48,a,z-2.22),(s*4.48,a,z+3.62),.21,shade)
        rod((s*4.48,a,z+3.62),(x,a,z+4.14),.19,ash)
        rod((s*4.48,a,z+2.14),(x,a,z+4.14),.11,steel)
        rod((x,a,z+4.14),(x,a,z+1.21),.055,black)
        rod((s*4.48,a,z-.93),(s*7.34,a,z-.13),.14,ash,4)
        rod((s*4.48,a,z-2.37),(s*7.34,a,z-.13),.115,steel)
        for j in sides:
            rod((x,a,z-.31),(x+j*.79,a,z+.54),.118,deck)
    def section(h,w):
        return [(x+u*w,y+v,z+h+r) for u,v,r in
                [(.88,-4,.08),(1,1,0),(.71,2.65,.14),(0,4.23,.31),
                 (-.71,2.65,.14),(-1,1,0),(-.88,-4,.08)]]
    loft([section(0,.41),section(.76,1.16),section(1.01,1.2)],'3e3938',shade)
    loft([section(1.01,1.23),section(1.18,1.27)],'c9864b',deck)
    box(x,y-.18,z+1.17,1.97,4.27,.48,pale,.48)
    box(x,y-.18,z+1.64,1.96,4.25,.62,glass,.44,t=.92)
    box(x,y-.18,z+2.26,2.09,4.24,.12,white,.45)
    for j in (-1,0,1):
        box(x+s*.96,y+j*1.29,z+1.62,.11,.11,.66,pale)
    rod((x,y-.81,z+2.35),(x,y-1.31,z+3.42),.063,deck,4)


def midships_racks():
    # Inferred from sister ship Chandler. Sealed static canisters, inboard
    # ends raised. The rails below are part of the existing crossover.
    for s in sides:
        box(s*4.02,.9,12.24,4.71,2.06,.19,deck)
        for x,h in [(2.09,2.32),(5.94,.43)]:
            box(s*x,.9,12.4,.27,1.91,h,steel)
        for y in (.43,1.37):
            for i in range(2):
                a=V((s*(6.48-.43*i),y,13.04+.91*i))
                b=a+V((-5.12*s,0,2.48))
                # Adjacent bands share the same profile. Avoid hidden
                # end caps at all eight joints on each tube.
                axis=(b-a).normalized()
                u=axis.orthogonal().normalized()
                v=axis.cross(u)
                rows=[]
                for t,r in [(-.034,.456),(0,.456),(.012,.418),(.29,.418),(.323,.431),
                            (.351,.418),(.75,.418),(.783,.431),(.81,.418),(1,.453),(1.031,.453)]:
                    rows.append([a.lerp(b,t)+r*(u*cos(k*tau/6)+v*sin(k*tau/6)) for k in range(6)])
                add(rows[0][::-1],shade)
                for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
                    join(lo,hi,steel if j in (0,3,4,6,7) else ash)
                add(rows[-1],pale)


def waist(z):
    box(0,9,z,12.68,13.45,9.16,steel,.2,deck)
    box(0,8.96,15.26,13.09,13.78,.24,ash,.31,deck)
    box(0,.76,z,9.23,3.34,6.14,steel,.14,deck)
    box(0,-6.17,z,11.32,10.65,9.36,steel,.33,deck)
    box(0,-13.2,13.81,11.32,3.58,1.69,steel,.21,deck)
    box(0,-7.93,15.47,11.51,14.23,.11,black)
    box(0,-16.99,z,7.89,12.16,7.74,shade,.26,deck)
    box(0,-18.78,13.88,7.89,7.75,1.62,steel,.16,deck)
    funnel(-2.4,8,12,True)
    funnel(2.4,-19,12,False)
    mast(False,-8,15.5)
    midships_racks()
    for s in sides:
        x=s*6.34
        walkway(s*6.78,2.53,15.51,15.53)
        hatch(x,4.08,z+.04,s)
        hatch(x,12.18,z+.04,s)
        vents(x,7.52,8.16,s,4.72)
        vents(x,9.22,12.4,s,3.8)
        lifering(x,13.42,13.14,s)
        canisters(s,7.06,5.88,9.67)
        canisters(s,7.06,9.56,10.38)
        companionway(s*5.06,2.51,12.26,3.68,3.24)
        walkway(s*6.15,-14.81,-1.16,15.56)
        walkway(s*6.93,-22.8,-11.32,8.38)
        for a in (-21.71,-18.46,-15.21,-11.94):
            rod((s*4.04,a,z+.27),(s*7.23,a,8.26),.115,steel,4)
            post(s*7.21,a,z,.092,2.09,steel,4)
        box(s*3.96,-16.32,9.64,.07,9.53,3.86,'33424b')
        hatch(s*5.67,-5.23,z+.08,s)
        vents(s*5.67,-9.23,10.74,s,3.68)
        for j in (0,1):
            a=-2.04-j*.36
            post(s*5.78,a,z,.113,8.94,pale,5)
        # Midships crossover and boat well, with a clear lower passage.
        box(s*5.64,.85,11.98,2.93,3.35,.28,steel,top=deck)
        rail((s*7,.03,12.26),(s*7,2.42,12.26))
        box(s*4.56,-14.11,z,1.89,4.16,2.53,shade,.19,deck)
        launch(s)
        post(s*5.37,-11.78,15.5,.087,9.56,steel,6,.29)
        rod((s*5.37,-11.78,24.92),(s*5.38,-18.4,16.11),.033,black,3)
    box(2.86,8.27,15.47,3.66,6.44,2.42,ash,.28,deck)
    vents(4.7,8.33,16.19,1,4.67)
    rail((4.62,4.82,17.9),(4.62,11.21,17.9))


def hangar(z):
    # Visible undercut under the aviation spaces, twin ribbed shutters.
    box(0,-27.85,z,10.28,12.3,2.85,deck,.28)
    box(0,-28.36,8.72,14.09,11.28,7.93,steel,.24,deck)
    box(0,-28.45,16.56,14.49,11.37,.29,pale,.33,deck)
    for s in sides:
        x=s*3.24
        box(x,-34,8.78,5.93,.18,5.59,black)
        for i in range(14):
            box(x,-34.11,8.87+i*.379,5.54,.15,.316,steel if i>1 else shade)
        box(x,-34.21,14.36,6.09,.47,.23,ash)
        for j in sides:
            box(x+j*2.41,-34.27,14.72,.61,.23,.16,white)
            rod((x+j*2.41,-34.24,15.02),(x+j*2.41,-34.24,14.78),.048,shade)
        box(s*6.62,-34.03,9.58,.69,.31,1.35,red)
        for i in range(8):
            a=-33.34+i*1.35
            post(s*6.96,a,z,.137,2.63,steel,3)
            rod((s*6.96,a,7.94),(s*5.13,a,8.82),.107,ash,4)
        hatch(s*7.06,-24.1,9.01,s)
        for i in range(3):
            for h in (12.97,13.99):
                a=-30.34+i*1.14
                box(s*7.05,a,h,.13,.9,.57,deck)
                box(s*7.13,a,h+.58,.32,1.03,.066,pale)
        lifering(s*7.06,-25.53,10.56,s)
        box(s*7.04,-28.39,15.72,.19,10.77,.17,ash)
        post(s*6.83,-23.34,16.83,.095,9.06,steel,5,.37)
        rail((s*6.98,-23.46,16.85),(s*6.98,-26.85,16.85))
    box(-5.97,-30,16.84,2.64,4.75,.3,shade,.24)
    aa_gallery(-6.24,-30,17.47)
    box(0,-27,16.83,6.05,5.13,1.49,ash,.56,deck)
    director(0,-26.91,18.32,1.32,pi-.26)
    box(5.09,-29.51,16.82,2.87,6.91,.82,steel,.31,deck)
    for a in (-31.64,-29.61,-27.61):
        post(5.03,a,17.64,.38,.34)
        box(5.03,a,17.98,1.41,1.21,1.74,shade,.23,t=.7)
    # The helo landing area and launcher deck step down before the aft gun.
    box(0,-44.5,z,15.21,21,2.36,steel,.43,deck)
    box(0,-44.5,8.49,16.4,21,.25,ash,.53,deck)
    box(0,-59.92,z,14.18,9.85,2.59,steel,.58,deck)
    pad(-44.5,8.74)
    for s in sides:
        for a in (-36,-41,-46,-51):
            box(s*7.61,a,7.3,.13,2.42,.57,shade)
            rod((s*7.47,a,7.15),(s*8.18,a,8.58),.133,steel,4)
        rail((s*6.99,-64.1,8.73),(s*6.99,-55.38,8.73))
        companionway(s*5.46,-68.57,z,3.86,2.59)
    circle(0,-60.16,8.752,3.84,.111,'d4b675')


def draw(z):
    pin=pilothouse(z)
    box(6.07,22,16.88,2.63,4.41,.31,shade,.21)
    waist(z)
    hangar(z)
    # Anchor gear and the flared deck are part of the escort shell.
    post(0,50,z+.12,1.82,.64,steel,24)
    # Sloped white deck markings around the bow gun and aft station.
    for s in sides:
        stripe(s*4.36,-83.14,z+.032,s*4.36,-78.68,.24,white)
        stripe(s*4.36,-83.14,z+.032,0,-83.14,.24,white)
        stripe(s*4.36,-78.68,z+.032,0,-78.68,.24,white)
        # The deck between the .58 and .69 hull stations is planar.
        def mark(x,y):
            a,b=(z+2.76*((u-.45)/.55)**1.6 for u in (.58,.69))
            return (x,y,a+(b-a)*(y/85.8-.58)/.11+.026)
        def line(x1,y1,x2,y2):
            add([mark(x*s,y) for x,y in [(x1,y1),(x2,y1),(x2,y2),(x1,y2)]][::s],white)
        line(4.11,54.63,4.36,59.18)
        line(0,54.63,4.11,54.88)
        line(0,58.93,4.11,59.18)
    rig=batteries((50,z+.76),(37.7,z+.2),(-60.16,8.73),(-71.63,z+.13),
                  [(6.23,22,17.56),(-6.24,-30,17.47)])
    bake_recesses()
    finish(*pin,rig)
