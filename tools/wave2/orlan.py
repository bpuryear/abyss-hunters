"""Kirov 092. Lead ship of Project 1144, late eighties, bow +Y."""
from mathutils.bvhtree import BVHTree
from slip import *
from frigate_pair import bake_recesses
from royal_names import _glyphs, _stroke
import orlan_skin, orlan_badge, orlan_bow, orlan_house, orlan_masts, orlan_mounts


def hull_marks():
    # Sample the plating under each stroke. The waterline is narrower
    # than the rail and each course has its own rake.
    skin=BVHTree.FromPolygons(base.v,base.f)
    first=len(base.f)
    for s in sides:
        def skin_point(p):
            y,z=p
            x=skin.ray_cast(V((s*21,y,z)),V((-s,0,0)))[0].x
            return V((x,y,z))

        orlan_badge.draw(s,skin_point)
        def point(p):
            return skin_point(p)+V((s*.064,0,0))

        def strake(path):
            # Dark lower return, a narrow face and a light-catching top.
            last=None
            for a,b in zip(path,path[1:]):
                n=ceil((b[0]-a[0])/1.58)
                for i in range(0 if last is None else 1,n+1):
                    y,z=V(a).lerp(V(b),i/n)
                    row=[skin_point((y,z+h))+V((s*d,0,0)) for h,d in
                         [(-.115,.009),(-.048,.123),(.044,.123),(.105,.009)]]
                    if last:
                        for j,c in enumerate([shade,steel,'afbdc0']):
                            add([last[j],row[j],row[j+1],last[j+1]][::s],c)
                    last=row

        # Offset adjoining strokes at their common mitre. Short segments
        # follow the flare without leaving little tabs at the corners.
        for j,c in enumerate('092'):
            for path in _glyphs[c]:
                pts=[V((3.42*(j-1)+.402*(x-2.65)+.125*(z-5),3.18+.449*z))
                     for x,z in path]
                line=[]
                for a,b in zip(pts,pts[1:]):
                    n=ceil((b-a).length/.34)
                    line.extend(a.lerp(b,i/n) for i in range(n))
                _stroke(line+[pts[-1]],.36,lambda p:point((75+s*p.x,p.y)),'ffffff')
        # The rubbing strip climbs above the hull number, then fades out
        # toward the stem. Use short runs to follow the curved plating.
        strake([(-84,6.02),(64,6.02),(70,8.49),(96,8.66),(105,8.87)])
        # Stagger the two groups visible on 092. The after deck steps
        # down at station -86, so only the lower row runs past that point.
        rng=random.Random(92+s)
        for z,stations in [
                (4.79,[-95,-92,-89,-86,-83,-80,-77,-74,-71,-68,-65,-62,-60,
                       9,12,15,18,21,24,27,31,34,37,40,43,46,49]),
                (6.93,[-82,-79,-76,-73,-70,-67,-64,-61,-58,-55,-52,-49,-46,
                       -13,-10,-7,-4,-1,2,5,8,11,14,17,20,23,26,29,32,35,38,41,44]),
                (5.17,[61]),(7.25,[62,65]),(6.65,[67]),(9.91,[100.5])]:
            for y in stations:
                p=V((y,z))
                r=.173 if y<99 else .32
                if rng.random()<.24:
                    length=rng.uniform(.36,1.41)
                    tail=p+V((rng.uniform(-.13,0),-length))
                    runs=[tail+V((-.016,0)),tail+V((.019,0)),p+V((.085,0)),p-V((.085,0))]
                    add([skin_point(v)+V((s*.032,0,0)) for v in runs[::s]],'788584')
                    start=len(base.colors)-(16 if s>0 else 8)
                    base.colors[start:start+8]=[v/255 for v in bytes.fromhex('a5b7beff')]*2
                # A shallow, rolled rim bounds each dark scuttle.
                circle=[V((cos(a*tau/8),sin(a*tau/8))) for a in range(8)][::s]
                outer=[skin_point(p+u*(r+.042))+V((s*.025,0,0)) for u in circle]
                inner=[point(p+u*r) for u in circle]
                join(outer,inner,shade)
                add(inner,'1d313e')
    return set(range(first,len(base.f)))


def landing():
    # USN aft view, 1986. Sunken apron, two edge shelters and a twin-track
    # grid with the circular aiming mark interrupted at the rails.
    h=5.15
    rail((-13.35,-86,8.25),(13.35,-86,8.25))
    box(0,-86.09,h,11,.18,2.88,ash)
    for j in range(-5,6):
        box(j,-86.21,h+.12,.053,.06,2.68,steel)
    box(0,-96,h,6.3,18,.026,deck,.23,'936658')
    for y in (-104.85,-87.15):
        stripe(-3.13,y,h+.04,3.13,y,.1,steel)
    for x in (-2.66,2.66):
        stripe(x,-104.7,h+.045,x,-87.2,.054,'755046')
    box(0,-112,h,6.28,14,.029,shade,.2,'604b47')
    for i in range(36):
        y=-118.7+i*.38
        stripe(-3.1,y,h+.043,3.1,y,.069,'958781')
    for i in range(-12,13):
        stripe(.24*i,-119,h+.052,.24*i,-105,.03,steel)
    stripe(0,-125,h+.061,0,-92,.16,white)
    for s in sides:
        x=s*3.24
        box(x,-103.5,h,.18,34,.051,deck)
        box(x,-103.5,h+.051,.048,34,.021,steel)
        for j in range(14):
            a=(j-6.5)*.105
            b=a+.105
            stripe(s*4.34*cos(a),-112+4.34*sin(a),h+.08,
                   s*4.34*cos(b),-112+4.34*sin(b),.46,white)
        boundary=[(0,-121),(5.1,-121),(8.4,-117.7),(8.4,-106.3),(5.1,-103),(3.4,-103)]
        for (x,y),(u,v) in zip(boundary,boundary[1:]):
            stripe(s*x,y,h+.063,s*u,v,.2,white)
        for j in (-1,1):
            stripe(s*6.8,-112+j*7.3,h+.048,s*11,-112+j*10.7,.19,white)
        x=s*9.41
        box(x,-95,h,3.87,8.65,1.49,steel,.45,shade)
        box(x,-95,h+1.49,4,8.76,.16,pale,.53,'aa5440')
        box(x,-93,h+1.65,3.22,3.84,1.36,ash,.36,steel)
        for j in range(-1,2):
            box(x+j*.84,-94.94,h+2.16,.73,.074,.47,glass)
        for j in (-1,1):
            rail((x+j*1.56,-94.91,h+3.01),(x+j*1.56,-91.26,h+3.01),.71)
        box(x,-93,h+3.01,2.93,3.61,.14,shade,.31)
        post(x,-93,h+3.15,1.25,.31,steel,12,.87)
        post(x,-93,h+3.46,1.16,.18,pale,12)
        box(x,-97.37,h+1.65,2.56,2.14,.22,shade,.46)
        for j in (-1,1):
            rail((x+j*1.63,-98.83,h+1.65),(x+j*1.63,-95.21,h+1.65),.68)
        rail((x-1.58,-98.82,h+1.65),(x+1.58,-98.82,h+1.65),.68)
        post(x,-97.35,h+1.65,.77,.26,deck)
        oval(x,-97.35,h+1.91,.71,.71,.68,ash)
        # Low lockers, hatch coamings and grouped bitts on the high deck.
        for j in range(3):
            x=s*(6.16+1.14*j)
            box(x,-72,8.25,.98,1.3,.81,steel,.1)
            box(x,-72,9.06,1.04,1.36,.08,ash,.12)
            box(x,-72.67,8.89,.24,.07,.21,shade)
        x=s*10.81
        box(x,-81,8.25,1.69,2.69,.11,shade,.13)
        for y in (-81.6,-80.4):
            post(x,y,8.36,.31,.77,deck)
            post(x,y,9.13,.39,.14,black)
        x=s*6.68
        box(x,-82.6,8.25,2.08,2.16,.11,shade,.21)
        box(x,-82.6,8.36,1.96,2.04,.09,steel,.16)
        for j in sides:
            box(x+j*.56,-81.57,8.43,.29,.16,.12,deck)
        for y in (-75,-80,-84):
            stripe(4.31*s,y,8.268,12.91*s,y,.042,'984838')
        stripe(s*9.53,-85.84,8.275,s*9.53,-66,.094,'cb8d70')
        # Transom door and line-handling bitts.
        for y in (-123,-121.9):
            post(8.6*s,y,h,.28,.72,deck)
            post(8.6*s,y,h+.72,.34,.13,black)
        box(3.62*s,-126.04,.98,.28,.45,4.16,shade,.05)
        rod((0,-125.5,h+4),(s*1.35,-124,h),.044,shade)
    box(0,-126.04,1.14,6.98,.22,3.89,deck)
    box(0,-126.18,1.34,6.63,.16,3.55,steel)
    post(0,-125.5,h,.097,5.61,pale)


def build(sheer):
    plating=smooth.copy()
    paint=hull_marks()
    landing()
    orlan_bow.draw(sheer)
    orlan_house.draw()
    scanner=orlan_masts.draw()
    rig=orlan_mounts.draw()
    orlan_masts.array()
    bake_recesses(strength=.56,reach=1.55,deck_height=5.15,freeboard=True,paint_faces=paint)
    orlan_skin.blend_seams(plating)
    finish(0,-125.5,10.76,rig,scanner=scanner)
