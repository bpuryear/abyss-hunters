"""Valen 07, fictional 1987 offshore weather station. Metres. Z = 0 sea.
Run blender -t 2 -b --factory-startup -P models/industry/valen.py
"""
from pathlib import Path
from collections import defaultdict
from random import Random
from math import pi, sin, cos, tau, sqrt
import sys
import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'results' / 'industry'
OUT.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(ROOT/'models'/'atlantic'))
from offshore import (part,face,rod,post,ring,turned,rail,line,box,hoop,connect,
                      ladder,buffers,mesh_object,GLASS,SALT,WHITE,STEEL,DARK,
                      OXIDE,INK,BLACK,ORANGE,DECK,RED,tint)
rng=Random(87)
GOLD,SUN,RUST,CANARY='efaa14','ffce48','984621','f9bf22'
paint='e5910e'
pivot=V((2.48,0,15.62))
spin='Cup rotor'

def polar(r,a,z):
    return r*cos(a),r*sin(a),z

def rb(r,a,h,w,d,t,c):
    box(polar(r,a,h),(d,w,t),c,a)

def collar(z,r,thick,c,n=40):
    hoop((0,0,z),(0,0,1),r,thick,c,n,4)

def body():
    part('Mooring and trim')
    post(0,0,-22,-20.9,.087,'554139')
    for i in range(5):
        hoop((0,0,-20.94+i*.265),(i%2,1-i%2,0),.18,.057,'754333',12,4)
    turned(0,0,[(-19.88,.36,DARK),(-19.64,.36,DARK),(-19.29,2.38,INK),
        (-18.8,2.98,DARK),(-18.48,3.12,OXIDE),(-17.4,3.12,OXIDE),(-17,2.94,'a44532'),
        (-16.3,1.84,OXIDE),(-16,1.49,OXIDE),(-15.7,1.45,INK),(-8,1.45,'692d25'),
        (-7.77,1.54,OXIDE),(-6.04,4.75,OXIDE),(-4.12,5.87,OXIDE)],96)
    for z,r in [(-17.6,3.11),(-13,1.46),(-9,1.46),(-4.7,5.54)]:collar(z,r,.069,INK)
    for i in range(8):
        a=tau*i/8
        rod(polar(1.325,a,-10.83),polar(4.31,a,-6.12),.131,'7a3c2e')
        rb(3.14,a,-18.06,.26,.078,.52,'82806d')
        rb(1.46,a,-12,.34,.14,1.1,'77402d')
    part('Float and splash zone')
    prev=ring(0,0,-4.12,5.87,96)
    for z,r,c,wear in [(-3,5.97,'a6422a',.09),(-1.14,6,'97402c',.13),(-.51,6,'542e28',.18),
                       (-.12,6,'384235',.32),(.16,6,'576143',.28),(.39,6,'754522',.25),
                       (.61,6,'c37918',.24),(.95,6,'dc8a0e',.21),(1.88,6,GOLD,.13),
                       (2.54,6,GOLD,.16),(2.72,5.94,'cc760e',.17),(3.10,5.61,'9a5818',.12)]:
        pts=ring(0,0,z,r,96)
        if -.55<z<.64:
            pts=[(x,y,z+rng.uniform(-.075,.075)) for x,y,z in pts]
        for i in range(96):
            face((prev[i-1],prev[i],pts[i],pts[i-1]),tint(c,rng.uniform(1-wear,1+wear*.6)),True)
        prev=pts
    face(prev,'7d4b21')
    collar(2.68,5.98,.087,INK,48)
    collar(.69,6,.048,'97531d',48)
    for i in range(24):
        a=i*tau/24+pi/24
        if i in (0,5,6,11,12,23):continue
        rb(5.984,a,2.47,.21,.10,.4,INK)
        rb(6.04,a,2.44,.14,.046,.28,STEEL)
        for j in range(4):
            l=rng.uniform(.14,1.34)
            rb(6.006,a+rng.uniform(-.022,.022),2.28-l/2,rng.uniform(.012,.049),.018,l,rng.choice([RUST,'c8771a','a56022']))
        if i%3==1:
            rb(6,a,1.67,.46,.14,1.53,BLACK)
            for v in [-.12,0,.12]:
                rb(6.1,a+v/6,1.67,.075,.13,1.49,DARK)
    # Two-digit station stencil, projected around each visible quadrant.
    for a in [0,pi/2,pi]:
        def label(x,z):return polar(6.018,a+x/6,1.59+z)
        for x,z,w,h in [(-.956,0,.21,1.14),(-.22,0,.21,1.14),
                          (-.588,.632,.95,.204),(-.588,-.632,.95,.204),(.635,.632,.95,.204)]:
            face([label(x+i*w,z+j*h) for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],BLACK)
        face([label(.32,-.737),label(.57,-.737),label(1.11,.53),label(.85,.53)],BLACK)
    for i in range(124):
        a=rng.random()*tau
        z=rng.uniform(-.49,.71)
        c=rng.choice([OXIDE,RUST,'543627','706333','877644','483f22'])
        rb(6.002,a,z,rng.uniform(.14,.43),.023,.037,c)
        if i%2:
            rb(6.007,a+rng.uniform(-.03,.03),z,.04,.018,rng.uniform(.06,.48),c)
    # Vertical tethers for external instruments on the submerged stem.
    for s in [-1,1]:
        for z in [-14.3,-12.3,-10.3]:
            rb(1.56,pi/2+s*.15,z,.18,.25,.08,STEEL)
        line(polar(1.65,pi/2+s*.15,-15.72),polar(1.65,pi/2+s*.15,-8.13),.045,INK)
        rod(polar(1.65,pi/2+s*.15,-12.87),polar(1.65,pi/2+s*.15,-11.23),.104,GOLD)
        for z in [-12.8,-11.33]:
            rod(polar(1.65,pi/2+s*.15,z),polar(1.65,pi/2+s*.15,z+.1),.132,DARK)

def deck(z,r,top,gate=False):
    part('Gallery at %.1f m'%z)
    post(0,0,z-.25,z-.08,r-.04,INK,48)
    post(0,0,z-.08,z,r,top,48)
    collar(z-.08,r,.082,SUN if z<8 else WHITE,48)
    path=ring(0,0,z,r-.13,32,-pi/2)
    rail(path[1:] if gate else path+[path[0]],1.06,1.8,WHITE,.034)
    for i in range(16):
        a=i*tau/16
        rb(r-.17,a,z+.1,.16,.18,.22,GOLD if z<8 else STEEL)
        rod(polar(r-.19,a,z-.19),polar(r*.61,a,z-1.02),.07,paint if z<8 else DARK,6)
    for a in [0,pi]:
        hoop(polar(r-.036,a,z+.62),polar(1,a,0),.366,.101,ORANGE,20,6,True)

def landing():
    part('Ladder and pilot stage')
    box((0,-6.67,.95),(3.54,1.79,.26),GOLD)
    for i in range(20):
        box(((i-9.5)*.168,-6.71,1.092),(.125,1.5,.035),STEEL)
    for s in [-1,1]:
        rod((s*1.57,-5.69,-.68),(s*1.57,-7.36,.86),.11,paint)
        rail([(s*1.65,-5.85,1.07),(s*1.65,-7.47,1.07)],c=GOLD)
        hoop((s*1.7,-6.66,1.62),(1,0,0),.33,.09,ORANGE,16,6,True)
        for x in [1.46,.87]:
            box((s*x,-7.57,.63),(.22,.28,1.68),INK)
            box((s*x,-7.57,1.22),(.235,.29,.084),WHITE)
        line((s*.47,-6.22,1.11),(s*.47,-6.22,4.25),.057,SUN)
        line((s*.47,-6.22,4.25),(s*.47,-5.53,4.25),.057,SUN)
    ladder(0,-6.22,.98,3.33,.87,WHITE)
    ladder(0,-7.62,-.86,1.12,.69,SUN)
    part('Roof ladder and cage')
    ladder(0,-3.56,3.32,11.22,.61,SUN)
    for z in [5.35,6.63,7.91,9.19,10.47]:
        arc=ring(0,-3.56,z,.43,16,pi)[0:9]
        for a,b in zip(arc,arc[1:]):line(a,b,.026,STEEL)
        for s in [-1,1]:line((s*.3,-3.56,z),(s*.3,-2.35,z),.043,STEEL)
    for i in range(5):
        a=pi+i*pi/4
        line((.43*cos(a),-3.56+.43*sin(a),5.35),(.43*cos(a),-3.56+.43*sin(a),10.47),.025,STEEL)

def lab():
    deck(3.33,6.08,DECK,True)
    part('Tapered caisson')
    turned(0,0,[(3.31,3.52,'88461c'),(3.75,3.52,paint),(4.31,3.2,GOLD),
                (6.54,2.4,CANARY),(6.86,2.38,'b06911'),(7.24,2.72,'8e561c'),
                (7.81,2.72,WHITE),(8,2.72,'bfbcab'),(8.84,3,INK),
                (9.11,3.04,WHITE),(9.23,2.91,DARK)],32)
    for i in range(16):
        a=tau*i/16
        # Outward raked glazing, sky rim and pale mullions.
        for lo,hi,c in [(8.04,8.66,GLASS[i%4]),(8.66,8.78,GLASS[4])]:
            face([polar(2.783+(z-8)/3,a+da,z) for da,z in [(-.17,lo),(.17,lo),(.17,hi),(-.17,hi)]],c)
        rod(polar(2.73,a+.195,7.95),polar(3.04,a+.195,8.87),.062,WHITE,6)
        if i%2==0:
            rod(polar(3.34,a,4.15),polar(2.45,a,6.73),.082,paint)
    for a in [0,pi]:
        rb(3.17,a,4.54,1.11,.82,2.35,'925819')
        rb(3.63,a,5.71,1.3,.5,.1,GOLD)
        rb(3.59,a,4.51,.96,.063,2.22,INK)
        for j in [-1,1]:
            rb(3.69,a-.126,4.5+j*.76,.16,.084,.1,DARK)
            rb(3.74,a-.119,4.5+j*.76,.1,.052,.052,STEEL)
        rb(3.63,a,4.5,.91,.099,2.14,WHITE)
        rod(polar(3.67,a,5.13),polar(3.74,a,5.13),.24,INK,16)
        rod(polar(3.74,a,5.13),polar(3.75,a,5.13),.17,GLASS[1],16)
        rb(3.74,a,4.4,.33,.12,.052,STEEL)
        rb(3.67,a,3.48,.9,.45,.18,DARK)
    rb(3.16,pi/2,4.81,1.37,.64,2.84,paint)
    rb(3.5,pi/2,4.83,1.24,.04,2.19,INK)
    for j in range(13):
        rb(3.58,pi/2,3.91+j*.15,1.19,.19,.082,STEEL)
    for side in [-1,1]:
        a=pi/2+side*.267
        start=polar(3.7,a,5.91)
        stop=polar(2.39,a,6.38)
        rod(polar(3.7,a,3.33),start,.144,GOLD)
        rod(start,stop,.145,GOLD)
        for z in [3.48,5.14,5.8]:
            rod(polar(3.7,a,z),polar(3.7,a,z+.08),.184,DARK)
    for a in [pi*.25,pi*.75,pi*1.25,pi*1.75]:
        rb(4.4,a,3.9,1.33,.66,1.12,WHITE)
        rb(4.4,a,4.46,1.43,.74,.11,STEEL)
        for j in range(7):rb(4.75,a,3.93+j*.052,1.02,.05,.026,DARK)
        for j in [-1,1]:
            p=polar(4.7,a+.122*j,4.33)
            rod(p,(p[0],p[1],4.85),.06,GOLD)
    nameplates()
    deck(9.54,3.42,DECK,True)

def nameplates():
    # Individual line segments conform to the circular cabin wall.
    alphabet={
        'V':[[(0,7),(2,0),(3,0),(5,7)]],
        'A':[[(0,0),(2,7),(3,7),(5,0)],[(.65,2),(4.35,2)]],
        'L':[[(0,7),(0,0),(5,0)]],
        'E':[[(5,7),(0,7),(0,0),(5,0)],[(0,3.5),(4,3.5)]],
        'N':[[(0,0),(0,7),(5,0),(5,7)]],
    }
    for a in [0,pi/2,pi]:
        for i,ch in enumerate('VALEN'):
            for path in alphabet[ch]:
                for (u,v),(w,z) in zip(path,path[1:]):
                    dx,dy=w-u,z-v
                    length=sqrt(dx*dx+dy*dy)
                    du,dv=dy/length*.61,-dx/length*.61
                    def pt(x,y,k,j):
                        t=a+((i-2)*8+x-2.5+k*du-j*dv)*.0238
                        return polar(2.731,t,7.605+(y-3.5+k*dv+j*du)*.065)
                    face([pt(u,v,1,-.65),pt(w,z,1,.65),pt(w,z,-1,.65),pt(u,v,-1,-.65)],'162a39')

def weather():
    part('Instrument screens')
    for a in [pi*.75,pi*1.25,pi*.25]:
        for s in [-1,1]:
            line(polar(2.27,a+s*.15,9.54),polar(2.27,a+s*.12,10.24),.056,DARK)
        rb(2.27,a,10.48,.74,.5,.68,STEEL)
        for j in range(7):rb(2.27,a,10.23+.081*j,.8,.56,.061,WHITE)
        rb(2.27,a,10.84,.89,.67,.1,SALT)
    post(-1.77,.18,9.53,9.61,.69,INK,24)
    post(-1.77,.18,9.61,9.79,.63,GOLD,24)
    hoop((-1.77,.18,9.85),(0,0,1),.29,.028,RED)
    post(-1.77,.18,9.75,9.88,.059,INK)
    for i in range(4):
        a=tau*i/4
        line((-1.77,.18,9.85),(-1.77+.29*cos(a),.18+.29*sin(a),9.85),.021,RED)
    part('Weather tree')
    post(0,0,9.5,10.25,.92,GOLD,20,.53)
    post(0,0,10.25,15.8,.244,WHITE,12,.134)
    for i in range(3):
        a=i*tau/3+.45
        rod(polar(1.16,a,9.53),polar(.171,a,14.05),.093,RED)
        line(polar(2.95,a,9.53),polar(.16,a,14.15),.021,DARK)
    for z in [10.7,11.9,13.1,14.3]:
        post(0,0,z,z+.55,.25,RED,10)
    for z in [12.3,14.88]:
        rod((-2.47,0,z),(2.47,0,z),.088,WHITE)
        for s in [-1,1]:
            line((0,0,z-.82),(s*1.94,0,z),.058,RED)
    post(0,0,15.74,16.12,.46,RED,16)
    post(0,0,16.1,16.71,.29,'fba23f',16)
    post(0,0,16.71,16.82,.34,INK,16)
    post(0,0,16.82,17,.052,DARK)
    for k in [15.96,16.18,16.4,16.62]:
        collar(k,.318,.021,DARK,12)
    for a in range(6):
        b=tau*a/6
        line(polar(.317,b,16),polar(.317,b,16.72),.018,INK)
    for s in [-1,1]:
        post(s*2.48,0,14.87,15.65,.078,INK)
        post(s*2.48,0,12.26,13.25,.11,INK)
        post(s*2.48,0,12.72,13.27,.16,SALT)
    rod((-2.48,-.62,15.66),(-2.48,.83,15.66),.043,DARK)
    box((-2.48,.58,15.66),(.066,.48,.38),RED)
    rod((-2.48,-.52,15.66),(-2.48,-.84,15.66),.144,RED,6,.01)
    part(spin)
    post(2.48,0,15.56,15.77,.13,WHITE)
    for i in range(3):
        a=tau*i/3
        d=V(polar(1,a,0))
        end=pivot+d*.69
        rod(pivot,end,.034,BLACK,6)
        step=V((-d.y,d.x,0))
        rod(end-step*.14,end-step*.08,.058,BLACK,12,.15,False)
        rod(end-step*.08,end+step*.046,.15,INK,12,.19)
        rod(end+step*.046,end+step*.082,.195,WHITE,12)
        rod(end+step*.082,end+step*.087,.155,BLACK,12)


def load():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.frame_start=0
    scene.frame_end=120
    scene.render.fps=60
    mats={}
    for name in ['Enamel','Glazing']:
        m=mats[name]=bpy.data.materials.new(name)
        m.use_nodes=True
        bsdf=m.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Roughness'].default_value=.19 if name=='Glazing' else .62
        bsdf.inputs['Metallic'].default_value=.23 if name=='Glazing' else .13
        color=m.node_tree.nodes.new('ShaderNodeVertexColor')
        color.layer_name='Pigment'
        m.node_tree.links.new(color.outputs[0],bsdf.inputs['Base Color'])
    pieces={}
    for (group,mat),items in buffers.items():
        label=group+' • '+mat
        mesh_object(label,items,mats[mat])
        ob=pieces[(group,mat)]=bpy.data.objects[label]
        ob.data.update()
    return pieces

def bake(pieces):
    # Sparse cosine-weighted ambient visibility. Exclude fine open tube ends.
    points,faces=[],[]
    for ob in pieces.values():
        mesh=ob.data
        start=len(points)
        points.extend(v.co for v in mesh.vertices)
        faces.extend([i+start for i in p.vertices] for p in mesh.polygons if p.area>.018)
    tree=BVHTree.FromPolygons(points,faces)
    count=20
    rays=[]
    for j in range(count):
        r=sqrt((j+.5)/count)
        rays.append((r*cos(j*2.4),r*sin(j*2.4),sqrt(1-r*r)))
    for key,obj in pieces.items():
        mesh=obj.data
        paint=mesh.color_attributes['Pigment'].data
        for p in mesh.polygons:
            if p.area<1e-10:raise ValueError('Collapsed '+str(key))
            if p.area<.015:continue
            n=p.normal
            u=n.orthogonal().normalized()
            v=n.cross(u)
            directions=[u*x+v*y+n*z for x,y,z in rays]
            for k,index in zip(p.loop_indices,p.vertices):
                point=mesh.vertices[index].co.lerp(p.center,.076)+n*.021
                shade=0
                for d in directions:
                    dist=tree.ray_cast(point,d,4.1)[3]
                    if dist is not None:shade+=1-dist/4.1
                f=(1-.78*shade/count)*(.89+.11*n.z)
                paint[k].color=tuple(a*f for a in paint[k].color[:3])+(1.,)

def action(obj):
    for v in obj.data.vertices:v.co-=pivot
    obj.location=pivot
    for frame in [0,120]:
        obj.rotation_euler[2]=frame/120*tau*2
        obj.keyframe_insert(data_path='rotation_euler',frame=frame)
    clip=obj.animation_data.action
    clip.name='Westerly • Valen'
    for curve in clip.fcurves:
        for point in curve.keyframe_points:point.interpolation='LINEAR'
    bpy.context.scene.frame_set(0)

def export():
    pieces=load()
    bake(pieces)
    scene=bpy.context.scene
    faces=sum(len(p.vertices)-2 for obj in pieces.values() for p in obj.data.polygons)
    print('Triangle count',faces)
    assert faces<28000
    action(pieces[(spin,'Enamel')])
    for a in getattr(bpy.context.screen, 'areas', ()):
        if a.type=='VIEW_3D':
            sp=a.spaces.active
            sp.shading.color_type='VERTEX'
            sp.overlay.show_overlays=False
            sp.region_3d.view_rotation=V((-1,2,-.46)).to_track_quat('-Z','Y')
            sp.region_3d.view_distance=33
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'valen.blend'),compress=True)
    # Retain editable assemblies in Blender, draw three batches in GLB.
    for mat in ['Enamel','Glazing']:
        objs=[o for (name,m),o in pieces.items() if name!=spin and m==mat]
        if len(objs)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join()
        objs[0].name='Valen • '+mat
    bpy.ops.export_scene.gltf(filepath=str(OUT/'valen.glb'),export_format='GLB',export_yup=True,
        export_animations=True,export_force_sampling=True,export_frame_range=True,
        export_animation_mode='ACTIVE_ACTIONS',export_nla_strips_merged_animation_name='Westerly',
        export_vertex_color='MATERIAL')
    if 'preview' not in sys.argv:return
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_percentage=100
    scene.render.resolution_x,scene.render.resolution_y=970,1000
    scene.display.shading.light='STUDIO'
    scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_backface_culling=True
    scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='WORLD'
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Weather')
    scene.world.color=(.23,.31,.38)
    scene.display.shading.background_type='WORLD'
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    for j,(scale,h,aim) in enumerate([(20,8,(.63,-1,.18)),(22,8,(-.55,1,.69)),(45,-2,(-1,.1,-.13))]):
        cam.data.ortho_scale=scale
        cam.location=V(aim)*scale+V((0,0,h))
        cam.rotation_euler=(-V(aim)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=f'/tmp/valen-{j}.png'
        bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    body()
    landing()
    lab()
    weather()
    export()
