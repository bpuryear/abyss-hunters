"""British light stations, 1943 study. Local +Y, training about Z, pitch about X.
Shapes after NavWeaps British Mk IIA, Starling A 22088 and B.R. 224/45.
The searchlight hardware is estimated from the space on the aft platform.
"""
from math import cos, sin, tau

paint, rim, shadow = 'a1aead', 'c6cbc4', '687b82'
iron, black, bore = '3b4a50', '202b30', '0c1417'
bronze = '937853'


def _turn(b,x,z,profile,n=12,closed=True):
    """Lathed along Y. Return the section inside the muzzle for a deep bore."""
    for i,(y,r,c) in enumerate(profile):
        end=[(x+r*cos(k*tau/n),y,z-r*sin(k*tau/n)) for k in range(n)]
        if i:
            b.join(row,end,c)
        elif closed:
            b.add(end[::-1],c)
        row=end
    if closed:
        b.add(row,c)


def _sight(b,x,y,z,r):
    _turn(b,x,z,[(y-.01,r,iron),(y+.01,r,iron),(y+.01,r-.013,black),
                 (y-.01,r-.013,black),(y-.01,r,iron)],closed=False)
    b.box(x,y,z-.005,r*2,.012,.01,black)
    b.box(x,y,z-r,.01,.012,2*r,black)


def _foot(b,r,h):
    b.post(0,0,0,r,.054,shadow,16)
    b.post(0,0,.054,r*.92,h-.08,paint,16,.72)
    b.post(0,0,h-.026,r*.62,.026,black,16)
    for i in range(8):
        a=tau*i/8
        b.post(.89*r*cos(a),.89*r*sin(a),.054,.023,.027,iron,6)
    b.limits.append(len(b.v))
    b.post(0,0,h,r*.71,.048,shadow,16)


class aa20:
    @staticmethod
    def draw(b):
        h=1.29
        _foot(b,.36,.124)
        b.post(0,0,.172,.228,.656,paint,16,.56)
        b.post(0,0,.828,.152,.061,shadow,12)
        b.post(0,0,.889,.115,.114,iron,12)
        b.box(0,0,1.003,.45,.226,.072,paint,.035,rim)
        for s in (-1,1):
            x=.178*s
            b.box(x,0,1.075,.088,.18,.225,paint,t=.8)
            b.rod((s*.133,0,h),(s*.24,0,h),.088,shadow,12)
            b.rod((s*.24,0,h),(s*.264,0,h),.052,rim,8)
            # Folded shield cheeks, stepped at the outer corners. The sight
            # and barrel ride through the slot between them.
            b.rod((x,.04,1.04),(.373*s,.425,.91),.034,shadow,5)
            b.rod((x,0,1.19),(.42*s,.36,1.29),.028,paint,5)
            def panel(u,v):
                return [(s*u,.43-.16*(v-.91)-.17*(u-.37)+d,v) for d in (-.019,.019)]
            path=[(.197,.858),(.613,.858),(.613,1.55),(.51,1.72),(.197,1.72)]
            front,rear=zip(*(panel(u,v) for u,v in path[::s]))
            b.add(front,shadow)
            b.add(rear[::-1],paint)
            b.join(rear,front,rim)
            for u,v in ((.26,.918),(.54,.918),(.26,1.485),(.54,1.485)):
                a,d=panel(u,v)
                b.rod(a,(d[0],d[1]+.014,v),.017,shadow,5)
        b.box(0,.445,.861,.53,.044,.095,paint,dy=-.015)

        b.limits.append(len(b.v))
        b.pivots.append((0,0,h))
        b.rod((-.146,0,h),(.146,0,h),.068,iron,10)
        b.box(0,-.206,h-.072,.166,.775,.155,iron,.019,shadow)
        b.box(0,-.286,h+.083,.121,.602,.024,black)
        # Drum axis runs fore and aft, with a raised winding boss.
        _turn(b,0,h+.212,[(-.414,.052,black),(-.39,.056,shadow),(-.39,.148,iron),
                           (-.377,.158,black),(-.205,.158,iron),(-.19,.151,black),
                           (-.19,.065,shadow),(-.174,.062,iron)],16)
        for s in (-1,1):
            b.rod((s*.061,-.485,h),(s*.2,-.605,h),.027,iron,6)
            b.post(s*.2,-.605,h-.13,.027,.187,'594539',7)
            b.rod((s*.062,-.573,h),(s*.158,-.785,h+.038),.021,shadow,6)
            b.box(s*.158,-.79,h-.038,.074,.062,.15,black,.016)
        b.post(0,.014,h+.078,.022,.29,iron,6)
        _sight(b,0,.014,h+.455,.102)
        b.post(0,.572,h+.048,.012,.407,black,5)
        _turn(b,0,h,[(.137,.073,iron),(.205,.073,shadow),(.222,.054,iron),
                     (.73,.054,black),(.758,.062,shadow),(.789,.034,iron),
                     (1.512,.024,black),(1.526,.032,iron),(1.59,.032,black),
                     (1.59,.014,shadow),(1.53,.014,bore)],10)
        for i in range(13):
            y=.242+i*.038
            b.rod((0,y,h),(0,y+.018,h),.061,iron,10)


class lamp:
    @staticmethod
    def draw(b):
        h=1.19
        _foot(b,.44,.147)
        b.post(0,0,.195,.266,.282,paint,16,.68)
        b.post(0,0,.477,.223,.061,iron,16)
        b.box(0,0,.538,1.161,.283,.089,paint,.043,rim)
        for s in (-1,1):
            x=.549*s
            b.box(x,0,.604,.112,.268,.602,paint,.038,t=.7)
            b.rod((s*.475,0,h),(s*.63,0,h),.118,shadow,12)
            b.rod((s*.63,0,h),(s*.648,0,h),.085,rim,12)
            b.rod((s*.648,0,h),(s*.661,0,h),.042,iron,6)
            b.rod((s*.315,0,.62),(x,0,.867),.046,shadow,4)
        b.limits.append(len(b.v))
        b.pivots.append((0,0,h))
        b.rod((-.491,0,h),(.491,0,h),.097,iron,12)
        # Domed rear, double retaining bands, recessed silvered reflector.
        _turn(b,0,h,[(-.493,.095,iron),(-.475,.121,shadow),(-.451,.121,paint),
                     (-.403,.306,shadow),(-.347,.389,paint),(-.333,.413,rim),
                     (-.29,.413,shadow),(-.29,.397,iron),(.279,.397,paint),
                     (.28,.421,rim),(.319,.421,shadow),(.32,.442,iron),
                     (.442,.442,paint),(.442,.391,rim),(.338,.391,black),
                     (.338,.371,bronze),(.337,.359,'34474a'),(.318,.282,'678281'),
                     (.3,.16,'91a59c'),(.31,.085,'b9b9a1'),(.327,.056,shadow)],24)
        for i in range(-4,5):
            u=.08*i
            w=(.395**2-u*u)**.5
            b.box(0,.397,h+u-.018,2*w,.063,.036,iron,top=paint,dy=-.018)
        for s in (-1,1):
            b.box(s*.257,.429,h-.298,.023,.018,.596,shadow)
            b.rod((s*.179,-.409,h),(s*.179,-.562,h),.023,shadow,6)
        b.rod((-.205,-.562,h),(.205,-.562,h),.026,black,8)
        b.box(0,-.047,h+.38,.258,.322,.066,shadow,.027)
        for i in range(4):
            b.box(0,-.163+.075*i,h+.446,.229,.048,.032,paint,dy=-.018)
        for i in range(12):
            a=tau*(i+.5)/12
            x,z=.416*cos(a),h+.416*sin(a)
            b.rod((x,.442,z),(x,.458,z),.015,iron,6)


def pompom(b,x,y,z):
    """Fixed 2-pdr Mark VII, looking forward. Inner pair elevated over feeds."""
    b.post(x,y,z,1.45,.126,shadow,24)
    b.post(x,y,z,1.26,.162,iron,24)
    b.box(x,y-.145,z+.162,2.88,2.46,.124,paint,.42,'465353')
    b.box(x,y,z+.286,1.386,.88,.586,shadow,.16,iron,t=.81)
    b.rod((x-.84,y,z+1.135),(x+.84,y,z+1.135),.241,iron,12)
    for s in (-1,1):
        # Side frames, belt boxes with raised feed rails and two gunlayers'
        # positions aft. Leave the middle open for the ammunition party.
        a=x+s*.748
        b.box(a,y,z+.286,.22,1.067,.925,paint,.065,dy=-.055,t=.55)
        b.rod((a,y,z+1.135),(x+s*.914,y,z+1.135),.21,shadow,10)
        b.rod((x+s*.914,y,z+1.135),(x+s*.96,y,z+1.135),.133,rim,8)
        b.box(x+s*.997,y+.437,z+.56,.86,.543,.462,iron,.047)
        b.box(x+s*.997,y+.437,z+1.022,.89,.567,.047,shadow)
        for i in range(11):
            u=x+s*(.622+.076*i)
            b.rod((u,y+.245,z+1.092),(u,y+.559,z+1.092),.031,bronze,5)
            b.rod((u,y+.559,z+1.092),(u,y+.661,z+1.092),.03,black,5,.32)
        for j in (.2,.675):
            b.box(x+s*.997,y+j,z+1.069,.89,.039,.074,paint)
        u=x+s*1.115
        b.post(u,y-.789,z+.286,.095,.468,shadow)
        b.post(u,y-.789,z+.754,.19,.072,black,10)
        b.box(u,y-.938,z+.818,.337,.063,.34,iron,.029,dy=-.104)
        b.box(u,y-.108,z+.286,.362,.317,.831,shadow,.055,paint)
        b.rod((u,y-.221,z+1.089),(u,y-.447,z+1.089),.048,black,6)
        _sight(b,u,y-.437,z+1.089,.17)
        b.post(u,y-.08,z+1.103,.032,.798,iron)
        b.rod((a,y,z+1.27),(u,y-.08,z+1.724),.039,paint)
        _sight(b,u,y-.08,z+2.047,.158)
        b.rod((u,y-.08,z+1.748),(u,y-.67,z+1.748),.03,iron)
        b.post(u,y-.67,z+1.736,.019,.097,black)
        for j in (-.86,-.03,.686):
            b.post(x+s*1.413,y+j,z+.286,.027,.663,paint)
        b.rod((x+s*1.413,y-.88,z+.947),(x+s*1.413,y+.697,z+.947),.026,rim)
    b.rod((x-1.115,y-.08,z+1.75),(x+1.115,y-.08,z+1.75),.037,iron)

    # Elevate the water jackets and receivers together about the cross shaft.
    start=len(b.v)
    for i in (-3,-1,1,3):
        u=x+i*.157
        h=z+(1.416 if abs(i)==1 else 1.153)
        b.box(u,y-.215,h-.147,.272,1.313,.294,iron,.044,shadow)
        b.box(u,y-.47,h+.147,.222,.728,.053,black)
        _turn(b,u,h,[(y+.39,.127,shadow),(y+.499,.127,paint),
                     (y+.51,.111,iron),(y+1.46,.111,shadow),
                     (y+1.473,.122,rim),(y+1.522,.122,iron),
                     (y+1.529,.059,black),(y+1.97,.052,iron),
                     (y+1.988,.065,black),(y+2.35,.132,iron),
                     (y+2.35,.11,shadow),(y+2.052,.029,bore)],10)
    pitch=tau*10/360
    for j in range(start,len(b.v)):
        u,v,w=b.v[j]
        v-=y
        w-=z+1.135
        b.v[j]=(u,y+v*cos(pitch)-w*sin(pitch),z+1.135+v*sin(pitch)+w*cos(pitch))
