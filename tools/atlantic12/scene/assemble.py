"""Run blender -b -t 2 --python-exit-code 1 -P assemble.py with ../models present."""
import bpy as b
from math import radians, sin, cos
from pathlib import Path
from mathutils import Vector, Euler
import json, hashlib
from array import array

base = Path(__file__).resolve().parent
dest = base / 'fleet.blend'
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = 'Fleet 1980s  |  Studio'
sc.frame_start, sc.frame_end, sc.render.fps = 0, 144, 24
sc.unit_settings.system = 'METRIC'
sc.unit_settings.length_unit = 'METERS'
sc.render.resolution_x, sc.render.resolution_y = 2700, 2457
sc.render.resolution_percentage = 100
sc.render.engine = 'CYCLES'
sc.cycles.samples = 16
sc.render.dither_intensity = 0
sc.cycles.use_denoising = False
sc.world = b.data.worlds.new('Atlantic')
sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.008,.022,.043,1)
sc.view_settings.view_transform = 'AgX'

def group(name,parent=None):
    g = b.data.collections.new(name)
    (parent or sc.collection).children.link(g)
    return g

def add(g,name,location,data=None):
    ob = b.data.objects.new(name,data)
    g.objects.link(ob)
    ob.location = location
    return ob

fleet = group('01  |  Fleet')
guide = group('02  |  Lettering and scale')
studio = group('03  |  Studio')
angle = radians(40)
rotation = Euler((angle,0,0))
orientation = rotation.to_quaternion()
camera = add(studio,'Lineup',orientation @ Vector((0,0,600)),b.data.cameras.new('Lineup'))
camera.rotation_euler = rotation
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 400
camera.data.clip_end = 2000
sc.camera = camera
for name,energy,direction in [('Key',4.1,(28,-35,-10)), ('Fill',1.7,(25,48,10)), ('Rim',3,(-65,5,0))]:
    lamp = add(studio,name,(0,0,120),b.data.lights.new(name,'SUN'))
    lamp.data.energy = energy
    lamp.data.angle = radians(14)
    lamp.rotation_euler = [radians(a) for a in direction]
studio.hide_viewport = True

def ink(name,color):
    m = b.data.materials.new(name)
    m.diffuse_color = (*color,1)
    m.use_nodes = True
    tree = m.node_tree
    e = tree.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = m.diffuse_color
    tree.links.new(e.outputs[0],tree.nodes['Material Output'].inputs[0])
    return m

ivory = ink('Paper',(.79,.92,1))
mint = ink('Sea glass',(.15,.8,.7))
def label(body,x,y,size,material=ivory,right=False):
    data = b.data.curves.new(body,'FONT')
    data.body = body
    data.size = size
    data.align_x = 'RIGHT' if right else 'LEFT'
    data.align_y = 'CENTER'
    data.materials.append(material)
    ob = add(guide,body,(x,y/cos(angle),0),data)
    ob.rotation_euler = rotation
    ob.color = material.diffuse_color

def stroke(x,y,w,h):
    curve = b.data.curves.new('Scale','CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = .29
    line = curve.splines.new('POLY')
    line.points.add(1)
    line.points[0].co = (0,0,0,1)
    line.points[1].co = (w,h,0,1)
    curve.materials.append(mint)
    ob = add(guide,'Scale',(x,y/cos(angle),0),curve)
    ob.rotation_euler = rotation
    ob.color = mint.diffuse_color

label('F L E E T    /    1 9 8 0 s',-183,165,10)
stroke(83,163,100,0)
for i in range(11):
    stroke(83+i*10,163,0,4 if i%5==0 else 2)
label('100 m',77,165,5,mint,True)
pairs = [('spruance','perry'),('type22','type42'),('udaloy','sovremenny'),
         ('oscar','losangeles'),('foxtrot','sturgeon'),('tango','swiftsure')]
names = ['Spruance','Oliver Hazard Perry','Type 22','Type 42','Udaloy I','Sovremenny',
         'Oscar I','Los Angeles','Foxtrot','Sturgeon','Tango','Swiftsure']
stats = {}
def geometry(mesh):
    attr = mesh.color_attributes.active_color
    colors = array('f',[0])* (len(attr.data)*4)
    attr.data.foreach_get('color',colors)
    return dict(vertices=len(mesh.vertices),faces=len(mesh.polygons),paint=attr.name,
                paint_sha256=hashlib.sha256(colors).hexdigest(),
                keys=len(mesh.shape_keys.key_blocks) if mesh.shape_keys else 0)
for row,pair in enumerate(pairs):
    for right,name in enumerate(pair):
        path = base.parent / 'models' / (name+'.blend')
        with b.data.libraries.load(str(path),link=False) as (src,dst):
            dst.objects = src.objects
        objects = dst.objects
        hull, = [o for o in objects if not o.parent]
        title = '%02d  /  %s' % (row*2+right+1,names[row*2+right])
        col = group(title,fleet)
        root = add(col,title,(0,0,0))
        root.empty_display_size = 2
        root['source'] = path.name
        for ob in objects:
            col.objects.link(ob)
        hull.parent = root
        root.rotation_euler.z = radians(-90)
        sc.frame_set(0)
        corners = [ob.matrix_world @ Vector(v) for ob in objects if ob.type=='MESH' for v in ob.bound_box]
        index = row*2+right
        x = 10 if right else -183
        y = 119-57*row + max(0,row-3)*9
        root.location = (x-min(v.x for v in corners),y/cos(angle),0)
        label('%02d' % (index+1),x,y-20,5,mint)
        label(names[index].upper(),x+10,y-20,5,ivory)
        stats[name] = dict(objects=sorted(ob.name for ob in objects),mesh=geometry(hull.data))
sc.frame_set(0)
for screen in b.data.screens:
    for area in screen.areas:
        if area.type != 'VIEW_3D': continue
        space = area.spaces.active
        space.overlay.show_overlays = False
        space.clip_end = 3000
        space.shading.color_type = 'VERTEX'
        space.shading.background_type = 'WORLD'
        sc.world.color = (.008,.022,.043)
        view = space.region_3d
        view.view_rotation = orientation
        view.view_location = (0,0,0)
        view.view_distance = 340
        view.view_perspective = 'ORTHO'
actions = {a.name:len(a.fcurves) for a in b.data.actions}
b.context.preferences.filepaths.save_version = 0
b.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
b.ops.wm.open_mainfile(filepath=str(dest))
sc = b.context.scene
assert dest.stat().st_size < 10000000
assert not b.data.libraries and all(p.endswith('.blend') for p in b.utils.blend_paths()) # append provenance only
assert sc.camera and sc.unit_settings.scale_length==1
assert len(actions)==0 and actions=={a.name:len(a.fcurves) for a in b.data.actions}
assert len(b.data.meshes)==12
for root in b.data.collections['01  |  Fleet'].all_objects:
    if root.parent: continue
    record = stats[Path(root['source']).stem]
    assert sorted(o.name for o in root.children_recursive)==record['objects']
    assert geometry(root.children[0].data)==record['mesh']
    assert root.location.z==0 and tuple(root.scale)==(1,1,1)
from bpy_extras.object_utils import world_to_camera_view
for frame in (0,):
    sc.frame_set(frame)
    boxes = []
    for root in b.data.collections['01  |  Fleet'].all_objects:
        if root.parent: continue
        objects = [o for o in root.children_recursive if o.type=='MESH']
        corners = [world_to_camera_view(sc,sc.camera,obj.matrix_world @ Vector(co)) for obj in objects for co in obj.bound_box]
        x,y,z = zip(*corners)
        assert min(x+y)>0 and max(x+y)<1
        for l,r,d,u in boxes:
            assert min(x)>r or max(x)<l or min(y)>u or max(y)<d
        boxes.append((min(x),max(x),min(y),max(y)))
report = dict(blender=b.app.version_string,file=dest.name,bytes=dest.stat().st_size,
              models=stats,action_channels=actions,external_dependencies=[],
              checks='Reopened, verified mesh counts, paint hashes, actions, hierarchy, unit scale, camera framing and separated model bounds at frame 0.')
(base/'verification.json').write_text(json.dumps(report,indent=2)+'\n')

sc.render.filepath = str(base/'plate.png')
sc.render.image_settings.color_mode = 'RGB'
b.ops.render.render(write_still=True)
