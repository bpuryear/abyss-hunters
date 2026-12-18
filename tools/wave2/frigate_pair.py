"""US steam escorts, late service. Longitudinal stations estimated from photographs."""
from slip import *
from frigate_mast import mack
from mk30 import gun
from mk13 import launcher as mk22
from mk16 import asroc


def door(x,y,z,s):
    box(x,y,z+.07,.085,.95,1.89,shade)
    box(x+.053*s,y,z+.16,.06,.78,1.72,pale)
    box(x+.105*s,y+.17,z+1,.09,.29,.074,deck)
    for h in (.43,1.52):
        box(x+.091*s,y-.37,z+h,.08,.17,.12,steel)


def vents(x,y,z,s,n):
    box(x,y,z,.09,n,.92,black)
    for j in range(5):
        box(x+.06*s,y,z+.1+j*.18,.11,n,.074,steel)


def director(y,z,sign,r,segments=16):
    # A dished skin with a contrasting rim, feed tripod and rear counterweight.
    post(0,y,z,1.46,1.21,steel,12,.86)
    post(0,y,z+1.21,1.34,.18,deck,12)
    box(0,y,z+1.39,2.23,2.18,1.16,ash,.24,steel)
    box(0,y-sign*.85,z+2.36,1.64,.89,.88,shade,.17)
    center=V((0,y+sign*.63,z+3.33))
    axis=V((0,.93*sign,.367))
    def point(a,b,h):
        return center+V((a,b*(-.367*sign),b*.93))+axis*h
    def circle_at(w,h):
        return [point(r*w*cos(i*tau/segments),r*w*sin(i*tau/segments),r*h) for i in range(segments)]
    # Tangents cross toward the rear on the forward-facing dish.
    rows=[circle_at(w,h)[::sign] for w,h in [(.27,-.18),(.67,-.06),(1,.15),(1,.22),(.65,.005),(.18,-.1)]]
    add(rows[0],shade)
    for a,b,c in zip(rows,rows[1:],(steel,ash,white,pale,ash)):
        join(b,a,c)
    add(rows[-1][::-1],steel)
    for s in sides:
        rod((s*.92,y,z+2.26),point(s*.72,0,-.22),.19,steel)
        rod(point(s*.83,-.23,.09),point(0,0,.83*r),.044,shade,4)
    rod(point(0,r*.86,.12),point(0,0,.83*r),.046,shade,4)
    rod(point(0,0,.71*r),point(0,0,.93*r),.16,ink,8)


def bridge(z,brooke):
    # Curved cutaways below the bridge wings open onto the waist.
    box(0,10,z,9.42,16.5,5.36,steel,.94,deck)
    box(0,9.85,z+5.36,12.92,15.86,.21,ash,.78,deck)
    box(0,13.92,z+5.57,8.32,8.22,1.23,ash,1.18)
    # Sloping pilothouse panes on the front, sides and corner facets.
    low=ring(0,13.92,z+6.8,8.32,8.22,1.18)
    high=ring(0,14,z+7.61,8.61,8.43,1.26)
    for i,n in enumerate([5,2,8,2,5,1,4,1]):
        a,b,c,d=[V(p) for p in (low[i],low[i-1],high[i],high[i-1])]
        for j in range(n):
            for u,v,tint in [(j,j+.15,pale),(j+.15,j+1,glass if j%3 else '162f3e')]:
                add([p.lerp(q,k/n) for p,q,k in [(b,a,u),(b,a,v),(d,c,v),(d,c,u)]],tint)
    box(0,13.94,z+7.6,9.18,8.96,.24,pale,1.24,deck)
    box(0,7.24,z+5.56,6.35,5.77,2.66,steel,.41,deck)
    director(7.34,z+8.22,1,1.14)
    for s in sides:
        x=s*6.22
        box(x,12,z+5.57,.21,10,.99,ash)
        box(s*4.99,16.92,z+5.57,2.44,.2,1.1,pale)
        box(s*5.22,15.53,z+5.57,.68,.68,.97,steel,.11)
        rod((s*4.7,15.32,z+2.11),(x,15.32,z+5.36),.15,shade,4)
        # Rolled plate, revealed openings and red life rings.
        box(s*5.36,16.3,z,2.01,3.45,5.36,ash,.35)
        # Sweep the after edge of the plating down into the bulwark.
        profile=[(10.3,z),(14.86,z),(14.86,z+5.35)]
        profile+=[(10.3+4.56*cos(i*pi/20),z+5.35-4.12*sin(i*pi/20)) for i in range(1,11)]
        loft([[(s*a,b,h) for b,h in profile[::s]] for a in (6.1,6.36)],ash)
        box(s*4.72,8.28,z+1.23,.09,11.93,3.79,deck)
        for j in range(4):
            box(s*4.81,3.22+j*2.89,z+1.19,.17,.11,4.14,steel)
        for i in range(5):
            rod((s*4.68,4+i*1.9,z+4),(s*4.81,4+i*1.9,z+4),.242,ink,8)
        door(s*4.71,12.3,z,s)
        vents(s*4.71,7,z+.93,s,3.23)
        rail((x,6.93,z+5.57),(x,2.75,z+5.57))
        rod((x,10.12,z+6.06),(x+s*.21,10.12,z+6.06),.39,orange,12)
        rod((x+s*.21,10.12,z+6.06),(x+s*.23,10.12,z+6.06),.23,ash,12)
        post(s*3.77,13.24,z+7.82,.086,6.54 if brooke else 4.56,ash,5,.37)
        rail((s*2.98,17.96,z+7.84),(s*4.38,16.69,z+7.84))
        rail((s*4.38,16.69,z+7.84),(s*4.38,11,z+7.84))
        # Signal lamps
        post(s*3.4,15.49,z+7.84,.137,.99)
        rod((s*3.4,15.16,z+8.97),(s*3.4,15.76,z+8.97),.39,steel,10)
        rod((s*3.4,15.76,z+8.97),(s*3.4,15.79,z+8.97),.33,white,10)
    box(0,13.34,z+7.84,3.86,3.74,.57,steel,.52,shade)
    post(0,14,z+8.41,.64,.87,pale,10)
    box(0,14,z+9.28,2.95,.29,.22,ash)
    for h in (.93,3.61):
        for i in range(5):
            rod((i*1.61-3.22,18.22,z+h),(i*1.61-3.22,18.34,z+h),.22,ink,8)


def waist(z,brooke):
    box(0,-7.8,z,7.83,20.4,5.43,steel,.55,deck)
    for s in sides:
        x=s*3.927
        box(x,-7.76,z+.28,.048,8.42,3.31,'344149')
        for i in range(5):
            box(x+s*.06,-11.79+1.98*i,z+.24,.14,.18,3.44,steel)
        box(x,-8,z+3.68,.33,8.8,.19,pale)
        rail((x,-12.3,z+3.87),(x,-4.14,z+3.87),.84)
    box(0,-5.52,z+5.43,7.95,16.21,.18,pale,.52,deck)
    mack(brooke,0,z+5.61)
    if brooke:
        director(-10.88,z+5.61,-1,1.61)
        # Dress the aft face of the mack deckhouse behind Brooke's Mk 22.
        # Rotate the existing beam fittings to face aft.
        first=len(base.v)
        door(18,1.59,z+2.64,1)
        for s in sides:
            vents(17.30,s*2.18,z+5.68,1,1.736)
        for i in range(first,len(base.v)):
            x,y,h=base.v[i]
            base.v[i]=(y,-x,h)
        for s in sides:
            box(s*2.27,-17.372,z+6.58,2.02,.23,.06,pale)
            box(s*2.27,-17.34,z+5.58,1.88,.138,.063,shade)
        for s in sides:
            box(-1.48+s*.259,-18.18,z+2.64,.048,.048,3.38,steel)
            for i in (0,1):
                box(-1.48+s*.259,-18.089,z+2.952+i*2.32,.054,.236,.062,steel)
        for i in range(9):
            box(-1.48,-18.182,z+2.93+i*.318,.539,.041,.041,pale)
        rail((-3.22,-17.74,z+5.43),(-1.87,-17.74,z+5.43),.87)
        rail((-1.09,-17.74,z+5.43),(3.22,-17.74,z+5.43),.87)
    else:
        box(0,-9.45,z+5.61,4.27,5.12,1.17,ash,.24,deck)
        post(0,-9.57,z+6.78,.79,1.15,steel)
        oval(0,-9.57,z+7.97,1.05,1.05,1.07,pale,12)
    for s in sides:
        # Garcia's starboard motor boat is slung farther forward.
        y=4.84 if not brooke and s==1 else -8.53
        x=s*5.65
        boat(x,y,z+.32)
        for j in sides:
            a=y+j*2.37
            rod((s*5.15,a,z+.16),(s*4.69,a,z+3.66),.17,ash,6)
            rod((s*4.69,a,z+3.66),(s*5.76,a,z+4.56),.179,pale,6,.71)
            rod((s*4.69,a,z+3.1),(s*5.76,a,z+4.56),.106,steel)
            rod((x,a,z+4.49),(x,a,z+3.92),.115,deck,6)
            for k in sides:
                rod((x,a,z+.3),(x+k*.79,a,z+1.38),.146,shade,4)
        box(x,y+.55,z+2.87,1.62,3.06,.12,pale,.23)
        box(x,y,z,2.12,6.26,.39,steel,.41,shade)
        rail((s*3.87,-12.87,z+5.61),(s*3.87,-3.68,z+5.61))
        vents(s*3.92,-1.71,z+3.68,s,2.46)
        door(s*3.92,-2.61,z,s)
        # Banded horizontal canisters on steel cradles.
        for j in range(3):
            a=-2.68+j*1.86
            box(s*5.34,a,z+.89,1.54,.23,1.65,shade)
            rod((x-s*.84,a,z+2.8),(x+s*.84,a,z+2.8),.48,pale,8)
            for q in sides:
                rod((x+q*.38,a,z+2.8),(x+q*.48,a,z+2.8),.5,deck,8)
            rod((s*4.21,a,z),(x,a,z+2.53),.119,steel,4)
        # Triple tubes and curved shields aft of the boats.
        post(s*5.16,-15.26,z,.98,.43,shade)
        for j in (-1,0,1):
            a=V((s*4.23,-14.63+j*.64,z+.81))
            b=a+V((s*2.25,-1.05,.12))
            rod(a,b,.29,ash,8)
            rod(b,b+V((s*.16,-.07,.01)),.322,deck,8)
        post(s*3.58,-12.92,z+5.61,.09,8.46,shade,5,.32)
        box(s*2.28,-15.72,z+5.43,2.64,3.16,1.46,ash,.19,deck)
        vents(s*3.6,-15.76,z+5.62,s,2.12)


def aviation(z,brooke):
    # Track-mounted hangar. The collapsed sections nest toward the bow.
    front=-34.18 if brooke else -30.6
    back=-42.5 if brooke else -40.4
    box(0,(front+back)/2,z,7.94,front-back,2.54,deck,.14)
    box(0,(front+back)/2,z+2.54,9.34,front-back,2.54,steel,.21,deck)
    box(0,back+.13,z,9.34,.26,2.55,steel)
    for s in sides:
        box(s*4.43,(front+back)/2,z+2.42,.61,front-back,.16,shade)
        rail((s*4.84,front,z),(s*4.84,back,z))
        for i in range(4):
            a=back+.35+i*(front-back-.7)/3
            rod((s*4.74,a,z+1.64),(s*3.94,a,z+2.49),.094,shade)
        box(s*4.23,front-.41,z,1.12,.83,2.6,steel)
        box(s*4.37,back+1.69,z+1.07,.81,2.11,.38,black)
    box(0,back,z+.09,8.31,.16,4.77,black)
    box(0,back-.1,z+.18,7.92,.08,4.45,shade)
    for i in range(15):
        box(0,back-.16,z+.27+.29*i,7.85,.064,.19,steel)
    for i in range(4):
        a=back+.35+i*(front-back-.7)/3
        box(0,a,z+5.06,9.67,.19,.17,pale)
        for s in sides:
            box(s*4.74,a,z,.19,.21,5.11,ash)
    for s in sides:
        rail((s*4.24,back+.53,z+5.1),(s*4.24,front-.65,z+5.1))
        door(s*3.98,front-1.7,z,s)
        vents(s*4.67,back+1.67,z+2.94,s,1.94)
        post(s*4.38,back+.34,z+5.14,.14,.33,orange,6)
        rod((s*4.03,front+.63,z),(s*4.03,front-1,z+5.14),.09,ash)
        box(s*4.65,-37,z,.41,16,.1,shade)
        # Folded safety net frames and inset edge lamps.
        for i in range(5):
            a=-58+i*3
            x=s*(5.08+.076*(a+58))
            for j in (0,2.9):
                rod((x+s*.076*j,a+j,z),(x+s*(.98+.076*j),a+j,z-.34),.067,steel,4)
            rod((x+s*.98,a,z-.34),(x+s*1.2,a+2.9,z-.34),.071,ash)
            post(x-s*.33,a,z,.092,.13,'b8cab9',6)
    box(0,-51.76,z,9.54,14.21,.105,'344451',.54)
    circle(0,-51.56,z+.13,3.71,.16,white)
    stripe(0,-58.54,z+.14,0,-44.85,.13,white)
    stripe(-4.65,-51.56,z+.14,4.65,-51.56,.18,white)
    for s in sides:
        stripe(s*4.35,-58.4,z+.14,s*4.35,-45,.16,white)
        stripe(s*3.78,-56.93,z+.14,s*3.78,-46.12,.11,'c3a458')
        stripe(-4.35,-51.7+s*6.65,z+.14,4.35,-51.7+s*6.65,.13,white)


def draw(key,z):
    brooke=key=='brooke'
    bridge(z,brooke)
    waist(z,brooke)
    aviation(z,brooke)
    post(0,37,z+.16,1.81,.57,steel,24)
    post(0,25,z,1.55,.14,shade,20)
    asroc(25,z+.14)
    # One deck up on the after island. Leave the arc clear of the hangar.
    half=3.33 if brooke else 4.47
    box(0,-24.18,z,half*2,13.08,2.47,shade if brooke else steel,.53,deck)
    for s in sides:
        for i in range(6):
            a=-30.01+i*2.37
            post(s*5.24,a,z,.118,2.47,ash,5)
            rod((s*5.24,a,z+1.65),(s*half,a,z+2.39),.121,steel,4)
        box(s*5.19,-24.18,z+2.26,.31,12.46,.23,shade)
        if brooke:
            rail((s*5.29,-30.01,z),(s*5.29,-18.16,z))
            for i in range(3):
                box(s*4.28,-25.82+1.54*i,z,.86,1.44,.84,deck,.12,steel)
    box(0,-24.18,z+2.47,10.88,13.13,.17,ash,.51,deck)
    for s in sides:
        door(s*half,-20.55,z,s)
        door(s*half,-28.38,z,s)
        vents(s*half,-24.21,z+.91,s,4.16)
        rail((s*5.34,-30.13,z+2.64),(s*5.34,-18.3,z+2.64))
        post(s*5.06,-29.75,z+2.64,.12,8.12 if brooke else 10.26,steel,6,.24)
        box(s*4.88,-28.31,z+2.64,.79,2.41,1.24,ash,.1,shade)
        for j in range(5):
            box(s*5.89,19.6+j*2.64,z,.72,.93,.82,steel,.12)
        post(s*5.73,19.73,z+.82,.075,5.91,steel,6,.52)
    # Flush nonskid borders around the rotating foundations.
    circle(0,-22.8 if brooke else -22.32,z+2.652,2.77 if brooke else 1.51,.23,'1c2b35')
    limits,mounts=[],[]
    def mount(part,y,h,sign,keys):
        x,a,b=part(y,h,sign,limits)
        limits.append(len(base.v))
        mounts.append(dict(base=[0,h,-y],joint=[x,b-h,y-a],
                           keys=[[t,yaw,sign*pitch] for t,yaw,pitch in keys]))
    if brooke:
        mount(gun,37,z+.73,1,[(0,0,0),(3,22,11),(4,22,11),(8,-16,-8),(10,-16,-8),(12,0,0)])
        mount(mk22,-22.8,z+2.64,-1,[(0,0,0),(1,0,0),(4,-35,25),(6,-35,25),(8,0,11),(10,21,-13),(12,0,0)])
    else:
        mount(gun,37,z+.73,1,[(0,0,0),(2,-14,-6),(4,-14,-6),(9,27,14),(12,0,0)])
        mount(gun,-22.32,z+2.64,-1,[(0,0,0),(3,28,21),(6,28,21),(9,-24,9),(10,-24,9),(12,0,0)])
    bake_recesses()
    finish(0,-5,z+22.11,(limits,mounts))


def bake_recesses(strength=.47,reach=1.55,deck_height=None,freeboard=False,paint_faces=None):
    """Short-range ambient occlusion in the existing paint layer, at export only."""
    from mathutils.bvhtree import BVHTree
    from mathutils.geometry import normal
    # A painted stroke should not shadow the plating beneath it.
    faces=base.f if not paint_faces else [f for i,f in enumerate(base.f) if i not in paint_faces]
    tree=BVHTree.FromPolygons(base.v,faces)
    # Fixed low-discrepancy directions keep rebuilds deterministic.
    rays=[]
    for i in range(32):
        a=i*2.399963
        h=(i+.5)/16-1
        w=sqrt(1-h*h)
        rays.append(V((w*cos(a),w*sin(a),h)))
    index=0
    for f in base.f:
        pts=[V(base.v[i]) for i in f]
        n=normal(pts)
        mid=sum(pts,V())/len(pts)
        dirs=[d for d in rays if d.dot(n)>.12]
        for p in pts:
            r,g,b=base.colors[index:index+3]
            deck_sample=deck_height is not None and mid.z>=deck_height-.01 and n.z>.91 and r>b+.21
            if freeboard and mid.z>=deck_height-.01 and n.z>.91 and abs(r-69/255)<.001:
                deck_sample=True  # Leander's blue-grey non-slip deck
            if dirs and (deck_sample or (mid.z>(.53 if freeboard else 4.8) and abs(r-b)<.19)):
                origin=(p if deck_sample else p.lerp(mid,.096))+n*.025
                occlusion=0
                for direction in dirs:
                    distance=tree.ray_cast(origin,direction,reach)[3]
                    if distance is not None:
                        occlusion+=1-distance/reach
                k=1-strength*occlusion/len(dirs)
                if deck_sample:
                    # Slight chalking along the outboard footways.
                    path=exp(-((abs(p.x)-(base.L*.085 if freeboard else 3.52))/.49)**2)
                    k*=.93+.13*path
                    base.colors[index:index+3]=[r*k,g*k,b*k]
                else:
                    if freeboard and .26<r<.77:
                        # Darken weathered vertical steel below the deck edge.
                        k*=1-(.095+.19*max(0,1-p.z/deck_height))*(1-abs(n.z))
                    base.colors[index:index+3]=[min(1,r*k*1.075),g*k,b*k*.962]
            index+=4
    assert index==len(base.colors)
