"""Kirov 092. Flared side plating, bow knuckle and recessed hawse."""
from slip import *
import orlan_anchor


def section(a,b):
    top,foot=V(a),V(b)
    y=top.y
    # Compress the courses below the lowered helicopter deck.
    high=top.z
    bend=min(high-.86,6.12+2.1*min(1,max(0,(y-59)/12)))
    result=[foot]
    for z in (1.48,2.33,bend):
        p=foot.lerp(top,(z-foot.z)/(high-foot.z))
        if z==bend:
            # Knuckle between the near vertical upper shell and the flare.
            p.x+=(top.x-p.x)*.77*min(1,max(0,(y-61)/17))
        result.append(p)
    return result+[top]


def hawse(s,bl,br,tr,tl,face):
    # Cut the opening in the actual upper course. Project the ironwork
    # onto the original bilinear surface, with the back of the shank inset.
    def point(yz):
        y,z=yz
        left=bl.lerp(tl,(z-bl.z)/(tl.z-bl.z))
        right=br.lerp(tr,(z-br.z)/(tr.z-br.z))
        return left.lerp(right,(y-left.y)/(right.y-left.y))

    outer=[bl,bl.lerp(br,.74),br,br.lerp(tr,.46),tr,tr.lerp(tl,.48),tl,tl.lerp(bl,.45)]
    shape=[(-.99,-.94),(.02,-.99),(.85,-.88),(1.36,-.13),
           (1.22,.56),(.18,1.09),(-1.28,.69),(-1.49,-.12)]
    # Ease the corners of the casting while keeping the shoulder of
    # the pocket sharp against the adjoining shell.
    ends=[V(p) for p in shape]
    curve=[]
    for i,b in enumerate(ends):
        curve.extend((b.lerp(ends[i-1],.21),b.lerp(ends[(i+1)%8],.21)))
    def rim(scale,depth):
        return [point((117.8+y*scale,9.45+z*scale))+V((s*depth,0,0)) for y,z in curve]
    last=rim(1.09,0)
    for i,b in enumerate(outer):
        a=outer[i-1]
        u,v,w=last[2*i-1],last[2*i],last[2*i+1]
        for tri in ((a,b,v),(a,v,u),(b,w,v)):
            face(tri[::s],['adbbc1']*3,True)
    for row,c in [(rim(1.04,.10),ash),(rim(1,.115),'ced0ca'),
                  (rim(.95,.034),shade),(rim(.79,-.63),'28333c')]:
        join(last[::s],row[::s],c)
        last=row
    add(last[::s],'16212a')
    orlan_anchor.draw(s,point)


def plating():
    # Share normals along the steel, but keep the knuckle crisp. The map
    # belongs to this hull only. Paint still varies by face corner.
    vertices={}
    def face(points,colors,upper):
        ids=[]
        for p,c in zip(points,colors):
            key=(upper,*(round(x,5) for x in p))
            if key not in vertices:
                vertices[key]=len(base.v)
                base.v.append(p)
            ids.append(vertices[key])
            k=1+.014*sin(p.y*.29)+.009*sin(p.y*.83+p.z*.4)
            # Keep the pale pennant clear against the lower bow.
            if not upper:
                k-=.063*exp(-((p.y-75)/17)**2)
            if p.z<2.4:
                k-=.13*exp(-((p.y-7)/4)**2)
            base.colors.extend([k*v/255 for v in bytes.fromhex(c)]+[1.])
        smooth.append(len(base.f))
        base.f.append(tuple(ids))
    return lambda a,b,s: plate(a,b,s,face)


def plate(a,b,s,face):
    # Always split along the same diagonal as the surface sampled by 092.
    top,foot=(1,2) if s>0 else (-2,-3)
    left,right=section(a[top],a[foot]),section(b[top],b[foot])
    count=max(1,ceil((right[-1].y-left[-1].y)/6.4))
    if left[-1].y>67:count=1
    for i in range(count):
        l=[p.lerp(q,i/count) for p,q in zip(left,right)]
        r=[p.lerp(q,(i+1)/count) for p,q in zip(left,right)]
        for j,(low,high) in enumerate([('657982','83979f'),('83979f','98aab2'),
                                       ('98aab2','9daeb6'),('acbcc3','b3c0c7')]):
            if j==3 and left[-1].y<117.8<right[-1].y:
                hawse(s,l[j],r[j],r[j+1],l[j+1],face)
                continue
            loop=[l[j],r[j],r[j+1],l[j+1]]
            for ids in [(0,1,2),(0,2,3)]:
                face([loop[k] for k in ids[::s]],[low if k<2 else high for k in ids[::s]],j==3)


def blend_seams(plating):
    # AO rays sample just inside each face. Average their results at
    # welded corners so a single rivulet of shadow cannot fill a triangle.
    # The upper and lower courses use independent vertices at the knuckle.
    samples={}
    start=0
    prev=0
    for i in plating:
        start+=sum(len(base.f[j]) for j in range(prev,i))*4
        for vertex in base.f[i]:
            samples.setdefault(vertex,[]).append(start)
            start+=4
        prev=i+1
    for offsets in samples.values():
        if len(offsets)<2:continue
        rgb=[sum(base.colors[i+c] for i in offsets)/len(offsets) for c in range(3)]
        for i in offsets:
            base.colors[i:i+3]=rgb
