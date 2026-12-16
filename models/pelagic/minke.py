"""Common minke whale, Balaenoptera acutorostrata. Original summer North Atlantic study.
Run Blender 4.3 with --factory-startup --python-exit-code 1 -P models/pelagic/minke.py.
Uses the project's marine loft and axial skinning conventions. Coordinates are
fractions of overall length, from snout (0) to trailing edge of flukes (1).
"""
from math import acos, cos, sin, tau, pi, sqrt, exp, radians
from pathlib import Path
from functools import lru_cache
from bisect import bisect_right
from collections import defaultdict
import bpy
import bmesh
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / 'results/pelagic'
OUT.mkdir(parents=True, exist_ok=True)
L = 8.0
# Station, half-beam, dorsal edge, ventral edge. Flattened upper rostrum,
# generous chin, arched peduncle and narrowing lateral keel.
HIDE=[
    (0,.0025,.015,.011),(.002,.009,.017,.004),(.009,.014,.019,-.003),
    (.025,.020,.021,-.012),(.055,.028,.026,-.022),
    (.102,.041,.036,-.038),(.148,.051,.048,-.048),
    (.174,.055,.061,-.052),(.186,.057,.062,-.055),
    (.21,.061,.062,-.059),(.24,.065,.068,-.063),
    (.28,.069,.074,-.070),(.33,.073,.077,-.077),
    (.40,.077,.079,-.080),(.47,.075,.077,-.078),
    (.54,.070,.074,-.072),(.60,.062,.068,-.064),
    (.67,.047,.060,-.053),(.72,.036,.052,-.046),
    (.80,.023,.039,-.033),(.86,.015,.030,-.025),
    (.90,.013,.023,-.019),(.926,.017,.015,-.012),
    (.944,.018,.009,-.007),(.961,.005,.004,-.003),
    (.965,.001,.001,-.001)]
# Span-wise foils. Each section has leading edge, trailing edge and thickness.
DORSAL=[
    (.032,.635,.780,.009),(.046,.641,.753,.010),(.057,.652,.736,.009),
    (.062,.664,.718,.0075),(.069,.675,.710,.0062),
    (.077,.682,.709,.005),(.084,.69,.712,.004),
    (.09,.700,.716,.003),(.094,.711,.719,.0018),
    (.095,.716,.718,.0007)]
PEC=[
    (.046,.236,.302,.008,-.019),(.054,.242,.309,.01,-.023),
    (.064,.253,.313,.010,-.028),(.074,.263,.321,.0095,-.034),
    (.084,.276,.331,.009,-.041),(.095,.291,.345,.008,-.048),
    (.107,.311,.36,.0068,-.056),(.118,.331,.373,.005,-.064),
    (.127,.353,.383,.0037,-.071),(.135,.375,.392,.0021,-.078),
    (.139,.389,.395,.0013,-.082),(.14,.394,.396,.0006,-.083)]
TAIL=[
    (0,.91,.976,.009,.001),(.006,.91,.990,.010,.001),
    (.014,.91,.997,.010,.001),(.031,.911,1,.0098,.001),
    (.049,.914,.998,.009,.002),(.072,.922,.994,.008,.002),
    (.094,.935,.991,.006,.001),(.11,.947,.991,.005,-.001),
    (.126,.962,.993,.003,-.004),(.137,.978,.995,.002,-.006),
    (.144,.990,.996,.0012,-.008),(.146,.994,.996,.00045,-.009)]
def step(a,b,x):
    u=max(0,min(1,(x-a)/(b-a)))
    return u*u*(3-2*u)


def mix(a,b,u):
    return tuple(v+(w-v)*u for v,w in zip(a,b))


def tint(color,mult):
    return tuple(min(255,max(0,c*mult)) for c in color)


def spline(rows,i,u):
    a,b,c,d=rows[max(0,i-1)],rows[i],rows[i+1],rows[min(i+2,len(rows)-1)]
    return tuple(v*(1+2*u)*(1-u)**2+w*(3-2*u)*u*u+
                 .5*u*(1-u)*((w-p)*(1-u)-(q-v)*u) for p,v,w,q in zip(a,b,c,d))


@lru_cache(None)
def section(t):
    i=max(0,min(len(HIDE)-2,bisect_right([a[0] for a in HIDE],t)-1))
    u=(t-HIDE[i][0])/(HIDE[i+1][0]-HIDE[i][0])
    r,h,l=spline(HIDE,i,u)[1:]
    return r,(h+l)/2,(h-l)/2


def skin(t,z):
    r,m,d=section(t)
    return r*sqrt(max(0,1-((z-m)/d)**2))


def xyz(t,x,z):
    return x*L,(.5-t)*L,z*L


def linear(c):
    c=c/255
    return c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4


class Shell:
    def __init__(self):
        self.points=[]
        self.paint=[]
        self.faces=[]
        self.uv=[]
        self.parts=defaultdict(list)

    def loft(self,rows,region='body'):
        n,m=len(rows),len(rows[0])
        off=len(self.points)
        for row in rows:
            for t,x,z,c in row:
                self.parts[region].append(len(self.points))
                self.points.append(xyz(t,x,z))
                self.paint.append(tuple(linear(k) for k in c)+(1,))
        for i in range(n-1):
            for j in range(m):
                a=off+i*m+j
                b=off+i*m+(j+1)%m
                self.faces.append((a,a+m,b+m,b))
                self.uv.append(tuple((s/(n-1),u/m) for s,u in
                                     ((i,j),(i+1,j),(i+1,j+1),(i,j+1))))
        for i in (0,n-1):
            self.faces.append(tuple(range(off+i*m,off+(i+1)*m)))
            self.uv.append(tuple((.5+.49*cos(tau*j/m),.5+.49*sin(tau*j/m)) for j in range(m)))

    def create(self):
        mesh=bpy.data.meshes.new('Minke whale')
        mesh.from_pydata(self.points,[],self.faces)
        mesh.update()
        uv=mesh.uv_layers.new(name='Span and section')
        for poly,coords in zip(mesh.polygons,self.uv):
            for index,point in zip(poly.loop_indices,coords):
                uv.data[index].uv=point
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
        # Roll the root normals onto the back so the fin grows from the skin.
        normals=[v.normal.copy() for v in mesh.vertices]
        for index in self.parts['dorsal']:
            x,y,z=mesh.vertices[index].co/L
            t=.5-y
            r,m,d=section(t)
            surface=m+d*sqrt(max(0,1-(x/r)**2))
            def top(t):
                _,mid,depth=section(t)
                return mid+depth
            normal=Vector((x/r,(top(t+.001)-top(t-.001))/.002,1)).normalized()
            amount=step(surface+.015,surface-.003,z)
            normals[index]=normals[index].lerp(normal,amount).normalized()
        mesh.normals_split_custom_set_from_vertices(normals)
        attr=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
        mesh.color_attributes.active_color=attr
        for slot,col in zip(attr.data,self.paint):
            slot.color=col
        mat=bpy.data.materials.new('Minke • mottled skin')
        mat.use_nodes=True
        mat.use_backface_culling=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value=.30
        pigment=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        pigment.layer_name='Pigment'
        pigment.location=(-360,280)
        mat.node_tree.links.new(pigment.outputs['Color'],bsdf.inputs['Base Color'])
        mesh.materials.append(mat)
        obj=bpy.data.objects.new('Balaenoptera acutorostrata',mesh)
        bpy.context.collection.objects.link(obj)
        mesh.calc_loop_triangles()
        print('Minke',len(mesh.vertices),'vertices',len(mesh.loop_triangles),'triangles')
        return obj


ink=(17,23,29)
slate=(42,55,65)
belly=(227,226,210)
pearl=(156,170,174)


def coat(t,v,x):
    # Two upward swept grey fields over the shoulders, a dark oblique spur
    # above each pectoral and a second thin light chevron at the dorsal fin.
    n=sin(120*t+v*4+12*x)*.35+sin(83*t-v*13)*.35+sin(276*t+v*7+x*28)*.30
    h=v+.024*n
    base=mix((120,138,147),slate,step(-.65,.62,h))
    edge=-.48-.26*step(.20,.31,t)+.38*step(.3,.6,t)-.34*step(.6,.86,t)
    base=mix(base,belly,step(edge+.16,edge-.05,h)*step(.95,.8,t))
    band=.02+.61*step(.25,.44,t)-.25*step(.44,.66,t)
    field=step(.228,.29,t)*step(.61,.42,t)*step(.33,.045,abs(h-band))
    base=mix(base,pearl,.66*field)
    flank=-.27+.91*step(.43,.674,t)-.69*step(.674,.85,t)
    field=step(.38,.52,t)*step(.82,.64,t)*step(.30,.01,abs(h-flank))
    base=mix(base,(158,171,173),.49*field)
    cape=.03+.37*step(.182,.268,t)-.86*step(.278,.346,t)
    base=mix(base,(21,31,40),.66*step(.22,.04,abs(h-cape))*step(.39,.29,t))
    return tint(base,1+.07*n+.015*sin(711*t+138*x+41*h))


def body(s):
    rows=[]
    # A station at each profile measurement, plus interpolated rings. Put a
    # row on each mouth edge and four samples across each of 30 throat folds.
    stations=[spline(HIDE,i,j/3)[0] for i in range(len(HIDE)-1) for j in range(3)]
    stations.append(HIDE[-1][0])
    for t in stations:
        r,m,d=section(t)
        row=[]
        jaw=step(.219,.193,t)
        pleat=step(.013,.092,t)*step(.46,.34,t)
        lat=acos(.56*step(.186,.018,t)-.27+.105*step(.158,.203,t)-.48*step(.205,.338,t))
        seam=.055
        for k in range(172):
            j=min(k,172-k)
            sign=1 if k<=86 else -1
            if j<=22:
                a=(lat-seam)*j/22
            elif j<=26:
                a=lat+(j-24)*seam/2
            else:
                a=lat+seam+(pi-lat-seam)*(j-26)/60
            a+=(pi*j/86-a)*step(.33,.58,t)
            # The folds run to a tapered finish on the belly.
            fold=pleat*step(25,37,j)*(.5+.5*cos((j-26)*pi/2))**2
            v=cos(a)
            c=coat(t,v,sign*r*sin(a))
            if j>=25:
                c=mix(c,mix(belly,(202,208,201),.38*(1+sin(89*t+a*7))),jaw)
            if j==24:c=mix(c,ink,jaw)
            if j==23:c=mix(c,(78,87,96),jaw)
            if j==25:c=mix(c,(178,176,159),jaw)
            # An arched, ridged skull above the slender lower jaw.
            bridge=step(.045,.085,t)*step(.18,.14,t)*exp(-(j/2.1)**2)
            x=sign*sin(a)*(r*(1+jaw*(-.047*step(23,24,j)*step(25,24,j)+.022*step(24,27,j)*step(35,27,j)))-.00067*fold)
            z=m+d*v-.00072*fold*v+.0026*bridge
            # Horizontal blade of the fine leading rostrum.
            if j<24:
                z-=jaw*d*.069*(sin(a*2.15)**2)
            row.append((t,x,z,tint(c,1-.165*fold)))
        rows.append(row)
    s.loft(rows)


def blade(s,profile,side=0,region='dorsal'):
    rows=[]
    for j in range((len(profile)-1)*2+1):
        i=min(len(profile)-2,j//2)
        a,u,v,thick,*level=spline(profile,i,j/2-i)
        row=[]
        for k in range(24):
            q=tau*k/24
            f=(1-cos(q))/2
            t=u+(v-u)*f
            cross=thick*sin(q)*(1.37-.89*f)
            c=mix((31,43,55),(93,110,119),.26+.17*sin(q)+.27*f)
            if side:
                x,z=side*a,level[0]+cross
                c=mix(c,(199,205,193),step(.1,-.65,sin(q))*step(.93,.65,f)*step(.137,.12,a))
                if region=='pec':
                    band=a+.003*sin(q)-.006*f
                    c=mix(c,(247,247,233),step(.078,.083,band)*step(.112,.105,band))
                    z+=.005*(f-.5)
                else:
                    z+=.0019*sin(f*pi)
                    c=mix(c,(133,146,149),step(.82,1,f)*.38)
            else:
                x,z=cross,a
                _,mid,depth=section(t)
                c=mix(c,coat(t,1,0),step(mid+depth+.02,mid+depth-.003,z))
            row.append((t,x,z,c))
        rows.append(row)
    s.loft(rows,region)


def face(s):
    for side in [-1,1]:
        # Elliptical orbit and inset iris.
        rows=[]
        for radius,lift,c in [(1,-.003,slate),(.94,.001,(54,69,83)),
                              (.78,.002,ink),(.61,.0017,(111,94,78)),
                              (.5,.0024,(7,13,17)),(.24,.00275,(9,13,16))]:
            row=[]
            for i in range(22):
                a=tau*i/22
                t=.221+.0078*radius*cos(a)
                z=-.003+.0044*radius*sin(a)
                hue=(177,198,203) if i==7 and radius==.5 else c
                row.append((t,side*(skin(t,z)+lift),z,hue))
            rows.append(row)
        s.loft(rows)
        # The paired blowhole slits converge at the leading ends.
        rows=[]
        for radius,lift,c in [(1,-.002,slate),(.92,.001,slate),(.65,.002,(79,89,99)),
                              (.44,.0013,ink),(.29,.0008,(9,12,16))]:
            row=[]
            for i in range(24):
                q=tau*i/24
                t=.183+.012*radius*cos(q)
                x=side*(.005+.003*radius*sin(q)+.21*(t-.183))
                r,m,d=section(t)
                z=m+d*sqrt(1-(x/r)**2)+lift
                row.append((t,x,z,c))
            rows.append(row)
        s.loft(rows)

def animate(obj,parts):
    rig=bpy.data.armatures.new('Minke • cruise')
    arm=bpy.data.objects.new('Axial and paired fin skeleton',rig)
    bpy.context.collection.objects.link(arm)
    arm.show_in_front=True
    rig.display_type='STICK'
    bpy.context.view_layer.objects.active=arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    stations=[0,.24,.355,.47,.573,.671,.758,.823,.873,.92,1]
    centers=[(a+b)*.5 for a,b in zip(stations,stations[1:])]
    names=['Head','Chest','Torso','Lumbar A','Lumbar B','Lumbar C',
           'Stock A','Stock B','Stock C','Flukes','Port pectoral','Starboard pectoral']
    bones=[]
    for i,name in enumerate(names):
        b=rig.edit_bones.new(name)
        if i<len(centers):
            b.head=xyz(stations[i],0,0)
            b.tail=xyz(stations[i+1],0,0)
            if i:
                b.parent=bones[-1]
                b.use_connect=True
        else:
            x=.06*(2*i-21)
            b.head=xyz(.268,x,-.026)
            b.tail=xyz(.36,x,-.026)
            b.parent=bones[1]
        bones.append(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent=arm
    obj.modifiers.new('Swimming envelope','ARMATURE').object=arm
    groups=[obj.vertex_groups.new(name=name) for name in names]
    for region,indices in parts.items():
        for index in indices:
            p=obj.data.vertices[index].co
            t=.5-p.y/L
            fin=0
            if region=='pec':
                fin=step(.061,.100,abs(p.x/L))
                groups[10+int(p.x>0)].add([index],fin,'REPLACE')
            i=max(0,min(len(centers)-2,bisect_right(centers,t)-1))
            weight=max(0,min(1,(t-centers[i])/(centers[i+1]-centers[i])))
            if weight<1:groups[i].add([index],(1-weight)*(1-fin),'REPLACE')
            if weight>0:groups[i+1].add([index],weight*(1-fin),'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    period=90
    scene.frame_start=0
    scene.frame_end=period
    # Small head pitch, increasing curvature down the narrowing tail stock.
    amplitudes=[.25,.44,.86,1.68,3.17,4.51,6.2,7.7,8.2,18]
    for frame in range(period+1):
        phase=tau*frame/period
        for i,name in enumerate(names):
            b=arm.pose.bones[name]
            b.rotation_mode='XYZ'
            if i<len(centers):
                lag=centers[i]*pi*1.72+(1.43 if i==9 else 0)
                b.rotation_euler.x=radians(amplitudes[i])*sin(phase-lag)
                axis=0
            else:
                side=2*i-21
                axis=1
                b.rotation_euler.y=radians(4.2)*side*sin(phase-.74+side*.24)
            b.keyframe_insert(data_path='rotation_euler',index=axis,frame=frame)
    arm.animation_data.action.name='Minke whale • cruise'
    scene.frame_set(0)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    s=Shell()
    body(s)
    blade(s,DORSAL,region='dorsal')
    for sign in (-1,1):
        blade(s,PEC,sign,'pec')
        blade(s,TAIL,sign,'tail')
    face(s)
    obj=s.create()
    animate(obj,s.parts)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'minke.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/'minke.glb'),export_format='GLB',
        export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
        export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
        export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
        export_cameras=False,export_lights=False)


if __name__=='__main__':
    build()
