"""DD-445. Pacific study from the undated bow photograph in FLEET_STUDIES.
Broadside, palette, silhouette masses and boat handling scene are interpretations."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake

sea='576e83'
haze='99aaba'
sky='bdcbd1'
blue='394c61'
line='c9b995'
wood='966842'
def skin():
    prev=None
    for y,w,m,z in [(-57.38,2.69,1.61,3.71),(-56.6,3.54,2.38,3.66),(-54,4.05,3,3.6),(-49,4.64,3.86,3.53),(-42,5.17,4.8,3.5),(-34,5.59,5.39,3.5),(-26,5.91,5.83,3.5),(-18,6.045,6,3.5),(-10,6.045,6.04,3.5),(0,6.045,6.04,3.5),(9,6.045,6,3.5),(18,5.98,5.81,3.54),(26,5.74,5.27,3.69),(33,5.26,4.48,3.99),(39,4.56,3.54,4.42),(44,3.74,2.65,4.9),(51,2.09,1.21,5.72),(54,1.19,.56,6.07),(57.38,.04,.03,6.45)]:
        a=max(-y/57.38,0)**9
        b=max(y/57.38,0)**5
        u=y+.95*a-2.7*b
        d=4.1-3*a-2*b
        side=[(w,y,z),(w,y,z-.15),(m,u,.62),(m*.993,u,.41),(m*.97,u,-.46),(m*.93,u+a-b,-.51*d),(.85*m,u+2*a-b,-.77*d),(.68*m,u+3*a-b,-.94*d),(.31*m,u+4*a-b,-d)]
        q=side+[(-x,l,h) for x,l,h in side[::-1]]
        if prev:
            tones=[haze,sea,blue,black,'9e5343',red,'853d32','743731']
            join(prev,q,[deck]+tones+['612e29']+tones[::-1])
            for s in sides:
                rail((prev[0][0]*s,*prev[0][1:]),(w*s,y,z),.83)
                def decal(points,c,e):
                    p=[]
                    for i,j in points:
                        x,l,h=V(prev[1]).lerp(V(prev[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        p.append((s*(x+e),l,h))
                    add(p[::s],c)
                for j in range(4):
                    i=random.uniform(.04,.91)
                    decal([(i,0),(i,.055),(i+.041,.055),(i+.041,0)],blue,.03)
                    decal([(i,.055),(i+.01,random.uniform(.12,.48)),(i+.027,.055)],'766f65',.04)
                if y==54:
                    for r,c in [(.22,blue),(.16,black)]:
                        decal([(.49+r*cos(i*pi/6),.22+r*.57*sin(i*pi/6)) for i in range(12)],c,.06-r*.14)
                if y==51:
                    for k,path in enumerate([[(.78,1),(.78,0),(.03,.66),(1,.66)],[(.78,1),(.78,0),(.03,.66),(1,.66)],[(1,0),(.11,0),(.05,.46),(.78,.46),(1,.58),(1,.88),(.82,1),(.21,1),(.02,.9)]]):
                        for dx,dz,c,e in [(.13,.13,ink,.095),(0,0,white,.143)]:
                            for i,(a,b) in enumerate(zip(path,path[1:])):
                                def point(v):return V(((k-1)*1.87+(v[0]-.5)*1.36+dx,v[1]*2.25+dz))
                                A,B=point(a),point(b)
                                t=(B-A).normalized()*.154
                                n=V((-t.y,t.x))
                                decal([(.5+s*x/7,.2+h/4.5) for x,h in [A-t+n,B+t+n,B+t-n,A-t-n]][::s],c,e+i*.001)
        else:add(q[::-1],sea)
        prev=q
    add(q,sea)
    rail((-2.69,-57.38,3.71),(2.69,-57.38,3.71))

def house(y,l,w,z,h,c):
    box(0,y,z,w,l,h-.17,c,.53)
    box(0,y,z+h-.17,w+.41,l+.35,.17,sky,.58,deck)
    for s in sides:
        x=w*s/2
        for j in range(int((l-1)/2.18)):
            u=y-l/2+1.61+j*2.18
            if j%4==0:
                box(x,u,z+.14,.21,1.04,2.01,blue)
                box(x+s*.11,u,z+.21,.1,.9,1.87,haze)
                box(x+s*.18,u+.21,z+1,.084,.32,.095,black)
            elif j%4==1:
                box(x,u,z+.67,.14,1.72,1.39,blue)
                for k in range(5):box(x+.09*s,u,z+.78+.249*k,.16,1.77,.108,haze)
            else:
                rod((x,u,z+1.52),(x+s*.11,u,z+1.52),.252,steel,9)
                rod((x+s*.11,u,z+1.52),(x+s*.14,u,z+1.52),.177,ink,9)
        rail((s*(w/2+.14),y-l/2+.5,z+h),(s*(w/2+.14),y+l/2-.5,z+h))

def skyline():
    house(21,19,7.5,3.5,2.87,sea)
    house(19,10,6.54,6.37,2.62,haze)
    box(0,19,8.99,10.62,6.44,.28,sky,.8,deck)
    for s in sides:
        box(s*5.19,19,9.27,.23,4.96,1.18,haze)
        box(s*3.87,22.05,9.27,1.39,.21,1.18,haze)
        rod((s*5.19,21.43,9.84),(s*4.51,22.05,9.84),.59,haze,4)
        for y in (17,19.2,21):
            rod((s*3.2,y,6.49),(s*5.16,y,9.01),.12,steel)
    post(0,20,9.27,3.3,1.48,haze,24)
    post(0,20,10.75,3.3,.91,ink,24,1.044)
    for i in range(24):
        a=i*pi/12
        rod((3.31*cos(a),20+3.31*sin(a),10.75),(3.46*cos(a),20+3.46*sin(a),11.66),.071,sky,4)
    post(0,20,11.66,3.68,.24,sky,24)
    post(0,20,11.9,2.73,.98,haze,20)
    post(0,20,12.88,2.77,.096,sky,20)
    box(0,19.8,12.96,3.46,3.43,1.98,haze,.58,deck,t=.78)
    for y,z,d in [(36,4.13,1),(27,6.37,1),(-26,6.23,-1),(-36,6.23,-1),(-45,3.5,-1)]:
        post(0,y,z-.21,2.21,.67,sea,16)
        box(0,y,z+.46,4.26,4.72,2.06,haze,.51,t=.94)
        box(0,y,z+2.52,4.01,4.44,.78,haze,.48,deck,dy=-.32*d,t=.76)
        rod((0,y+d*2,z+1.92),(0,y+d*6.31,z+2.42),.219,haze,8,.65)
        box(0,y,z+3.3,1.26,1.41,.14,steel,.19)
    house(-31,18,7.04,3.5,2.73,sea)
    for y in (7,-10):
        house(y,7.73,5.4,3.5,2.67,sea)
        last=None
        for z,r,c in [(6.17,1.26,haze),(7.72,1.18,haze),(7.9,1,sky),(11,1,haze),(11.14,1.06,sea),(11.21,1,sky),(12.8,1,haze),(14,1,black),(14.17,1.07,blue),(14.17,.88,steel),(13.21,.88,ink)]:
            q=[(1.66*r*cos(a*pi/10),y-(z-6.17)*.119+2.34*r*sin(a*pi/10),z) for a in range(20)]
            if last:join(last,q,c)
            last=q
        add(q,black)
        for s in sides:
            rod((1.78*s,y,6.17),(1.78*s,y-.97,14.31),.124,steel,7)
            for a in sides:rod((1.4*s,y+a*1.45,7.66),(1.4*s,y+a*1.45-.73,13.28),.089,sea)
    def hub(z):return (0,13.54-.085*(z-6.37),z)
    rod(hub(6.37),hub(28.4),.42,sea,9,.38)
    for s in sides:
        rod((s*3,12,6.37),hub(16),.17,steel)
        rod((s*3,14,6.37),hub(26),.035,deck,4)
    for z,w in [(17,4),(21,6),(26.8,2.26)]:
        x,y,h=hub(z)
        post(x,y,h,.79,.27,black,10)
        for s in sides:
            tip=(s*w,y,z)
            rod(hub(z),tip,.151,blue,6,.46)
            rod(hub(z-2),tip,.073,steel)
            rod(hub(z+1.4),tip,.034,black,4)
            if z==21:
                for j in range(4):rod((s*(w-j*.49),y,z),(s*(3-j*.27),12,6.37),.023,deck,3)
    post(0,56.31,6.17,.09,5.85,steel,6,.49)
    rod(hub(27),(0,56.31,12),.028,black,3)
def work():
    for y in (-4,1):
        post(2.73,y,3.5,.18,5.87,haze)
        rod((2.73,y,9.27),(7.65,y,9.27),.17,steel,6)
        rod((2.73,y,7.39),(3.89,y,9.27),.12,sea)
        rod((2.73,y,10.47),(7.65,y,9.27),.061,black)
        post(2.73,y,9.24,.114,1.29,haze)
    with moving('Gig on travelling falls',(4.44,-1.5,6),'tx',2.78,12):
        x=4.44
        for y in (-4,1):
            box(x,y,8.82,.69,.58,.29,blue)
            post(x,y,6.79,.043,2.03,line)
            for s in sides:
                anchor=x+s*(.93 if y<0 else .84)
                rod((x,y,6.79),(anchor,y,5.65),.043,line)
                post(anchor,y,5.53,.106,.18,blue,6)
                rod((anchor,y-.21,5.71),(anchor,y+.21,5.71),.055,steel)
        last=None
        for y,w in [(-5.45,.57),(-4,.93),(-2,1.1),(0,1.01),(1,.84),(2,.39),(2.45,.035)]:
            side=[(w,y,5.55),(w,y,5.41),(.78*w,y,4.79),(.34*w,y,4.45)]
            q=[(x+i,u,z) for i,u,z in side]+[(x-i,u,z) for i,u,z in side[::-1]]
            if last:join(last,q,[wood,sky,haze,sea,blue,sea,haze,sky])
            else:add(q[::-1],sea)
            last=q
        add(q,sea)
        # Slatted well, bright sheer strakes, oar blades and rope fenders.
        box(x,-1.61,5.55,1.51,5.77,.016,shade,.34,blue)
        for i in range(7):box(x,-4.33+i*.89,5.57,1.44,.32,.08,line)
        for s in sides:
            curve=[(-5.45,.57),(-4,.93),(-2,1.1),(0,1.01),(1,.84),(2,.39),(2.45,.035)]
            for (a,b),(c,d) in zip(curve,curve[1:]):
                rod((x+s*b,a,5.53),(x+s*d,c,5.53),.055,line,5)
            box(x+s*.45,.77,5.66,.22,.93,.081,wood,.07)
            for y in (-3.7,-1,.17):
                for z in (5.06,5.43):post(x+s*.99,y,z,.148,.068,sea,8)
        for j in range(3):circle(x,1.77,5.574,.095+.064*j,.052,line)
        for s in sides:
            rod((x+.45*s,-4.25,5.69),(x+.45*s,.42,5.69),.068,wood)
            for y in (-3.7,-1,.17):post(x+s*.99,y,4.97,.145,.59,sky)
    for y,z in [(45,4.91),(-51,3.54)]:
        post(0,y,z-.12,.87,.78,sea,12)
        with moving('Capstan '+str(y),(0,y,z+.66),'z',360,4 if y>0 else 6):
            post(0,y,z+.66,.54,.58,black,12)
            post(0,y,z+1.24,.76,.17,haze,12)
            for i in range(3):rod((0,y,z+1.41),(.67*cos(tau*i/3),y+.67*sin(tau*i/3),z+1.41),.085,line)
    post(0,-54,3.6,.083,6.27,steel,6)
    with moving('Ensign',(0,-54,9.72),'z',23,2):
        for i in range(22):
            for j in range(13):
                c=('264869' if (i+j)%2 else sky) if i<9 and j<7 else 'aa3c39' if j%2==0 else white
                p=[(.09+.14*sin(a*.44),-54-.147*a,9.72-.13*b-.018*a) for a,b in [(i,j),(i,j+1),(i+1,j+1),(i+1,j)]]
                add(p,c)
                add(p[::-1],c)

def details():
    house(-18,6.86,6.08,3.5,2.77,haze)
    house(-1.5,8.6,4.2,3.5,2.54,sea)
    box(0,-18,6.27,8.38,5.1,.26,haze,.84,deck)
    box(0,-31,6.23,5.98,4.74,2.14,steel,.56,deck)
    for s in sides:
        box(s*4.04,-18,6.53,.23,3.46,1.09,steel)
        for a in sides:
            rod((s*2.84,-18+a*1.61,4.42),(s*4.03,-18+a*1.61,6.34),.14,steel)
            box(s*2.79,-18+a*2.44,6.53,1.33,.17,1.06,haze)
        for x,y,z in [(5.34,20,9.86),(3.85,-30,4.97),(4.01,24.4,5),(3.23,-19.88,5),(2.94,6.37,4.93)]:
            def pt(i):return (s*x,y+.41*cos(i*pi/8),z+.41*sin(i*pi/8))
            for i in range(16):rod(pt(i),pt(i+1),.102,orange if i%4 else white,5)
        for x,y,z in [(2.89,5,3.5),(3.69,-38,3.5),(3.44,15,6.37),(3.85,29,3.61),(3.18,-31,6.23)]:
            for a in sides:post(s*x,y+.32*a,z,.05,3.03,haze,5)
            for i in range(9):rod((s*x,y-.32,z+.25+i*.274),(s*x,y+.32,z+.25+i*.274),.044,steel,4)
        for x,y,z in [(2.88,-50,3.53),(3.65,-43,3.5),(3.14,39,4.42),(1.07,51,5.72),(4.47,-24,3.5)]:
            box(s*x,y,z-.09,.74,1.48,.21,blue)
            for a in sides:
                post(s*x,y+a*.36,z+.12,.19,.49,black)
                post(s*x,y+a*.36,z+.61,.23,.083,steel)
        for x,y,z in [(1.98,-53,3.62),(1.93,43,4.87)]:
            for i in range(4):circle(s*x,y,z,.22+i*.088,.079,line)
        for y in (-11,-8,8.1):
            x=s*3.93
            box(x,y,3.5,1.78,2.46,.48,sea,.23)
            for i in range(6):box(x,y-.95+i*.38,3.98,1.48,.31,.081,wood)
            for z in (4.17,4.52):
                for a in sides:
                    rod((x+a*.69,y-.95,z),(x+a*.69,y+.95,z),.191,sky,7)
                    rod((x-.69,y+.95*a,z),(x+.69,y+.95*a,z),.191,sky,7)
            for a in sides:box(x,y+a*.61,4.68,1.86,.14,.063,line)
        for x,y,z in [(2,-18,6.53),(1.93,-31,8.37),(1.21,-1.56,6.04),(2.84,23.16,6.37)]:
            post(s*x,y,z,.36,1.07,steel,10)
            rod((s*x,y,z+.99),(s*x,y+.46,z+1.46),.365,haze,10,1.18)
            rod((s*x,y+.46,z+1.46),(s*x,y+.85,z+1.46),.43,sky,10,1.17)
            rod((s*x,y+.85,z+1.46),(s*x,y+.875,z+1.46),.401,blue,10)
        for i in range(6):
            x=s*(.41+.78*i)
            y=41.62-.34*i
            z=4.66-.033*i
            box(x,y,z-.13,.82,.19,1.24,haze)
            rod((x,y,z+1.06),(x,y-1.23,z-.11),.068,steel)
        for y in (-32,-26,22,27):
            x=4.55*s
            z=3.5 if y<0 else 3.73
            box(x,y,z-.13,1.16,2.06,.88,steel,.18)
            box(x,y,z+.75,1.24,2.14,.16,sky,.19,sea)
            for a in sides:box(x,y+a*.68,z+.91,1.24,.105,.07,line)
    for y in (7,-10):
        for j in range(7):
            a=j*pi/7
            rod((1.47*cos(a),y-.95+2.09*sin(a),14.14),(0,y-.95,14.53),.044,black,4)
            rod((-1.47*cos(a),y-.95-2.09*sin(a),14.14),(0,y-.95,14.53),.044,black,4)
    for y,z in [(-48.72,3.52),(-55.77,3.68),(48.12,5.38)]:
        box(0,y,z-.19,2.36,1.94,.54,sea,.27)
        box(0,y,z+.35,2.48,2.03,.133,steel,.24)
        for j in range(7):box(-.96+j*.32,y,z+.483,.093,1.75,.073,haze)

if __name__=='__main__':
    begin('fletcher',114.76)
    skin()
    skyline()
    work()
    details()
    bake(base)
    finish((5,-1.5,6))
    print(sum(len(o.data.loop_triangles) for o in bpy.context.scene.objects if o.type=='MESH'))
