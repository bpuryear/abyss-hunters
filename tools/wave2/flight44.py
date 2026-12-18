"""Pacific carrier galleries and stained timber flight decks. Bow +Y."""
from slip import *
import pacific

wood = ('465964','4a5c67','485966','435665','4d606a','455867')
chalk = 'c8c9ad'
seam = pacific.tar


def numbers(big, h, l):
    # Thin, chamfered strokes. Hull number style is interpretive for CV-12.
    paths = {
        '1': [(-1.5,2.55),(.1,4),(.1,-4)],
        '2': [(-1.8,2.45),(-1.8,3.35),(-1.15,4),(1.15,4),(1.8,3.35),
              (1.8,1),(-1.8,-2.75),(-1.8,-4),(1.8,-4)],
        '5': [(1.8,4),(-1.8,4),(-1.8,.55),(1.18,.55),(1.8,-.1),
              (1.8,-3.35),(1.15,-4),(-1.15,-4),(-1.8,-3.35),(-1.8,-2.6)]
    }
    scale = 1.12 if big else .85
    for s in sides:
        for i,key in enumerate('12' if big else '55'):
            points = [V((s*(x+(i-.5)*5.6)*scale,s*(l/2+(y-7)*scale))) for x,y in paths[key]]
            for j,(a,b) in enumerate(zip(points,points[1:])):
                d = (b-a).normalized()*.24*scale
                stripe(*(a-d),h+.105+.002*(j%2),*(b+d),.54*scale,'b5bba7')


def landing_area(big,w,l,h):
    r = random.Random(12 if big else 55)
    box(0,0,h-1.05,w,l,1.05,steel,1.45,seam)
    # Stained board courses, seams, exposed grain and fine chips.
    count = int(l*2)
    for i in range(count):
        y = i*.5-l/2+.25
        edge = w/2-.08-max(0,1.71-l/2+abs(y))
        add(ring(0,y,h+.015,2*edge,.48),r.choice(wood))
        for j in range(3):
            width = r.uniform(.25,4)
            x = r.uniform(-edge+width*.5,edge-width*.5)
            add(ring(x,y+.13*(j-1),h+.024,width,r.uniform(.042,.117)),
                r.choice(('756f60','54626a','374b56','5a686b','384953')))
    for y in (-l*.261,l*.286):
        for k,(inset,c) in enumerate(((0,seam),(.16,steel),(.28,'506370'))):
            add(ring(0,y,h+.035+.009*k,13-2*inset,15-2*inset,.72-inset),c)
        for j in range(-6,7):
            add(ring(0,y+j,h+.061,12.4,.037),seam)
    if big:
        box(-21,1,h-1.16,9.8,18.5,1.16,shade,1.5,seam)
        add(ring(-21,1,h+.038,9.45,18.2,1.42),'536675')
        for j in range(-17,18):
            add(ring(-21,1+j*.5,h+.052,9.4-max(0,abs(j)-15),.05),seam)
        for y in (-6,8):
            rod((-12,y,9),(-24,y,h-1),.34,steel,4)
            box(-16.8,y,9,.7,.78,h-9.7,shade)
            rod((-12,y,9),(-16.8,y,9.45),.36,shade,4)
        # Outboard edge net folds level while the lift is up.
        for j in range(-7,10):
            rod((-25.78,j,h-.36),(-27,j,h-.04),.062,steel,4)
        for j in range(5):
            x = -26-j*.25
            rod((x,-7,h-.30+j*.064),(x,9,h-.30+j*.064),.036,ash,3)
        for x in (-23,-19):
            for y in range(-6,9,2):
                add(ring(x,y,h+.07,.2,.3),seam)
    # Tie-downs and rubber deposits on the arresting run.
    for j in range(2,int(l)-1,3):
        y = j-l/2
        for s in sides:
            for k in (.075,.137,.204,.32,.394,.463):
                x = s*w*k
                add(ring(x,y,h+.072,.21,.24),seam)
                add(ring(x,y+.095,h+.078,.21,.049),steel)
    for j in range(64):
        x = r.uniform(-3,3)
        y = r.uniform(-l*.405,-l*.15)
        for s in sides:
            add(ring(x+s*1.65,y,h+.063+j*.00008,r.uniform(.046,.16),r.uniform(.6,5)),r.choice(('344855','405460','394b56')))
    # Twin dashed lanes and split transverse bars in 80-G-206000.
    for s in sides:
        for j in range(2,int(l)-1,4):
            add(ring(s*w*.26,j-l/2,h+.09,.34,2.12),r.choice((chalk,'bcc2b3','b1bbae')))
        for y in (-l*.393,-l*.122,l*.105,l*.397):
            add(ring(s*w*.293,y,h+.098,w*.39,.44),chalk)
        for i in range(10 if big else 7):
            y = -l*.37+i*3.45
            stripe(0,y+.36,h+.13,s*(w*.46),y,.084,seam)
            add(ring(s*w*.46,y,h+.14,.36,.57, .09),shade)
    # Bow catapult track.
    for width,c,dz in ((.49,shade,.112),(.18,ink,.12)):
        add(ring(-w*.19,l*.5-23,h+dz,width,44),c)
    numbers(big,h,l)


def gallery(s,start,end,x,h):
    mid = (start+end)/2
    box(s*(x+.43),mid,h-2.16,1.77,end-start,.34,shade,top=seam)
    box(s*(x+1.22),mid,h-1.82,.15,end-start,.92,steel,top=ash)
    n = ceil((end-start)/2.3)
    for j in range(n):
        y = start+(j+.5)*(end-start)/n
        box(s*(x+1.32),y,h-1.93,.084,.11,1.04,ash)
        add([(s*(x+1.31),y+u,h+v) for u,v in
             [(.28,-1.55),(.28,-1.27),(.73,-1.27),(.73,-1.55)]][::-s],seam)


def hangar(big,w,l,h,z):
    dark,med,light = ('394e61','768891','b7c3c6') if big else ('202933','627581','a3afb1')
    a = 11.95 if big else 8.31
    aft,fore = (-94,94) if big else (-54,48)
    n = 14 if big else 11
    step = (fore-aft)/n
    mid = (fore+aft)/2
    box(0,mid,z-.22,2*a+1,fore-aft,.53,med,top=seam)
    box(0,mid,z,2*a-4,fore-aft,h-z-1,ink,1)
    for s in sides:
        if big:
            runs = [(-119,-74),(-56,-40),(-30,-9),(11,30),(40,56),(74,119)] if s<0 else [(-119,-93),(-83,-32),(42,83),(93,119)]
            scheme = '11200211201022' if s<0 else '21021211220012'
            openings = (2,5,6,7,11) if s<0 else (1,3,4,10,12)
        else:
            runs = [(-53,-47),(-36,-6),(6,18 if s>0 else 36),(47,53)]
            scheme = '20002220212' if s<0 else '10001221012'
            openings = (3,5) if s<0 else (2,6)
        for start,end in runs:
            gallery(s,start,end,w/2,h)
        for j,key in enumerate(scheme):
            c = (dark,med,light)[int(key)]
            y = aft+(j+.5)*step
            depth = h-z-1.04
            opening = depth*.77 if j in openings else 0
            box(s*a,y,z+opening,.57,step-.04,depth-opening,c)
            box(s*a,y-step/2,z,1,.63,depth,med)
            if opening:
                # Recessed overhead trunk, jambs and inner hatches.
                box(s*(a-1),y,z+opening-.38,2,step-.58,.44,shade)
                box(s*(a-1.93),y-step*.15,z+.4,.19,1.32,2.19,seam)
                box(s*(a-1.8),y-step*.15,z+2.12,.08,.68,.25,shade)
                for k in range(3):
                    box(s*(a+.31),y,z+opening+.1+k*.23,.13,step-.74,.09,shade)
                for k in sides:
                    box(s*(a-1.41),y+k*step*.37,z+.3,.7,.56,depth-.3,shade)
            else:
                add([(s*(a+.31),y+u*step,z+v*depth) for u,v in
                     [(-.47,.044),(.45,.044),(.45,.98)]][::s],med if key!='1' else dark)
                for k in range(-2,3):
                    yy = y+k*step*.16
                    add([(s*(a+.34),yy+u,z+depth*.69+v) for u,v in
                         [(-.26,0),(.26,0),(.26,.36),(-.26,.36)]][::s],seam)
                # Scuppers streak the painted side. Each streak tapers away.
                for k in range(-2,3):
                    yy = y+k*step*.16
                    add([(s*(a+.33),yy+u,z+depth*.69+v) for u,v in
                         [(-.09,-.03),(.04,-.87-.39*((k+j)%4)),(.1,-.03)]][::s],
                        ('595b58','696966','424f54')[(j+k)%3])
                if j%2:
                    yy = y-step*.285
                    box(s*(a+.36),yy,z+.34,.19,1.23,2.16,shade)
                    box(s*(a+.48),yy,z+.39,.09,1.04,1.98,med)
                    box(s*(a+.54),yy,z+1.78,.05,.38,.36,ink)
                    box(s*(a+.56),yy+.21,z+1.26,.08,.31,.07,light)
            box(s*(a+1),y,z,2.07,step,.32,med,top=shade)
            for k in (-.48,0):
                yy = y+step*k
                rod((s*a,yy,z+.2),(s*(w/2-.33),yy,h-1.09),.24,med,4)
                box(s*(a+w/2)/2,yy,h-1.57,w/2-a+.46,.34,.53,shade)
        # Keep a low handrail along the boat deck except under the lift.
        for j in range(n):
            yy = aft+(j+.5)*step
            if big and s<0 and abs(yy)<12:
                continue
            x = s*(a+1.9)
            for k in range(4):
                box(x,yy+step*(k/4-.5),z+.31,.085,.085,.95,steel)
            for v in (.79,1.24):
                box(x,yy,z+v,.063,step,.06,steel)
        # Open end galleries. Paired diagonal knees land on the narrowing hull.
        for d in sides:
            y0 = fore if d>0 else aft
            target = d*(l/2-5)
            count = 5 if big else 3
            for i in range(count):
                y = y0+(target-y0)*(i+1)/count
                x = s*a*(.8-.56*(i+1)/count)
                foot = (x,y,z-.2)
                rod(foot,(x,y,h-1.05),.43,light,4)
                rod(foot,(s*(w/2-1.6),y,h-1.14),.34,med,4)
                rod(foot,(x,y-(target-y0)/count,h-1.27),.23,shade,4)
                if s>0:
                    box(0,y,h-1.98,w-1,.41,.94,med)
                    box(0,y,h-2.02,w-1,.62,.13,light)
                    for k in range(-int(w/2)+2,int(w/2)-1):
                        add([(k+.31*cos(t*tau/8),y+.23*d,h-1.53+.31*sin(t*tau/8)) for t in range(8)][::-d],ink)


def deck(big):
    w,l,h,z = (32.9,262,17.4,9.1) if big else (24.4,144,13.4,6.8)
    landing_area(big,w,l,h)
    hangar(big,w,l,h,z)
    if big:
        for s in sides:
            # Narrow gallery at the ends, with open bays under the stern lip.
            y = s*(l/2-2)
            box(0,y,h-3.04,w-3,3.46,.23,shade,top=seam)
            box(0,y+s*1.66,h-2.81,w-3,.16,.79,steel)
            for i in range(-6,7):
                box(i*2.38,y+s*1.42,h-2.81,.14,.22,1.77,ash)
                rod((i*2.38,y-3*s,h-1.3),(i*2.38,y,h-2.94),.11,shade,4)
