"""Empty Mk 10 on the guided cruisers. Short square ends face local +Y."""
from slip import *


def _stand():
    # Round column with a narrow foot flange and climbing irons.
    post(0,0,0,1.274,.102,shade,28)
    post(0,0,.102,1.237,.081,pale,28)
    post(0,0,.183,1.061,1.966,ash,28)
    post(0,0,2.149,1.093,.076,steel,28)
    post(0,0,2.225,1.046,.082,black,28)
    for i in range(16):
        a=i*tau/16
        box(1.152*cos(a),1.152*sin(a),.183,.071,.071,.048,deck)
    for i in range(5):
        h=.42+.351*i
        for s in sides:
            box(.201*s,1.096,h,.038,.194,.038,steel)
        box(0,1.18,h,.439,.039,.038,pale)


def _head(axis):
    post(0,0,2.296,1.135,.113,steel,24)
    # Rounded shoulders behind a flat front face.
    profile=[(-1.128,2.401),(1.212,2.401),(1.212,axis+.711),(-.386,axis+.711)]
    profile.extend([(-.386-.742*sin(t),axis-.031+.742*cos(t))
                    for t in (pi/10,pi/5,3*pi/10,2*pi/5,pi/2)])
    loft([[(x,y,z) for y,z in profile] for x in (-1.213,1.213)],ash)
    for s in sides:
        box(0,.394+s*.366,axis+.711,1.966,.71,.035,steel,.066,pale)
        box(s*.706,.394,axis+.746,.129,.213,.046,shade)
        for i in range(4):
            h=2.611+.384*i
            box(s*.324,1.279,h,.382,.058,.039,pale)
            for d in sides:
                box(s*.324+d*.167,1.237,h,.048,.122,.039,steel)
        rod((1.205*s,0,axis),(1.313*s,0,axis),.686,pale,20)
        rod((1.313*s,0,axis),(1.372*s,0,axis),.645,deck,20)
    box(.426,-.293,axis+.745,.301,.571,.247,ash,.055,dy=.105,t=.88)
    box(.408,-1.186,2.742,.314,.191,.653,steel,.072,pale)
    rod((0,-1.114,2.62),(0,-1.309,2.62),.126,shade,10)
    box(0,-1.302,2.501,.126,.096,.156,'917952')


def _arm(s):
    # Deep bearing shoulder tapering to the long low heel. One continuous
    # straight underside carries both runners with a dark channel between.
    x=s*2.417
    rows=[]
    for a,w,h in [(-3.917,.418,-.623),(-3.749,.473,-.593),(-.322,.694,.539),
                  (0,.694,.616),(.336,.694,.572),(1.924,.626,.133),(2.041,.581,.051)]:
        rows.append([(u,a,v) for u,v,_ in ring(x,(h-1.092)/2,0,w,h+1.092,.067)[::-1]])
    loft(rows,ash,pale)
    box(x,-.935,-1.158,.424,5.904,.078,black)
    for d in sides:
        box(x+d*.151,-.935,-1.198,.094,5.904,.047,'968d7b')
        for a in (-3.144,-.353,1.732):
            box(x+d*.174,a,-1.235,.126,.209,.088,deck)
    rod((x,-3.908,-.86),(x,-3.937,-.86),.089,black,10)

    # Exposed shaft and diagonal stay seen through the gap beside the head.
    rod((s*1.345,0,0),(x,0,0),.582,ash,20)
    rod((s*1.363,0,0),(s*1.537,0,0),.608,steel,20)
    rod((s*1.482,-.367,-.276),(s*2.224,-2.719,-.647),.073,steel,8)
    for a,b,r,c in [(2.738,2.803,.574,steel),(2.803,2.841,.478,shade),
                    (2.841,2.895,.446,pale),(2.895,2.917,.083,steel)]:
        rod((a*s,0,0),(b*s,0,0),r,c,20 if r>.1 else 8)
    for i in range(12):
        a=i*tau/12
        box(s*2.821,.518*cos(a),.518*sin(a)-.03,.044,.06,.06,shade)
    box(s*2.875,0,-.57,.101,.258,.234,ash)
    for h in (.109,.221):
        box(s*2.895,-.247,h,.021,.189,.048,deck)

    # Outboard service doors follow the changing width of the arm.
    for a,u,w,h in [(-2.933,2.679,.849,.417),(-1.392,2.736,1.196,.653),(1.359,2.751,.762,.699)]:
        for off,k,c in [(0,0,shade),(.021,.061,steel)]:
            def panel(r):
                return [(s*(r+off+(y-a)*(.032 if a<0 else -.021)),y,z)
                        for y,z,_ in ring(a,-.99+h/2,0,w-k,h-k,.061)[::s]]
            loft([panel(u-.041),panel(u)],c)
        for d in sides:
            box((u+.032)*s,a+d*.192,-.981+h*.58,.051,.116,.036,pale)

    # Pair of covers on the sloping spine and a round inspection cap.
    for a in (-2.861,-1.692):
        h=.539+.33*(a+.322)
        for off,w,l,c in [(-.019,.322,.615,shade),(.022,.285,.546,pale)]:
            k=len(base.v)
            box(x,a,h+off,w,l,.043,c)
            for i in range(k,len(base.v)):
                u,v,z=base.v[i]
                base.v[i]=(u,v,z+.33*(v-a))
    post(x,-2.316,-.189,.137,.203,steel,12)
    post(x,-2.316,.014,.157,.039,pale,12)


def launcher(y,z,sign,limits):
    start=len(base.v)
    _stand()
    limits.append(len(base.v))
    axis=3.743
    _head(axis)
    limits.append(len(base.v))
    for s in sides:
        _arm(s)
    for i in range(start,len(base.v)):
        x,a,h=base.v[i]
        if i>=limits[-1]:
            h+=axis
        base.v[i]=(sign*x,y+sign*a,z+h)
    return 0,y,z+axis
