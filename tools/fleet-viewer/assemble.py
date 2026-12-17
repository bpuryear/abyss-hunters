"""Blender 4.3.2  |  Assemble from ../atlantic12/models/animated."""
import bpy as b
from math import radians, sin, cos, pi
from pathlib import Path
from mathutils import Vector, Euler
import json, hashlib, os
from array import array

base = Path(__file__).resolve().parent
assets = Path(os.environ.get('FLEET_MODELS',base.parent/'atlantic12/models'))
dest = base / 'Fleet.blend'
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = 'Fleet 1917 - 1987  |  Studio'
sc.frame_start, sc.frame_end, sc.render.fps = 0, 287, 24
sc.unit_settings.system = 'METRIC'
sc.unit_settings.length_unit = 'METERS'
sc.render.resolution_x, sc.render.resolution_y = 5056, 4640
sc.render.resolution_percentage = 100
sc.render.engine = 'CYCLES'
sc.cycles.samples = 6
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
camera.data.ortho_scale = 1580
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


register={v['model']:v for v in json.loads((base/'register.json').read_text())}
years={}
roles={}
def vessel(name):
    return b.data.objects[register[name]['name']]
def pair(name):
    ob=vessel(name)
    return [ob,*ob.children_recursive]
anchors=json.loads((base.parents[1]/'models/anchors.json').read_text())
assert set(anchors)<=set(register)
def asset_name(site,kind):
    if kind=='lamp': return site.get('lightMesh',kind)
    if kind=='plinth': return site.get('baseMesh',kind)
    if kind=='pod': return site.get('figure',site.get('coverMesh',kind))
    if kind=='crest': return site['figure']+'_top'
    return kind

def fittings_for(site):
    if not site: return {}
    result={'lamp':site['lamp']}
    if 'mount' in site:
        x,y,z=site['mount']
        result.update(plinth=(x,y,z),pod=(x,y+.46,z))
        if site.get('figure'):
            # Local to the turning housing, in the runtime Y-up coordinates.
            result['crest']=(0,1.05,0)
    return result

props={}
for key in sorted({asset_name(site,kind) for site in anchors.values() for kind in fittings_for(site)}):
    with b.data.libraries.load(str(assets/'props'/(key+'.blend')),link=False) as (src,dst):
        dst.meshes=src.meshes
    props[key],=dst.meshes

def sweep(site,kind,frame):
    x,_,z=site['lamp']
    phase=abs(x)*.61+z*.13
    a=phase+pi*frame/144
    motion=a+site.get('offset',0)
    if kind=='pod':
        return (1.1 if site['mount'][0]<0 else -1.1)+.62*sin(motion+1.4)
    if kind=='crest':
        return .155+.165*sin(motion*site['beats']-.8)
    return (pi/2 if x<0 else -pi/2)+.56*sin(a)+.06*sin(2*a)

for name,v in register.items():
    title,year,nation,length,role=[v[k] for k in ('name','year','nation','length','role')]
    if year not in years: years[year]=group(str(year),fleet)
    category=(year,nation,role)
    if category not in roles: roles[category]=group(f'{year} | {nation} | {role}',years[year])
    parent=roles[category]
    path=assets/'animated'/(name+'.blend')
    with b.data.libraries.load(str(path),link=False) as (src,dst):
        dst.objects=src.objects
    for ob in dst.objects: parent.objects.link(ob)
    hull,=[o for o in dst.objects if not o.animation_data and not o.data.shape_keys]
    hull.name=title
    hull['year']=year
    hull.rotation_euler.z-=radians(90)
    hull['nominal_length_m']=length
    hull['source']=path.name
    stats[name]=dict(title=title,year=year,length=length,mesh=geometry(hull.data),parts={})
    for ob in dst.objects:
        if ob==hull: continue
        ob.name=title+' | '+('Yard pennant' if ob.data.shape_keys else ob.name.split('.')[0])
        ob.parent=hull
        stats[name]['parts'][ob.name]=geometry(ob.data)
    attached={}
    for kind,(x,y,z) in fittings_for(anchors.get(name)).items():
        prop=add(parent,title+' | '+kind.title(),(x,-z,y),props[asset_name(anchors[name],kind)])
        prop.parent=attached['pod'] if kind=='crest' else hull
        attached[kind]=prop
        prop['fitting']=kind
        prop['finish']=asset_name(anchors[name],kind)
        if kind!='plinth':
            axis=0 if kind=='crest' else 2
            for frame in range(289):
                prop.rotation_euler[axis]=sweep(anchors[name],kind,frame)
                prop.keyframe_insert(data_path='rotation_euler',index=axis,frame=frame)
        stats[name]['parts'][prop.name]=geometry(prop.data)
sc.frame_set(0)
columns=[
 (181,[('1917','cavour courbet tegetthoff novara gaa sloop huszar eclass u27'),('1943','bogue z36 tribal river blackswan flower tclass u175 viic'),('1944','cimarron casablanca lst fletcher b1 gato'),('1987    /    PATROL','castle island hunt cacine zhuk stenka osa turya tarantul nanuchka')]),
 (338,[('1944','essex enterprise yamato'),('1987    /    AVIATION','nimitz forrestal kittyhawk kiev clemenceau tarawa iwojima jeanne'),('1987    /    SUPPORT','algol kaiser regent tide gabriel'),
       ('1987    /    BALTIC','parchim koni kondor frosch polnocny piast wodnik p206f'),
       ('1987    /    FINLAND','helsinki turunmaa pohjanmaa')]),
 (248,[('1987    /    SUPPORT','sacramento wichita protecteur zuiderkruis durance emory spear yellowstone olna ugra mars kilauea rover whidbey newport ouragan fearless edenton sliva hecla dubna amur')]),
 (264,[('1987    /    CRUISERS','kirov longbeach slava california virginia ticonderoga belknap leahy kresta2 kresta1 kynda'),('1987    /    ESCORTS','kidd spruance udaloy sovremenny bristol kashin hamburg suffren tourville tromp wielingen belo')]),
 (184,[('1987    /    ESCORTS','leygues perry knox adams garcia brooke type22 type42 type21 leander skram juel iroquois annapolis stlaurent restigouche kortenaer bremen petya grisha estienne descubierta coutinho narvik nordkapp'),('1987    /    SUBMARINES','typhoon delta3 oscar')]),
 (145,[('1987    /    SUBMARINES','yankee resolution redoutable franklin lafayette madison echo2 losangeles akula sierra november golf charlie foxtrot tango sturgeon porpoise valiant churchill juliett permit swiftsure alfa skipjack romeo whiskey kilo rubis zwaardvis agosta daphne type206 kobben'),('1987    /    DENMARK','hvid agdlek'),
       ('1987    /    SWEDEN','nacken vastergotland stockholm norrkoping atle')])]
# Fit the tallest column without scaling the ships relative to one another.
# Each row needs room below its projected hull for the two text labels.
def column_metrics(sections):
    rows = [n for _, names in sections for n in names.split()]
    height = 32*len(sections) + 15
    for name in rows:
        _, _, bottom, top = bounds(pair(name))
        height += top-bottom
    return height, len(rows)-1

metrics = [column_metrics(sections) for _, sections in columns]
span = max(1307, max(h + 13.4*intervals for h,intervals in metrics))
rise = (span-1307)/2
camera.data.ortho_scale += 2*rise*sc.render.resolution_x/sc.render.resolution_y
left=-744.5
placed=set()
for (width,sections),(height,intervals) in zip(columns,metrics):
    gap=(span-height)/max(1,intervals)
    print('gap',gap,flush=True)
    y=622+rise
    for section_index,(header,names) in enumerate(sections):
        if section_index: y-=6
        label(header,left,y-6,11,mint)
        stroke(left,y-16,width,0)
        y-=26 if section_index else 32
        for n in names.split():
            assert n not in placed
            placed.add(n)
            title,length=register[n]['name'],register[n]['length']
            l,r,d,u=bounds(pair(n))
            vessel(n).location=(left-l,(y-u)/cos(angle),0)
            y-=u-d
            label(title.upper(),left,y-8,9.5)
            label(f'{length:g} m',left+width,y-8,8.8,mint,True)
            y-=gap
    left+=25.8+width
assert placed==set(register)
label('F L E E T    /    1 9 1 7   -   1 9 8 7',-744.5,668+rise,24)
label(f'{len(register)}  CLASSES     /     COMMON  SCALE',-312,667+rise,13,mint)
stroke(644.5,664+rise,100,0)
for i in range(11):
    stroke(644.5+i*10,664+rise,0,9 if i%5==0 else 4)
label('100 m',631.5,668+rise,12,mint,True)
sc.render.filepath='//Scale.png'
sc.frame_set(0)
# Bake the guide lettering so solid shading shows the same inks as the camera.
deps=b.context.evaluated_depsgraph_get()
for ob in list(guide.objects):
    mesh=b.data.meshes.new_from_object(ob.evaluated_get(deps))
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
        view.view_distance = 1490 + rise
        view.view_perspective = 'ORTHO'
b.context.preferences.filepaths.save_version = 0
b.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
b.ops.wm.open_mainfile(filepath=str(dest))
sc = b.context.scene
sc.frame_set(0)
assert not b.data.libraries and all(p.endswith('.blend') for p in b.utils.blend_paths())
assert sc.camera and sc.unit_settings.scale_length==1
boxes={}
def check(name,box):
    l,r,d,u=box
    assert -790<l<r<790 and -725-rise<d<u<725+rise,(name,box)
    for other,(a,c,e,f) in boxes.items():
        assert l>c or r<a or d>f or u<e,(name,other,box,boxes[other])
    boxes[name]=box
for name,record in stats.items():
    ob,*parts=pair(name)
    assert geometry(ob.data)==record['mesh']
    assert {o.name:geometry(o.data) for o in parts}==record['parts']
    assert ob.location.z==0 and tuple(ob.scale)==(1,1,1)
    record['projected_m']=bounds(pair(name))
    check(name,record['projected_m'])
assert len(stats)==len(register)
assert sum(bool(o.data.shape_keys) for o in b.data.collections["01  |  Fleet"].all_objects)==25
for kind in ('lamp','plinth','pod','crest'):
    fittings=[o for o in sc.objects if o.get('fitting')==kind]
    assert len(fittings)==sum(kind in fittings_for(site) for site in anchors.values())
    finishes={o['finish'] for o in fittings}
    assert len({o.data for o in fittings})==len(finishes)
    for key in finishes:
        assert len({o.data for o in fittings if o['finish']==key})==1
    for name,site in anchors.items():
        points=fittings_for(site)
        if kind not in points: continue
        key=asset_name(site,kind)
        x,y,z=points[kind]
        ob,=[o for o in pair(name)[1:] if o.get('fitting')==kind]
        if kind=='crest':
            assert ob.parent.get('fitting')=='pod' and ob.parent.parent==vessel(name)
        else:
            assert ob.parent==vessel(name)
        assert ob['finish']==key
        assert (ob.location-Vector((x,-z,y))).length<1e-4
        if kind=='plinth':
            assert not ob.animation_data and abs(ob.rotation_euler.z)<1e-5
for ob in b.data.collections['02  |  Lettering and scale'].objects:
    if not ob.name.startswith('Scale'): check(ob.name,bounds([ob]))
def sample():
    for n in stats:
        for ob in pair(n)[1:]:
            if ob.get('fitting')=='plinth': continue
            kind=ob.get('fitting')
            if kind in ('lamp','pod','crest'):
                axis=0 if kind=='crest' else 2
                assert abs(ob.rotation_euler[axis]-sweep(anchors[n],kind,sc.frame_current))<1e-5
            if ob.data.shape_keys:
                yield ob.name,[k.value for k in ob.data.shape_keys.key_blocks]
            else:
                assert ob.animation_data.action
                yield ob.name,[v for row in ob.matrix_local for v in row]
start=dict(sample())
moved=set()
for i in [7,48,79,112,160,212,260,288]:
    sc.frame_set(i)
    for key,values in sample():
        delta=max(abs(a-c) for a,c in zip(start[key],values))
        if i==288: assert delta<.001,(key,delta)
        elif delta>.000001: moved.add(key)
for n in stats:
    assert any(ob.name in moved and ob.get('fitting') not in ('lamp','plinth','pod','crest') and not ob.data.shape_keys for ob in pair(n)[1:]),n
    for ob in pair(n)[1:]:
        if ob.get('fitting')=='plinth': continue
        if ob.name not in moved:
            assert not ob.data.shape_keys and all(len(set(k.co.y for k in f.keyframe_points))==1 for f in ob.animation_data.action.fcurves),ob.name
report=dict(blender=b.app.version_string,file=dest.name,bytes=dest.stat().st_size,models=stats,animated_parts=len(moved),external_dependencies=[],
            checks='Reopened, verified mesh counts, paint hashes, unit scale, camera framing and separated model and text bounds at frame 0. Verified movement and loop at frame 288.')
(base/'checks.json').write_text(json.dumps(report,indent=2)+'\n')
sc.frame_set(0)
import sys
if '--final' in sys.argv: b.ops.render.render(write_still=True)
elif '--preview' in sys.argv:
    sc.render.filepath='//Scale.png'
    sc.render.resolution_percentage=50
    sc.cycles.samples=2
    b.ops.render.render(write_still=True)
