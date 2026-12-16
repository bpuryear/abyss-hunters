"""Run blender -b -t 1 --python-exit-code 1 -P assemble.py after sh tools/eras/rebuild.sh."""
import bpy as b
from math import radians, sin, cos
from pathlib import Path
from mathutils import Vector, Euler
import json, hashlib
from array import array

base = Path(__file__).resolve().parent
dest = base / 'Fleet.blend'
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = 'Fleet 1917 - 1987  |  Studio'
sc.frame_start, sc.frame_end, sc.render.fps = 0, 144, 24
sc.unit_settings.system = 'METRIC'
sc.unit_settings.length_unit = 'METERS'
sc.render.resolution_x, sc.render.resolution_y = 5000, 3250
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
angle = radians(48)
rotation = Euler((angle,0,0))
orientation = rotation.to_quaternion()
camera = add(studio,'Lineup',orientation @ Vector((0,0,1100)),b.data.cameras.new('Lineup'))
camera.rotation_euler = rotation
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1000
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
    return ob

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

register = {1987: [('losangeles', 'Los Angeles', 110), ('sturgeon', 'Sturgeon', 89), ('swiftsure', 'Swiftsure', 82.9), ('foxtrot', 'Foxtrot', 91.3), ('tango', 'Tango', 90.2), ('oscar', 'Oscar I', 143), ('perry', 'Oliver Hazard Perry', 135.6), ('spruance', 'Spruance', 171.6), ('type42', 'Type 42', 125), ('type22', 'Type 22', 131), ('udaloy', 'Udaloy I', 163), ('sovremenny', 'Sovremenny', 156), ('alfa', 'Alfa', 81.4), ('kilo', 'Kilo', 72.6), ('typhoon', 'Typhoon', 175), ('resolution', 'Resolution', 129.5), ('emory', 'Emory S. Land', 196.3), ('yellowstone', 'Yellowstone', 196.3), ('ugra', 'Ugra', 188.6), ('edenton', 'Edenton', 86)], 1917: [('u27', 'U-27', 37), ('eclass', 'E class', 55), ('huszar', 'Huszár', 68), ('sloop', 'Flower sloop', 81), ('novara', 'Novara', 130.64), ('gaa', 'Gäa', 120)], 1943: [('viic', 'Type VIIC', 67.1), ('tclass', 'T class', 84), ('z36', 'Type 1936A', 127), ('flower', 'Flower corvette', 62.5), ('river', 'River', 91.8), ('tribal', 'Tribal', 115)], 1944: [('b1', 'Type B1', 108.7), ('gato', 'Gato', 95), ('essex', 'Essex', 266), ('casablanca', 'Casablanca', 156.1), ('cimarron', 'Cimarron', 169), ('lst', 'LST-1', 100)]}
stats = {}
def geometry(mesh):
    attr = mesh.color_attributes.active_color
    colors = array('f',[0])* (len(attr.data)*4)
    attr.data.foreach_get('color',colors)
    return dict(vertices=len(mesh.vertices),faces=len(mesh.polygons),paint=attr.name,
                paint_sha256=hashlib.sha256(colors).hexdigest(),
                keys=len(mesh.shape_keys.key_blocks) if mesh.shape_keys else 0)
def bounds(obs):
    corners = [orientation.inverted() @ (o.matrix_world @ Vector(v))
               for o in obs for v in o.bound_box]
    x,y,z = zip(*corners)
    return min(x),max(x),min(y),max(y)

layout = {1917:[('novara','gaa'),('sloop','huszar'),('eclass','u27')],
          1943:[('z36','tribal'),('river','flower'),('tclass','viic')],
          1944:[('essex','lst'),('cimarron','casablanca'),('b1','gato')],
          1987:[('emory','yellowstone'),('ugra','edenton'),('spruance','udaloy'),
                ('sovremenny','perry'),('type22','type42'),('typhoon','oscar'),
                ('resolution','losangeles'),('foxtrot','tango'),('sturgeon','swiftsure'),
                ('alfa','kilo')]}
assert {a for year in register.values() for a,_,_ in year} == {a for rows in layout.values() for row in rows for a in row}
for year,rows in layout.items():
    era = group(str(year),fleet)
    for row,pair in enumerate(rows):
        for col,name in enumerate(pair):
            title,length = next((n,l) for a,n,l in register[year] if name==a)
            path = base.parent / 'atlantic12' / 'models' / (name+'.blend')
            with b.data.libraries.load(str(path),link=False) as (src,dst):
                dst.objects = src.objects
            hull, = dst.objects
            era.objects.link(hull)
            hull.name = title
            hull['source'] = path.name
            hull['year'] = year
            hull['nominal_length_m'] = length
            hull.rotation_euler.z -= radians(90)
            stats[name] = dict(title=title,year=year,mesh=geometry(hull.data))
sc.frame_set(0)
def vessel(name):
    return b.data.objects[stats[name]['title']]
def arrange(years,left,width):
    y=257
    total=sum(len(layout[year]) for year in years)
    def limits(pair):
        boxes=[bounds([vessel(n)]) for n in pair]
        return min(q[2] for q in boxes),max(q[3] for q in boxes)
    height=sum(limits(pair)[1]-limits(pair)[0] for year in years for pair in layout[year])
    gap=(y+288-height-len(years)*30)/total
    print('grid',years,height,gap,flush=True)
    for year in years:
        label(str(year),left,y-10,16,mint)
        stroke(left+56,y-10,width-56,0)
        y-=30
        for pair in layout[year]:
            low,high=limits(pair)
            for i,n in enumerate(pair):
                ob=vessel(n)
                x=left+i*(284 if n=='lst' else 224)
                ob.location=(x-bounds([ob])[0],(y-high)/cos(angle),0)
                label(ob.name.upper(),x,y-high+low-7,8.6)
            y-=high-low+gap
arrange([1917,1943,1944],-464,424)
arrange([1987],34,424)
label('F L E E T    /    1 9 1 7   -   1 9 8 7',-464,288,19)
stroke(358,284,100,0)
for i in range(11):
    stroke(358+i*10,284,0,8 if i%5==0 else 4)
label('100 m',345,288,11,mint,True)
sc.frame_set(0)
# Bake the guide lettering so solid shading shows the same inks as the camera.
for ob in list(guide.objects):
    mesh=b.data.meshes.new_from_object(ob.evaluated_get(b.context.evaluated_depsgraph_get()))
    attr=mesh.color_attributes.new('Ink','BYTE_COLOR','POINT')
    attr.data.foreach_set('color',array('f',ob.color)*len(attr.data))
    copy=add(guide,ob.name,ob.location,mesh)
    copy.rotation_euler=rotation
    b.data.objects.remove(ob,do_unlink=True)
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
        view.view_distance = 935
        view.view_perspective = 'ORTHO'
actions = {a.name:len(a.fcurves) for a in b.data.actions}
b.context.preferences.filepaths.save_version = 0
b.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
b.ops.wm.open_mainfile(filepath=str(dest))
sc = b.context.scene
sc.frame_set(0)
assert len(stats)==38 and len(b.data.collections[fleet_name := '01  |  Fleet'].children)==4
assert not b.data.libraries and all(p.endswith('.blend') for p in b.utils.blend_paths())
assert sc.camera and sc.unit_settings.scale_length==1
from bpy_extras.object_utils import world_to_camera_view
boxes={}
for name,record in stats.items():
    ob=vessel(name)
    assert geometry(ob.data)==record['mesh']
    assert ob.location.z==0 and tuple(ob.scale)==(1,1,1)
    record['projected_m']=bounds([ob])
for ob in list(b.data.collections[fleet_name].all_objects)+list(b.data.collections['02  |  Lettering and scale'].objects):
    corners = [world_to_camera_view(sc,sc.camera,ob.matrix_world @ Vector(co)) for co in ob.bound_box]
    x,y,z = zip(*corners)
    assert min(x+y)>0 and max(x+y)<1,ob.name
    if ob.name.startswith('Scale'): continue
    for other,(l,r,d,u) in boxes.items():
        assert min(x)>r or max(x)<l or min(y)>u or max(y)<d,(ob.name,other)
    boxes[ob.name]=(min(x),max(x),min(y),max(y))
report = dict(blender=b.app.version_string,file=dest.name,bytes=dest.stat().st_size,
              models=stats,external_dependencies=[],
              checks='Reopened, verified mesh counts, paint hashes, unit scale, camera framing and separated model and text bounds at frame 0.')
(base/'checks.json').write_text(json.dumps(report,indent=2)+'\n')
