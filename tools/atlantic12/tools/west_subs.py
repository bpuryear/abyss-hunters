"""Three stylized 1980s surface silhouettes for the North Atlantic game.
blender -b -t 1 -P west_subs.py [-- losangeles sturgeon swiftsure preview]
"""
from pathlib import Path
import sys, math, random
from math import sin, cos, pi, sqrt
import bpy,bmesh
from mathutils import Vector
ROOT=Path(__file__).resolve().parent.parent
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
TAU=2*pi
def mult(col,m):
    return tuple(c*m for c in col)
def vert(x,y,z):
    V.append((x,y,z)); return len(V)-1
def face(indices,col,smooth=False):
    F.append(indices); C.append(col); S.append(smooth)
def join(a,b,col,smooth=False):
    for i in range(len(a)):
        face([a[i-1],a[i],b[i],b[i-1]], col(i) if callable(col) else col,smooth)
def loft(rings,col,smooth=True,cap=None):
    for a,b in zip(rings,rings[1:]): join(a,b,col,smooth)
    face(rings[0],cap or col)
    face(rings[-1],cap or col)
def circle(x,y,z,r,n=16,ry=None):
    return [vert(x+r*sin(i*TAU/n),y+(ry or r)*cos(i*TAU/n),z) for i in range(n)]
def disk(x,y,z,r,h,col,n=16,top=None,ry=None):
    loft([circle(x,y,z,r,n,ry),circle(x,y,z+h,r,n,ry)],col,True,top)
def block(x,y,z,w,l,h,col):
    loft([[vert(x+i*w/2,y+j*l/2,k) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [z,z+h]],col,False)
def curve(table,x):
    if x<=table[0][0]:return table[0][1]
    if x>=table[-1][0]:return table[-1][1]
    sec=[(b[1]-a[1])/(b[0]-a[0]) for a,b in zip(table,table[1:])]
    slope=[sec[0]]+[0 if a*b<=0 else 2*a*b/(a+b) for a,b in zip(sec,sec[1:])]+[sec[-1]]
    for i,((a,u),(b,v)) in enumerate(zip(table,table[1:])):
        if x<=b:
            t=(x-a)/(b-a)
            return u+(v-u)*t*t*(3-2*t)+(b-a)*t*(1-t)*(slope[i]*(1-t)-slope[i+1]*t)
def radius(y):return R*curve(prof,y/L)
def crown(y,x=0):return Z+sqrt(max(.01,radius(y)**2-x*x))
def hull():
    cuts={}
    def divided(ids,h):
        low=[];high=[]
        for i,b in enumerate(ids):
            a=ids[i-1]
            if (V[a][2]-h)*(V[b][2]-h)<0:
                key=(min(a,b),max(a,b),h)
                if key not in cuts:
                    f=(h-V[a][2])/(V[b][2]-V[a][2])
                    cuts[key]=vert(*(x+f*(y-x) for x,y in zip(V[a],V[b])))
                low.append(cuts[key]);high.append(cuts[key])
            if V[b][2]<=h:low.append(b)
            if V[b][2]>=h:high.append(b)
        return low,high
    n=60
    ts=sorted(set([p[0] for p in prof]+[round(i*.02,4) for i in range(-22,24)]+[.485,.494,.498,.4996,.50]))
    ts=[t for j,t in enumerate(ts) if j==0 or t-ts[j-1]>.003 or t>.49]
    prev=None
    for t in ts:
        y=t*L;r=radius(y)
        if t>.49:r=R*curve(prof,.49)*sqrt(max(.0002,(.50-t)/.01))
        ring=[vert(sin(i*TAU/n)*r,y,Z+cos(i*TAU/n)*r) for i in range(n)]
        if prev:
            aging=random.uniform(.965,1.035)
            for i in range(n):
                ids=[prev[i-1],prev[i],ring[i],ring[i-1]]
                c=black if t>.413 else outer
                if abs(t-.42)<.001:c=mult(c,.83)
                m=aging*random.uniform(.97,1.03)
                for h,color in [(-.63,mult(oxide,.92 if t>.413 else 1) if not UK else (.083,.115,.129)),(-.39,boot),(.095,mult(boot,.89)),(.22,mult(boot,.77))]:
                    lo,ids=divided(ids,h)
                    if len(lo)>2:face(lo,mult(color,m),True)
                    if len(ids)<3:break
                if len(ids)>2:face(ids,mult(c,m),True)
        else:face(ring,black)
        prev=ring
    face(ring,black if UK else oxide)
def markings():
    chalk=(.68,.70,.67)
    for side in [-1,1]:
        for t in [-.24,.341]:
            for i in range(11):
                y=t*L
                z=-.6+i*.18
                half=.14 if i%5==0 else .062
                def mark(dy,dz):
                    x=sqrt(radius(y+dy)**2-(z+dz-Z)**2)
                    return vert(side*(x+.021),y+dy,z+dz)
                face([mark(-half,0),mark(half,0),mark(half,.051),mark(-half,.051)],chalk)
        # Shoulder scuppers, broken safety stripe around the foredeck
        for t in [-.166,-.152,-.138,-.124,-.066,-.052,-.038,.201,.215,.229,.243,.257,.271]:
            y=t*L
            face([vert(side*x,y+d,crown(y+d,x)+.02) for x,d in [(2.3,-.42),(2.3,.42),(2.47,.42),(2.47,-.42)]],black)
        for i in range(10):
            a=i*.147
            def arc(b,r):
                x=side*r*cos(b);y=L*.386+r*sin(b)
                return vert(x,y,crown(y,x)+.046)
            face([arc(a,2.16),arc(a+.089,2.16),arc(a+.089,2.25),arc(a,2.25)],chalk)
def casing():
    start,stop=(-.285,.391) if not UK else (-.345,.413)
    def wid(t):
        return (1.22 if ST else 1)*curve([(start,.09),(start+.06,1.06),(-.1,1.43),(.17,1.58),(.31,1.39),(stop-.027,.91),(stop,.08)],t)
    def ring(t):
        y=t*L;w=wid(t);z=crown(y)
        return [vert(w*a,y,z+b) for a,b in [(-1.29,-.54),(-1,-.05),(-.79,.135),(-.39,.14),(.39,.14),(.79,.135),(1,-.05),(1.29,-.54)]]
    a=ring(start);face(a,black)
    for i in range(1,42):
        b=ring(start+(stop-start)*i/41)
        join(a,b,lambda j:mult([black,outer,edge,deck,walk,deck,edge,outer][j],random.uniform(.94,1.06)))
        a=b
    face(a,black)
    for s in (-1,1):
        for t in [-.151,-.132,-.113,.27,.29,.31,.33]:
            y=t*L;w=wid(t);z=crown(y)
            block(s*.605*w,y,z+.132,.275,.58,.012,black)
            for j in (-1,0,1):block(s*.605*w,y+j*.148,z+.143,.26,.028,.013,edge)
        for t in (-.21,-.035,.252,.356):
            y=L*t;w=wid(t);z=crown(y)
            disk(s*w*.56,y,z+.127,.146,.04,edge,10,black)
            block(s*w*.56,y,z+.153,.094,.24,.044,edge)
    for t in (-.188,.007,.229,.368):
        y=t*L;z=crown(y)+.12;r=.48 if t!=.368 else .31
        disk(0,y,z-.035,r*1.24,.086,black,24,edge)
        disk(0,y,z+.05,r,.061,black,24,deck)
        disk(0,y,z+.106,r*.68,.014,outer,16,outer)
        block(0,y-r,z+.09,r*.8,.11,.066,edge)
        block(0,y,z+.122,r*.68,.059,.029,edge)
    if ST:
        # Wider turtleback with flanking runners and access plates.
        for sign in (-1,1):
            for a,b in [(-.192,-.082),(-.059,.031),(.193,.279),(.286,.344)]:
                last=None
                for k in range(10):
                    t=a+(b-a)*k/9; y=t*L; x=sign*wid(t)*.735
                    row=[vert(x+dx,y,crown(y)+h) for dx,h in [(-.055,.091),(-.041,.213),(.041,.213),(.055,.091)]]
                    if last:join(last,row,edge)
                    else:face(row,outer)
                    last=row
                face(row,outer)
        for t in [-.082,.272,.308]:
            y=t*L;z=crown(y)+.134
            block(0,y,z,1.19,1.61,.041,black)
            for j in range(6):
                block(0,y-.64+j*.255,z+.036,1.11,.222,.028,deck if j%2 else outer)
        for t in [-.188,.229]:
            y=t*L;z=crown(y)+.169
            for i in range(12):
                a=i*TAU/12
                face([vert(r*sin(b),y+r*cos(b),z) for r,b in [(.658,a),(.658,a+.29),(.737,a+.29),(.737,a)]],(.63,.58,.46))
        # Coaming below the stepped after edge of the sail.
        rows=[sailring(Z+R+h,w,l,Y-4.96) for h,w,l in [(0,.86,5.96),(.54,.733,5.53),(.77,.651,4.93),(.89,.54,4.16)]]
        loft(rows,outer,True,deck)
        disk(0,Y-6.14,Z+R+.88,.376,.078,edge,16,black)
def plane(y,z,span,chord,sweep,base,vertical=False,down=False):
    for s in (-1,1):
        if down and s>0:continue
        rings=[]
        for f,k in [(0,1),(.20,.99),(.87,.68),(.978,.58),(1,.46)]:
            row=[]
            for i in range(16):
                a=i*TAU/16
                d=(base+(span-base)*f)*s
                h=chord*.073*sin(a)*(1+.44*cos(a))*k*(.75 if f==1 else 1)
                Y=y+chord*.5*k*cos(a)-sweep*f
                row.append(vert(h,Y,z+d) if vertical else vert(d,Y,z+h))
            rings.append(row)
        loft(rings,outer,True,edge)
def sailring(z,w,l,y):
    # Rounded leading lip, straight flanks, tapered trailing edge.
    return [vert(w*s*x,y+l*t,z) for s in (1,-1) for x,t in (outline if s==1 else reversed(outline))]
outline=[(.25,.5),(.6,.485),(.86,.452),(.98,.407),(1,.343),(1,.19),(.99,-.12),(.93,-.253),(.73,-.384),(.46,-.467),(.19,-.5)]
def sail():
    base=Z+R;top=base+H
    rows=[(-.125,1.39,1.13),(.035,1.24,1.08),(.09,1.08,1.03),(.17,1,1),(.67,.995,.986),(.91,.98,.978),(.966,.97,.971),(.993,.879,.953),(1,.759,.91)]
    for j,(f,w,l) in enumerate(rows):
        b=sailring(base+H*f,W*w,D*l,Y+.18*(1-f))
        if j:join(a,b,[outer,outer,outer,outer,outer,outer,outer,edge,deck][j],True)
        else:face(b,black)
        a=b
    face(a,deck)
    if not UK:plane(Y+D*.167,base+H*(.57 if ST else .53),6.27 if ST else 6.9,2.39,.54,W*.81)
    else:plane(.316*L,Z+2.3,7.05,2.29,.69,2.24)
    if ST:
        # Stowed orange lifebuoys and saddle brackets, both sides.
        for side in [-1,1]:
            yy=Y-D*.15;zz=top-1.36
            block(side*W,yy,zz-.406,.139,.795,.82,black)
            rows=[]
            for i in range(24):
                a=i*TAU/24
                rows.append([vert(side*(W+.089+.076*cos(b)),yy+(.334+.076*sin(b))*sin(a),zz+(.334+.076*sin(b))*cos(a)) for b in [j*TAU/6 for j in range(6)]])
            for i in range(24):join(rows[i-1],rows[i],(.721,.70,.621) if i%6==0 else (.711,.281,.123),True)
    for s in (-1,1):
        for i in range(5 if UK else 3):
            block(s*W*.994,Y+D*(.07+i*.046),top-.758,.037,.33,.23,black)
        block(s*W,Y-D*.084,top-.93,.093,.35,.147,green if s>0 else red)
        for j in range(6):
            block(s*W,Y+.02*D,base+H*.2+j*.25,.046,.256,.042,edge)
        for j in range(4):
            block(s*W*.998,Y-D*(.04+j*.035),base+1.05,.042,.213,.17,black)
    # Bridge opening and raised lip.
    y=Y+D*.309
    disk(0,y,top-.01,.636,.168,edge,20,black,.88)
    disk(0,y,top+.151,.535,.012,black,20,black,.76)
    for s in (-1,1):
        block(s*.301,y+.57,top+.148,.365,.082,.228,outer)
        block(s*.301,y+.58,top+.322,.368,.084,.061,edge)
    for i,(x,t,h,r) in enumerate([(-.285,.152,1.2,.16),(.25,.057,3.12,.138),(-.228,-.04,.355,.192),(.228,-.128,1.74,.205),(-.085,-.237,2.37,.169),(0,-.325,.285,.182)]):
        if UK:h*=(.6 if i==1 else 1.25);x*=-1
        if ST:h*=(1.58 if i==0 else .81)
        y=Y+D*t
        disk(x,y,top-.013,r*1.49,.142,black,12,edge)
        disk(x,y,top+.109,r,h,outer,12)
        if h>.4:
            disk(x,y,top+h*.45,r*1.019,h*.49,steel,12)
            disk(x,y,top+h*.64,r*1.036,.118,black,12)
            disk(x,y,top+h*.92,r*1.067,.32,black,12,edge)
            if i==1:block(x,y+.074,top+h+.017,.25,.32,.146,edge)
def stern():
    y=-L*(.394 if UK else .39)
    plane(y,Z,6.93 if not UK else 6.39,4.36,1.34,1.12)
    plane(y+.31,Z,6.24 if UK else 6.72,4.58,1.86,1.13,True)
    def ring(y,r,n=28):
        return [vert(r*sin(i*TAU/n),y,Z+r*cos(i*TAU/n)) for i in range(n)]
    aft=-.5*L
    loft([ring(aft+y,r) for y,r in [(0,.07),(.19,.389),(.66,.632),(1.34,.632),(2.64,.54),(4.16,.575)]],black if UK else brass)
    if UK:
        for sign in [-1,1]:
            block(sign*1.51,aft+2.12,Z-.058,2.16,.53,.117,outer)
            block(0,aft+2.12,Z+sign*1.51-1.08,.117,.53,2.16,outer)
        rings=[ring(aft+y,r,36) for y,r in [(.127,2.35),(.127,2.499),(1.9,2.638),(2.913,2.707),(2.95,2.57),(.45,2.34)]]
        for i in range(6):join(rings[i-1],rings[i],outer if i in (2,3) else black,True)
    for i in range(7):
        rows=[]
        for r,a,w in [(.523,0,.221),(1.35,.17,.387),(2.032,.393,.286),(2.29 if UK else 2.867,.773,.157),(2.32 if UK else 2.905,.842,.042)]:
            row=[]
            for j in range(8):
                b=j*TAU/8;t=i*TAU/7+a+w*cos(b)
                row.append(vert(r*sin(t),aft+1.13+.36*cos(b)+.063*sin(b),Z+r*cos(t)))
            rows.append(row)
        loft(rows,black if UK else brass)
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    hull();markings();casing();sail();stern()
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(V,[],F);mesh.update()
    paint=mesh.color_attributes.new(name="Paint",type="BYTE_COLOR",domain="CORNER")
    uv=mesh.uv_layers.new(name='Surface')
    for p,c,s in zip(mesh.polygons,C,S):
        p.use_smooth=s
        axis=max(range(3),key=lambda i:abs(p.normal[i]))
        for i in p.loop_indices:
            x,y,z=V[mesh.loops[i].vertex_index]
            paint.data[i].color_srgb=(*c,1)
            uv.data[i].uv=((x/16+.5) if axis==1 else (y/L+.5), (x/16+.5) if axis==2 else (z/26+.5))
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    for f in bm.faces:
        if all(e.is_boundary for e in f.edges):
            ctr=f.calc_center_median()
            if f.normal.dot(Vector((ctr.x,0,ctr.z-Z)))<0:f.normal_flip()
    bm.to_mesh(mesh);bm.free();mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mat=bpy.data.materials.new("Weathered naval paint");mat.use_nodes=True;mat.use_backface_culling=True
    nt=mat.node_tree;vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Paint';vc.location=(-470,240)
    bs=nt.nodes.get('Principled BSDF');nt.links.new(vc.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.568
    mesh.materials.append(mat)
    bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    bpy.context.preferences.filepaths.save_version=0
    (ROOT/'models').mkdir(exist_ok=True)
    dest=ROOT/'models'/name
    print(name,'TRIS',len(mesh.loop_triangles),flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dest)+'.blend',compress=True)
    bpy.ops.export_scene.gltf(filepath=str(dest)+'.glb',export_format='GLB',export_vertex_color='ACTIVE',export_yup=True)
    if 'preview' in ARGS:preview()
def preview():
    sc=bpy.context.scene
    sc.world=bpy.data.worlds.new('Overcast');sc.world.color=(.615,.723,.842)
    sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
    sc.view_settings.view_transform='Standard'
    for loc,pow in [((46,28,71),2.6),((-45,0,25),1.9)]:
        bpy.ops.object.light_add(type='SUN',location=loc)
        sun=bpy.context.object;sun.data.energy=pow;sun.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(125,87,87))
    cam=sc.camera=bpy.context.object
    cam.data.type='ORTHO';cam.data.ortho_scale=L*1.08
    cam.rotation_euler=(Vector((0,0,-1))-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x=1280;sc.render.resolution_y=482
    sc.render.filepath=str(ROOT/'models'/(name+'-west.png'))
    bpy.ops.render.render(write_still=True)
black=(.067,.087,.108);edge=(.274,.314,.329);boot=(.22,.27,.26);deck=(.177,.207,.227);walk=(.113,.133,.153)
steel=(.43,.48,.49);brass=(.568,.427,.247);green=(.157,.58,.462);red=(.72,.187,.112)
for idx,name in enumerate(['losangeles','sturgeon','swiftsure']):
    if ARGS and name not in ARGS and ARGS!=['preview']:continue
    V=[];F=[];C=[];S=[]
    random.seed(1983)
    UK=idx==2;ST=idx==1
    L,R,H,W,D,Y=[(109.7,5.03,5.63,1.121,11.21,13.1),(89.1,4.84,6.21,1.186,11.71,9.51),(82.9,4.91,5.58,1.31,12.62,8.26)][idx]
    if UK:edge=(.357,.424,.451);deck=(.233,.271,.298)
    Z=2.13-R
    outer=[(.149,.177,.201),(.174,.194,.204),(.165,.218,.241)][idx]
    oxide=(.354,.161,.141) if ST else (.299,.147,.135)
    prof=[(-.5+2.59/L,.113),(-.45,.192),(-.408,.379),(-.349,.654),(-.265,.912),(-.18,.995),(-.138,1),(.311,1),(.393,.954),(.436,.844),(.471,.642),(.49,.399)]
    if ST:prof=[(-.5+2.59/L,.113),(-.444,.193),(-.391,.409),(-.289,.786),(-.178,.975),(-.095,1),(.211,1),(.322,.967),(.409,.867),(.458,.698),(.49,.362)]
    if UK:prof=[(-.5+2.59/L,.126),(-.442,.333),(-.413,.481),(-.34,.731),(-.185,.967),(-.105,1),(.217,1),(.323,.966),(.415,.839),(.461,.652),(.49,.359)]
    build()
