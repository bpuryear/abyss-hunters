"""Period impressions, 1917–44. Run in Blender with -- <output directory>."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from yard import *

# Full length, beam, draft, freeboard, half deck / half beam, stem rise,
# corner paint, upper plating, topside shadow, deck boards, submerged coat.
boats = {
    'u27':    (37, 4, 3.25, 1.07, .45, .25, 'b8bfba','87918e','636f70','766658','364547'),
    'eclass': (55, 7, 3.85, 1.29, .32, .13, 'a9b2a6','717f76','576361','786550','334041'),
    'viic':   (67.1, 6.2, 4.73, 1.56, .47, .92, 'b2bec1','859398','596974','514d47','303e46'),
    'tclass': (84, 7.8, 4.54, 1.72, .57, .49, 'a2b8bf','657e89','4e626f','444b4a','293b48'),
    'gato':   (95, 8.3, 5.09, 1.89, .62, 1.18, '8f9da3','596975','404e59','363a3b','252f39'),
    'b1':     (108.7, 9.3, 5.4, 2.16, .58, 1.03, 'a1a7a8','646e79','414956','77604b','343641')
}
deep='17242c'
brass='b78e57'

def shape(u):
    # Half-width curves. Increasing the power pushes volume toward the ends.
    aft=max(0,-u)
    fore=max(0,u)
    powers={'u27':(2.4,2.6),'eclass':(2.7,3.6),'viic':(2.3,2.1),
            'tclass':(2.8,3.7),'gato':(2.5,2.4),'b1':(2.9,2.55)}
    a,b=powers[key]
    width=(1-aft**a-fore**b)**(.55 if key=='eclass' else .77)
    halfdeck=B*walk*(1-aft**3.5-fore**3.7)**(.46 if key=='tclass' else .75)
    z=Z+rise*max(0,(u-.48)/.52)**2-Z*.52*aft**6
    return max(.041,B*width),max(.035,halfdeck),z

def body():
    prev=None
    saddle=key in ('viic','eclass','tclass')
    for i in range(65):
        u=(i-32)/32
        y=L*u
        w,d,z=shape(u)
        a=max(0,-u)
        f=max(0,u)
        keel=-D*(1-.75*a**5-.85*f**9)
        # Broad keel turns into a skeg aft. Sheer continues beyond the forefoot.
        rake=L*f**7*(.046 if early else .089)
        over=L*a**8*.126
        def point(x,h):
            ratio=(z-h)/(z-keel)
            return (x,y+over*ratio-rake*ratio**1.8,h)
        shoulder=max(d*1.03,w*(.67 if saddle else .845))
        contour=[point(d,z),point(d+.012,z-.10),point(shoulder,z*.29),
                 point(w*(.759 if saddle else .92),.09)]
        for j in range(17):
            t=pi*j/16
            x=w*(.78 if saddle else 1)*cos(t*.5)
            h=.015+(keel-.015)*(.5-.5*cos(t))**.63
            # Soften the turn of the bilge.
            contour.append(point(max(.012,x*(1+.5*sin(t*.92))),h))
        # Exact beam at the turn of the bilge
        m=max(p[0] for p in contour[4:])
        contour[4:]=[(x*w*(.78 if saddle else 1)/m,y1,h) for x,y1,h in contour[4:]]
        r=contour+[(-x,y1,h) for x,y1,h in contour[::-1]]
        if prev:
            band=[edge,plate,dim,black]+[wet]*16
            join(prev,r,[boards]+band+[deep]+band[::-1])
            for s in sides:
                def patch(start,end,top,bot,c,offset=.017):
                    def corner(t,b):
                        x,y1,h=V(prev[1]).lerp(V(prev[2]),b).lerp(V(r[1]).lerp(V(r[2]),b),t)
                        return (s*(x+offset),y1,h)
                    add([corner(t,b) for t,b in ((start,top),(start,bot),(end,bot),(end,top))][::s],c)
                if -.89<u<.94:
                    # Slots grouped differently along each casing, with short
                    # rubbed sills and occasional streaks below the opening.
                    count,gap,span,height={
                        'u27':(1,6,.61,.22), 'eclass':(1,9,.32,.36),
                        'viic':(3,14,.68,.19), 'tclass':(1,7,.62,.26),
                        'gato':(2,11,.45,.38), 'b1':(2,8,.68,.19)}[key]
                    if key=='viic' and -.42<u<.38:
                        patch(.02,.98,.69,.93,deep,.03)
                    elif key=='b1' and -.36<u<.23:
                        patch(.12,.89,.38,.55,deep,.03)
                    else:
                        for k in range(count):
                            if (i*count+k)%gap in (0,1):continue
                            t=(k+.14)/count
                            patch(t,t+span/count,.25,.25+height,deep,.03)
                            patch(t,t+span/count,.25+height,.30+height,edge)
                            if random.random()<.4:
                                patch(t,t+.057,.30+height,random.uniform(.73,.98),dim)
                if -.9<u<.94:
                    for k in range(1,5):
                        def plank(p,b):
                            return (s*p[0]*b,p[1],p[2]+.012)
                        add([plank(p,b) for p,b in ((prev[0],k*.2),(r[0],k*.2),(r[0],k*.2-.022),(prev[0],k*.2-.022))][::s],dim if k==4 else black)
        else:add(r[::-1],dim)
        prev=r
    add(r,plate)
    if saddle:
        for s in sides:
            end={'viic':.59,'eclass':.7,'tclass':.66}[key]
            rings=[]
            for i in range(25):
                t=(i-12)/12
                w=shape(t*end)[0]
                q=(1-t**6)**.62*.96+.04
                rings.append([(s*.56*w+w*.44*q*cos(j*pi/10),t*L*end,
                               -D*.25-D*.4*q*sin(j*pi/10)) for j in range(20)])
            add(rings[0][::-1],wet)
            for a,b in zip(rings,rings[1:]):
                join(a,b,[dim if j>10 else wet for j in range(20)])
            add(rings[-1],wet)

def stern(rudder=True,screw=None):
    # Swept fins with narrow leading and trailing edges.
    for s in sides:
        for u,h,span in [(-.86,-D*.41,.96),(.773,-D*.19,.99)]:
            if key=='gato' and u>0:
                box(s*B*.49,L*u,h,.19,B*.58,B*.69,dim,.06,t=.81)
                continue
            sections=[]
            for t,c in ((0,.89),(.66,.68),(.95,.47),(1,.32)):
                sections.append([(B*span*s*t,L*u+B*(c*cos(i*pi/6)*.5-.18*t),
                                  h+s*B*.05*sin(i*pi/6)*(1-.72*t)) for i in range(12)])
            loft(sections,wet,dim)
        y=-.876*L
        x=s*B*.44
        h=-D*.57
        rod((s*B*.3,-.61*L,h+.21),(x,y,h),.061*B,wet,10)
        rod((0,y+B*.52,h+.7),(x,y+B*.16,h),.038*B,dim)
        if screw:
            screw(x,y,h,s,B)
            continue
        rod((x,y+.21,h),(x,y-.37,h),B*.096,brass,10,.44)
        for j in range(4):
            def blade(t,b,q):
                a=j*pi/2+b*s
                return (x+B*t*cos(a),y+q,h+B*t*sin(a))
            pts=[blade(t,b,q) for t,b,q in ((.04,0,0),(.21,-.24,.08),(.27,.03,.065),
                 (.28,.32,0),(.24,.54,-.06),(.18,.49,-.09),(.04,.39,-.05))]
            loft([pts[::s],[(xx,yy-.066,zz) for xx,yy,zz in pts[::s]]],brass,'886944')
    if rudder:box(0,-.91*L,-D*.87,.105*B,B*.82,D*.7,wet,.081,t=.88,dy=.31)

def ellipse(y,z,w,l,n=24):
    return [(w*cos(tau*i/n),y+l*sin(tau*i/n),z) for i in range(n)]

def tub(y,z,w,l,h):
    # Recessed inner walk, flared wind lip
    r=[ellipse(y,z,w*.94,l*.94),ellipse(y,z+h-.14,w,l),
       ellipse(y,z+h,w+.075,l+.075),ellipse(y,z+h,w-.09,l-.09),
       ellipse(y,z+.13,w-.14,l-.14)]
    for a,b,c in zip(r,r[1:],[plate,edge,edge,dim]):
        join(a,b,c)
    add(r[-1],boards)

def gallery(y,z,w,l):
    loft([ellipse(y,z-.24,w*.81,l*.91),ellipse(y,z-.09,w,l)],dim)
    loft([ellipse(y,z-.09,w,l),ellipse(y,z,w,l)],edge,boards)
    for i in range(16):
        def at(j,h):return (w*cos(j*pi/8),y+l*sin(j*pi/8),z+h)
        rod(at(i,0),at(i,.92),.036,plate,4)
        for h in (.44,.92):rod(at(i,h),at(i+1,h),.033,edge,4)
        if i%2==0:rod(at(i,-.12),(at(i,0)[0]*.55,y+.58*(at(i,0)[1]-y),z-1),.076,dim)

def tower():
    y,w,l,h={'u27':(.56,.79,1.57,1.76),'eclass':(-1.48,1.04,2.15,1.97),
            'viic':(.55,1.36,3.59,2.66),'tclass':(1,1.63,5.6,3.29),
            'gato':(.14,1.45,5.72,2.46),'b1':(.6,1.81,6.52,3.58)}[key]
    z=Z+h
    loft([ellipse(y,Z-.12,w*1.09,l*1.09),ellipse(y,Z+.26,w,l),
          ellipse(y,z,w*.91,l*.96)],plate,boards)
    for s in sides:
        x=w*s
        for i in range(-2,3):
            a=y+i*l*.19
            box(x*.93*sqrt(1-(i*.19)**2),a,z-.62,.08,l*.119,.24,deep)
        for dx in (-.22,.22):
            rod((x,y+dx,Z),(x,y+dx,z),.039,edge)
        for j in range(1,int(h/.29)+1):
            rod((x,y-.22,Z+j*.29),(x,y+.22,Z+j*.29),.033,edge)
    if early:
        if key=='eclass':
            box(0,y,z-.17,2.74,4.31,.17,edge,.48,boards)
            for s in sides:rail((1.3*s,y-1.62,z),(1.3*s,y+1.63,z),.84)
        tub(y+.37,z,w,l*.8,1.02)
    elif key=='viic':
        box(0,-3.57,Z-.1,1.53,2.77,h-1.56,dim,.62)
        gallery(-3.83,z-1.63,1.96,2.29)
        gallery(-1.81,z,1.64,2.15)
        tub(1.72,z,1.39,2.48,1.34)
    elif key=='tclass':
        gallery(-2.11,z,1.89,2.93)
        tub(3.53,z,1.73,3.14,1.83)
        tub(7.08,Z,1.47,2.31,1.33)
    elif key=='gato':
        gallery(0,z,1.9,7.31)
        box(0,.24,z,2.6,6.42,1.41,dim,.74,boards)
        tub(1.06,z+1.41,1.39,2.64,1.24)
        z+=1.41
    else:
        gallery(-3.86,z,2.17,3.23)
        tub(2.21,z,1.85,4.46,1.53)
        rod((0,3,Z+1.05),(0,15.2,Z+1.05),1.49,plate,24)
        for k in (7,11,15.22):
            rod((0,k-.12,Z+1.05),(0,k+.12,Z+1.05),1.53,dim,24)
        rod((0,15.34,Z+1.05),(0,15.47,Z+1.05),1.26,edge,24)
        for s in sides:
            box(s*.49,27,Z,.17,22,.24,dim,top=edge)
    for j in range(2 if early else 3):
        a=y+(.54 if early else l*.43)-j*(.98 if early else 1.41)
        H=(3.87 if early else 5.21)-j*.78
        post(0,a,z,.207,H*.59,dim,10,.8)
        post(0,a,z+H*.56,.113,H*.44,edge,10)
        post(0,a,z+H-.23,.149,.29,black)
        box(0,a+.12,z+H-.14,.15,.11,.14,glass)
        if j==2 and key=='gato':
            box(0,a,z+H,1.78,.27,.53,dim)
            for xx in range(-3,4):box(xx*.24,a+.14,z+H,.05,.052,.53,edge)
    if key!='gato':
        for s in sides:
            p=(0,y+s*l*.71,z+.84)
            post(0,p[1],z-.1,.065,1,dim)
            q=(0,s*.84*L,shape(.84*s)[2]+.58)
            post(0,q[1],q[2]-.68,.059,.72,dim)
            rod(p,q,.024,black,4)
            for f in (.16,.19,.89):
                rod(V(p).lerp(V(q),f),V(p).lerp(V(q),f+.009),.065,edge)

def fittings():
    for t in (-.61,-.39,.37,.67):
        y=L*t
        z=shape(t)[2]
        if key=='b1' and t>0:continue
        post(0,y,z-.06,.59,.16,dim,16)
        post(0,y,z+.1,.46,.091,edge,16)
        post(0,y,z+.191,.38,.04,boards,16)
        post(0,y,z+.23,.076,.12,brass)
        for j in range(4):
            rod((0,y,z+.34),(.23*cos(j*pi/2),y+.23*sin(j*pi/2),z+.34),.03,edge)
    # Rectangular inset covers interrupt the repeating deck seams.
    for t in (-.52,-.28,.28,.56):
        if key=='b1' and t>0:continue
        z=shape(t)[2]
        y=t*L
        width=B*walk*.91
        box(0,y,z-.047,width,1.39,.096,dim,.11,black)
        box(0,y,z+.049,width-.13,1.25,.04,boards,.08)
        for j in range(-3,4):
            box(0,y+j*.148,z+.089,width*.74,.069,.02,deep)
    for s in sides:
        for t in (-.72,.74):
            z=shape(t)[2]
            x=s*shape(t)[1]*.57
            for dy in (-.25,.25):
                post(x,L*t+dy,z-.12,.091,.41,dim)
                post(x,L*t+dy,z+.27,.127,.065,edge)
        for a,b in [(-.47,-.16),(.23,.46)]:
            x=s*B*walk*.86
            rail((x,a*L,Z-.01),(x,b*L,Z-.01),.78)

def hull(model,rudder=True,screw=None,paint=None):
    global key,length,beam,D,Z,walk,rise,edge,plate,dim,boards,wet,L,B,early
    key=model
    length,beam,D,Z,walk,rise,edge,plate,dim,boards,wet=boats[key]
    if paint:edge,plate,dim,boards,wet=paint
    L,B=length/2,beam/2
    early=key in ('u27','eclass')
    body()
    stern(rudder,screw)


if __name__=='__main__':
    for model,(length,*_) in boats.items():
        begin(model,length)
        hull(model)
        tower()
        fittings()
        save()
