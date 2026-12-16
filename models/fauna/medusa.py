"""Cyanea capillata. Bell-centred metres. Symmetric pulsation, delayed distal drag.
blender -t 2 -b --factory-startup --python-exit-code 1 -P models/fauna/medusa.py
"""
from math import pi, tau, cos, sin, exp
from pathlib import Path
from random import Random
import bpy

out = Path(__file__).resolve().parents[2] / "results/fauna"
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = Random(17019)
vertices, pigment, faces, mapping, groups = [], [], [], [], []
materials = [
    ("Gastric pouches", .53, .57),
    ("Oral arms", .82, .32),
    ("Trailing tentacles", .76, .35),
    ("Bell", .64, .25),
    ("Margin", .77, .28),
]
honey, gold, opal = (1.,.34,.061), (1.,.58,.16), (1.,.847,.6)
carmine, russet, coral = (.63,.062,.035), (.38,.035,.009), (1.,.23,.106)


def blend(a,b,f):
    f=max(0,min(1,f))
    return tuple(x*(1-f)+y*f for x,y in zip(a,b))


def radial(r,a,z):
    return (r*cos(a),r*sin(a),z)


def surface(kind,rows,cols,sample,closed=True):
    """UVs follow tissue from root to tip, wrapping once around a closed ring."""
    base=len(vertices)
    width=cols if closed else cols+1
    for i in range(rows+1):
        for j in range(width):
            p,c=sample(i/rows,j/cols)
            vertices.append(p)
            pigment.append((*c,1.))
    for i in range(rows):
        for j in range(cols):
            m=base+width*i
            a=m+j
            b=m+(j+1)%width
            faces.append((a,a+width,b+width,b))
            mapping.append([(j/cols,i/rows),(j/cols,(i+1)/rows),
                            ((j+1)/cols,(i+1)/rows),((j+1)/cols,i/rows)])
            groups.append(kind)


def canopy(u,v):
    a=tau*v
    # Eight broad lobes split by deep clefts, with finer marginal lappets.
    notch=(.5+.5*cos(8*a))**7
    ribs=.5+.5*cos(16*a+.7*sin(8*a+u))
    scallop=.5+.5*cos(48*a+.8*sin(8*a))
    r=.0001+.316*sin(u*pi*.516)
    r+=u**3*(.016-.035*notch+.012*ribs-.008*scallop)
    z=.132-.2*(1-cos(u*pi*.50))
    z+=u**3*(.044*notch+.011*scallop-.018*ribs)
    z+=u*(.004*cos(5*a+.32)+.006*sin(3*a-.2))
    r*=1+.014*sin(a*5-.6)+.013*cos(3*a)
    return r,a,z


def bell(u,v):
    r,a,z=canopy(u,v)
    vein=(.5+.5*cos(24*a+1.2*sin(5*a+4*u)))**4
    organ=(.5-.5*cos(8*a+.25*sin(4*a)))**.6
    outer=blend(honey,opal,u*u*.84)
    shade=blend(outer,carmine,.65*organ*exp(-((u-.36)/.34)**2))
    shade=blend(shade,gold,.42*(.5+.5*sin(12*a+9*u)))
    shade=blend(shade,opal,vein*.53*min(1,u*5))
    shade=blend(shade,russet,.6*exp(-((u-.85)/.039)**2))
    return radial(r,a,z),shade


def rim(u,v):
    r,a,z=canopy(1,v)
    # Return the membrane under itself, with a bright thickened rim.
    thickness=.006+.005*(1-cos(32*a))
    p=radial(r-.5*thickness*(1-cos(pi*u)),a,z-thickness*sin(pi*u))
    return p,blend(gold,coral if u>.66 else opal,sin(u*pi*.61))


surface(3,16,128,bell)
surface(4,3,128,rim)
# Soft amber internal relief under the pale translucent exumbrella.
def stomach(u,v):
    a=tau*v
    radius=.001+(.112+.01*cos(a*4))*sin(pi*u)**.53
    z=.132-.171*u+.01*sin(4*a)*sin(pi*u)
    return radial(radius,a,z),blend(coral,honey,.5+.5*sin(a*12+4*u))

surface(0,8,32,stomach)
for lobe in range(8):
    def pouch(u,v):
        a=(lobe+.5)*tau/8
        arc=tau*v
        w=.015+.34*sin(pi*u)**.5
        t=a+w*cos(arc)
        radius=.024+.195*u+.012*sin(3*arc)*sin(pi*u)
        z=.104-.085*u**2+.026*sin(arc)*sin(pi*u)**.46
        z+=.011*sin(8*pi*u+arc)
        return radial(radius,t,z),blend(carmine,gold,.42+.21*sin(arc)+.29*cos(8*pi*u))
    surface(0,10,10,pouch)


# The four food arms are convoluted folded curtains around denser central stems.
for n in range(4):
    direction=n*pi/2+.27
    reach=.59+rng.uniform(-.12,.115)
    phase=n*2.31

    def root(u):
        return direction+.53*sin(4.4*u+phase)+u*.47,.051+.045*sin(pi*u)+u*.022

    def stem(u,v):
        angle,d=root(u)
        x,y,_=radial(d,angle,0)
        r=(.024+.02*sin(pi*u))*(1-u*.92)
        a=tau*v+.6*sin(6*u)
        return (x+r*cos(a),y+r*sin(a),.015-reach*u),blend(carmine,gold,.3+.32*cos(3*a+11*u))
    surface(1,21,7,stem)

    for side in [-1,1]:
        def fringe(u,v):
            angle,d=root(u)
            wave=sin(14*pi*u+4.7*v+phase+side*.9)
            fold=sin(7*pi*u+1.5*v+phase)
            width=v*(.6+.65*sin(pi*u))*(1-.64*u**3)
            twist=angle+side*(.35+.39*fold+.34*wave)
            r=width*(.109+.019*fold+.012*cos(23*pi*u+side*phase))
            x,y,z=radial(d,angle,.02-reach*u)
            dx,dy,dz=radial(r,twist,z)
            height=z+width*(.026*wave+.009*cos(21*pi*u+v*5+phase))
            hue=blend(carmine,coral,.2+.53*v+.26*wave)
            return (x+dx,y+dy,height),blend(hue,opal,(.72+.16*fold)*v**2)
        surface(1,59,7,fringe,False)


# Eight separate bunches. Long strands taper in a weak sideways current.
for group in range(8):
    for strand in range(8):
        a=(group+.5)*tau/8+rng.uniform(-.215,.215)
        d,_,start=canopy(rng.uniform(.43,.694),a/tau)
        length=rng.uniform(.69,1.84)
        phase=rng.uniform(0,tau)
        width=rng.uniform(.0015,.0032)
        twist=rng.uniform(-.17,.21)
        shade=blend(coral,gold,rng.random())
        def filament(u,v):
            t=length*u
            ease=exp(-t*15)
            angle=a+twist*u+.044*(sin(13*t+phase)-ease*sin(phase))
            radius=d-.084*sin(2.1*u)+.017*(sin(12*t+phase)-ease*sin(phase))
            x,y,z=radial(radius,angle,start-t-(start+.04)*(1-ease))
            x+=.14*t**1.44+.024*sin(t*7+phase)*u
            y+=.06*t*sin(t*3.4+phase*.27)
            w=width*(1-.88*u)
            hue=blend(shade,opal,.55*u+.2*cos(15*t+phase))
            return (x+w*cos(v*tau),y+w*sin(v*tau),z),hue

        surface(2,27,3,filament)


# One mesh and four quadrature morphs keep adjacent tissue in phase.
name="Cyanea capillata"
mesh=bpy.data.meshes.new(name)
mesh.from_pydata(vertices, [], faces, shade_flat=False)
mesh.update()
assert not mesh.validate()
uv=mesh.uv_layers.new(name="Root to margin")
for face,coords,group in zip(mesh.polygons,mapping,groups):
    face.material_index=group
    for index,value in zip(face.loop_indices,coords):
        uv.data[index].uv=value
attr=mesh.color_attributes.new(name="Amber",type='FLOAT_COLOR',domain='POINT')
mesh.color_attributes.active_color=attr
for dest,source in zip(attr.data,pigment):
    dest.color=source
for title,alpha,roughness in materials:
    m=bpy.data.materials.new(title)
    m.use_nodes=True
    m.surface_render_method='BLENDED'
    m.use_backface_culling=False
    bsdf=m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs['Roughness'].default_value=roughness
    bsdf.inputs['Alpha'].default_value=alpha
    node=m.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name='Amber'
    node.location=(-360,280)
    m.node_tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
    mesh.materials.append(m)
obj=bpy.data.objects.new(name,mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
obj.shape_key_add(name="Rest")
scene=bpy.context.scene
scene.render.fps=24
scene.frame_start=0
scene.frame_end=84
for k in range(4):
    angle=k*pi/2
    key=obj.shape_key_add(name=f"Pulse {k+1}")
    for (x,y,z),d in zip(vertices,key.data):
        depth=max(0,-z-.04)
        t=angle+.7*z-5*depth
        weight=min(1,(x*x+y*y)*11)
        flex=cos(t)*weight*exp(-3.6*depth)
        stretch=1-.115*flex
        sway=.065*depth
        d.co=(x*stretch+sway*sin(t),
              y*stretch+sway*.69*cos(t-.68),
              z+.029*cos(angle-.46)*exp(-depth)-.033*flex)
    for frame in range(0,85,3):
        a=frame*tau/84
        key.value=.5+.5*cos(a+.22*sin(a)-angle)
        key.keyframe_insert("value",frame=frame)
mesh.shape_keys.animation_data.action.name='Cyanea • bell pulse'
scene.frame_set(0)
print("Geometry",len(vertices),"vertices",len(mesh.loop_triangles),"triangles",
      min(f.area for f in mesh.loop_triangles),"minimum area",flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'medusa.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'medusa.glb'),export_format='GLB',
    export_animations=True,export_frame_range=True,export_vertex_color='MATERIAL',
    export_yup=True,export_morph_normal=True)
