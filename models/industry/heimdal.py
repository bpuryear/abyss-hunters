"""Heimdal, a former Norwegian ferry converted to offshore accommodation. Metres, +Y forward, Z=0 loaded waterline.
Run blender -b -t 2 --python models/industry/heimdal.py from repository root.
Mesh helpers, station interpolation and UV packing adapted from crossing/bergen.py. Bridge, mast and davits from atlantic/coaster.py.
"""
import bpy
from math import sin, cos, pi, ceil, sqrt
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
from random import Random

OUT = Path(__file__).resolve().parents[2]/'results/industry'
OUT.mkdir(parents=True, exist_ok=True)
ink, rubber, gray, steel, cream = '15232c','232727','738086','adb6b1','ebe8d5'
red, white, ochre, yellow, cork = 'b63425','f4f2e4','c08032','ebad46','bb8e68'
blue, green, amber, orange, rust = '14455d','466b62','ffb144','eb612b','894432'
glaze = ('103449','1b4351','244853','163f4d','254e61')
sides=(-1,1)

@lru_cache(None)
def rgb(c):
    return Vector([((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]])

def tone(c,s):
    return (rgb(c) if isinstance(c,str) else c)*s

def panel(p,c,smooth=False,reverse=False,kind=None):
    finish=kind or ('Glass' if isinstance(c,str) and c in glaze else 'Detail')
    verts,faces,paint,soft=parts[finish]
    ids=list(dict.fromkeys(verts.setdefault(tuple(round(k,5) for k in v),len(verts)) for v in p))
    if len(ids)<3:return
    key=tuple(sorted(ids))
    if (finish,key) in emitted:return
    emitted.add((finish,key))
    if reverse:ids.reverse()
    faces.append(ids)
    soft.append(smooth)
    paint.extend([(*tone(c,1),1.)]*len(ids))

def connect(a,b,c,soft=False,cap=True,kind=None):
    for i in range(len(a)):
        panel([a[i-1],a[i],b[i],b[i-1]],c,soft,kind=kind)
    if cap:
        panel(a,tone(c,.61),reverse=True)
        panel(b,c)

def footprint(x,y,z,w,l,r=0):
    a,b=w/2,l/2
    points=[(-a,-b),(a,-b),(a,b),(-a,b)]
    if r:
        points=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    return [(x+i,y+j,z) for i,j in points]

def box(x,y,z,w,l,h,c,r=0):
    connect(footprint(x,y,z-h/2,w,l,r),footprint(x,y,z+h/2,w,l,r),c)

def rod(a,b,r,c,n=8,tip=None,cap=True,kind=None):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    connect([a+r*p for p in ring],[b+(tip or r)*p for p in ring],c,n>=7,cap,kind)

def wire(a,b,c=ink,r=.036):
    rod(a,b,r,c,4,cap=False,kind='Rigging' if r<.08 else 'Detail')

def rail(a,b,c=white,step=2.6):
    a,b=Vector(a),Vector(b)
    n=ceil((b-a).length/step)
    for i in range(n+1):
        u=a.lerp(b,i/n)
        wire(u,u+Vector((0,0,1)),c,.049)
    for h in [.49,.98]:
        up=Vector((0,0,h))
        wire(a+up,b+up,c,.053 if h>.5 else .034)
def stripe(x,y,z,u,v,w,h,c):
    # Vertical stencil plane facing outwards.
    panel([(x+a*v,y+a*u,z+b*h) for a,b in [(-w/2,-.5),(w/2,-.5),(w/2,.5),(-w/2,.5)]],c)

def legend(x,y,z,s,text,h,c,aft=False):
    # Centreline paths on a 6 by 8 signwriter's grid, read bowwards on starboard.
    letters={
        'H': [[(0,0),(0,8)],[(0,4),(6,4)],[(6,0),(6,8)]],
        'E': [[(6,0),(0,0),(0,8),(6,8)],[(0,4),(5,4)]],
        'I': [[(3,0),(3,8)],[(1,8),(5,8)],[(1,0),(5,0)]],
        'M': [[(0,0),(0,8),(3,3),(6,8),(6,0)]],
        'D': [[(0,0),(0,8),(4,8),(6,6),(6,2),(4,0),(0,0)]],
        'A': [[(0,0),(2.5,8),(3.5,8),(6,0)],[(1,3),(5,3)]],
        'L': [[(0,8),(0,0),(6,0)]],
    }
    for k,char in enumerate(text):
        spacing=(k-3)*1.04+(.2 if k<2 else -.2 if k>2 else 0)
        for path in letters[char]:
            for i,((a,b),(d,e)) in enumerate(zip(path,path[1:])):
                length=sqrt((d-a)**2+(e-b)**2)
                dy,dz=(e-b)/length*.56,-(d-a)/length*.56
                def vertex(pos,z):
                    normal=s*(.002*i+.0019*path[0][1])
                    return (x+pos,y-normal,z) if aft else (x+normal,y+pos,z)
                panel([vertex(s*h*(spacing+(u-3+t*dy-l*dz)/8),
                        z+h*((v-4+t*dz+l*dy)/8))
                       for u,v,t,l in [(a,b,1,-.5),(d,e,1,.5),(d,e,-1,.5),(a,b,-1,-.5)]],c,reverse=s<0)

# Stations store longitudinal fraction of half-length, waterline breadth
# fraction, freeboard breadth fraction, draft ratio, sheer rise.
def hull():
    aft=.86
    stations=[(-1,aft-.10,aft,.14,.34),(-.96,aft-.06,aft+.05,.21,.23),
        (-.91,.84,.964,.31,.14),(-.84,.923,.98,.67,.06),
        (-.77,.969,1,.84,.02),(-.68,.993,1,.97,0),(-.58,1,1,1,0),
        (-.39,1,1,1,0),(-.2,1,1,1,0),(0,1,1,1,0),(.2,1,1,1,0),(.37,1,1,1,0),(.50,.988,1,1,0),(.61,.929,.975,1,0),
        (.71,.815,.914,.98,.1),(.80,.636,.81,.92,.49),
        (.87,.43,.665,.84,.89),(.92,.228,.478,.72,1.17),
        (.947,.116,.357,.59,1.45),(.966,.047,.254,.42,1.56),
        (.977,.009,.182,.29,1.72),(1,.004,.008,.02,1.91)]
    # Piecewise cubic interpolation softens plating along the turn of the bow.
    rows=[]
    control=stations
    stations=[]
    for k,(a,b) in enumerate(zip(control,control[1:])):
        stations.append(a)
        if b[0]-a[0]>.2 or k in [0,len(control)-2]:continue
        p,q=control[k-1],control[k+2]
        stations.append(tuple((A+B)*.5+(b[0]-a[0])*.125*((B-P)/(b[0]-p[0])-(Q-A)/(q[0]-a[0]))
                       for P,A,B,Q in zip(p,a,b,q)))
    stations.append(control[-1])
    for j,(u,w,g,d,r) in enumerate(stations):
        # Keep the stem raked; the freeboard lines fan away from the immersed bow.
        w,g=min(w,1),min(g,1)
        h=deck+max(0,r)
        draft=D*min(d,1)
        y=u*L/2
        stem=max(0,(u-.92)/.08)
        y0=y-stem*1.52
        fullness=max(.15,min(1,(.99-abs(u))*3.45))
        xs=w*B
        row=[(0,y0,-draft),(.61*xs*fullness,y0,-draft),(.83*xs*fullness,y0,-.968*draft),
             (xs*(.31+.64*fullness),y0,-.82*draft),(xs*(.69+.296*fullness),y0,-.58*draft),
             (xs*(.92+.079*fullness),y0,-.225*draft),(xs,y0,-.083*draft),(xs,y0,0)]
        for z in [.48,h-1.37,h-.99,h-.32,h]:
            t=z/h
            row.append((B*(w+(g-w)*t),y0+(y-y0)*t,z))
        rows.append(row)
    colors=['642e26','6c3029','823528','933d2e','a34632','97402e','442f2a','222f34',hullpaint,
            hullpaint,hullpaint,accent]
    for a,b in zip(rows,rows[1:]):
        for s in sides:
            A=[(s*x,y,z) for x,y,z in a]
            C=[(s*x,y,z) for x,y,z in b]
            for i,col in enumerate(colors):
                panel([A[i],C[i],C[i+1],A[i+1]],tone(col,rng.uniform(.958,1.044)),True,s<0,'Hull')
            for rise,thickness,c in [(.39,.18,cream),(.65,.089,accent)]:
                def surface(row,d):
                    p,q=Vector(row[10]),Vector(row[-1])
                    return p.lerp(q,1-d/.99)+Vector((s*.045,0,0))
                panel([surface(A,rise+thickness),surface(C,rise+thickness),surface(C,rise),surface(A,rise)],
                      c,reverse=s<0)
            # Deck, capping strake, and bulwark above sheer.
            x,y,z=A[-1]
            p,q,r=C[-1]
            panel([(0,y,z),A[-1],C[-1],(0,q,r)],walk,False,s<0)
            bits=[A[-1],C[-1],(p,q,r+.66),(x,y,z+.66)]
            panel(bits,hullpaint,False,s<0,'Hull')
            inner=[(u-s*.12,v,w) for u,v,w in bits]
            panel(inner,green,False,s>0)
            panel([inner[3],bits[3],bits[2],inner[2]],ink,False,s<0)
            wire((x,y,z+.66),(p,q,r+.66),ink,.09)
            rail((x,y,z+.66),(p,q,r+.66),cream,3.6)
    for k in (0,-1):
        row=rows[k]
        for i,col in enumerate(colors):
            if not i:continue
            x,y,z=row[i];p,q,r=row[i+1]
            panel([(-x,y,z),(x,y,z),(p,q,r),(-p,q,r)],col,False,k!=0,'Hull')
    # Twin shafts below the transom and twin balanced rudders.
    for s in sides:
        x=s*3.39
        rod((x,-29,-3.1),(x,-41.31,-3.1),.59,rust,14,.26)
        rod((x,-40.98,-3.1),(x,-41.91,-3.1),.32,'c68440',14,.19)
        for i in range(4):
            a=i*pi/2+.31
            previous=None
            for r,offset,chord,pitch in [(.17,0,.14,.81),(.56,.04,.36,.59),
                    (.93,.14,.37,.50),(1.29,.31,.22,.46),(1.39,.42,.08,.36)]:
                def blade(u,v):
                    t=offset+u*chord
                    return (x+r*cos(a)-t*sin(a),-41.26-s*pitch*u*chord+v,-3.1+r*sin(a)+t*cos(a))
                shape=[blade(u,v) for u,v in [(-1,0),(-.43,.041),(.37,.036),(1,0),(.38,-.053),(-.43,-.049)]]
                if previous:connect(previous,shape,'c98c40',True,False)
                previous=shape
            panel(previous,ochre)
        rod((x,-44,-.54),(x,-44,-3.4),.31,rust)
        box(x,-44,-2.64,.49,2.14,3.93,rust,.17)
        # A continuous turn of bilge and intermittent laps on the level midbody.
        for a,b in zip(rows,rows[1:]):
            for j,detail in [(5,'722f2a'),(8,'39434a'),(11,hullpaint)]:
                x,y,z=a[j]
                X,Y,Z=b[j]
                if j==5 and (y<-.358*L or Y>.367*L):continue
                wire((s*x,y,z),(s*X,Y,Z),tone(detail,.7),.043 if j==5 else .024)
        # Vertical butt seams, boot topping scuffs and oxide beneath freeing ports.
        for j in range(-5,5):
            y=j*4.85
            x=s*(B+.033)
            if abs(y)>4:stripe(x,y,1.64,s,0,.024,2.27,tone(hullpaint,.6))
            stripe(x,y+.92,deck+.26,s,0,1.49,.27,ink)
            stripe(x,y+.92,deck+.08,s,0,1.69,.085,steel)
            for k in [0,1]:
                p=y+.92+(k-.5)*1.36
                stripe(x,p,deck-.29,s,0,.09,.67,'72412d')
                stripe(x,p-.07,deck-.21,s,0,.04,.45,'a55d36')
        for j in range(46):
            y=rng.uniform(-L*.265,L*.17)
            h=rng.uniform(.04,.15)
            stripe(s*(B+.027),y,rng.uniform(.05,.37),s,0,rng.uniform(.09,1.23),h,tone('222f34',rng.uniform(.7,1.55)))
        for j in range(71):
            y=rng.uniform(-L*.264,L*.175)
            h=rng.uniform(.19,2.12)
            stripe(s*(B+.012),y,deck-.015-h/2,s,0,rng.uniform(.025,.13),h,tone(hullpaint,.68))
        for i in [0,1]:
            y=.402*L+i*1.25
            box(s*2.35,y,deck+1.25,.53,.59,1.7,gray)
            rod((s*2.35,y,deck+2.1),(s*2.35,y,deck+2.32),.48,ink)
        # Drop cable leads and paired mooring drums on the raised bow.
        box(s*1.62,L*.387,deck+1.26,2.6,2.4,2.05,steel,.28)
        rod((s*.48,L*.387,deck+2.7),(s*2.7,L*.387,deck+2.7),.68,ink,12)
        for w in [.5,1.04,2.23,2.7]:
            rod((s*w,L*.387,deck+2.7),(s*(w+.08),L*.387,deck+2.7),.81,gray,12)
        legend(s*(B+.044),-.5,deck*.475,s,name.upper(),1.57,'dadac6')
    rod((0,L*.453,deck+.74),(0,L*.453,deck+7.22),.16,cream,8,.1)
    for s in sides:
        wire((0,L*.453,deck+7.19),(s*3.71,L*.411,deck+1.6),ink,.024)
        # Slanted hawse pipes project just past the flaring upper strake.
        y=L*.428
        height=deck-.05
        i=next(i for i,a in enumerate(rows) if a[-1][1]>=y)
        def at(a):
            x1,_,z1=a[7]
            x2,_,z2=a[-1]
            return x1+(x2-x1)*height/z2
        a,b=rows[i-1],rows[i]
        x=at(a)+(at(b)-at(a))*(y-a[-1][1])/(b[-1][1]-a[-1][1])
        p=Vector((s*x,y,height))
        unit=Vector((s,.4,-.4)).normalized()
        rod(p-unit*.6,p+unit*.17,.68,gray,14)
        rod(p+unit*.17,p+unit*.21,.49,ink,14)
        rod(p+unit*.20,p+unit*.54,.27,rubber,10)
        rod(p+unit*.54+Vector((-.31*s,.81,0)),p+unit*.54-Vector((-.31*s,.81,0)),.17,rubber,8)

    panel([(-8.6,-48.5,5.44),(8.6,-48.5,5.44),(8.6,-48.5,6.1),(-8.6,-48.5,6.1)],hullpaint,kind='Hull')
    rail((-8.6,-48.5,6.1),(8.6,-48.5,6.1))
    legend(0,-48.54,2.83,1,name.upper(),1.09,cream,True)
    for h,c,t in [(4.96,cream,.18),(4.74,accent,.089)]:
        stripe(0,-48.531,h,0,1,17.08,t,c)
    for s in sides:
        for i in range(20):
            y=-28+i*2.55
            if abs(y)<8:continue
            rod((s*9.96,y,3.1),(s*10.047,y,3.1),.41,steel,10)
            rod((s*10.047,y,3.1),(s*10.074,y,3.1),.31,glaze[0],10)
        for y in [-27.12,19.6]:
            for j in range(15):
                stripe(s*(B+.05),y,.8+j*.16,s,0,.21 if j%2 else .39,.063,cream)
def mast(y,z,h,c,bridge=True):
    rod((0,y,z),(0,y,z+h),.22,c,8,.081)
    for ratio,span in [(.42,2.36),(.66,1.7),(.90,.95)]:
        u=z+ratio*h
        box(0,y,u,span*2,.21,.13,c)
        for s in sides:
            wire((0,y,u-.77),(span*s,y,u),c,.064)
            rod((span*s,y,u),(span*s,y,u+.32),.105,amber if ratio>.7 else white)
    if bridge:
        for s in sides:
            wire((s*1.45,y,z+h*.66),(s*1.45,y,z+h*.66+1.8),cream,.037)
            wire((s*2.22,y,z+h*.42),(s*2.22,y,z+h*.42+2.24),ink,.027)
            rod((s*1.52,y-1,z),(s*.07,y,z+.61*h),.17,c,6,.10)
            wire((s*3.8,y+1,z),(0,y,z+.78*h),ink,.027)
        box(0,y+.62,z+h*.57,.87,1.92,.18,c)
        box(0,y+1.14,z+h*.57+.32,3.07,.34,.45,white,.09)

def ring(x,y,z,s):
    # Life ring on the outboard railing.
    n=16
    for i in range(n):
        a,b=i*2*pi/n,(i+1)*2*pi/n
        def p(t):return (s*x,y+.389*sin(t),z+.389*cos(t))
        wire(p(a),p(b),cream if i%4==0 else orange,.105)
        if i%4==0:wire((s*(x-.14),p(a)[1],p(a)[2]),p(a),ink,.041)

def boat(x,y,z):
    points=[(-3.52,0),(-3.05,.77),(-2.31,1.11),(1.86,1.12),(2.78,.84),(3.61,0)]
    shape=[(x+a,y+b) for b,a in points]+[(x-a,y+b) for b,a in points[-2:0:-1]]
    rings=[[(x+(u-x)*k,y+(v-y)*k,z+h) for u,v in shape] for k,h in [(.59,.19),(1,.83),(1,1.11),(.76,1.62),(.5,1.66)]]
    for j,c in enumerate([orange,cream,orange,'bf5525']):
        connect(rings[j],rings[j+1],c,cap=False)
    panel(rings[0],orange,reverse=True)
    panel(rings[-1],orange)
    box(x,y,z+1.79,1.3,2.04,.66,orange,.28)
    for s in sides:
        stripe(x+s*.66,y,z+1.86,s,0,1.15,.26,glaze[1])
        box(x,y+1.75*s,z+1.59,.96,.63,.16,'f58e39',.12)
        box(x,y+1.75*s,z+1.69,.58,.34,.06,cream)
        # Twin safety strops and V-shaped padded chocks.
        p=y+s*1.68
        box(x,p,z+.21,2.43,.41,.37,ink)
        for side in sides:
            wire((x+.75*side,p,z+.16),(x+1.16*side,p,z+.81),rubber,.145)
            wire((x+1.16*side,p,z+.81),(x+1.16*side,p,z+1.07),cream,.058)
            wire((x+1.16*side,p,z+1.07),(x+.73*side,p,z+1.66),cream,.058)
        wire((x-.73,p,z+1.66),(x+.73,p,z+1.66),cream,.058)
        rod((x*.8,y+s*2.56,z+.04),(x*.8,y+s*2.56,z+2.89),.143,white)
        rod((x*.8,y+s*2.56,z+2.89),(x*1.1,y+s*2.56,z+3.26),.14,white)
        rod((x-.25,y+s*2.56,z+3.07),(x+.25,y+s*2.56,z+3.07),.21,ink,10)
        wire((x,y+s*2.56,z+2.88),(x,y+s*2.56,z+1.61),rubber,.061)


def stack(x,y,z,w,l,h,c):
    def shape(r):
        return footprint(x,y-.18*h*r,z+h*r,w*(1-r*.12),l*(1-r*.12),.39)
    for r,v,color in [(0,.64,c),(.64,.74,c),(.74,.84,cream),(.84,1,rubber)]:
        connect(shape(r),shape(v),color,cap=False)
    panel(shape(1),ink)
    for i in [-.17,.17]:
        rod((x+w*i,y-.18*h,z+h-.1),(x+w*i,y-.19*h,z+h+.74),w*.13,ink,10)
        rod((x+w*i,y-.19*h,z+h+.74),(x+w*i,y-.19*h,z+h+.78),w*.105,'0d1013',10)
    for s in sides:
        # Twin peaks on a deep green funnel. Keep the mark on the raked casing.
        def badge(p,t):
            return (x+s*(w*(1-.12*t)/2+.037),y-.18*h*t+p*l,z+h*t)
        for t,paint in [(.26,accent),(.39,white)]:
            for q in [-1,1]:
                panel([badge(.32*q,t),badge(0,t+.17),badge(0,t+.25),badge(.32*q,t+.08)],paint,reverse=q*s>0)
        for k in range(6):
            a=.041+.025*k
            panel([badge(-.26,a),badge(.26,a),badge(.26,a+.016),badge(-.26,a+.016)],ink,reverse=s<0)

def bake_ao():
    # Cosine-weighted contact shadows at the corners of every triangle.
    from mathutils.bvhtree import BVHTree
    verts,faces=[],[]
    for points,polys,_,_ in parts.values():
        base=len(verts)
        verts.extend(points)
        faces.extend([[i+base for i in f] for f in polys])
    tree=BVHTree.FromPolygons(verts,faces)
    rays=[]
    for j in range(16):
        r=sqrt((j+.5)/16)
        rays.append((r*cos(j*2.4),r*sin(j*2.4),sqrt(1-r*r)))
    for obj in bpy.context.scene.objects:
        if obj.name.endswith(('Rigging','Glass')):continue
        mesh=obj.data
        paint=mesh.color_attributes[0].data
        for p in mesh.polygons:
            n=p.normal.copy()
            u=n.orthogonal().normalized()
            v=n.cross(u)
            dirs=[u*a+v*b+n*c for a,b,c in rays]
            center=p.center
            for j in p.loop_indices:
                co=mesh.vertices[mesh.loops[j].vertex_index].co
                origin=co.lerp(center,.052)+n*.038
                shade=0
                for ray in dirs:
                    dist=tree.ray_cast(origin,ray,4.1)[3]
                    if dist is not None:shade+=(1-dist/4.1)
                color=paint[j].color
                paint[j].color=(*(component*(1-.71*shade/16) for component in color[:3]),1.)

def write():
    tile=0
    n=ceil(sqrt(sum(len(f) for _,f,_,_ in parts.values())))
    for key,(verts,faces,paint,soft) in parts.items():
        mesh=bpy.data.meshes.new(name+' '+key)
        mesh.from_pydata(list(verts),[],faces)
        mesh.polygons.foreach_set('use_smooth',soft)
        mesh.update()
        if mesh.validate() or any(poly.area<1e-9 for poly in mesh.polygons):
            raise ValueError('Invalid geometry in '+mesh.name)
        attr=mesh.color_attributes.new(name='Finish',type='FLOAT_COLOR',domain='CORNER')
        attr.data.foreach_set('color',[v for col in paint for v in col])
        uv=mesh.uv_layers.new(name='Plate')
        # Unshared UV plates, global across finishes for later detailing.
        for p in mesh.polygons:
            normal=p.normal
            u=normal.orthogonal().normalized()
            v=normal.cross(u)
            coords=[mesh.vertices[i].co for i in p.vertices]
            a=[u.dot(t) for t in coords]
            b=[v.dot(t) for t in coords]
            left,base=min(a),min(b)
            scale=.92/max(max(a)-left,max(b)-base,.001)
            for i,x,y in zip(p.loop_indices,a,b):
                uv.data[i].uv=((tile%n+.04+(x-left)*scale)/n,(tile//n+.04+(y-base)*scale)/n)
            tile+=1
        mat=bpy.data.materials.new(key)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Metallic'].default_value=.24 if key=='Glass' else .08
        shader.inputs['Roughness'].default_value=.24 if key=='Glass' else .62
        node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Finish'
        mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(mesh.name,mesh)
        bpy.context.collection.objects.link(obj)
        print(name,key,sum(len(f)-2 for f in faces),'triangles',sum(p.area<1e-9 for p in mesh.polygons),'degenerate faces')
    bake_ao()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_vertex_color='MATERIAL',export_animations=False)


name,L,B,D,deck,hullpaint,accent,walk='heimdal',97,10,4.85,5.1,'234b75','f2af44','426c66'
bpy.ops.wm.read_factory_settings(use_empty=True)
emitted=set()
parts=defaultdict(lambda: ({},[],[],[]))
rng=Random(1987)

def balcony(y,z,w,l):
    border=footprint(0,y,z,w-.17,l-.17,.89)
    box(0,y,z-.17,w,l,.3,cream,.92)
    box(0,y,z-.017,w-.14,l-.14,.08,walk,.84)
    landing={11.63:4.25,14.54:4.89,17.32:3.71}.get(z)
    for i,a in enumerate(border):
        if i==1 and landing:
            # Leave side openings for both ladder landings.
            left,right=border[0][0],a[0]
            for x,end in [(left,-landing-.74),(-landing+.74,landing-.74),(landing+.74,right)]:
                rail((x,a[1],z),(end,a[1],z),white,2.2)
        else:
            rail(border[i-1],a,white,2.2)

def cabins(a,b,z,width,height,pitch,level):
    length=b-a
    y=(a+b)/2
    box(0,y,z+height/2,width,length,height,'e4ddc7',.68)
    horizontal=level>0
    for s in sides:
        # Staggered suites, bronze division strips and recessed opening lights.
        for u,v,x0,y0,span in [(s,0,s*width/2,y,length),(0,-s,0,y+s*length/2,width)]:
            num=int((span-2.2)/pitch)
            delta=(span-2.2)/num
            def pane(d,h,w,t,colour,relief):
                stripe(x0+u*relief+v*d,y0-v*relief+u*d,z+h,u,v,w,t,colour)
            h=height*.54
            if horizontal:
                pane(0,h,span-1.58,1.46,'203848',.028)
                pane(0,h+.82,span-1.4,.083,steel,.039)
                pane(0,h-.82,span-1.4,.079,hullpaint,.039)
            else:
                pane(0,.49,span-1.4,.32,'327a87',.021)
            for j in range(num):
                d=(j-(num-1)/2)*delta
                lit=rng.random()<.085
                c=rng.choice(['d6ad6b','bc9d66','bb8751']) if lit else rng.choice(glaze)
                if j in (1,num-2) or (j%7==2 and u!=0):
                    pane(d,1.21,1.18,2.42,gray,.049)
                    pane(d,1.16,1,2.3,cream,.064)
                    pane(d,1.62,.57,.61,glaze[1],.071)
                    pane(d+.31,1.13,.21,.049,ink,.084)
                    pane(d,.45,.73,.19,steel,.08)
                    continue
                w=delta*(.85 if horizontal else .56)
                wh=1.14 if horizontal else .94
                pane(d,h,w+.14,wh+.14,'7d919a',.058)
                pane(d,h,w,wh,c,.074)
                pane(d,h+wh*.395,w,.16,'ebcb8d' if lit else '446575',.085)
                pane(d+.14,h,.062,wh,'b0b5ac' if horizontal else ink,.093)
                if not lit and j%4==0:
                    pane(d-w*.37,h,.14*w,wh,'758580',.089)
                if not horizontal:
                    pane(d,h-.61,w+.21,.077,gray,.046)
                    if u:
                        box(x0+u*.11,y0+u*d,z+h+.64,.21,w+.17,.084,white)
        if level>0:
            box(s*(width/2+.11),y,z+h+.87,.27,length-1.39,.14,cream)
        if level==0:
            # Former freight doors and rubbing guards.
            for d in [-23,14]:
                box(s*(width/2+.14),d,z+1.54,.11,3.48,3.01,gray)
                box(s*(width/2+.23),d,z+1.54,.11,3.24,2.76,hullpaint)
                for k in range(6):
                    stripe(s*(width/2+.32),d,z+.36+k*.46,s,0,3.22,.06,ink)
            for d in range(-32,27,5):
                box(s*(width/2+.14),d,z+.32,.4,3.23,.52,rubber,.14)
        else:
            for d in range(2,int(length)-1,4):
                box(s*(width/2+.58),a+d,z+1.45,.17,.19,2.9,white)
                wire((s*(width/2+.58),a+d,z+2.1),(s*(width/2+.58),a+d+.73,z+2.86),cream,.094)

def saloons():
    cabins(-36,29,deck,17.84,3.6,2.09,0)
    balcony(-3.5,8.7,18.4,66.1)
    cabins(-32,28,8.7,14.81,2.93,2.11,1)
    balcony(-2,11.63,17.82,61.56)
    cabins(-19.42,27.14,11.63,11.46,2.91,1.71,2)
    balcony(3.87,14.54,13.28,47.86)
    cabins(-5.71,25.1,14.54,9.03,2.78,1.67,3)
    balcony(9.78,17.32,11.83,32.72)
    for s in sides:
        # Framing around exposed companionways at open ends.
        for y in [-28,-12,3,18]:
            ring(9.33,y,9.32,s)
        for y in [-16,-5.8,6.77,18]:
            ring(9.04,y,12.27,s)
        for y in (-13,-4,5):
            x=7.39*s
            boat(x,y,11.64)
            for offset in [-2.66,2.66]:
                box(x,y+offset,11.87,2.21,.26,.47,gray,.08)
                wire((s*5.92,y+offset,13.51),(s*7.31,y+offset,14.74),white,.117)
        for y in [11,13.11,15.22]:
            box(s*7.46,y,11.86,2.14,1.27,.46,gray,.18)
            rod((s*6.67,y,12.67),(s*8.24,y,12.67),.62,cream,12)
            for u in [6.91,7.91]:
                rod((s*u,y,12.67),(s*(u+.12),y,12.67),.66,orange,12)
        for gy,z,x in [(-36.14,8.7,4.25),(-23.42,11.63,4.89),(-9.95,14.54,3.71)]:
            stairs(x*s,gy,z)
    # Ventilation house and sloping port funnel with parallel ivory stripes.
    box(-2.94,-25.28,13.21,7.21,8.73,3.17,cream,.51)
    for s in sides:
        for i in range(8):
            stripe(-2.94+3.63*s,-25.28,12.16+.265*i,s,0,6.87,.167,ink)
    stack(-2.94,-24.93,14.78,5.45,7.41,8.85,'216366')
    for i in range(5):
        box(4.01,-27.7+i*1.34,12.36,4.1,1.05,1.51,gray,.11)
        for k in range(3):
            box(4.01,-28.02+i*1.34+k*.31,13.19,4,.21,.21,steel)
    box(0,-13.61,15.16,6.66,6.47,1.19,steel,.38)
    for i in range(8):
        box(0,-16.19+i*.75,15.83,6.31,.41,.27,cream)
    for s in sides:
        for y in [-1.7,5,11.7]:
            x=2.51*s
            box(x,y,17.67,3.22,4.36,.71,gray,.27)
            box(x,y,18.07,3.04,4.11,.18,steel,.18)
            for dz in [-.99,.99]:
                rod((x,y+dz,18.13),(x,y+dz,18.31),.89,ink,12)
                for i in range(4):
                    a=i*pi/4
                    wire((x-.87*sin(a),y+dz-.87*cos(a),18.34),(x+.87*sin(a),y+dz+.87*cos(a),18.34),steel,.051)

def stairs(x,y,z):
    for s in sides:
        wire((x+s*.7,y,z),(x+s*.7,y+3.45,z+2.93),steel,.14)
        wire((x+s*.7,y,z+.97),(x+s*.7,y+3.45,z+3.9),white,.058)
        for step in [0,.5,1]:
            wire((x+s*.7,y+3.45*step,z+step*2.93),(x+s*.7,y+3.45*step,z+step*2.93+.96),white,.046)
    for j in range(14):
        box(x,y+.12+j*.246,z+.14+j*.209,1.44,.27,.094,gray)

def bridge():
    # Overhanging bridge wings, forward-inclined glass and solid rain visor.
    y=22.23
    for z,w,l,r,c in [(17.28,18.71,7.92,1.17,hullpaint),(17.49,18.31,7.62,1.02,cream),
                      (20.14,19.03,8.24,1.31,cream),(20.28,18.79,8,.99,green)]:
        box(0,y,z,w,l,.19,c,r)
    box(0,y,18.01,17.96,7.21,1.03,cream,1.09)
    low=footprint(0,y,18.5,17.96,7.21,1.09)
    high=footprint(0,y+.06,19.94,18.41,7.74,1.22)
    connect(low,high,glaze[1])
    for k,a in enumerate(low):
        n=max(1,round((Vector(a)-Vector(low[k-1])).length/1.53))
        for j in range(n):
            base=Vector(low[k-1]).lerp(Vector(a),j/n)
            top=Vector(high[k-1]).lerp(Vector(high[k]),j/n)
            wire(base,top,cream,.08)
        for t,c in [(.05,ink),(.84,'486575'),(.96,ink)]:
            wire(Vector(low[k-1]).lerp(Vector(high[k-1]),t),Vector(a).lerp(Vector(high[k]),t),c,.078)
    box(0,y,19.99,18.51,7.83,.19,white,1.18)
    for s in sides:
        for j in [0,1]:
            wire((s*5.59,y-2.3+j*4.14,14.54),(s*8.9,y-2.3+j*4.14,17.28),cream,.24)
        x=s*8.71
        box(x,y,20.55,1.16,2.21,.51,cream,.16)
        rod((x,y+.68,20.81),(x,y+.68,21.16),.22,'29975b' if s>0 else red,10)
        rod((x,y-.47,20.81),(x,y-.47,23.12),.067,ink,6)
        box(s*5.42,y-.14,20.65,2.57,3.47,.64,steel,.25)
        for i in range(4):
            box(s*5.42,y-1.27+i*.73,21.01,2.41,.44,.24,cream)
        wire((s*5.32,y-.78,20.94),(0,y,27.43),ink,.032)
    mast(y,20.32,9.39,cream)
    mast(-1.58,17.28,7.31,white,False)

def gangway():
    # Retracted transfer bridge secured parallel to the old loading ramp.
    x,y=6.42,-40.71
    rod((x,y,5.1),(x,y,8.23),1.62,hullpaint,14)
    rod((x,y,8.23),(x,y,8.97),1.83,ochre,14)
    rod((x,y,8.97),(x,y,10.73),1.43,yellow,14)
    box(x,y,10.91,3.31,4.21,.46,gray,.34)
    box(x,y,11.21,3.28,4.13,.18,walk,.33)
    box(x-1.11,y,12.49,1.65,2.67,2.31,yellow,.22)
    stripe(x-1.96,y,12.79,-1,0,2.04,.83,glaze[3])
    stripe(x-1.11,y-1.36,12.79,0,1,1.06,.83,glaze[2])
    x+=1.09
    # Stow cradles above the aft machinery deck.
    for p,z in [(-34.12,8.71),(-23.73,11.65)]:
        box(x,p,z+.27,2.18,.46,.54,ochre,.09)
        for s in sides:
            wire((x+.85*s,p,z+.39),(x+.86*s,p,12.52),yellow,.17)
        box(x,p,12.37,2.16,.44,.22,ochre)
    box(x,y+.52,11.91,2.19,2.61,1.36,ochre,.21)
    box(x,y+9.81,12.64,1.89,19.2,.17,gray)
    for s in sides:
        a=x+s*.93
        for z in [12.53,14.29]:
            box(a,y+9.81,z,.19,19.31,.19,accent)
        for i in range(14):
            p=y+.19+i*1.37
            z=12.57 if i%2 else 14.25
            wire((a,p,z),(a,p+1.37,26.82-z),yellow,.087)
            if i%2==0:wire((a,p,12.54),(a,p,14.29),ochre,.081)
        wire((a,y+19.4,12.54),(a,y+19.4,14.29),yellow,.103)
        rod((a,y+.11,11.77),(a,y+4.28,12.57),.16,ink,8)
    box(x,y+19.52,12.57,2.07,.44,.21,rubber)
    # Bollards, capstans and line drums on the stern.
    for s in sides:
        for i in range(4):
            x=s*(2.11+1.44*i)
            rod((x,-45.31,5.21),(x,-45.31,6.71),.38,rubber,10)
            rod((x,-45.31,6.65),(x,-45.31,6.91),.49,ink,10)
        for x in [-5.6,-1.91,1.96]:
            y=-40.91
            box(x,y,5.63,3.04,2.77,1.01,gray,.21)
            rod((x-1.17,y,6.51),(x+1.17,y,6.51),.96,cork,12)
            rod((x+1.17*s,y,6.51),(x+1.36*s,y,6.51),1.22,hullpaint,14)
            for i in range(6):
                u=x+s*(.1+i*.18)
                rod((u,y,6.51),(u+s*.084,y,6.51),.989,'997144',12)
    for s in sides:
        x=s*3.79
        for i in range(5):
            wire((x,-36.11,5.26+i*.65),(x,-36.11,5.91+i*.65),gray,.118)
        stripe(x,-36.11,6.93,0,1,2.21,1.71,gray)
        for j in range(6):
            stripe(x,-36.14,6.3+j*.23,0,1,2,.106,ink)

def foredeck():
    # Anchor leads, heavy rollers and paired mooring bitts.
    for s in sides:
        for y,x in [(31.65,6.32),(34.45,5.76),(40.38,3.64)]:
            box(s*x,y,deck+.46,1.4,1.94,.83,gray,.2)
            for t in sides:
                rod((s*x,y+.49*t,deck+.84),(s*x,y+.49*t,deck+1.77),.245,rubber,10)
                rod((s*x,y+.49*t,deck+1.74),(s*x,y+.49*t,deck+1.86),.34,ink,10)
        wire((s*1.59,38.24,deck+3.29),(s*2.57,40.6,deck+1.76),rubber,.115)
        wire((s*2.57,40.6,deck+1.76),(s*4.49,41.56,deck+1.27),rubber,.118)
        rod((s*4.46,41.58,deck+.48),(s*4.46,41.58,deck+1.26),.51,gray,12)
        rod((s*4.46,41.58,deck+1.26),(s*4.46,41.58,deck+1.32),.41,ink,12)
        # Caged hatch with ribbed cover.
        box(s*3.89,32.3,deck+.49,2.48,3.93,.88,hullpaint,.22)
        box(s*3.89,32.3,deck+.96,2.65,4.1,.21,gray,.21)
        for k in range(-3,4):
            box(s*3.89,32.3+.5*k,deck+1.12,2.36,.103,.13,steel)
        # Oblique aft fairleads and rope-guides.
        rod((s*6.68,-42,5.44),(s*6.68,-42,6.64),.38,gray,12)
        rod((s*6.68,-42,6.64),(s*6.68,-42,6.78),.56,rubber,12)
        u=-5.61 if s<0 else 1.96
        wire((u,-41,7.46),(s*6.68,-42,6.27),cork,.079)
        wire((s*6.68,-42,6.27),(s*6.31,-45.34,6.09),cork,.079)
        wire((s*6.31,-45.34,6.09),(s*8.21,-47.82,6.05),cork,.082)

hull()
foredeck()
saloons()
bridge()
gangway()
write()
