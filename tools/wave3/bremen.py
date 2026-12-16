"""F207 Bremen, nominal 1987. Artistic silhouette, colours and fictional deck scene.
Dimensions in metres, +Y towards the bow. Rotor speeds stylised for the loop.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from slip import *
from deck_paint import bake, soft_patch

fog='aab6bf'
slate='526370'
surf='9aa9b4'
chalk='e6e3d4'
sun='ecac3c'
coal='2d3741'

def shell():
    prev=None
    for y,w,m,h in [(-65.25,5.24,3.89,4.5),(-64,5.81,4.29,4.5),
            (-59,6.19,5.02,4.5),(-52,6.54,5.76,4.5),(-44,6.86,6.4,4.5),
            (-36,7.12,6.91,4.5),(-26,7.29,7.23,4.5),(-15,7.3,7.3,4.5),
            (0,7.3,7.3,4.5),(13,7.3,7.21,4.5),(23,7.21,6.9,4.5),
            (31,6.94,6.38,4.57),(38,6.46,5.62,4.78),(44,5.74,4.62,5.19),
            (48,5.03,3.91,5.57),(52,4.2,3.07,5.98),(57,2.96,1.95,6.54),
            (61,1.71,.99,7.03),(64,.58,.28,7.45),(65.25,.045,.024,7.66)]:
        a=max(-y/65.25,0)**10
        b=max(y/65.25,0)**5
        u=y+.86*a-4.85*b
        d=4.62-3.16*a-2.3*b
        edge=[(w,y,h),(w,y,h-.22),(m,u,.73),(m*.997,u,.41),
              (.974*m,u,-.47),(.91*m,u+1.6*a,-d*.65),(.73*m,u+3*a,-d*.91),
              (.46*m,u+4*a,-d*.99),(.16*m,u+5*a,-d)]
        q=edge+[(-x,l,z) for x,l,z in edge[::-1]]
        if prev:
            cs=[pale,surf,shade,coal,'974637',red,'833931','733632']
            join(prev,q,[deck]+cs+['602f2b']+cs[::-1])
            for s in sides:
                p=(prev[0][0]*s,*prev[0][1:])
                if y<=-44:rod(p,(s*w,y,h),.094,pale)
                else:rail(p,(s*w,y,h))
                def decal(pts,c,e=.046):
                    vs=[]
                    for i,j in pts:
                        x,l,z=V(prev[1]).lerp(V(prev[2]),j).lerp(V(q[1]).lerp(V(q[2]),j),i)
                        vs.append((s*(x+e),l,z))
                    add(vs[::s],c)
                def patch(i,j,breadth,height,c,e=.046):
                    decal([(i,j),(i,j+height),(i+breadth,j+height),(i+breadth,j)],c,e)
                for j in range(4):
                    i=(j+random.uniform(.18,.67))/4
                    patch(i,.01,.037,.041,slate)
                    decal([(i,.051),(i+.009,random.uniform(.12,.42)),(i+.021,.051)],'897f76')
                if -64<y<=-44:
                    for i in (.17,.53):
                        patch(i,.12,.25,.34,shade)
                        patch(i+.02,.15,.21,.27,black,.067)
                        patch(i+.02,.35,.21,.028,ash,.08)
                if y==61:
                    for r,c in [(.22,shade),(.164,ink)]:
                        decal([(.5+r*cos(t*pi/6),.23+.64*r*sin(t*pi/6)) for t in range(12)],c,.12-r*.22)
                if y in (48,52):
                    paths={'F':[[(0,1),(0,0),(1,0)],[(0,.45),(.77,.45)]],
                           '2':[[(0,.13),(.14,0),(.84,0),(1,.13),(1,.34),(0,.91),(0,1),(1,1)]],
                           '0':[[(0,.13),(.16,0),(.84,0),(1,.13),(1,.87),(.84,1),(.16,1),(0,.87),(0,.13)]],
                           '7':[[(0,0),(1,0),(.28,1)]]}
                    for k,ch in enumerate('F2' if (y==48)==(s==1) else '07'):
                        for path in paths[ch]:
                            for l,r in zip(path,path[1:]):
                                def xy(t):return V(((k-.5)*2+(t[0]-.5)*1.23,t[1]*1.89))
                                A,B=xy(l),xy(r)
                                v=(B-A).normalized()*.107
                                n=V((-v.y,v.x))
                                decal([(.5+s*x/4,.2+z/4.38) for x,z in (A-v+n,B+v+n,B+v-n,A-v-n)][::s],ink,.093)
        else:add(q[::-1],surf)
        prev=q
    add(q,surf)

def helicopter():
    # A little rescue aircraft with a glazed nose, exposed wheels and a high tail.
    y=-53
    body='556c79'
    prev=None
    for l,w,z,h in [(-3,.42,6.24,.54),(-2.1,.82,6.2,.91),(-1.2,1,6.19,1.03),
                    (1,1,6.19,1.03),(1.34,.99,6.17,1.01),(2.55,.92,6.12,.96),
                    (3.36,.7,5.93,.67),(3.88,.44,5.78,.43),(4.08,.17,5.74,.26)]:
        a=[(x*w,y+l,z+t*h) for x,t in [(.64,1),(.98,.57),(1,-.17),(.86,-.73),(.48,-1)]]
        q=a+[(-x,b,c) for x,b,c in a[::-1]]
        if prev:
            g=ink if 1.34<l<=3.36 else body
            cs=[g,g,body,fog]
            join(prev,q,[glass if l==3.36 else surf]+cs+[pale]+cs[::-1])
        else:add(q[::-1],body)
        prev=q
    add(q,slate)
    rod((0,y+2.55,7.09),(0,y+3.39,6.61),.051,surf)
    rod((0,y-2,6.37),(0,y-8.51,6.83),.52,body,9,.36)
    box(0,y-8,6.61,.25,1.35,1.89,body,.08,dy=-.67,t=.61)
    box(0,y-8.67,8.5,.16,.83,.18,orange,dy=-.06)
    box(0,y-6.27,6.68,3.52,.62,.11,surf,.19)
    for s in sides:
        x=s*.51
        oval(x,y-.69,7.23,.44,1.47,.5,body)
        rod((x,y-1.42,7.29),(x,y-2.39,7.32),.29,coal,10)
        rod((x,y-2.39,7.32),(x,y-2.41,7.32),.22,ink,10)
        box(s,y,5.63,.078,1.9,1.31,slate)
        box(s*1.046,y,5.68,.04,1.8,1.2,body)
        box(s*1.07,y,6.17,.043,1.42,.56,ink)
        box(s*1.1,y+.62,6.02,.043,.21,.054,chalk)
        rod((s*.72,y-1.13,5.8),(s*1.17,y-1.31,4.81),.108,steel)
        rod((s*.86,y-.58,5.67),(s*1.17,y-1.31,4.81),.079,pale)
        for l,u,r in [(-1.31,1.18,.31),(2.73,.13,.235)]:
            rod((s*(u-.12),y+l,4.5+r),(s*(u+.12),y+l,4.5+r),r,black,12)
            rod((s*u,y+l,4.5+r),(s*(u+.14),y+l,4.5+r),.5*r,steel,10)
        rod((s*.62,y+2.55,7.09),(s*.94,y+2.55,5.95),.045,fog)
        rod((s*.65,y+3.38,5.82),(s*.94,y+2.55,5.95),.044,surf)
        rod((s*.89,y+1.49,6.75),(s*.99,y+1.49,5.94),.087,orange)
        # Rescue hoist, handhold, contrasting bands around the tail.
        rod((s*.89,y-.94,6.86),(s*1.22,y-.94,7.19),.066,pale)
        rod((s*1.22,y-.94,7.19),(s*1.22,y+.62,7.19),.077,surf)
        rod((s*1.22,y+.62,7.19),(s*.88,y+.62,6.86),.066,pale)
        for u in (-.67,.67):
            rod((s*.96,y+u,5.55),(s*1.31,y+u,5.34),.049,steel)
        rod((s*1.31,y-.67,5.34),(s*1.31,y+.67,5.34),.051,pale)
        box(s*1.62,y-6.27,6.77,.19,.54,.04,orange)
    for l,c in [(4.55,orange),(4.81,chalk),(5.07,orange)]:
        rod((0,y-l,6.37+.071*(l-2)),(0,y-l-.26,6.37+.071*(l-1.74)),.55-.052*(l-2),c,9,.965)
    rod((1.22,y-.92,7.19),(1.22,y-.29,7.19),.169,sun,9)
    post(1.22,y-.71,6.79,.039,.31,black)
    oval(1.22,y-.71,6.78,.092,.092,.13,orange,6)
    post(0,y+2.73,4.71,.091,.8,steel)
    post(0,y,7.16,.18,.91,coal)
    rod((0,y-8.4,7.43),(.46,y-8.4,7.43),.109,coal)
    for tail in (False,True):
        pivot=(.48,y-8.4,7.43) if tail else (0,y,8.1)
        with moving('Tail rotor' if tail else 'Flight deck rotor',pivot,'x' if tail else 'z',360,2 if tail else 4):
            for j in range(4):
                a=j*pi/2+.31
                def pt(u,v,w):
                    b=u*cos(a)-v*sin(a)
                    c=u*sin(a)+v*cos(a)
                    return V(pivot)+(V((w,b,c)) if tail else V((b,c,w)))
                r=1.06 if tail else 6.23
                d=.074 if tail else .175
                for lo,hi,color in [(0,.125,steel),(.125,.91,coal),(.91,.945,chalk),(.945,1,sun)]:
                    loft([[pt(i*r,k*d,z) for i,k in [(lo,-1),(hi,-1),(hi,1),(lo,1)]] for z in (-.031,.031)],color)
            if tail:rod((.44,y-8.4,7.43),(.61,y-8.4,7.43),.138,sun)
            else:post(0,y,8.04,.33,.21,surf)

def landing():
    circle(0,-53,4.539,4.9,.18,chalk)
    circle(0,-53,4.54,1.82,.1,sun)
    for s in sides:
        stripe(s*5.57,-63,4.54,s*5.57,-42,.14,chalk)
        stripe(s*1.08,-55,4.55,s*1.08,-51,.31,chalk)
        for i in range(6):
            x=s*(5.96+i*.147)
            box(x,-62+3.24*i,4.47,.18,.43,.16,coal)
            box(x,-62+3.24*i,4.63,.15,.32,.091,'80d6ae')
        stripe(s*2.8,-48.8,4.56,s*2.8,-42,.139,sun)
    stripe(-1,-53,4.55,1,-53,.26,chalk)
    stripe(-5.57,-63,4.54,5.57,-63,.14,chalk)
    # Perimeter safety net frames and recessed deck tie-downs.
    for s in sides:
        for a,b,u,v in [(-64,-59,5.81,6.19),(-59,-52,6.19,6.54),(-52,-44,6.54,6.86)]:
            for d in (.22,.44,.66):
                rod((s*(u+d),a,4.52),(s*(v+d),b,4.52),.038,steel,4)
            for j in range(11):
                i=j/11
                x=s*(u+i*(v-u))
                l=a+i*(b-a)
                rod((x,l,4.52),(x+.66*s,l,4.52),.032,shade,4)
        for j in range(8):
            for x in (2.15,4.14):
                l=-61.88+2.49*j
                if abs(hypot(x,l+53)-5)<.3:continue
                post(s*x,l,4.5,.144,.028,shade,7)
                post(s*x,l,4.528,.095,.012,coal,7)
        for j in range(4):
            stripe(s*(.29+j*.43),-60.4,4.54,s*(.29+j*.43),-61.3,.23,chalk)
        for j in range(16):
            box(s*5.9,-42.21,4.72+j*.31,.29,.16,.31,sun if j%2 else coal)
        for j in range(3):
            box(s*(1.33+j*1.42),-42.18,10.15,.83,.32,.19,coal)
            box(s*(1.33+j*1.42),-42.36,10.18,.73,.07,.12,chalk)
    helicopter()

def room(a,b,w,z,h):
    box(0,(a+b)/2,z,w,b-a,h-.2,fog,.39)
    box(0,(a+b)/2,z+h-.2,w+.32,b-a+.28,.2,pale,.45,slate)
    for s in sides:
        x=s*w/2
        for j in range(int((b-a)/3.6)):
            y=a+1.86+j*3.6
            if j%3==0:
                box(x,y,z+.13,.23,1.19,2.21,shade)
                box(x+s*.13,y,z+.22,.12,1,2.02,pale)
                box(x+s*.21,y,z+1.5,.06,.52,.44,glass)
                box(x+s*.22,y-.29,z+1,.09,.24,.067,coal)
            elif j%3==1:
                box(x,y,z+.69,.18,2.81,1.59,deck)
                for i in range(6):box(x+s*.12,y,z+.78+i*.24,.12,2.71,.089,surf)
            else:
                for i in (-1,0,1):box(x,y+i,z+1.49,.16,.66,.52,glass)
            if h>4:
                box(x,y,z+3.47,.17,2.89,1.28,shade)
                for i in range(4):box(x+s*.11,y,z+3.53+i*.31,.094,2.77,.12,surf)
        if h>4:rod((x+s*.1,a+.41,z+2.77),(x+s*.1,b-.41,z+2.77),.107,pale)

def houses():
    room(-42,-20,12.31,4.5,6.12)
    room(-20,31,10.54,4.5,2.8)
    room(5,29,9.69,7.3,2.76)
    room(-18,3,6.38,7.3,2.6)
    room(-36,-28,6,10.62,2.57)
    for s in sides:
        x=s*2.81
        box(x,-42.06,4.51,5.34,.18,5.39,coal)
        box(x,-42.16,4.55,5.04,.08,5.16,steel)
        for j in range(17):box(x,-42.22,4.69+.29*j,4.93,.08,.085,surf)
        for j in (-1,0,1):box(x+j,-42.29,8.01,.77,.07,.39,glass)
        box(x,-42.3,9.81,5.4,.61,.24,pale)
        rail((s*6.13,-41.5,10.62),(s*6.13,-20.5,10.62))
        for y in (-39,-25,-22):
            box(s*4.82,y,10.62,1.64,2,1.12,surf,.22)
            box(s*4.82,y,11.74,1.74,2.11,.12,pale,.23,deck)
    box(0,23.5,10.06,10.43,10.41,1.45,surf,1.72)
    box(0,23.5,11.51,10.51,10.49,1.17,'203948',1.74,dy=.26,t=1.041)
    box(0,23.76,12.68,11.46,11.41,.27,pale,1.87,slate)
    for i in range(-4,5):
        box(i*.858,28.77,11.51,.12,.16,1.17,fog,dy=.47)
    for s in sides:
        for i in range(8):
            rod((s*5.26,19.99+i,11.51),(s*5.47,20.11+1.04*i,12.68),.093,fog,4)
        for i in (1,2):
            rod((s*(3.5+i*.58),28.76-i*.58,11.51),(s*(3.65+i*.6),29.22-i*.6,12.68),.092,fog,4)
        box(s*5.69,21,9.88,2.33,5.45,.28,pale,.4,deck)
        box(s*6.74,21,10.16,.21,5.13,1.22,surf)
        box(s*6,23.51,10.16,1.6,.21,1.22,fog)
        box(s*6.74,23.06,11.38,.24,.65,.24,'138561' if s>0 else 'bf3826')
        for y in (19,22.9):rod((s*4.68,y,7.51),(s*6.67,y,9.99),.15,shade)
        for i in range(5):
            y=8+i*1.33
            box(s*5.35,y,7.14,2.07,.91,.27,shade)
            rod((s*4.86,y,7.84),(s*6.38,y,7.84),.47,chalk,10)
            for x in (5.2,6):rod((s*x,y,7.84),(s*(x+.106),y,7.84),.49,steel,10)
    box(0,23,12.95,6.5,4.2,1.27,fog,.58,slate)
    rail((-4,29,12.95),(4,29,12.95))

def skyline():
    for s in sides:
        for y in (-17,-1):
            x=s*4.05
            box(x,y,7.3,2.61,4.47,5.39,surf,.65,dy=-.55,t=.85)
            box(x,y-.55,12.69,2.25,3.86,1.94,coal,.61,ink,dy=-.21,t=.91)
            for i in sides:post(x,y-.76+i*.75,14.63,.59,.12,black,12)
            for j in range(7):box(x+s*1.26,y,8+.24*j,.11,2.8,.129,slate)
        box(s*5.3,-8.9,7.3,2.14,8.34,.92,coal,.94,t=1.13)
        box(s*5.3,-8.9,8.22,2.41,9.42,.29,orange,1.06,slate)
        box(s*5.3,-8.9,8.51,1.69,3.6,.78,glass,.39)
        box(s*5.3,-8.9,9.29,1.83,3.76,.17,chalk,.38)
        for y in (-11.6,-6.2):
            box(s*3.48,y,7.3,.36,.42,4.72,steel)
            box(s*4.42,y,11.83,2.33,.43,.34,pale)
            post(s*5.3,y,8.5,.049,3.39,black)
    for y,z,h,w in [(-8,9.9,19.2,2.49),(13,10.06,11.91,2.59),(-32,13.19,6.69,1.77)]:
        def corner(s,t,k):
            r=w*(1-.83*k)
            return (s*r,y+t*r*.69-.85*k,z+h*k)
        for s in sides:
            for t in sides:
                rod(corner(s,t,0),corner(s,t,1),.166,slate,5,.49)
                for i in range(5):
                    a=i/5
                    b=(i+1)/5
                    u,v=(-s,t) if s==t else (s,-t)
                    rod(corner(s,t,a),corner(u,v,a),.088,shade,4)
                    rod(corner(s,t,a),corner(u,v,b),.074,coal,4)
        for k in (.58,.84,1):
            box(0,y-.85*k,z+h*k,w*3.74*(1-.66*k),2.03,.18,steel,.29,coal)
        post(0,y-.85,z+h,.104,3.76,pale,6,.31)
    with moving('Federal colours',(0,-8.85,32.01),'z',24,3):
        for j,c in enumerate(('191e23','c6262f','f1b937')):
            def cloth(i,k):
                return (.15+.125*sin(i*.57),-8.85-i*.18,32.01-k*.68-.019*i+.081*cos(.56*i))
            for i in range(19):
                q=[cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1)]
                add(q,c)
                add(q[::-1],c)

def foredeck():
    room(31,39,8.19,4.5,2.93)
    for y,z in [(45,5.21),(53,6.02),(59,6.66)]:
        box(0,y,z-.39,3.61,3.49,1.24,surf,.63)
        box(0,y,z+.85,3.79,3.68,.17,pale,.64,slate)
        for i in range(7):box((i-3)*.41,y,z+1.02,.11,3.13,.089,ash)
    for s in sides:
        for y,z,x in [(50,5.72,3.2),(55,6.26,2.44),(41,4.93,4.88)]:
            box(s*x,y,z-.14,.99,2,.37,shade)
            for i in sides:
                post(s*x,y+i*.54,z+.23,.26,.54,coal)
                post(s*x,y+i*.54,z+.77,.32,.11,pale)
        for y in (2,16,27,-22,-33):
            x=(6.64 if y<0 else 5.95)*s
            box(x,y,4.5,.64,1.85,1.1,surf,.12)
            box(x,y,5.6,.74,1.94,.12,pale,.15,slate)
            for t in sides:box(x,y+.59*t,5.72,.73,.097,.071,ash)
        for y,z,x in [(23,10.83,6.94),(-25,6.2,6.42),(1,5.91,5.52)]:
            def rim(i):return (x*s,y+.397*cos(i*pi/8),z+.397*sin(i*pi/8))
            for i in range(16):rod(rim(i),rim(i+1),.109,orange if i%4 else chalk,5)
    post(0,63.5,7.29,.071,3.11,steel)

if __name__=='__main__':
    begin('bremen',130.5)
    shell()
    houses()
    skyline()
    foredeck()
    landing()
    bake(base)
    soft_patch(base,0,-52.46,4.516,2.52,4.96,"202b35",deck)
    finish((0,-53,6.4))
    print([(o.name,len(o.data.loop_triangles)) for o in bpy.context.scene.objects if o.type=='MESH'])
