"""Project 1134A, Admiral Yumashev in the 688 period.
Fit from https://russianships.info/eng/warships/project_1134a.htm
Stations estimated from 657 broadside and 688 bow-quarter views.
"""
from slip import *
from frigate_pair import door, vents
from kashin import oxide, bomb_thrower
from grisha import rbu
from cg47 import lifering
import yumashev_bow


def casing(z,a,b,w,h=3,k=.64):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.16,steel,k)
    box(0,y,z+h-.16,w+.18,b-a+.14,.16,pale,k,oxide)


def grom(y,z,d):
    # 688 bow and stern, DN-SN-86-01477. The pale upper dishes are
    # less than half the diameter of the open circular screens below.
    fore=V((0,d,0))
    up=V((0,0,1))
    right=V((1,0,0))
    def plane(e):
        return fore*cos(e)+up*sin(e),d*(up*cos(e)-fore*sin(e))

    def bowl(p,r,e,n):
        a,b=plane(e)
        def band(u,t):
            return [p+a*(r*t)+r*u*(right*cos(i*tau/n)+b*sin(i*tau/n)) for i in range(n)]
        # Two skins and a rolled lip. X cross b points aft.
        hub,inner,lip,back=band(.16,0),band(.57,.084),band(1,.305),band(.46,-.045)
        add(hub[::-1],shade)
        join(hub,inner,ash)
        join(inner,lip,pale)
        join(lip,back,steel)
        add(back,shade)
        tip=p+a*(.86*r)
        for i in range(0,n,n//3):
            rod(lip[i],tip,.033,deck,3)
        rod(tip-a*.12,tip+a*.07,.115,shade,6)

    def screen(p):
        a,b=plane(.17)
        radius=2.12
        def hoop(r,t):
            return [p+t*a+r*(right*cos(i*tau/32)+b*sin(i*tau/32)) for i in range(32)]
        rim=hoop(radius,.58)
        inner=hoop(radius-.064,.58)
        join(inner,rim,ash)
        back=hoop(radius-.035,.47)
        join(rim,back,steel)
        join(back,inner,shade)

        # Bent horizontal wires and heavier opposing diagonal braces.
        # Triangular sections give the wires depth from both sides.
        def chord(i,j,w,c,lift):
            lo,hi=rim[i],rim[j]
            normal=a.cross(hi-lo).normalized()*w
            arc=.58*((hi-lo).length/(2*radius))**2
            last=None
            for u in (0,1/3,2/3,1):
                v=lo.lerp(hi,u)+a*(lift-arc*4*u*(1-u))
                edge=[v+normal,v-normal,v-a*(1.6*w)]
                if last:join(last,edge,c)
                last=edge
        for i in range(-7,8):
            chord(i,16-i,.022,shade,-.027)
        for k in (-4,4):
            for i in (-6,-3,0,3,6):
                chord((i+k)%32,(16-i+k)%32,.036,deck if k<0 else shade,-.07)
        # Finer, staggered spans between the main wires. Each short
        # section can fall away independently on the reduced mesh.
        for i in range(-6,6):
            angle=(i+.5)*tau/32
            span=radius*cos(angle)
            last=None
            for u in (-1,-1/3,1/3,1):
                v=p+right*span*u+b*(radius*sin(angle))+a*(.54-.58*((1-u*u)*cos(angle)**2))
                if last:rod(last,v,.014,steel,3)
                last=v
        # Four stays converge on the box-shaped feed ahead of the screen.
        head=p+a*1.82
        for i in (4,12,20,28):
            rod(rim[i],head,.043,steel,4)
        box(head.x,head.y,head.z-.15,.53,.39,.30,shade,.04,steel)
        box(head.x,head.y+d*.21,head.z-.098,.34,.054,.196,deck)
        rod(p-a*.33,p+a*.18,.36,deck,8,.71)

    post(0,y,z,1.58,1.22,steel,10,.69)
    post(0,y,z+1.22,1.22,.32,deck,12)
    post(0,y,z+1.54,.79,5.14,ash,10)
    box(0,y,z+4.67,4.78,1.57,1.86,steel,.33,deck)
    # The centre bell stands over a tapering cage with a third small dish below.
    centre=V((0,y+2*d,z+5.47))
    rod((0,y,z+5.31),centre,.22,steel,7)
    bowl(centre-up*1.49,.61,.06,12)
    rod(centre-up*.68,centre+up*.86,.11,steel,6)
    for i in range(6):
        v=right*cos(i*pi/3)+fore*sin(i*pi/3)
        rod(centre-up*.61+v*.34,centre+up*.85+v*.73,.047,ash,4)
    post(0,centre.y,z+6.26,.85,.13,shade,12)
    post(0,centre.y,z+6.39,.78,.58,pale,12,.86)
    post(0,centre.y,z+6.97,.67,.36,ash,12,.51)
    post(0,centre.y,z+7.33,.34,.12,steel,10)
    box(0,y+.61*d,z+7.73,3.24,.5,.23,deck,.04)
    for s in sides:
        p=V((s*2.76,y+.88*d,z+5.54))
        q=V((s*1.57,y+.88*d,z+8.84))
        screen(p)
        bowl(q,.92,.29,15)
        # Broad backs in the 688 stern view, open to the sky
        # outboard. The upper yoke rests on a braced cross member.
        x=s*2.15
        box(x,y,z+4.18,2.56,1.69,2.74,shade,.27,steel)
        box(x,y-.83*d,z+4.46,1.74,.22,2.21,steel,.09)
        box(x,y-.98*d,z+4.67,1.36,.12,1.79,ash,.055)
        box(x,y,z+6.92,2.68,1.48,.14,deck,.17)
        rod((x,y,z+7),q,.099,ash,4)
        rod((s*3.35,y,z+7),q,.085,steel,4)
        for t in (-1,1):
            lower=(x+s*.84*t,y+.29*d,z+4.22)
            rod(lower,(x,y+.31*d,z+3.51),.079,steel,4)
        rod((x,y+.31*d,z+3.51),(x,y+.94*d,z+3.51),.097,shade,4)
        rod((s*2.27,y,z+5.24),q,.21,shade,6)
        rod((0,y,z+6.54),q,.12,steel,4)
        rod(q,q+right*(s*1.25),.093,deck,5)
        rod(q+right*(s*1.17)-fore*.28,q+right*(s*1.17)+fore*.33,.19,ash,8)
        rod((s*.78,y,z+4.18),centre-up*1.49,.08,shade,4)


def bridge(z):
    casing(z,6,31,9,3,1.48)
    casing(z+3,14,28,8.28,2.76,1.04)
    h=z+6
    # 688 bow quarter. The glazed front projects beyond the lower house
    # and steps in behind the shoulders to leave open signal wings.
    box(0,18.61,h-.24,14.21,5.9,.24,pale,.82,oxide)
    def outline(t,e=0):
        side=[(3.47,16.91-e),(4.42+e,17.86-e),(4.42+e,20.62-e),
              (5.78+e,21.56-e),(5.78+e,27.23),(3.63,29.38+e)]
        return [V((s*x,y,h+t)) for s in (1,-1) for x,y in side[::s]]
    foot=outline(-.24)
    # Close the cantilever underside forward of the signal deck.
    add(foot[3:9][::-1],shade)
    join(foot,outline(1.39),steel)
    sill,brow=outline(1.39),outline(2.18,.19)
    # DN-SN-86-01477 and port bow 02204001. Short after pair,
    # wider forward lights and a solid pillar between groups. Values
    # are fractions along the face measured from aft on each wing.
    side_lights=[(.072,.175),(.209,.314),(.455,.636),(.673,.857)]
    corner=[(.122,.412),(.517,.813)]
    front=[(.067,.165),(.208,.306),(.39,.48),
           (.52,.61),(.694,.792),(.835,.933)]
    lights={2:[(.18,.46)],3:[(.18,.62)],4:side_lights,5:corner,6:front}
    for i in range(len(sill)):
        def panel(a,b):
            return [sill[i-1].lerp(sill[i],a),sill[i-1].lerp(sill[i],b),
                    brow[i-1].lerp(brow[i],b),brow[i-1].lerp(brow[i],a)]
        face=min(i,12-i)
        if face not in lights:
            add(panel(0,1),steel)
            continue
        edge=sill[i]-sill[i-1]
        recess=V((-edge.y,edge.x,0)).normalized()*.094
        last=0
        intervals=lights[face] if i<=6 else reversed(lights[face])
        for j,(a,b) in enumerate(intervals):
            if i>6:a,b=1-b,1-a
            add(panel(last,a),steel)
            last=b
            a0,b0,b1,a1=panel(a,b)
            low,high=(.06,.72) if face<4 else (.21,.90)
            frame=[a0.lerp(a1,low),b0.lerp(b1,low),b0.lerp(b1,high),a0.lerp(a1,high)]
            add([a0,b0,frame[1],frame[0]],ash)
            add([frame[3],frame[2],b1,a1],steel)
            pane=[p+recess for p in frame]
            join(frame,pane,[shade,deck,ink,shade])
            # A faint horizon in the glass. Reflected sky falls back
            # into shade under the brow, leaving the lower pane dark.
            left=pane[0].lerp(pane[3],.56)
            right=pane[1].lerp(pane[2],.56)
            add([pane[0],pane[1],right,left],'132535')
            sky=('536c78','354d5c','425e6d','293f4d')[(j+face)%4]
            add([left,right,pane[2],pane[3]],sky)
            base.colors[-8:]=[v/255 for v in bytes.fromhex('1c3241ff')]*2
        add(panel(last,1),steel)
    join(brow,outline(2.29,.46),shade)
    join(outline(2.29,.46),outline(2.43,.46),pale)
    join(outline(2.43,.46),outline(2.51,.46),ash)
    add(outline(2.51,.46),oxide)
    # A fine sill, recessed drains and drip strip break up the fascia.
    join(outline(1.32,.055),outline(1.39,.055),pale)
    join(outline(1.32),outline(1.32,.055),shade)
    join(outline(1.39,.055),sill,ash)
    for x in (-3,-1.5,0,1.5,3):
        box(x,29.39,h+.21,.3,.052,.088,deck)
    for s in sides:
        # Small service panels and a ladder to the projecting level.
        x=2.44*s
        box(x,28,z+3.63,1.32,.09,.87,deck)
        for j in range(5):
            box(x,28.07,z+3.72+j*.157,1.28,.12,.067,steel)
        rod((s*1.85,28,z+4.97),(s*1.85,28.21,z+4.97),.21,deck,10)
        box(s*2.36,31,z+.54,1.54,.12,1.64,shade,.045)
        box(s*2.36,31.09,z+.61,1.4,.093,1.49,ash,.04)
        box(s*2.84,31.18,z+1.43,.22,.13,.06,deck)
        post(.35*s,31.25,z+.16,.049,3.34,steel,5)
        rod((.35*s,31.25,z+3.5),(.35*s,30.68,z+3),.049,steel,5)
    for j in range(10):
        rod((-.35,31.25,z+.28+j*.29),(.35,31.25,z+.28+j*.29),.04,pale,5)
    grom(19.56,h+2.51,1)
    for s in sides:
        x=s*7
        box(x,18.62,h,.18,4.51,1.22,ash)
        box(x,18.62,h+1.22,.22,4.51,.087,pale)
        box(s*5.76,20.78,h,2.42,.18,1.22,ash)
        for y in (16.76,18.52,20.44,23.24,26.54):
            # Shallow knees directly above the inclined KT-100 banks.
            reach,drop=(6.92,.98) if y<20 else (6.92 if y<21 else 5.71,2.48)
            loft([[(s*u,v,h+t) for u,t in
                   [(4.08,-drop),(reach,-.24),(4.08,-.24)][::s]]
                  for v in (y+.11,y-.11)],shade)
        lifering(x,18.48,h+.62,s)
        box(x,20.11,h+.77,.42,.86,.31,deck)
        post(x,20.11,h+1.08,.13,.29,orange if s<0 else '63bfa5')
        for y in (17.19,19.75):
            # Short yokes on the open wing. The projecting hood shades
            # the unlit glass instead of leaving a white disc at dusk.
            post(s*5.59,y,h,.18,1.48,shade)
            p=V((s*5.59,y,h+1.62))
            a=V((s*.6,.8,.05)).normalized()
            b=V((.8,-s*.6,0))
            for d in sides:
                rod(p-.46*V((0,0,1)),p+d*.42*b,.07,shade,5)
            rod(p-.46*a,p+.32*a,.38,steel,12)
            rod(p-.56*a,p-.46*a,.29,shade,12,1.31)
            rod(p+.32*a,p+.44*a,.422,deck,12)
            rod(p+.44*a,p+.46*a,.367,ash,12)
            rod(p+.46*a,p+.472*a,.314,'647b84',12)
            rod(p+.472*a,p+.48*a,.23,'99a7a8',12)
        post(s*4,23,h+2.51,.082,5.6,shade,5,.31)
        rail((s*6.04,21.31,h+2.51),(s*6.04,27.14,h+2.51))
        rail((s*6.04,27.14,h+2.51),(s*3.54,29.65,h+2.51))
        rail((0,29.65,h+2.51),(s*3.54,29.65,h+2.51))
        door(s*4.5,21.76,z,s)
        vents(s*4.14,24.63,z+4.04,s,1.94)
        rod((s*5.76,24.63,h+.56),(s*5.94,24.63,h+.56),.45,shade,8)
        rod((s*5.94,24.63,h+.56),(s*6.04,24.63,h+.56),.34,pale,8)
        box(s*2.63,25.35,h+2.51,1,1.33,.78,steel,.16,shade)
        for y in (27.38,25.43,23.48):
            rod((4.46*s,y,z+1.82),(4.58*s,y,z+1.82),.2,ink,8)


def shoulder(s,z):
    # The 688 quarter view shows a low sill rising to the forecastle
    # forward of the heavy raked shield. Leave the after gun tub clear.
    box(s*6.28,14.48,z,3.78,11.12,.68,shade,.12,deck)
    for y,height in [(10.98,1.28),(17.85,3.9)]:
        box(s*6.38,y,z+.68,3.22,.53,height-.68,deck)
    # Section order in YZ faces +X. Reverse for the port side.
    def plate(profile,inside,outside,color):
        loft([[(s*x,y,z+h) for y,h in profile[::s]]
              for x in (inside,outside)],color)

    plate([(8.85,0),(21.22,0),(21.22,2.94),(18.61,2.94),
           (12.31,1.41),(9.54,1.41)],8.13,8.29,steel)
    for y,h,v,k in [(9.54,1.41,12.31,1.41),(12.31,1.41,18.61,2.94),
                    (18.61,2.94,21.22,2.94)]:
        plate([(y,h),(v,k),(v,k+.09),(y,h+.09)],8.11,8.31,pale)
    box(s*7.98,20.68,z,.38,1.08,2.92,steel)
    for y in (18.75,20.38):
        rod((8.26*s,y,z+1.93),(8.34*s,y,z+1.93),.16,ink,8)
    # Shoulder rising aft behind the angled bank.
    plate([(10.52,1.2),(12.39,1.2),(10.87,5.22),
           (9.39,5.22),(9.15,4.75)],8.1,8.38,ash)
    for y,h in [(9.83,4.67),(10.38,3.28)]:
        box(s*8.4,y,z+h,.09,.44,.12,shade)


def lid(p,a,b):
    # Shared vertices on the curved face. Keep the steel gasket crisp.
    n=20
    def circle_at(depth,radius):
        return [p+depth*a+radius*(V((cos(i*tau/n),0,0))-b*sin(i*tau/n))
                for i in range(n)]
    back,rim,edge=[circle_at(*row) for row in
                   ((4.89,.836),(5.04,.836),(5.105,.745))]
    join(back,rim,deck)
    join(rim,edge,pale)
    join(edge,circle_at(5.105,.708),shade)
    tint=[int(c)/255 for c in bytes.fromhex(white)]+[1.]
    for j,course in enumerate(((5.105,.708),(5.22,.665),(5.33,.48),(5.38,.23))):
        start=len(base.v)
        base.v.extend(circle_at(*course))
        if j:
            for i in range(n):
                k=start+i
                m=start+(i+1)%n
                base.smooth.add(len(base.f))
                base.f.append((k-n,m-n,m,k))
                base.colors.extend(tint*4)
    base.smooth.add(len(base.f))
    base.f.append(tuple(range(start,start+n)))
    base.colors.extend(tint*n)


def metel(s,z):
    # KT-100 local axes along and normal to the inclined housing.
    a=V((0,.933,.36))
    b=V((0,-.36,.933))
    o=V((s*6.37,14.1,z+4.24))
    def section(l,r,k):
        # X cross -b points along a on both banks.
        return [o+V((x,0,0))+a*l+b*q for x,q in
                [(-r+k,r),(r-k,r),(r,r-k),(r,-r+k),
                 (r-k,-r),(-r+k,-r),(-r,-r+k),(-r,r-k)]]

    loft([section(l,1.73,.28) for l in (-4.85,4.91)],steel,ash)
    loft([section(l,1.81,.23) for l in (-4.61,-3.15)],ash)
    for l in (-3.14,4.59):
        loft([section(v,1.76,.26) for v in (l,l+.13)],shade)
    # Narrow seams on the outer face of the housing.
    for l in (-1.68,1.37,4.31):
        q=o+a*l+V((1.732*s,0,0))
        rod(q-1.41*b,q+1.41*b,.034,shade,4)
    for t in (-.85,.85):
        for u in (-.85,.85):
            p=o+V((t,0,0))+b*u
            rod(p-4.82*a,p-4.93*a,.76,deck,10)
            lid(p,a,b)
            q=p+b*.55
            rod(q+5.21*a,q+5.35*a,.096,steel,8)


def waist(s,z):
    x=s*6.32
    # Recessed quintuple banks below open motor launch galleries.
    post(x,-11,z,1.78,.46,shade,10)
    for i in range(-2,3):
        a=x+i*.755
        h=z+1.04
        rod((a,-15.1,h),(a,-6.9,h),.35,steel,8)
        for y in (-15.14,-12,-8.8,-7):
            rod((a,y,h),(a,y+.14,h),.388,pale,7)
        rod((a,-6.9,h),(a,-6.8,h),.284,ink,8)
    for y in (-16,-5.6):
        post(x,y,z,.17,2.79,steel)
    # Square the inboard corners to close the triangular opening by
    # the walkway. Keep the boat gallery lip just above the deck.
    edge=[(4.25,-17.09),(7.76,-17.09),(8.37,-16.48),
          (8.37,-4.95),(7.76,-4.34),(4.25,-4.34)]
    loft([[(s*u,v,z+h) for u,v in edge[::s]] for h in (2.79,3.035)],ash,oxide)
    for y in (-13,-8):
        box(x,y,z+3,2.36,.28,.72,shade)
    box(x,-10.65,z+3.32,1.82,7.4,1.03,'556968',.85,deck,t=1.24)
    box(x,-10.65,z+4.35,2.37,9.23,.16,pale,1.14,deck)
    box(x,-10,z+4.51,1.78,3.81,.58,ash,.23)
    box(x,-10,z+5.09,1.69,3.66,.47,glass,.21)
    box(x,-10,z+5.56,1.8,3.8,.15,'d08959',.24)
    for y in (-11,-10,-9):
        box(x,y,z+5.09,1.74,.091,.47,pale)
    rail((s*8.23,-16,z+3),(s*8.23,-5.6,z+3))
    # Close-in pair and intervening fire control position.
    x=s*7.16
    h=z+3
    # The gallery rim carries the full width of both flared foundations.
    # Turn the toe plate around the clipped forward corner. A second
    # overlapping deck slab here left a dark step in the patrol camera.
    edge=[(8.465,.1),(8.465,8.35),(7.745,9.07),(7.16,9.07),
          (7.16,9),(7.716,9),(8.395,8.321),(8.395,.1)]
    loft([[(s*u,v,h+a) for u,v in edge[::s]] for a in (0,.095)],steel,pale)
    box(s*8.272,4.16,h-.24,.061,8.12,.081,shade)
    for y in (1.7,6.67):
        circle(x,y,h+.008,1.223,.045,'6b3d34')
        for d in (-1,1):
            box(s*8.47,y+d*1.04,h-.13,.016,.29,.057,deck)
    # Narrow the director trunk to leave a ledge around its cap. Estimated
    # access panels face the two guns, pipe returns run along the outer wall.
    box(x,4.16,h,1.93,1.9,2.19,steel,.27)
    box(x,4.16,h+2.12,2.03,2,.09,shade,.32)
    box(x,4.16,h+2.21,2.22,2.12,.08,pale,.38,oxide)
    for d in (-1,1):
        y=4.16+d*.954
        box(x,y,h+.4,.86,.064,1.36,shade)
        box(x,y+d*.04,h+.445,.766,.068,1.265,ash)
        for a in (.62,1.46):
            box(x-.38*s,y+d*.085,h+a,.11,.064,.13,pale)
        box(x+.25*s,y+d*.083,h+1,.056,.084,.23,deck)
    for a in (.36,.52):
        rod((s*8.185,3.48,h+a),(s*8.185,4.84,h+a),.045,ash,6)
    for y in (3.53,4.16,4.79):
        box(s*8.19,y,h+.25,.16,.074,.38,shade)
    post(x,4.16,h+2.29,.55,.12,deck,16)
    post(x,4.16,h+2.41,.46,.58,steel,16)
    post(x,4.16,h+2.85,.64,.13,shade,16)
    rounded(x,4.16,h+3.43,.86,.86,.83,ash,20,10)
    post(x,4.16,h+3.41,.872,.054,steel,24)


def flight(z):
    # Shallow roof of the semi-recessed hangar above the raised landing deck.
    casing(z,-58.76,-45,10.58,3.93,1)
    h=z+3
    box(0,-68.28,h-.38,14.41,20.21,.38,steel,2.16,'76473a')
    box(0,-58.81,z+.24,7.16,.17,3.39,deck)
    for i in range(8):
        box(0,-58.94,z+.36+i*.397,6.82,.11,.32,ash)
    circle(0,-68.82,h+.035,5,.23,white)
    circle(0,-68.82,h+.035,1,.14,white)
    for s in sides:
        # Fascia, safety nets and braces under the overhanging landing spot.
        box(s*7.04,-68.28,h-.79,.26,16,.47,shade)
        for i in range(8):
            y=-76+i*2
            rod((s*6.91,y,h-.62),(s*7.77,y,h-.09),.067,steel,4)
            for t in (.42,1):
                x=s*(6.91+.86*t)
                rod((x,y,h-.62+.53*t),(x,y+2,h-.62+.53*t),.047,ash,4)
        for y in (-76,-72,-68,-64,-60.51):
            box(s*5.36,y,h-1.07,3.21,.28,.73,shade,.11)
            if y<-61:
                rod((s*4.36,y,z+.24),(s*4.36,y+4,h-.48),.134,steel,5)
            post(s*4.36,y,z,.17,2.62,steel,6)
            rod((4.36*s,y,z+.26),(6.86*s,y,h-.37),.12,ash,4)
            post(6.81*s,y,h,.12,.12,white,6)
        stripe(0,-68.82+s*1.26,h+.052,0,-68.82+s*8.5,.18,white)
        stripe(s*1.26,-68.82,h+.052,s*6.16,-68.82,.17,white)
        stripe(s*6.43,-76,h+.037,s*6.43,-61,.17,gold)
        stripe(s*1.12,-62,h+.062,0,-60.77,.23,white)
        rail((s*5.24,-57.65,h+.93),(s*5.24,-46.17,h+.93))
        vents(s*5.31,-52,z+1.3,s,3.56)
        door(s*5.31,-56,z,s)
        box(s*6.11,-49,z,2.63,5.29,3,steel,.45,oxide)
        bomb_thrower(s*5.98,-49,h)


def missile_decks(h):
    # 688 bow view for the low housings. The 657 port quarter shows the
    # red paint carried up the plinth and waterways, and a ladder abaft
    # the RBU pair. Locations estimated, less distinct on the after deck.
    for y in (43,-39):
        post(0,y,h,2.95,.39,oxide,20)
        post(0,y,h+.39,3.01,.09,'b26046',20)
        post(0,y,h+.48,2.66,.22,shade,20)
    for s in sides:
        # Low toe plates following the taper just inside the stanchions.
        for a,b,x,w in [(35,52,7.62,6.09),(-44,-33,6.66,6.66)]:
            edge=[(x-.07,a),(x+.07,a),(w+.07,b),(w-.07,b)]
            loft([[(s*u,v,z) for u,v in edge[::s]] for z in (h,h+.24)],
                 oxide,'b26046')
        # Lidded lockers on dark plinths.
        for x,y in [(5.26,36.84),(4.93,-34.13)]:
            box(s*x,y,h,1.35,2.55,.19,deck)
            box(s*x,y,h+.19,1.48,2.71,1.02,steel)
            box(s*x,y,h+1.21,1.56,2.79,.11,pale)
            box(s*(x+.75),y,h+.87,.06,.33,.12,shade)

        def side(y):
            return s*(7.81-(y-35)*1.5/17)

        for y in (37.6,39.78,46.8,49.02):
            x=side(y)
            rod((x-.04*s,y,h-1.16),(x+.09*s,y,h-1.16),.19,ink,6)
        for y in (43.83,44.48):
            box(side(y)+.07*s,y,h-3,.18,.09,3.61,pale)
        for i in range(9):
            z=h-2.73+i*.32
            rod((side(43.83)+.15*s,43.83,z),(side(44.48)+.15*s,44.48,z),
                .045,ash,3)


def draw(z):
    from kresta_masts import pair
    flight(z)
    casing(z,-45,-17,13.71)
    casing(z,-17,-4.2,8.86)
    # Continuous gallery deck extends past the gun foundations on both beams.
    box(0,2.4,z,16.53,13.2,2.84,steel,.64)
    box(0,2.4,z+2.84,16.93,13.34,.16,pale,.72,oxide)
    casing(z,9,20,8.92)
    casing(z,20,35,15.66)
    loft([[(s*w,y,a) for s,y,w in [(1,35,7.81),(1,52,6.31),
                                     (-1,52,6.31),(-1,35,7.81)]]
          for a in (z,z+3)],steel,oxide)
    h=z+3
    casing(h,-4,6,10.94)
    bridge(h)
    casing(h,-32,-18.3,7.2)
    casing(h+3,-30,-23,5.82,2.6)
    grom(-27,h+5.6,-1)
    post(0,-20.9,h+3,1.12,1.43,steel)
    rounded(0,-20.9,h+5,1.37,1.37,1.18,pale,16,8)
    for s in sides:
        shoulder(s,z)
        metel(s,z)
        waist(s,z)
        x=s*3.74
        post(x,56,z+1,1.48,.57,steel,12)
        rbu(x,56,z+1.57)
        post(s*6,-23,z,2.04,2.81,steel,14)
        # The circular cap and the painted deck used to be coplanar.
        post(s*6,-23,z+2.81,2.16,.25,ash,14)
        for a,b,w in [(-44,-26,6.81),(-20,-18,6.81),(21,34,7.78)]:
            rail((s*w,a,h),(s*w,b,h))
        for y in (-43,-35.55,22):
            door(s*(6.86 if y<0 else 7.83),y,z,s)
        # Break the lifelines at the side ladder.
        rail((s*7.77,35,h),(s*7.01,43.56,h))
        rail((s*6.89,44.75,h),(s*6.24,52,h))
        for y in (-42,-33,-28,23,26,29,32):
            x=s*(6.86 if y<0 else 7.84)
            rod((x,y,z+1.84),(x+s*.13,y,z+1.84),.194,ink,8)
        for y in (-38,-19):
            vents(s*6.89,y,z+.95,s,2.75)
        for y in (-32,-30.73,-29.46,30,31.27,32.54):
            x=s*5.63
            # Retain the full cradle behind each 1.88 m raft case on
            # the reduced hull. A short isolated block dropped out.
            box(x,y,h,1.84,.66,.53,shade)
            rod((x-.94,y,h+.88),(x+.94,y,h+.88),.43,pale,12)
            for k in (-.62,.62):
                rod((x+k-.034,y,h+.88),(x+k+.034,y,h+.88),.45,steel,10)
            box(x,y,h+.49,.13,.82,.84,shade)
        for y in (11,15):
            box(s*4.48,y,z,.18,3.34,2.84,shade)
        rail((s*3.56,-30,h+3),(s*3.56,-24,h+3))
    missile_decks(h)
    yumashev_bow.draw(z)
    pin=pair('kresta2',(1,z+6),(-10,h))
    return pin,[('shtorm',0,43,h+.7,0,1),('shtorm',0,-39,h+.7,0,-1),
                ('ak725',-6,-23,h+.06,-1,0),('ak725',6,-23,h+.06,1,0)]+[
                ('CloseIn',s*7.16,y,h,s,0) for s in sides for y in (1.7,6.67)]
