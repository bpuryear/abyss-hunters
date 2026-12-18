"""DDG-2 Mk 11. Twin empty Tartar guides, local +Y toward the noses."""
from slip import *


def _race():
    post(0,0,-.035,2.9,.155,shade,32)
    post(0,0,.12,2.87,.18,steel,32,.984)
    post(0,0,.3,2.79,.104,black,32)
    for s in sides:
        box(s*2.857,0,.022,.112,.19,.284,red)
        # Raked feet around the stationary drum, below the rotating rim.
        for d in sides:
            rod((s*2.33,d*2.33,.089),(s*1.99,d*1.99,.257),.156,ash,8,.84)
            rod((s*2.09,d*2.09,.201),(s*2.04,d*2.04,.23),.161,steel,8)


def _carriage(axis):
    post(0,0,.394,2.82,.173,ash,32)
    post(0,0,.567,2.77,.058,shade,32)
    circle(0,0,.628,2.65,.046,pale)
    post(0,0,.625,1.35,.127,steel,24)
    box(0,0,.751,2.32,2.41,axis-.751,ash,.327,dy=.055,t=.78)
    for s in sides:
        stripe(s*2.59,0,.633,s*2.76,0,.174,red)
        # Hoist doors under the outboard faces of the guides.
        x=s*1.944
        post(x,0,.624,.581,.054,deck,16)
        post(x,0,.678,.521,.056,steel,16)
        post(x,0,.734,.406,.021,shade,16)
        box(x,0,.753,.05,.809,.019,deck)
        for offset in (-.36,.36):
            box(x+s*offset,0,.742,.108,.354,.04,ash)
        # Sloping inspection panels follow the rake of the central casting.
        rake=(.055-s*.265)/(axis-.751)
        for off,width,col in [(.01,1.41,deck),(.042,1.29,steel)]:
            box(0,s*(1.205+off)+rake*.206,.957,width,.052,1.123,col,
                dy=rake*1.123)
        for h in (1.10,1.86):
            for x in (-.61,.61):
                box(x,s*1.26+rake*(h-.751),h,.083,.085,.097,ash)
        for i in range(3):
            box(0,s*1.28+rake*(.54+i*.138),1.291+i*.138,.641,.069,.051,ash)
    rod((-1.07,0,axis),(1.07,0,axis),.88,ash,20)
    for s in sides:
        # Fixed bearing and the swept web running down to the table.
        outline=[(-1.56,.799),(-.83,axis+.29),(.77,axis-.406),
                 (1.09,1.06),(.97,.799)]
        loft([[(s*x,a,h) for a,h in outline[::-s]] for x in (.863,1.096)],steel)
        rod((s*.962,0,axis),(s*1.139,0,axis),.912,pale,16)
        rod((s*1.139,0,axis),(s*1.205,0,axis),.833,deck,16)
        rod((s*1.066,-1.43,1.07),(s*1.066,-.803,axis+.054),.078,ash,6)
        box(s*1.061,-1.32,.622,.353,.628,.37,ash,.083,pale)


def _guide(s):
    # Adams-class side views show a deep swept cheek above the track.
    # Keep its entire inboard face clear of the fixed web except at the shaft.
    def cheek(inner,outer,profile,col):
        loft([[(s*x,a,h) for a,h in profile[::s]] for x in (inner,outer)],col)

    cheek(1.241,1.794,[(-1.777,-.665),(1.412,-.665),(1.412,-.132),
                       (1.30,.028),(.139,.642),(-.276,.642),
                       (-1.637,.095),(-1.777,-.125)],ash)
    # Outboard spindle fairing and its projecting squared shoulder.
    rod((s*1.186,0,0),(s*1.245,0,0),.719,steel,16)
    rod((s*1.79,0,0),(s*1.86,0,0),.554,shade,16)
    rod((s*1.86,0,0),(s*2.388,0,0),.494,ash,16,.95)
    rod((s*2.388,0,0),(s*2.504,0,0),.469,ash,16,.73)
    rod((s*2.504,0,0),(s*2.536,0,0),.339,pale,16,.59)
    box(s*2.088,0,.251,.697,.49,.458,ash,.057,pale,t=.895)
    # Narrow upper inspection cover set off by its dark gasket.
    for x,w,a,h,col in [(1.79,.106,1.354,-.534,shade),
                        (1.896,.062,1.302,-.483,steel)]:
        cheek(x,x+w,[(.587,h),(a,h),(a,-.145),(a-.109,-.046),
                     (.91,-.046),(.827,-.142),(.587,-.142)],col)
    box(s*1.967,.967,-.394,.056,.597,.182,ash)
    for a in (-1.336,-.966):
        box(s*1.817,a,-.538,.074,.276,.323,steel,.028)
    # Twin bare running strips with spaced shoes and a fork at the nose.
    for x in (1.39,1.664):
        box(s*x,.021,-.759,.15,3.582,.105,deck)
        box(s*x,.021,-.791,.092,3.59,.034,'908979')
        for a in (-1.363,.733,1.562):
            box(s*x,a,-.838,.206,.198,.096,black)
            box(s*x,a,-.871,.155,.129,.054,steel)
        rod((s*x,1.29,-.228),(s*x,1.67,-.723),.081,steel,6)
    # Broad heel stop, with a step down below the empty slot.
    cheek(1.232,1.904,[(-1.813,-1.164),(-1.68,-1.164),(-1.68,-.648),
                       (-1.596,-.413),(-1.596,-.063),(-1.813,-.063)],steel)
    rod((s*1.564,-1.809,-.943),(s*1.564,-1.862,-.943),.187,shade,10)


def launcher(y,z,sign,limits):
    start=len(base.v)
    _race()
    limits.append(len(base.v))
    axis=3.02
    _carriage(axis)
    limits.append(len(base.v))
    for s in sides:
        _guide(s)
    c,d=cos(radians(43)),sin(radians(43))
    for i in range(start,len(base.v)):
        x,a,h=base.v[i]
        if i>=limits[-1]:
            a,h=c*a-d*h,axis+d*a+c*h
        base.v[i]=(sign*x,y+sign*a,z+h)
    return 0,y,z+axis
