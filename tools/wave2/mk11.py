"""DDG-2 Mk 11. Twin empty Tartar guides, local +Y toward the noses."""
from slip import *


def _race():
    post(0,0,-.035,2.9,.155,shade,32)
    post(0,0,.12,2.87,.18,steel,32,.984)
    post(0,0,.3,2.79,.104,black,32)
    for s in sides:
        box(s*2.857,0,.022,.112,.19,.284,red)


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
    # Cross-sections of the deep heel, long beam and beveled nose.
    x=s*1.547
    rows=[]
    for a,w,b,t in [(-2.067,.562,-.309,.313),(-1.776,.617,-.361,.367),
                    (-.752,.607,-.415,.443),(.519,.61,-.413,.465),
                    (1.772,.519,-.305,.308),(2.038,.478,-.233,.192)]:
        rows.append([(u,a,h) for u,h,_ in ring(x,(b+t)/2,0,w,t-b,.086)[::-1]])
    loft(rows,pale,steel)
    rod((s*1.186,0,0),(s*1.636,0,0),.719,steel,16)
    rod((s*1.636,0,0),(s*1.741,0,0),.679,ash,16,.924)
    # Saddle over the shaft, with a raised oval-ended access plate.
    box(x,.033,.436,.534,1.453,.131,ash,.131,pale)
    box(x,.139,.567,.394,.931,.032,shade,.114)
    box(x,.139,.599,.331,.859,.037,pale,.088)
    for a in (-.104,.39):
        box(x,a,.636,.279,.061,.031,steel)
    # Twin running strips and spaced shoes on the missile side.
    for h in (-.133,.133):
        box(s*1.792,.004,h-.078,.105,3.612,.156,deck)
        box(s*1.851,.004,h-.048,.035,3.62,.096,'908979')
        for a in (-1.405,.842,1.642):
            box(s*1.874,a,h-.094,.092,.229,.188,black)
            box(s*1.916,a,h-.069,.054,.127,.138,steel)
    # Heel stops project across the rail slot behind the fins.
    box(s*1.789,-1.945,-.387,1.043,.299,.771,steel,.064,ash)
    rod((s*1.937,-2.104,0),(s*1.937,-2.152,0),.283,ash,12)
    rod((s*1.937,-2.152,0),(s*1.937,-2.183,0),.184,shade,12)
    for h in (-.15,.15):
        rod((s*2.097,-1.81,h),(s*2.097,-1.719,h),.076,black,8)
    box(x,1.201,.328,.279,.471,.083,ash,dy=-.061)
    box(x,1.256,.411,.212,.139,.018,shade)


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
