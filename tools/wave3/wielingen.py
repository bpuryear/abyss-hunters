"""Belgian F910. An artistic 1987 profile with a fictional reel crew."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

mist='b2bdc5'
grey='9aa9b5'
light='d1d6d7'
lead='566779'
ochre='edac34'
soot='232831'
canvas='efe1bf'

def shell():
    prev=None
    for y,w,m,h in [(-53.19,4.52,3.86,3.91),(-51,4.89,4.18,3.91),
        (-45,5.36,4.86,3.91),(-39,5.68,5.34,3.91),(-32,5.9,5.72,3.91),
        (-24,6.08,5.96,3.91),(-15,6.15,6.13,3.91),(-6,6.15,6.15,3.91),
        (4,6.15,6.15,3.91),(14,6.15,6.08,3.91),(21,6.07,5.88,3.96),
        (27,5.88,5.52,4.1),(32,5.54,4.98,4.35),(37,4.96,4.16,4.7),
        (41,4.23,3.43,5.05),(45,3.24,2.54,5.47),(48,2.26,1.76,5.8),
        (51,1.03,.76,6.19),(53.19,.05,.025,6.51)]:
        a=max(0,-y/53.19)**9
        b=max(0,y/53.19)**6
        u=y-3.36*b+.64*a
        d=3.85-2.63*a-1.53*b
        edge=[(w,y,h),(w,y,h-.18),(m,u,.62),(.998*m,u,.34),(.98*m,u,-.42),
              (.94*m,u+a,-d*.61),(.76*m,u+2*a,-d*.88),(.46*m,u+3*a,-d*.98),
              (.18*m,u+4*a,-d)]
        q=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if prev:
            cs=[light,mist,lead,soot,'a65445',red,'823d38','753730']
            join(prev,q,[deck]+cs+['692f2b']+cs[::-1])
            for s in sides:
                rail((prev[0][0]*s,*prev[0][1:]),(w*s,y,h))
                def mark(points,c,e=.04):
                    pts=[]
                    for i,j in points:
                        x,l,z=V(prev[1]).lerp(V(prev[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        pts.append((s*(x+e),l,z))
                    add(pts[::s],c)
                for j in range(3):
                    i=(j+random.uniform(.2,.7))/3
                    mark([(i,.01),(i,.06),(i+.039,.06),(i+.039,.01)],lead)
                    mark([(i,.06),(i+.012,random.uniform(.19,.48)),(i+.028,.06)],'938d83')
                if y==51:
                    for r,c in [(.24,lead),(.19,black),(.11,steel)]:
                        mark([(.46+r*cos(t*pi/6),.28+.61*r*sin(t*pi/6)) for t in range(12)],c,.18-.55*r)
                    mark([(.39,.39),(.43,.92),(.5,.39)],'a68457')
                if y in (41,45):
                    glyphs={'F':[[(0,1),(0,0),(1,0)],[(0,.45),(.8,.45)]],
                        '9':[[(0,.9),(.14,1),(.82,1),(1,.87),(1,.1),(.83,0),(.17,0),(0,.1),(0,.45),(.17,.55),(1,.55)]],
                        '1':[[(.14,.23),(.6,0),(.6,1)]],
                        '0':[[(0,.12),(.18,0),(.82,0),(1,.12),(1,.88),(.82,1),(.18,1),(0,.88),(0,.12)]]}
                    for k,ch in enumerate('F9' if (y==41)==(s==1) else '10'):
                        for path in glyphs[ch]:
                            for l,r in zip(path,path[1:]):
                                def point(t):return V(((k-.5)*1.8+(t[0]-.5)*1.08,t[1]*1.84))
                                A,B=point(l),point(r)
                                for c,shift,thick,e in [(soot,.088,.137,.077),(white,0,.102,.108)]:
                                    v=(B-A).normalized()*thick
                                    n=V((-v.y,v.x))
                                    mark([(.5+s*(x+.24*z+shift-.21)/4,.19+(z+shift)/4)
                                          for x,z in (A-v+n,B+v+n,B+v-n,A-v-n)][::s],c,e)
        else:add(q[::-1],grey)
        prev=q
    add(q,grey)
    rail((-4.52,-53.19,3.91),(4.52,-53.19,3.91))

def cabin(a,b,w,z,h):
    y=(a+b)/2
    box(0,y,z,w,b-a,h-.17,mist,.46)
    box(0,y,z+h-.17,w+.32,b-a+.32,.17,light,.54,lead)
    for s in sides:
        x=s*w/2
        for j in range(int((b-a)/3.52)):
            l=a+1.89+j*3.52
            if j%3==0:
                box(x,l,z+.14,.18,1.08,2.1,lead)
                box(x+s*.1,l,z+.23,.13,.94,1.93,pale)
                box(x+s*.17,l,z+1.59,.04,.42,.34,glass)
                box(x+s*.2,l+.24,z+1.06,.08,.24,.053,black)
            if j%3==1:
                for k in (-1,0,1):
                    rod((x,l+k,z+1.71),(x+.12*s,l+k,z+1.71),.29,steel,10)
                    rod((x+.12*s,l+k,z+1.71),(x+.16*s,l+k,z+1.71),.21,glass,10)
            if j%3==2:
                box(x,l,z+.66,.18,2.91,1.59,lead)
                for k in range(6):box(x+s*.12,l,z+.74+.25*k,.11,2.8,.093,mist)
        rod((x+s*.07,a+.49,z+h-.41),(x+s*.07,b-.49,z+h-.41),.061,pale,4)

def bridgehouse():
    cabin(-21,24,9.18,3.88,2.84)
    cabin(-13,20,7.49,6.72,2.56)
    cabin(-32,-21,5.03,3.91,2.81)
    cabin(24,29,6.87,4,2.27)
    box(0,17.21,9.28,8.84,7.1,1.12,mist,1.48)
    box(0,17.21,10.4,8.92,7.18,1.03,'193548',1.49,dy=.18,t=1.064)
    box(0,17.39,11.43,9.89,8,.19,light,1.64,lead)
    for j in range(-3,4):
        x=.979*j
        rod((x,20.81,10.4),(x*1.064,21.22,11.43),.093,pale,4)
        if j<3:box(x+.5,20.87,10.55,.81,.057,.22,'31536a',dy=.087)
    for s in sides:
        for i in range(2):
            x=3.71+i*.75
            rod((s*x,23.77-x,10.4),(s*x*1.064,24.38-x*1.064,11.43),.091,pale,4)
        for i in range(-2,3):
            rod((s*4.46,17.21+i,10.4),(s*4.75,17.39+i*1.064,11.43),.089,pale,4)
        x=s*5.09
        box(x,15.84,9.09,2.06,4.4,.19,light,.18,deck)
        box(s*6.02,15.84,9.28,.2,4.32,1.05,mist)
        box(x,17.93,9.28,2.04,.19,1.05,pale)
        box(s*6.02,17.56,10.33,.21,.71,.24,'188565' if s==1 else 'c23831')
        for y in (14.27,17.6):rod((s*3.69,y,6.79),(s*5.94,y,9.12),.169,steel)
        for y in (12,8,-3,-11,-18):
            x=s*5.14
            box(x,y,3.91,.84,2.1,1.11,grey,.12)
            box(x,y,5.02,.91,2.18,.13,pale,.13,lead)
            for t in sides:box(x,y+.61*t,5.15,.9,.09,.064,pale)
        for y in (1.47,2.69,3.91,5.13):
            box(s*4.39,y,6.57,1.59,.91,.27,lead)
            rod((s*3.84,y,7.36),(s*5.51,y,7.36),.465,white,10)
            for x in (4.12,5.02):rod((s*x,y,7.36),(s*(x+.12),y,7.36),.48,steel,10)
        for x,y,z in [(6.17,16.46,9.96),(4.9,18,5.44),(4.86,-14.3,5.29)]:
            def pt(t):return (x*s,y+.4*cos(t*pi/8),z+.4*sin(t*pi/8))
            for i in range(16):rod(pt(i),pt(i+1),.095,orange if i%4 else white,4)
    post(0,16.43,11.62,.43,1.7,pale)
    oval(0,16.43,13.55,.88,.88,.91,white,12)
    rail((-3,21.37,11.62),(3,21.37,11.62))

def skyline():
    # Flared black stack, narrow stepped foretower and a second open platform aft.
    box(0,-6.3,9.28,5.01,6.33,2.55,grey,.9,dy=-.33,t=.93)
    box(0,-6.63,11.83,4.69,5.92,2.31,soot,.85,ink,dy=-.47,t=1.09)
    box(0,-7.1,14.14,5.3,6.66,.29,black,.94,ink)
    for s in sides:
        for l in (-8.36,-5.84):
            post(s*1.18,l,14.43,.95,.26,lead,12)
            post(s*1.18,l,14.69,.83,.04,ink,12)
        for i in range(6):box(s*2.46,-6.53,9.62+i*.28,.17,3.86,.12,lead,dy=-.03)
        rail((s*3.76,-12.4,9.28),(s*3.76,12.91,9.28))
    box(0,8.49,9.28,3.61,4.23,7.53,mist,.34,dy=-.71,t=.61)
    box(0,7.78,16.81,3.93,3.89,.23,pale,.52,deck)
    for s in sides:
        rail((s*1.91,6.45,17.04),(s*1.91,9.11,17.04))
        for t in sides:
            rod((s*1.45,8.4+t*1.73,10.49),(s*1.91,7.78+t*1.31,16.88),.087,steel)
            rod((s*1.69,7.78+t*1.28,17.04),(0,6.45,22.04),.061,lead)
    post(0,8.24,17.04,1.29,1.06,grey,12)
    oval(0,8.24,18.92,1.44,1.44,1.53,white,14)
    rod((0,6.33,9.28),(0,6,27.32),.31,soot,8,.27)
    box(0,-18.25,6.72,3.54,3.73,5.72,mist,.52,t=.72)
    box(0,-18.25,12.44,3.86,3.96,.21,pale,.48,deck)
    post(0,-18.25,12.65,.22,5.51,steel,8,.39)
    for y,z,w in [(6.1,21.48,4.4),(6,25.55,3.05),(-18.25,14.68,3.15)]:
        rod((-w,y,z),(w,y,z),.109,lead)
        for s in sides:
            rod((0,y,z-1.3),(s*w,y,z),.068,lead)
            for x in (.58,.79,.98):
                post(s*w*x,y,z-.62,.042,1.38,black,4)
    for s in sides:
        for a,b in [((s*4.32,6.1,21.48),(s*3.61,4,9.28)),((s*3,-18.25,14.68),(s*4.36,-18,6.72))]:
            rod(a,b,.025,lead,3)
    with moving('Belgian colours',(0,6,24.48),'z',25,3):
        def pt(i,k):return (.13+.15*sin(i*.64),6-.21*i,24.48-.018*i+.081*cos(i*.61)-1.81*k)
        for j,c in enumerate(('191c20','f9c936','db3635')):
            for i in range(j*5,j*5+5):
                q=[pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)]
                add(q,c)
                add(q[::-1],c)

def outfit():
    for y,z,w,l,h in [(34.6,4.21,4.22,4.41,2.11),(41,4.76,2.64,2.82,.71),
                     (-47.33,3.91,5.21,5.91,2.39),(-34.34,3.91,4.31,4.12,1.52)]:
        box(0,y,z,w,l,h,grey,.59,t=.91)
        box(0,y,z+h,w*.94,l*.94,.16,pale,.57,lead)
        for i in range(-3,4):
            box(i*w*.1,y,z+h+.16,.086,l*.73,.071,grey)
        for s in sides:
            box(w*.48*s,y,z+.36*h,.15,l*.6,h*.36,lead)
            for i in range(4):box(w*.5*s,y,z+h*(.37+i*.09),.089,l*.57,.069,mist)
    post(0,52.3,6.32,.06,2.85,steel)
    for s in sides:
        for x,y,z in [(1.26,46.9,5.54),(3.61,34,4.36),(3.49,-47,3.91),(4.47,-33,3.91)]:
            box(s*x,y,z-.11,.92,1.93,.31,lead)
            for t in sides:
                post(s*x,y+t*.5,z+.2,.22,.55,black)
                post(s*x,y+t*.5,z+.75,.28,.08,steel)
        rod((s*.41,49.7,6.16),(s*.73,44.12,5.54),.11,soot)
        x=s*4.05
        box(x,-26.5,4.38,1.78,6.67,.68,black,.78,t=1.11)
        box(x,-26.5,5.06,2,7.45,.29,orange,.88,deck)
        for i in (-1,0,1):box(x,-26.5+i*1.28,5.35,1.62,.42,.12,canvas)
        for t in sides:
            y=-26.5+t*2.24
            box(s*2.79,y,3.91,.39,.46,3.93,steel)
            rod((s*2.79,y,7.74),(s*4.25,y,8.64),.2,pale)
            rod((s*4.25,y,8.64),(s*4.05,y,5.34),.053,black)
            rod((s*2.79,y,4.31),(s*4.86,y,4.4),.17,steel)
        stripe(s*3.27,-44,3.94,s*3.27,-34.1,.089,white)

def working_deck():
    x,y,z=1.73,-40.36,5.49
    box(x,y,3.91,3.24,3.31,.19,lead,.25)
    box(x,y,4.1,3.11,3.21,.12,steel,.21)
    for t in sides:
        for i in range(8):
            stripe(x-1.65+i*.41,y+1.92*t,3.96,x-1.41+i*.41,y+2.19*t,.18,ochre)
        u=x+1.29*t
        box(u,y,4.22,.21,1.63,1.26,lead,t=.36)
        for s in sides:
            rod((u,y+s*.69,4.22),(u,y,5.49),.089,pale)
            post(u,y+s*1.23,4.22,.075,2.66,steel)
        rod((u,y-1.23,6.88),(u,y+1.23,6.88),.078,pale)
        for d,r,c in [(0,.34,steel),(.14,.25,soot),(.21,.14,ochre)]:
            rod((u+d*t,y,z),(u+(d+.16)*t,y,z),r,c,12)
    for l in (-.47,.47):rod((x-1.29,y+l,6.88),(x+1.29,y+l,6.88),.064,lead)
    with moving('Cable reel',(x,y,z),'x',360,3):
        def axle(a,b,r,c,n=20):rod((x+a,y,z),(x+b,y,z),r,c,n)
        axle(-1.17,1.17,.195,black)
        axle(-1,1,.74,'745943')
        for i in range(16):
            u=-.96+.12*i
            axle(u,u+.103,.789,canvas if i%4 else 'cda260')
        for t in sides:
            axle(.98*t,1.06*t,1.08,orange)
            axle(1.06*t,1.08*t,.94,soot)
            axle(1.08*t,1.1*t,.79,lead)
            for j in range(8):
                a=j*pi/4
                def spoke(r):return (x+1.102*t,y+r*cos(a),z+r*sin(a))
                rod(spoke(.15),spoke(.95),.068,white if j==0 else ochre,5)
                rod(spoke(.86),spoke(1.06),.084,white if j%2==0 else orange,5)
    with moving('Traversing guide',(x-.78,y,6.88),'tx',1.56,12):
        u=x-.78
        box(u,y,6.95,.46,1.21,.21,ochre,.086)
        for t in sides:
            box(u,y+t*.47,6.75,.41,.27,.22,orange)
            post(u,y+t*.47,7.16,.073,.064,soot)
        rod((u,y,6.344),(u,y-.91,6.83),.057,canvas,8)
        rod((u-.19,y-.75,6.83),(u+.19,y-.75,6.83),.11,steel,10)
        box(u,y-.73,6.91,.41,.36,.08,lead)
    # Deckhand at the stop box, facing aft.
    x,y=2.34,-37.11
    suit='293c50'
    box(x,y-.68,3.91,.19,.21,.98,steel)
    box(x,y-.68,4.89,.57,.39,.31,lead,.07)
    for t in sides:
        post(x+.14*t,y-.68,5.2,.081,.057,orange if t>0 else gold)
        u=x+t*.15
        box(u,y-.03,3.91,.19,.36,.14,soot,.054)
        rod((u,y,4.05),(x+.1*t,y,4.83),.11,suit,7,1.26)
        rod((u,y,4.16),(u,y,4.23),.12,white,7)
        rod((x+.19*t,y,5.21),(x+.29*t,y-.25,4.98),.093,suit,7)
        rod((x+.29*t,y-.25,4.98),(x+.16*t,y-.53,5.24),.082,suit,7)
        oval(x+.16*t,y-.55,5.24,.083,.1,.07,canvas,6)
    box(x,y,4.72,.43,.32,.56,orange,.09,t=1.17)
    box(x,y,5.03,.49,.37,.084,white,.1)
    oval(x,y-.06,5.46,.146,.16,.19,'ae7451',8)
    post(x,y-.06,5.54,.198,.06,ochre,10)
    oval(x,y-.06,5.59,.17,.176,.11,ochre,8)

if __name__=='__main__':
    begin('wielingen',106.38)
    shell()
    bridgehouse()
    skyline()
    outfit()
    working_deck()
    bake(base)
    soft_patch(base,1.73,-40.36,3.932,2.36,2.56,ink,deck)
    soft_patch(base,2.34,-37.31,3.934,.64,1.03,ink,deck)
    finish((1.73,-40.36,5.49))
    print([(o.name,len(o.data.loop_triangles)) for o in bpy.context.scene.objects if o.type=='MESH'])
