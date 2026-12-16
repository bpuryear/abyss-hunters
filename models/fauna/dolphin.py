"""White-beaked dolphin · Lagenorhynchus albirostris
Blender 4.3. Run in background with --factory-startup. The section builder
uses the station and colour conventions from models/atlantic/wildlife.py.
A station runs from 0 at the short rostrum to 1 at the fluke tips.
"""
from math import cos, sin, tau, pi, sqrt, exp, radians
from pathlib import Path
from functools import lru_cache
from bisect import bisect_right
from collections import defaultdict

import bpy
import bmesh
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / 'results/fauna'
OUT.mkdir(parents=True, exist_ok=True)
L = 2.65
# Station, half breadth, dorsal and ventral margins. The forehead rises sharply
# from the short beak. The tail stock deepens relative to its narrow width.
HIDE = [
    (0,.002,-.020,-.024),(.002,.010,-.016,-.028),(.008,.017,-.013,-.033),
    (.019,.021,-.011,-.036),(.032,.024,-.009,-.038),(.04,.026,-.006,-.040),
    (.045,.028,.003,-.041),(.052,.034,.017,-.043),(.066,.043,.037,-.047),
    (.087,.053,.05,-.051),(.116,.060,.058,-.056),(.145,.064,.065,-.059),
    (.185,.071,.076,-.065),(.24,.077,.084,-.074),(.302,.081,.09,-.080),
    (.371,.082,.092,-.081),(.449,.078,.089,-.077),(.512,.071,.083,-.073),
    (.613,.056,.071,-.064),(.70,.041,.057,-.051),(.774,.028,.044,-.039),
    (.839,.019,.035,-.031),(.879,.016,.028,-.025),(.907,.016,.023,-.020),
    (.931,.022,.014,-.014),(.944,.024,.010,-.009),(.955,.012,.004,-.005),
    (.960,.001,.001,-.002)]
DORSAL=[
    (.066,.36,.606,.011),(.081,.374,.596,.013),(.09,.392,.559,.012),
    (.1,.407,.531,.011),(.118,.424,.519,.009),(.139,.444,.517,.0075),
    (.157,.464,.520,.006),(.171,.484,.527,.005),(.183,.505,.539,.0037),
    (.191,.526,.551,.0026),(.194,.540,.556,.002),(.195,.549,.555,.001)]
PEC=[
    (.048,.193,.292,.011,-.034),(.058,.204,.305,.013,-.04),
    (.071,.209,.308,.013,-.052),(.087,.221,.322,.013,-.063),
    (.103,.240,.338,.011,-.074),(.12,.264,.358,.009,-.086),
    (.136,.299,.379,.007,-.098),(.148,.333,.394,.005,-.107),
    (.155,.359,.407,.004,-.113),(.159,.377,.413,.003,-.116),
    (.16,.389,.409,.0019,-.118),(.16,.396,.402,.0007,-.119)]
TAIL=[
    (0,.913,.965,.010,-.001),(.01,.91,.986,.012,-.001),(.025,.91,.997,.012,0),
    (.045,.912,1,.011,.001),(.068,.916,.999,.009,.002),(.09,.922,.995,.007,.002),
    (.114,.931,.992,.006,.001),(.128,.939,.991,.005,-.001),
    (.144,.949,.993,.0042,-.005),(.155,.961,.995,.0028,-.009),
    (.164,.973,.996,.002,-.014),(.168,.984,.995,.001,-.016),
    (.169,.988,.992,.0005,-.017)]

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
        mesh=bpy.data.meshes.new('White-beaked dolphin')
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
        mat=bpy.data.materials.new('Dolphin • mottled skin')
        mat.use_nodes=True
        mat.use_backface_culling=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value=.30
        pigment=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        pigment.layer_name='Pigment'
        pigment.location=(-360,280)
        mat.node_tree.links.new(pigment.outputs['Color'],bsdf.inputs['Base Color'])
        mesh.materials.append(mat)
        obj=bpy.data.objects.new('Lagenorhynchus albirostris',mesh)
        bpy.context.collection.objects.link(obj)
        mesh.calc_loop_triangles()
        print('Dolphin',len(mesh.vertices),'vertices',len(mesh.loop_triangles),'triangles')
        return obj


slate=(36,48,61)
silver=(166,180,184)
white=(235,235,220)
ink=(13,18,26)

def pigment(t,a,x):
    # Piecewise fields in angular latitude for narrow, swept shoulder streaks,
    # a high pale saddle over the tail base and darker intervening chevrons.
    v=cos(a)
    n=.46*sin(119*t+5*a)+.29*sin(63*t-11*a)+.25*sin(240*t+7*a)
    mottled=1+.046*n+.014*sin(611*x+220*t)
    z=v+.017*n
    c=mix((114,130,138),slate,step(-.7,.62,z))
    belly=-.48-.28*step(.08,.195,t)+.13*step(.3,.48,t)-.32*step(.66,.86,t)
    c=mix(c,white,step(belly+.07,belly-.06,z)*step(.904,.76,t))
    band=.12+.31*step(.25,.405,t)+.02*sin(t*27)
    width=.23*step(.116,.226,t)*step(.466,.32,t)
    c=mix(c,(176,187,186),step(width+.11,width-.1,abs(z-band))*step(.093,.21,t)*step(.46,.4,t))
    tail=.38+.18*step(.52,.65,t)-.72*step(.655,.9,t)
    w=.36*step(.419,.581,t)*step(.947,.758,t)
    c=mix(c,silver,step(w+.09,w-.09,abs(z-tail))*step(.41,.52,t)*step(.928,.86,t))
    saddle=step(.529,.609,t)*step(.783,.679,t)
    c=mix(c,(184,191,184),saddle*step(.59,.87,z))
    flank=-.52+.77*step(.47,.8,t)
    c=mix(c,(218,223,211),step(.22,.075,abs(z-flank))*step(.416,.578,t)*step(.846,.61,t))
    # Charcoal eye stripe and dark sweep to the pectoral root.
    mask=exp(-((z+.12+.43*step(.147,.225,t))/.18)**2)
    c=mix(c,ink,.79*mask*step(.074,.122,t)*step(.308,.228,t))
    c=mix(c,white,.92*step(.039+.041*step(.18,-.72,z),.023,t))
    c=mix(c,slate,step(.84,.931,t))
    return tint(c,mottled)


def body(s):
    grid=[]
    for j in range(94):
        t=HIDE[-1][0]*.5*(1-cos(pi*j/93))
        r,m,d=section(t)
        row=[]
        for i in range(56):
            a=tau*i/56
            x=r*sin(a)
            z=m+d*cos(a)
            row.append((t,x,z,pigment(t,a,x)))
        grid.append(row)
    s.loft(grid)


def blade(s,profile,side=0,region='body'):
    rows=[]
    for j in range((len(profile)-1)*2+1):
        i=min(len(profile)-2,j//2)
        a,u,v,thick,*level=spline(profile,i,j/2-i)
        row=[]
        for k in range(18):
            q=tau*k/18
            f=(1-cos(q))/2
            t=u+(v-u)*f
            cross=thick*sin(q)*(1.36-.91*f)
            if side:
                x,z=side*a,level[0]+cross
            else:
                x,z=cross,a
            c=mix((27,39,54),(81,97,108),.25+.25*sin(q)+.23*f)
            if region=='tail':
                c=mix(c,(183,190,183),step(.0,-.55,sin(q))*step(.17,.104,a))
            elif not side:
                c=mix(c,(112,128,137),step(.78,1,f)*.28)
                _,mid,depth=section(t)
                c=mix(c,pigment(t,0,0),step(mid+depth+.020,mid+depth-.003,z))
            row.append((t,x,z,c))
        rows.append(row)
    s.loft(rows,region)


def face(s):
    # Curved seam running on the outside of the beak and into the cheek.
    # Sample more densely near the tip, where the tube turns across the nose.
    grid=[]
    for sign in (-1,1):
        for j in (range(44,-1,-1) if sign<0 else range(45)):
            f=(j/44)**1.7
            t=.1126*f
            z=-.0217-.0049*sin(pi*f)+.011*step(.57,1,f)
            radius=.00135*(1-.68*step(.76,1,f))
            row=[]
            for k in range(8):
                a=tau*k/8
                h=z+radius*sin(a)
                slope=(skin(t+.0002,h)-skin(max(0,t-.0002),h))/(t+.0002-max(0,t-.0002))
                offset=radius*(.15+.93*cos(a))/sqrt(1+slope*slope)
                x=skin(t,h)+offset
                row.append((t-slope*offset*.76,sign*x,h,ink))
            grid.append(row)
    s.loft(grid)
    for sign in (-1,1):
        # Convex cornea, outlined lid, warm iris and two highlights.
        eye=[]
        for scale,lift,c in [(1,-.002,slate),(.995,.0005,slate),(.905,.0014,(80,87,88)),
                             (.8,.00145,ink),(.69,.002,(81,61,44)),(.51,.00247,(5,10,17)),
                             (.28,.00288,(8,13,18)),(.09,.003,(7,12,17))]:
            row=[]
            for j in range(20):
                a=tau*j/20
                t=.136+.0115*scale*cos(a)
                z=-.009+.0076*scale*sin(a)
                x=skin(t,z)+lift*.73
                paint=c
                if scale==.51 and j in (6,7):paint=(232,240,248)
                if scale==.28 and j==5:paint=(95,130,154)
                row.append((t,sign*x,z,paint))
            eye.append(row)
        s.loft(eye)
    rows=[]
    for radius,lift,c in [(1,-.0019,slate),(.99,.001,(64,79,89)),(.8,.0015,slate),
                          (.67,.00128,ink),(.21,.00112,(6,8,12))]:
        row=[]
        for j in range(24):
            a=tau*j/24
            x=.012*radius*sin(a)
            t=.156+.004*radius*cos(a)+.003*(x/.012)**2
            r,m,d=section(t)
            z=m+d*sqrt(1-(x/r)**2)+lift*.52
            row.append((t,x,z,c))
        rows.append(row)
    s.loft(rows)


def animate(obj,parts):
    rig=bpy.data.armatures.new('Dolphin • cruise')
    arm=bpy.data.objects.new('Axial and paired fin skeleton',rig)
    bpy.context.collection.objects.link(arm)
    arm.show_in_front=True
    rig.display_type='STICK'
    bpy.context.view_layer.objects.active=arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    stations=[0,.21,.355,.47,.573,.671,.758,.823,.873,.92,1]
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
            b.head=xyz(.202,x,-.042)
            b.tail=xyz(.32,x,-.042)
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
                fin=step(.054,.101,abs(p.x/L))
                groups[10+int(p.x>0)].add([index],fin,'REPLACE')
            i=max(0,min(len(centers)-2,bisect_right(centers,t)-1))
            weight=max(0,min(1,(t-centers[i])/(centers[i+1]-centers[i])))
            if weight<1:groups[i].add([index],(1-weight)*(1-fin),'REPLACE')
            if weight>0:groups[i+1].add([index],weight*(1-fin),'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    period=39
    scene.frame_start=0
    scene.frame_end=period
    # Small head pitch, increasing curvature down the narrowing tail stock.
    amplitudes=[.58,.70,1.06,1.85,3.35,4.45,6.9,8.1,8.6,19]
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
    arm.animation_data.action.name='White-beaked dolphin • cruise'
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
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'dolphin.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/'dolphin.glb'),export_format='GLB',
        export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
        export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
        export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
        export_cameras=False,export_lights=False)


if __name__=='__main__':
    build()
