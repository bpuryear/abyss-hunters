"""CGN-9 boats beside the after mast, from the June 1989 USN views."""
from slip import *
from whaleboat import whaleboat


def boat_falls(s,z):
    # Whalers sit below the Harpoon galleries and inboard of the sheer.
    y=-54.32
    k=z+1.37
    x=s*9.61
    whaleboat(x,y,k)
    for d in sides:
        v=y+d*2.1
        box(s*9.23,v,k-.23,2.93,.25,.23,shade,top=steel)
        for u in (8.23,10.18):
            box(s*u,v,z,.2,.23,1.14,steel)
        rod((s*8.23,v,z+.06),(s*10.61,v,k-.22),.10,shade,4)
        # Chocks hug the turn of the bilge below the rub strake.
        for j in sides:
            rod((x+j*.12,v,k-.04),(x+j*.84,v,k+.48),.11,'786753',4)
        # Axle through the cheek plates of the sheave.
        rod((x-.16,v,z+4.01),(x+.16,v,z+4.01),.083,pale,8)
        rod((x-.18,v,z+4.01),(x+.18,v,z+4.01),.041,black,6)
        post(s*8.01,v,z,.17,3.36,steel,6)
        rod((s*8.01,v,z+2.7),(x,v,z+4.01),.15,steel,5)
        rod((s*8.01,v,z+3.32),(x,v,z+4.07),.13,pale,5)
        rod((x-.14,v,z+4.01),(x+.14,v,z+4.01),.14,shade,8)
        for j in sides:
            rod((x+j*.062,v,z+4),(x+j*.062,v,z+3.1),.027,black,4)
            rod((x,v,z+2.98),(x+j*.85,v,k+1.37),.025,deck,4)
        box(x,v,z+2.88,.17,.15,.27,'967454',.03)
        rod((x-.1,v,z+3.02),(x+.1,v,z+3.02),.048,deck,6)
    # Boat hooks along the inboard thwarts.
    for i in range(2):
        u=x-s*(.57+i*.10)
        rod((u,y-2.08,k+1.001),(u,y+2.06,k+1.001),.041,'b59869',6)
        rod((u,y+2.04,k+1.001),(u,y+2.22,k+1.03),.045,pale,5,.46)


def open_launch():
    """Utility hull and benches shared with the bridge personnel boats."""
    stations=[(-5.24,1.08),(-5.06,1.34),(-4.17,1.49),(-2.6,1.58),
              (0,1.62),(2.6,1.49),(3.74,1.24),(4.72,.71),(5.22,.14)]

    def contour(scale,h,rake):
        half=[(x*scale,y-rake*(y/5.24)**3,h+.22*max(0,(y-1)/4)**2)
              for y,x in stations]
        return half+[(-x,y,z) for x,y,z in half[::-1]]

    row=contour(.065,0,1.2)
    add(row[::-1],black)
    for scale,h,rake,c in [
        (.69,.32,.65,'263237'),(.89,.64,.32,'343e42'),
        (.91,.69,.3,'8b4f42'),(.99,1.43,.06,ash),
        (1,1.47,0,shade),(1,1.62,0,black),
        (.98,1.67,.04,'d6cfb5'),(.895,1.67,.19,'dfd8c8'),
        (.886,1.33,.23,steel),(.69,.71,.68,shade)]:
        rim=contour(scale,h,rake)
        join(row,rim,c)
        row=rim
    for i in range(len(stations)-1):
        add([row[i],row[i+1],row[-i-2],row[-i-1]],'596168')

    # Recessed longitudinal seating and frames down both sides.
    for s in sides:
        for y,x in [(-3.98,1.29),(-2.85,1.36),(-1.75,1.39),(-.65,1.41),
                    (.45,1.41),(1.55,1.36),(2.65,1.29),(3.65,1.05)]:
            rod((s*x*.78,y,.71),(s*x,y,1.62),.047,pale,4)
        for y,x,l in [(-3.32,1.06,1.84),(0,1.13,4.78),(2.87,1.02,.94)]:
            box(s*x,y,1.045,.41,l,.11,'89735a',top='b79970')
            add(ring(s*x,y,1.159,.023,l),'645341')
        for y in (-3.58,2.37):
            u=s*(1.45 if y>0 else 1.50)
            for d in sides:
                post(u,y+d*.49,1.63,.036,.26,pale,4)
            rod((u,y-.49,1.89),(u,y+.49,1.89),.038,ash,5)

    box(0,-4.56,1.07,2.32,.62,.1,shade,top='b79970')
    box(0,3.51,1.06,2.11,.42,.11,shade,top='b79970')
    # Short foredeck and mooring bit.
    edge=contour(.92,1.664,.19)
    add(edge[6:-6],pale)
    post(0,4.22,1.8,.072,.21,deck)
    rod((-.23,4.22,1.95),(.23,4.22,1.95),.044,steel)

def utility(a):
    # Build in the launch's frame. The square corners in the overhead
    # belong to the cradle. The boat inside has a much finer entrance.
    start=len(base.v)
    open_launch()
    # Lid seams, louvres and lifting handles on the long motor trunk.
    box(0,-.72,.71,1.04,3.22,.63,steel,.09,deck)
    box(0,-.72,1.34,1.12,3.28,.09,'d7d4c6',.1)
    for y in (-1.76,-.72,.32):
        box(0,y,1.43,.91,.95,.036,shade,.063,pale)
        for s in sides:
            add(ring(s*.37,y,1.47,.065,.24),deck)
    for i in range(6):
        add(ring(0,-2.1+i*.083,1.47,.5,.042),shade)
    box(0,-3.18,.71,1.27,.33,.9,steel,top=pale)
    box(0,-3.19,1.61,1.35,.065,.38,glass,dy=-.09)
    for x in (-.67,0,.67):
        rod((x,-3.19,1.61),(x,-3.28,2.01),.04,ash,4)
    rod((-.71,-3.28,2),(.71,-3.28,2),.038,pale)

    box(0,0,-.39,3.58,.28,.4,shade,top=steel)
    for s in sides:
        rod((s*.26,0,-.09),(s*1.52,0,.49),.15,'796954',4)
    # Lashings cinch the launch to the skids over two fitted saddles.
    for y,w,h in [(-2.6,1.58,1.67),(2.6,1.49,1.71)]:
        box(0,y,-.39,3.58,.26,.31,steel)
        box(0,y,h+.014,w*2+.09,.095,.038,'7a6550')
        for s in sides:
            box(s*1.29,y,-.08,.32,.26,.58,'6d5340',top='ac906c')
            rod((s*.94,y,.14),(s*1.49,y,.73),.14,'a2815e',4)
            rod((s*1.72,y,-.17),(s*(w+.035),y,h+.04),.062,'806848',4)
            box(s*(w+.067),y,1.04,.106,.16,.22,shade,top=pale)
    for s in sides:
        box(s*1.72,0,-.39,.14,10.66,.22,steel)
        for y in (-5.26,5.26):
            box(s*1.72,y,-.39,.14,.14,1.42,steel)
    for y in (-5.26,5.26):
        box(0,y,.92,3.44,.14,.12,pale)
    theta=radians(11)
    for i in range(start,len(base.v)):
        x,y,h=base.v[i]
        base.v[i]=(4.94+x*cos(theta)-y*sin(theta),-41.69+x*sin(theta)+y*cos(theta),a+.39+h)


def derrick(a):
    # Steeply stowed boom just ahead of the mast in the beam photograph.
    # Interpret the narrow plan silhouette as a centreline service rig.
    y=-44.31
    post(0,y,a,1.04,.27,shade,12)
    post(0,y,a+.27,.84,2.92,steel,12,.86)
    post(0,y,a+3.19,.9,.21,deck,12)
    box(0,y,a+3.4,1.42,1.36,.92,ash,.19)
    foot=(0,y,a+4.35)
    tip=(0,-41.45,a+16.3)
    rod(foot,tip,.27,steel,8,.56)
    for s in sides:
        box(s*.47,y,a+4.29,.29,1.04,.55,shade,.08)
        rod((s*.47,y,a+4.37),tip,.124,ash,5,.6)
        # Topping lift and secured purchase, led to eyes at the pedestal.
        rod((s*.17,-41.45,a+16.3),(s*1.96,-48.39,27.95),.032,deck,4)
        rod((s*.12,-41.42,a+16.3),(s*.09,y+1.05,a+5.16),.03,black,4)
        rod((s*.42,y+.42,a+4.1),(0,y+1.05,a+5.16),.048,shade,4)
    for v,h,r in [(y,4.38,.72),(-41.45,16.3,.36)]:
        rod((-r,v,a+h),(r,v,a+h),.26,shade,10)
        rod((-r-.04,v,a+h),(r+.04,v,a+h),.14,pale,8)
    box(0,y+1.05,a+5.02,.29,.21,.46,'aa8852',.044)
