"""Gannet. Open 1980s French deck mount impression, bow along Blender +Y."""
from math import cos, hypot, sin
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod, post

black, ink, iron, lead = '121619', '262c30', '394045', '50595d'
steel, grey, paint, edge = '646e70', '7d898b', '99a4a5', 'b2bbba'
rubber, canvas, scuff = '302f2d', '565851', '73685b'


def pedestal():
    begin('gannet', 2.6)
    shell(16, [(0,0,.53,.53,iron),(.068,0,.53,.53,grey),
               (.087,0,.51,.51,edge),(.087,0,.35,.35,paint),
               (.49,0,.208,.208,grey),(.49,0,.249,.249,steel),
               (.55,0,.249,.249,paint),(.55,0,.22,.22,lead),
               (.59,0,.22,.22,iron),(.59,0,.26,.26,steel),
               (.655,0,.26,.26,paint)], grey)
    for a in angles(8):
        x,y = cos(a),sin(a)
        post(.446*x,.446*y,.086,.032,.03,steel,6)
        if x*y > 0:
            add([(.33*x,.33*y,.088),(.405*x,.405*y,.088),
                 (.35*x-.05*y,.35*y+.05*x,.088)],scuff)

    # Open cheek plates and worn pivot covers.
    box(0,0,.64,.56,.39,.071,grey,.065,paint)
    for s in sides:
        box(.218*s,0,.704,.11,.38,.391,paint,.022,edge,t=.73)
        rod((s*.163,0,1.05),(s*.29,0,1.05),.119,steel,10)
        rod((s*.289,0,1.05),(s*.305,0,1.05),.102,paint,10,.91)
        rod((s*.304,0,1.05),(s*.32,0,1.05),.047,grey,6)
        for y in [-.101,.086]:
            add([(s*x,y+dy,z) for x,dy,z in
                 [(.27,0,.747),(.27,.04,.747),(.264,.017,.893)][::s]],grey)

    # Offset vinyl seat, folded steel footboard and tubular seat frame.
    box(-.33,-.08,.521,.53,.116,.1,grey,top=paint)
    for x in [-.552,-.331]:
        rod((x,-.08,.57),(x,-.941,.417),.033,grey,6)
        rod((x,-.218,.54),(x,-.218,.16),.023,steel)
        rod((x,-.678,.45),(x,-.678,.561),.032,steel)
        rod((x,-.922,.407),(x,-1.005,.882),.025,paint)
    box(-.44,-.25,.129,.37,.352,.035,grey,.031,lead)
    for i in range(5):
        box(-.44,-.381+.065*i,.163,.32,.021,.01,steel)
    box(-.44,-.73,.53,.421,.406,.045,grey,.045,paint)
    box(-.44,-.73,.574,.409,.394,.073,rubber,.048,canvas,t=.94)
    box(-.44,-.934,.742,.393,.088,.165,rubber,.033,canvas,dy=-.029)
    return export(1.645, 2)


def crest():
    begin('gannet_top', 3.2)
    # Dark receiver inset into a narrow painted tray.
    box(0,-.11,-.145,.303,.91,.078,grey,.025,paint)
    box(0,-.139,-.079,.199,.835,.175,iron,.021,lead)
    box(0,-.17,.093,.159,.654,.028,ink,.012,iron)
    for s in sides:
        box(s*.123,-.11,-.083,.045,.839,.097,paint,top=edge)
        for y in (-.475,-.31,.216):
            box(s*.133,y,-.128,.041,.048,.159,steel,top=grey)
        rod((s*.094,0,0),(s*.161,0,0),.081,lead,8)

    # Single long silhouette with a subdued top reflection.
    skin((([(r*cos(a),y,.012-r*sin(a)) for a in angles(8)],c)
          for y,r,c in [
              (.26,.083,ink),(.39,.083,iron),(.39,.067,lead),
              (.55,.067,ink),(.55,.074,iron),(.595,.074,lead),
              (.617,.051,ink),(1.448,.033,[iron,ink,ink,ink,ink,iron,lead,iron]),
              (1.448,.043,ink),(1.48,.043,iron),(1.565,.056,ink),
              (1.598,.056,iron),(1.598,.038,lead),(1.531,.035,black)]),black)

    # Ribbed side bin with a rolled lid, latches and chipped lower edge.
    box(.081,.024,.064,.082,.138,.086,iron,top=grey)
    box(.292,.024,.128,.471,.138,.046,steel,top=grey)
    box(.449,.03,-.198,.25,.475,.399,grey,.019,steel)
    box(.449,.03,.184,.27,.492,.047,paint,.02,edge)
    for y in [-.135,.023,.181]:
        box(.575,y,-.139,.018,.021,.266,paint)
    for y in [-.06,.108]:
        box(.584,y,.12,.02,.041,.087,lead,top=grey)
    for y in [-.164,-.116,.109,.131]:
        add([(.575,y,-.19),(.575,y+.019,-.19),(.575,y+.005,-.151)],scuff)
    for y in [-.064,.117]:
        post(.449,y,.229,.012,.052,steel)
    rod((.449,-.076,.28),(.449,.129,.28),.014,steel)

    # Offset sight and handles above the operator's side.
    box(-.208,-.268,.054,.31,.087,.047,grey,top=paint)
    box(-.324,-.268,.096,.052,.083,.143,grey,top=paint)
    rod((-.324,-.431,.245),(-.324,-.105,.245),.056,iron,8)
    rod((-.324,-.474,.245),(-.324,-.414,.245),.062,rubber,8,.86)
    rod((-.324,-.105,.245),(-.324,-.099,.245),.041,black,8)
    rod((.08,-.51,.017),(-.491,-.51,.017),.027,grey,6)
    for x in [-.479,-.176]:
        rod((x,-.51,.017),(x,-.572,.14),.018,steel)
        rod((x,-.561,.113),(x,-.608,.23),.026,ink,6)
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Gannet triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
