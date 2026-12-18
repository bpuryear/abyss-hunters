"""Open 5"/38, local +Y, deck Z=0. CVE-55 stern view NavSource 0305516c.
NavWeaps Mk 30 Mod 80, -15 to +27 degrees under the flight deck. Station
layout and finishes estimated, with open mount details after Hornet's Mk 24.
"""
from wartime_light import _turn, iron, shadow, bronze, bore, black, rim
from subguns import grey, wash, wheel
from pacguns import sides, elevate

blue='485d6d'


def station(b,s,h,eyecup):
    # Tall tapered cheeks, gussets and capped trunnion bearings.
    x=s*.563
    b.box(x,0,.485,.32,1.37,.254,blue,.057,shadow)
    b.box(x,0,.739,.305,1.18,h-.715,shadow,.043,grey,t=.55)
    for a in sides:
        b.rod((s*.683,a*.535,.697),(s*.629,a*.182,h-.052),.058,grey,5)
    b.rod((s*.455,0,h),(s*.686,0,h),.264,blue,16)
    b.rod((s*.686,0,h),(s*.731,0,h),.205,grey,12)
    b.rod((s*.731,0,h),(s*.754,0,h),.129,iron,12)
    b.rod((s*.754,0,h),(s*.779,0,h),.072,bronze,8)
    # Seat and footboard on a projecting girder.
    x=s*1.078
    b.box(x,-.544,.492,.534,1.128,.071,iron,.065,shadow)
    b.rod((s*.65,-.355,.686),(x,-.948,.581),.07,blue,6)
    b.post(x,-.946,.56,.057,.351,iron)
    b.post(x,-.946,.91,.113,.078,shadow,12,1.64)
    b.post(x,-.946,.988,.196,.027,grey,12)
    for d in (-.145,.145):
        b.rod((x+d,-.959,.948),(x+d,-1.175,1.277),.018,iron,5)
    b.box(x,-1.174,1.212,.392,.053,.162,blue,.018,grey,dy=-.03)
    # Hand drive and receiver with a pair of contrasting indicator faces.
    b.rod((s*.579,0,1.096),(x,0,1.096),.132,iron,10)
    b.box(x,0,.923,.399,.388,.382,blue,.038,grey)
    wheel(b,x,-.317,1.106)
    b.box(x,.018,1.305,.416,.264,.221,shadow,.034,wash)
    for d in (-.096,.096):
        _turn(b,x+d,1.415,[(-.131,.057,black),(-.131,.073,iron),
               (-.106,.073,blue)],8)
        b.box(x+d,-.136,1.411,.014,.014,.049,rim,dy=.019)
    # Sight yoke, telescope with rubber eyecup and projecting hood.
    b.rod((s*.627,.19,h-.11),(x,.168,h-.11),.054,grey,8)
    b.post(x,.168,1.526,.072,h-1.379,blue)
    b.box(x,.14,h+.102,.281,.299,.134,shadow,.035,grey)
    _turn(b,x,h+.229,[(-.452,.061,black),(eyecup,.047,black),
          (-.38,.057,bronze),(-.315,.057,iron),(-.304,.076,shadow),
          (.316,.076,grey),(.331,.105,iron),(.47,.105,blue),
          (.47,.077,wash),(.442,.076,'243d49')],10)


class five:
    eyecup=-.385

    @classmethod
    def draw(cls,b):
        h=1.96
        # Broad base ring. The rotating loading floor is 58" under the axis.
        b.post(0,0,0,1.4,.18,blue,24,.942)
        b.post(0,0,.18,1.223,.147,black,24)
        b.limits.append(len(b.v))
        b.post(0,0,.321,1.272,.082,shadow,24)
        b.post(0,0,.403,1.41,.089,iron,24)
        for s in sides:
            station(b,s,h,cls.eyecup)
        elevate(b,h,.461,.148)
        # Sleeve, tapered chase, turned step and dark 127 mm bore.
        _turn(b,0,h,[(-.814,.237,iron),(-.689,.264,blue),
              (.342,.264,shadow),(.36,.279,iron),(.457,.279,grey),
              (.481,.226,iron),(.594,.219,blue),(.612,.197,black),
              (.712,.175,shadow),(1.85,.155,blue),(1.89,.13,iron),
              (3.94,.114,shadow),(3.97,.098,blue),(4.42,.104,blue),
              (4.46,.095,iron),(4.46,.0635,grey),(4.447,.0635,black),
              (3.94,.0635,bore)],18)
        for s in sides:
            # Side plates and lower recoil cylinders.
            x=s*.296
            b.box(x,-.325,h-.206,.115,1.254,.362,blue,.047,grey,dy=.146)
            b.box(x,-.309,h+.156,.127,1.081,.045,shadow,.017,wash)
            _turn(b,s*.186,h-.249,[(-1.116,.062,iron),(-1.089,.101,shadow),
                  (-.744,.101,blue),(-.733,.086,iron),(.39,.086,shadow),
                  (.429,.078,blue),(.456,.043,iron)],10)
            for y in (-.634,.197):
                b.box(s*.186,y,h-.341,.214,.088,.224,blue,.024,shadow)
        # Breech ring and projecting loading tray with twin bright guide lips.
        b.box(0,-.995,h-.263,.636,.456,.534,blue,.061,grey)
        b.box(0,-1.224,h-.164,.368,.037,.337,iron,.015,shadow)
        _turn(b,0,h,[(-1.259,.067,bore),(-1.259,.1,bronze),
              (-1.241,.113,shadow)],12)
        b.box(0,-1.684,h-.191,.382,.972,.087,iron,.041,black)
        for s in sides:
            b.box(s*.16,-1.684,h-.105,.067,.972,.123,shadow,.016,wash)
            b.rod((s*.26,-1.141,h-.219),(s*.145,-1.892,h-.155),.037,grey,6)
        b.rod((-.247,-1.104,h+.271),(.253,-1.104,h+.271),.036,iron,8)
        b.rod((.242,-1.104,h+.274),(.368,-1.299,h+.097),.029,grey,6)
        b.post(.368,-1.299,h-.083,.031,.195,black)
