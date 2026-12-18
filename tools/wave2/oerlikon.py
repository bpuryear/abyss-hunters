"""RN 20 mm GAM-BO1. Local +Y, level, dimensions estimated from IWM
SFPU-N-2152-17 and the RN side view in NavWeaps WNBR_2cm-85_GAM.
"""
from math import cos, sin, tau


def draw(b):
    paint, edge, shade = 'a3b4b9', 'c7d2d2', '718790'
    seam, iron, dark = '435560', '303d47', '14232c'
    h = 1.31
    b.post(0,0,0,.473,.061,shade,16)
    b.post(0,0,.061,.445,.045,paint,16,.9)
    for i in range(8):
        a = tau*i/8
        b.post(.422*cos(a),.422*sin(a),.077,.025,.035,seam,5)
    b.post(0,0,.106,.362,.035,dark,16)

    b.limits.append(len(b.v))
    b.post(0,0,.141,.391,.085,paint,16)
    b.box(0,0,.226,.64,.57,.435,paint,.062,shade)
    b.box(0,0,.661,.654,.535,.047,edge)
    for s in (-1,1):
        x = s*.265
        b.box(x,0,.708,.106,.49,.616,paint,dy=-.012,t=.62)
        b.rod((x,-.194,.715),(x,-.093,h),.034,shade,4)
        b.rod((s*.164,0,h),(s*.334,0,h),.117,shade,10)
        b.rod((s*.334,0,h),(s*.361,0,h),.087,edge,8)
        b.rod((s*.361,0,h),(s*.372,0,h),.04,seam,6)
        b.box(.323*s,.025,.44,.014,.219,.146,seam)
        for z in (.47,.512,.554):
            b.box(.331*s,.025,z,.012,.178,.012,edge)

    # Forward ready-use box and its two catches. Keep the ammunition run
    # on the training group, feeding through the axis of the right bearing.
    b.box(.079,.46,.243,.67,.379,.438,shade,.032)
    b.box(.079,.46,.681,.687,.4,.052,paint,top=edge)
    for x in (-.114,.27):
        b.box(x,.663,.573,.05,.032,.137,iron)
        b.box(x,.679,.64,.063,.022,.042,edge)
    b.box(.346,.494,.733,.209,.217,.052,iron)
    b.rod((.35,0,h),(.447,0,h),.079,iron,8)
    belt = [(.452,0,h),(.452,.163,h),(.452,.281,1.239),
            (.452,.405,1.016),(.39,.494,.762)]
    for a,c in zip(belt,belt[1:]):
        b.rod(a,c,.071,dark,4)
        for i in range(4):
            x,y,z = (u+(v-u)*(i+.5)/4 for u,v in zip(a,c))
            b.rod((x-.086,y,z),(x+.085,y,z),.018,'897953',4,.8)

    b.limits.append(len(b.v))
    b.pivots.append((0,0,h))
    b.rod((-.184,0,h),(.184,0,h),.086,iron,10)
    b.box(0,-.136,h-.097,.307,1.187,.278,paint,.04,edge)
    b.box(0,-.16,h+.181,.232,1.047,.047,edge,dy=.069,t=.83)
    b.box(0,-.785,h-.041,.212,.141,.184,shade)
    for s in (-1,1):
        b.rod((s*.118,-.588,h),(s*.285,-.937,h+.115),.038,shade,5)
        b.post(s*.285,-.937,h+.074,.033,.195,iron,6)
        b.post(s*.285,-.937,h+.269,.025,.02,'a74834',5)
        b.box(s*.155,-.49,h+.026,.014,.093,.073,'a34c43')

    # Offset optical sight with open rectangular frame and a projecting hood.
    x = -.109
    b.box(x,-.541,h+.173,.066,.112,.285,shade,dy=.071,t=.73)
    b.box(x,-.471,h+.458,.215,.13,.039,iron)
    for s in (-1,1):
        b.box(x+s*.095,-.471,h+.497,.019,.066,.124,iron)
    b.box(x,-.441,h+.621,.222,.161,.023,seam)
    b.box(x,-.545,h+.478,.085,.047,.054,'315667')

    # Tapered KAA barrel and vented muzzle brake with recessed bore.
    z = h+.081
    b.rod((0,.433,z),(0,.56,z),.091,shade,8,.85)
    def ring(y,r):
        return [(r*cos(i*tau/8),y,z-r*sin(i*tau/8)) for i in range(8)]
    row = ring(.56,.059)
    for y,r,c in [(.79,.056,iron),(.82,.049,seam),(1.87,.034,dark),
                  (1.89,.052,seam),(2.04,.052,iron),(2.06,.043,seam),
                  (2.06,.021,shade),(2.0,.021,'090e12')]:
        end = ring(y,r)
        b.join(row,end,c)
        row = end
    b.add(row,dark)
    for s in (-1,1):
        for y in (1.923,1.965,2.007):
            b.box(s*.05,y,z-.016,.009,.024,.032,'090e12')
