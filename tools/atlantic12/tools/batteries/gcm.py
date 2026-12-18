"""RN twin 30 mm. References in NavWeaps WNBR_30-75_GCM gallery,
Oerlikon AO3-1 three-quarter view and RN AO3-2 gunner's station.
"""


def draw(b):
    from math import cos, sin, tau
    paint, edge, lid = '99abb2', 'bcc9ca', 'd2d8d4'
    grey, seam, deep = '677c87', '425462', '1d2a34'
    steel, black = '33414c', '111a24'
    h = 1.55
    b.post(0, 0, 0, .72, .08, grey, 16)
    b.post(0, 0, .08, .63, .18, seam, 16, .91)
    b.post(0, 0, .26, .6, .045, deep, 16)
    b.train()
    b.post(0, 0, .305, .79, .12, paint, 16)
    b.box(.08, -.04, .405, 2.25, 1.47, .105, grey, .22, seam)
    for s in (-1, 1):
        # Narrow trunnion standards, forked stiffeners and bearing caps.
        x = .49*s
        b.box(x, 0, .51, .19, 1.18, .49, paint)
        b.box(x, 0, 1, .19, 1.18, .64, edge, dy=.01, t=.48)
        for y in (-.48, .48):
            b.rod((x*1.18,y,.53),(x*1.14,0,h),.047,grey,4)
        b.rod((s*.4,0,h),(s*.613,0,h),.177,grey,10)
        b.rod((s*.613,0,h),(s*.644,0,h),.134,edge,10)
        b.rod((s*.644,0,h),(s*.66,0,h),.07,seam,6)

    # Port ammunition case and the smaller forward case clear of the seat.
    for x,y,l in [(-.962,-.05,1.64), (.928,.783,.41)]:
        b.box(x,y,.49,.59,l,.595,paint,.055)
        b.box(x,y,1.085,.57,l-.02,.031,seam)
        b.box(x,y,1.116,.62,l+.022,.056,edge,.054,lid)
        for a in (-.17,.17):
            b.box(x+a,y+l/2,.92,.046,.03,.202,grey)
            b.box(x+a,y+l/2+.014,1.024,.066,.026,.06,edge)
        b.box(x,y+l/2,.823,.188,.022,.047,seam)
    for y in (-.69,0,.59):
        b.box(-1.261,y,.78,.03,.063,.34,grey)
    b.box(-.91,-.14,1.17,.411,.71,.22,paint,dy=.043,t=.73)
    b.rod((-.91,-.16,1.39),(-.63,-.35,1.61),.101,grey,6)

    # Gunner's bucket seat, low footboard and controls.
    x = .943
    b.post(x,-.64,.51,.10,.32,grey)
    b.box(x,-.64,.826,.49,.48,.085,deep,.05)
    b.box(x,-.863,.877,.471,.078,.523,seam,dy=-.093,t=.88)
    b.box(x,-.949,1.37,.389,.095,.079,deep)
    b.box(x,.183,.557,.452,.286,.062,steel)
    b.box(x,.157,1.218,.595,.291,.196,grey,.04,edge)
    for s in (-1,1):
        a = x+s*.181
        b.rod((a,.08,1.31),(a,-.125,1.335),.03,grey)
        b.post(a,-.125,1.297,.033,.159,deep,6)
        b.post(a,-.125,1.456,.026,.02,'ad4631',6)

    # Inclined shield with inset inspection door and rows of raised fasteners.
    b.box(x,.36,.51,.722,.4,1.035,paint,dy=-.237)
    def panel(w,z,t,d,c):
        def point(i,j):
            return (x+i,.56-.237*(j-.51)/1.035+d,j)
        b.add([point(i,j) for i,j in [(w,z),(-w,z),(-w,t),(w,t)]],c)
    panel(.274,1.175,1.522,.005,grey)
    panel(.261,1.175,1.522,.01,edge)
    panel(.175,1.175,1.373,.015,seam)
    panel(.16,1.175,1.362,.02,paint)
    for a in (-.132,0,.132):
        for z in (1.411,1.48):
            y = .57-.237*(z-.51)/1.035
            b.rod((x+a,y,z),(x+a,y+.019,z),.016,grey,5)
    # Open sight hood, dark optical block with a blue front lens.
    for s in (-1,1):
        a=x+s*.164
        b.box(a,.099,1.54,.024,.256,.312,edge)
    b.box(x,.099,1.852,.355,.265,.026,lid)
    b.post(x,.097,1.545,.042,.085,seam)
    b.box(x,.095,1.63,.225,.265,.112,steel)
    b.box(x,.231,1.647,.182,.013,.076,'497b8b')
    b.box(x,.239,1.709,.172,.006,.011,'98c1c4')

    b.elevate((0,0,h))
    b.rod((-.445,0,h),(.445,0,h),.145,seam,8)
    for s in (-1,1):
        a = .224*s
        b.box(a,-.2,h-.144,.324,1.284,.287,grey,.046,edge)
        b.box(a,-.286,h+.14,.24,.935,.096,paint,.03,lid)
        b.box(a,-.851,h-.112,.275,.123,.218,seam)
        b.box(a,-.14,h-.212,.218,1.24,.069,deep)
        b.rod((a,.391,h),(a,.807,h),.151,edge,8,.77)
        b.rod((a,.798,h),(a,.88,h),.123,grey,8)
        # Stepped recoil sleeve, tapered tube and recessed muzzle.
        def ring(y,r):
            return [(a+r*cos(i*tau/10),y,h-r*sin(i*tau/10)) for i in range(10)]
        row=ring(.872,.091)
        for y,r,c in [(.993,.091,deep),(1.02,.073,steel),(1.38,.073,steel),
                      (1.42,.059,deep),(3.087,.047,deep),(3.102,.063,steel),
                      (3.405,.063,deep),(3.433,.054,steel),(3.433,.031,grey),
                      (3.285,.031,black)]:
            end=ring(y,r)
            for i in range(10):
                if y != row[0][1]:
                    b.smooth.add(len(b.f))
                b.add([row[i-1],row[i],end[i],end[i-1]],c)
            row=end
        b.add(row,black)
