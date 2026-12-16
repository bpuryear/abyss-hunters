"""Five Atlantic exterior studies. Bow +Y, waterplane Z=0, Blender metres."""
import sys, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from slip import *

soot='151e26'
lip='63747b'
wear='827465'
brass='bd9053'
lead='404d54'
tar='222e35'
foam='c5c9b8'

def roll(rows,paint):
    # Continuous normals across the skin. The paint follows the plate boundaries.
    n=len(rows[0])
    first=len(base.v)
    for row in rows:
        base.v.extend(row)
    for j in range(len(rows)-1):
        for i in range(n):
            a=first+j*n+i
            b=first+j*n+(i+1)%n
            soft.append(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c=paint(i,j) if callable(paint) else paint
            base.colors.extend(([v/255 for v in bytes.fromhex(c)]+[1.])*4)
    add(rows[0][::-1],tar)
    add(rows[-1],tar)

def shell():
    if key=='skipjack':
        profile=[(0,.11),(.05,.19),(.115,.32),(.21,.5),(.36,.744),(.5,.921),
                 (.61,.992),(.68,1),(.756,.994),(.83,.954),(.91,.811),(.95,.65),(.98,.438)]
    elif key=='permit':
        profile=[(0,.108),(.06,.19),(.165,.45),(.25,.675),(.33,.857),(.43,.974),
                 (.52,1),(.766,1),(.86,.98),(.91,.923),(.952,.795),(.98,.55)]
    else:
        profile=[(0,.105),(.044,.176),(.09,.31),(.16,.58),(.24,.84),(.31,.965),
                 (.368,1),(.811,1),(.89,.991),(.933,.932),(.965,.79),(.98,.62)]
    profile.extend([(.994,.35 if big else .255),(.999,.138),(1,.018)])
    frames=[]
    for (u,r),(v,q) in zip(profile,profile[1:]):
        steps=ceil((v-u)*length/2.85)
        frames.extend([(-L+1.98+(length-1.98)*(u+(v-u)*i/steps),
                        R*(r+(q-r)*i/steps)) for i in range(steps)])
    frames.append((L,.018*R))
    rows=[[(sin(i*tau/64)*r,y,Z+cos(i*tau/64)*r) for i in range(64)] for y,r in frames]
    def colour(i,j):
        k=min(i,63-i)
        if j>len(rows)-5:return tar
        if k>=17:return '783e35' if key!='madison' else '493939'
        if k>=12:return '202930'
        if k==9:return '39474a'
        if k==0:return tar
        return random.choice([skin]*11+['314048','34404a'])
    roll(rows,colour)
    # Each scupper and tide stain is attached to the two adjacent frames.
    for s in sides:
        for j,((y,r),(end,q)) in enumerate(zip(frames,frames[1:])):
            if min(r,q)<.77*R: continue
            def patch(t,k,w,h,c,off=.024):
                points=[]
                for a,b in [(t,k),(t,k+h),(t+w,k+h),(t+w,k)]:
                    m=int(b)
                    p=V(rows[j][m]).lerp(V(rows[j][m+1]),b-m)
                    p=p.lerp(V(rows[j+1][m]).lerp(V(rows[j+1][m+1]),b-m),a)
                    points.append((s*(p.x+off),p.y,p.z+off))
                add(points[::s],c)
            for _ in range(7):
                k=random.uniform(4.8,8.4)
                a=random.uniform(.03,.86)
                patch(a,k,.037,random.uniform(.3,1.38),random.choice(['49514e','474c49','38464a']))
            if j%6 in (0,1,2,4):
                for a in [.08,.35,.62]:
                    patch(a,5.4,.193,.32,soot,.04)
                    patch(a,5.73,.194,.06,lip,.04)
                    patch(a,5.8,.049,.62,'605752',.04)
            if y<=fy<end or y<=-L*.34<end:
                for i in range(13):
                    patch(.2,6+i*.48,.22 if i%2==0 else .124,.106,foam,.062)
    tail=-L+7.2
    # Swept cruciform, finer tips on the two shorter hulls.
    for s in sides:
        vz=5.8 if s>0 else 4.9
        box(0,tail,Z if s>0 else Z-vz,.69 if s>0 else .33,6 if s>0 else 3.8,
            vz,skin if s>0 else red,.12,dy=-s*.75,t=.53 if s>0 else 1.74)
        for d in [0,1]:
            x=s*(3.18 if big else 2.96)
            box(x,tail-.24-d*2.36,Z-.21,5.34 if big else 4.86,3.74 if not d else .86,
                .42,skin if not d else tar,.35,t=.96)
    rod((0,-L+.41,Z),(0,-L+2.14,Z),.276,wear,24,1.76)
    with moving('Bronze screw',(0,-L+1,Z),'y',360,3,0):
        rod((0,-L,Z),(0,-L+2.25,Z),.18,brass,24,3.42)
        for i in range(blades):
            a=i*tau/blades
            def blade(r,b,d):
                return (r*sin(a+b),-L+1.36+d,Z+r*cos(a+b))
            rings=[]
            for r,b,w in [(.4,0,.34),(1.1,.05,.34),(2,.21,.26),(2.59,.49,.176),(2.77,.66,.046)]:
                rings.append([blade(r,b+w*cos(t*tau/12),w*(cos(t*tau/12)*1.33+sin(t*tau/12)*.28)) for t in range(12)])
            loft(rings,'9d754b',brass)

def casing():
    # A shallow turtleback with curved shoulders and a nonskid walk.
    rows=[]
    for y,f in [(aft-run,.12),(aft-run*.65,.57),(aft-run*.28,.91),(aft,1),
                (fy-4,1),(fy+1,.77),(fy+5,.22)]:
        row=[(W*f*x,y,top-rise*(1-f)-z*f-.93*(1-f)**2) for x,z in
            [(0,0),(.74,0),(.91,.11),(1,.45),(1,1.6),(.87,2.81),(0,3.5)]]
        rows.append(row+[(-x,y,z) for x,y,z in row[-2:0:-1]])
    roll(rows,lambda i,j: tar if i in (0,11) else skin)
    for s in sides:
        x=W*s
        for i in range(int(fy-aft-6)):
            y=aft+i+1
            if i%11 in (3,4,5,6,7,8,9):
                box(x,y,top-.86,.055,.69,.19,soot,.018)
                box(x,y,top-.89,.066,.75,.035,lead)
                box(x,y+.26,top-1.25,.035,.095,.35,'544e47')
        for i in range(int((fy-aft-5)/3)):
            y=aft+i*3+1.6
            box(x*.53,y,top,.96,2.92,.026,lead if i%7==2 else skin,.1)
            stripe(x*.726,y-1.43,top+.035,x*.726,y+1.43,.041,lip)
            for d in [-1,1]:
                box(x*.53+d*.31,y+1.23,top+.028,.076,.16,.028,soot)
        rail((x*.655,aft+1,top),(x*.655,aft+6.1,top),.76)
    box(0,(aft+fy-5)/2,top,1.2,fy-aft-5,.027,soot)
    for y in [aft+4,aft+10]:
        post(0,y,top+.03,.54,.081,lip,24)
        post(0,y,top+.111,.47,.032,tar,24)
        circle(0,y,top+.15,.29,.041,wear)

def companionway(y):
    z=H+.075
    post(0,y,z-.116,.655,.16,lip,32)
    post(0,y,z+.044,.57,.019,tar,32)
    post(0,y,z+.063,.455,.007,'010101',32)
    circle(0,y,z+.08,.46,.047,brass)
    rod((-.584,y-.42,z+.129),(-.584,y+.42,z+.129),.091,lead,12)
    for s in sides:
        box(-.58,y+s*.33,z-.09,.23,.14,.232,lip,.04)
    with moving('Bridge hatch',(-.584,y,z+.129),'y',-97,12,1):
        post(0,y,z+.089,.562,.131,skin,32)
        post(0,y,z+.22,.492,.062,lead,32)
        post(0,y,z+.282,.12,.115,brass,12)
        for i in range(16):
            a=i*tau/16
            post(.443*cos(a),y+.443*sin(a),z+.28,.026,.035,steel,6)
            def rim(t):
                return (.295*cos(t),y+.295*sin(t),z+.385)
            rod(rim(a),rim(a+tau/16),.032,orange,6)
            if not i%4: rod((0,y,z+.385),rim(a),.029,brass,6)
        for s in sides:
            box(-.451,y+s*.21,z+.093,.29,.115,.122,lip,.032)

def markings(s,y,z):
    digits=dict(zip('0123456789',['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']))
    scale=.175 if not big else .24
    for j,ch in enumerate(number):
        for i,(dx,dz,w,h) in enumerate([(0,2,.65,.38),(.9,1,.39,.87),(.9,-1,.39,.87),
            (0,-2,.65,.38),(-.9,-1,.39,.87),(-.9,1,.39,.87),(0,0,.65,.38)]):
            if 'abcdefg'[i] in digits[ch]:
                box(s*(A+.018),y+s*scale*(dx+3.3*(j-1)),z+scale*(dz-h),.024,w*2*scale,h*2*scale,'bdbfb3')

def bridge():
    # Rounded nose and pinched trailing edge with an inset cap.
    def section(z,m):
        half=[(.08,-.5),(.3,-.455),(.74,-.315),(.95,-.212),(1,-.17),(1,.31),
              (.93,.389),(.77,.443),(.51,.481),(.22,.497)]
        side=[(x*A*m,fy+y*chord*m,z) for x,y in half]
        return side+[(-x,y,z) for x,y,z in side[::-1]]
    roll([section(z,m) for z,m in [(1,1.08),(top+.09,1.027),(top+.41,1),
         (H-.39,1),(H-.16,.99),(H-.05,.963),(H,.931)]],
         lambda i,j:[tar,lead,skin,lead,tar,lip][j])
    y=fy+.245*chord
    companionway(y)
    for s in sides:
        markings(s,fy+.194*chord,top+(H-top)*.238)
        x=A*s
        if s>0: rail((s*.7,y-.57,H),(s*.7,y+.55,H),.51)
        for i in range(5):
            box(x,fy+.082*chord-.25*i,top+.38,.059,.15,.23,soot)
        for i in range(11):
            a=fy+chord*random.uniform(-.16,.29)
            h=random.uniform(.15,.91)
            w=.019+.03*(h%.39)
            box(x,a,H-.36-h,.018,w,h,'384349')
            box(x,a+.24*w,H-.36-h*1.33,.015,.54*w,h*.33,skin)
        b=fy-.139*chord
        for i in range(int((H-top-.28)/.31)):
            z=top+.36+i*.31
            rod((x+s*.084,b-.18,z),(x+s*.084,b+.18,z),.031,lip,5)
            for d in sides:
                rod((x,b+d*.18,z),(x+.084*s,b+d*.18,z),.031,lead,5)
        for i in range(3 if big else 2):
            box(x,fy+chord*.29,H-.84-i*.138,.06,.44,.079,soot)
        p=fy+.135*chord
        z=H-down
        rod((0,p,z),(x+s*.19,p,z),.39,lead,16)
        rod((x+s*.13,p,z),(x+s*.245,p,z),.32,tar,16)
    with moving('Fairwater planes',(0,p,z),'x',25,6,.12):
        for s in sides:
            rows=[]
            for span,m in [(A+.17,1),(A+.56,1),(width-.19,.76),(width,.68)]:
                row=[]
                for i in range(20):
                    a=tau*i/20
                    row.append((s*span,p+m*cos(a)*chord*.162-.103*span,
                                z+sin(a)*(.24+.078*cos(a))*m))
                rows.append(row[::s])
            loft(rows,skin,lead)
            stripe(s*(A+.45),p-.26,z+.248,s*(A+.76),p-.26,.15,foam)
    for i in range(2 if not big else 4):
        a=fy-chord*.26+i*.77
        box(0,a,H,.85,.59,.059,lead,.074,tar)
        box(.24,a,H+.059,.096,.28,.03,lip)
    if key in ('skipjack','franklin'):
        post(0,fy-chord*.34,H-.08,.055,2.9,steel)
        post(0,fy-chord*.34,H+2.82,.085,.094,brass)

def bitt(y,z):
    box(0,y,z-.39,1.36,1.71,.418,tar,.28,lead)
    for s in sides:
        post(.303*s,y,z,.168,.344,tar,12)
        post(.303*s,y,z+.344,.21,.059,lip,12)
    rod((-.54,y,z+.229),(.54,y,z+.229),.058,wear)

boats=[
    ('permit','Permit',84.9,9.65,'594','313c43',14.5,6.54,1.02,4.28,1.34,4.41,7,
        'Short, low sail over a broad cylindrical body and narrow tail.'),
    ('skipjack','Skipjack',76.8,9.65,'585','404b50',10.3,9.98,1.23,6.39,2.56,5.45,5,
        'High fin with a long root above a deep teardrop hull.'),
    ('franklin','Benjamin Franklin',129.5,10.1,'640','27343d',32.9,12.02,1.39,6.28,1.67,5.66,7,
        'Wide turtleback and tall forward sail with a slender staff.'),
    ('lafayette','Lafayette',129.5,10.1,'616','3b4447',34.1,11.43,1.28,5.87,2.42,5.37,7,
        'Long shallow deck rise behind a rounded sail with low planes.'),
    ('madison','James Madison',129.5,10.1,'627','303e46',33.42,11.71,1.37,6.01,2.04,5.62,7,
        'Steeper after slope and a narrow walk between paired deck seams.')]
entries=[]
for key,name,length,beam,number,skin,fy,chord,A,height,down,width,blades,identity in boats:
    begin(key,length)
    soft=[]
    L=length/2
    R=beam/2
    big=length>100
    Z=1.64-R
    top=1.64
    shell()
    if big:
        aft,run,W,rise={'franklin':(-19,14,3.22,1.89),'lafayette':(-17,16,2.98,1.58),
                        'madison':(-20,11,3.07,1.74)}[key]
        top+=rise
        casing()
    else:
        a=1 if key=='skipjack' else -10
        box(0,(a+fy)/2,.65,1.42,fy-a,1.008,tar,.56)
        for y in range(a+1,int(fy-chord*.6),2):
            box(0,y,1.658,1.26,1.91,.023,skin,.096)
        if key=='skipjack':
            box(0,1.5,.81,1.33,3.4,.84,tar,.37,dy=1.45,t=.89)
        bitt(a+2,1.69)
        post(0,a+5,1.69,.48,.076,lead,20)
        circle(0,a+5,1.77,.346,.065,lip)
    H=top+height
    bridge()
    bitt(fy+.5*chord+2,1.55 if big else 1.61)
    finish((.4,fy+.099*chord,H-1.47),smooth=soft)
    entries.append(dict(model=key,name=name,nation='US',length=length,beam=beam,kind='sub',role='Submarine',
                        identity=identity,limits='Shared family reference. Deck fittings and markings are interpretive.' if big
                        else 'Approximate sail, markings and surfaced deck fittings.'))
(base.out.parent/'american.json').write_text(json.dumps(entries,indent=2))
