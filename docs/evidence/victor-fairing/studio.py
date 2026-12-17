import sys,bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
s=bpy.context.scene
r=s.render
r.engine="CYCLES"
s.cycles.samples=64
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.027
s.cycles.adaptive_min_samples=8
s.cycles.max_bounces=0
s.cycles.use_denoising=False
s.cycles.sample_clamp_indirect=2
r.resolution_x,r.resolution_y,r.resolution_percentage=1920,860,100
r.image_settings.file_format='JPEG'
r.image_settings.quality=96
r.filepath=sys.argv[-1]
r.film_transparent=False
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=0
def obj(name,data,loc,target):
 o=bpy.data.objects.new(name,data)
 s.collection.objects.link(o)
 o.location=loc
 o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 return o
c=s.camera=obj("Survey",bpy.data.cameras.new("Survey"),(86,-104,21),(0,0,1))
c.data.lens=50
c.data.sensor_fit='HORIZONTAL'
bpy.context.view_layer.update()
points=[o.matrix_world@v.co for o in s.objects if o.type=='MESH' for v in o.data.vertices]
def bounds():
 p=[world_to_camera_view(s,c,v) for v in points]
 return min(v.x for v in p),max(v.x for v in p),min(v.y for v in p),max(v.y for v in p)
a,b,d,e=bounds()
c.data.lens*=.912/(b-a)
a,b,d,e=bounds()
c.data.shift_x=(a+b-1)/2
c.data.shift_y=(d+e-1)/2*r.resolution_y/r.resolution_x
print(bounds())
def light(loc,target,size,power,color):
 l=bpy.data.lights.new('Panel','AREA')
 l.energy=power
 l.color=color
 l.shape='DISK'
 l.size=size
 obj('Panel',l,loc,target)
light((-22,-20,19),(0,-15,1),15,115000,(.32,.82,1))
light((14,18,38),(0,12,1),34,54000,(.73,.92,1))
light((18,-57,14),(0,-38,2),18,19500,(.76,.93,1))
light((18,-15,-21),(0,-10,0),28,12000,(.22,.61,.98))
light((-17,48,6),(0,40,0),20,26000,(.25,.75,1))
s.world=w=bpy.data.worlds.new("Pelagic")
w.use_nodes=True
n=w.node_tree.nodes
link=w.node_tree.links.new
coord=n.new('ShaderNodeTexCoord')
split=n.new('ShaderNodeSeparateXYZ')
link(coord.outputs['Window'],split.inputs[0])
grad=n.new('ShaderNodeValToRGB')
link(split.outputs[1],grad.inputs[0])
g=grad.color_ramp
g.elements[0].color=(.002,.009,.023,1)
g.elements[1].color=(.073,.331,.53,1)
g.elements.new(.52).color=(.012,.082,.155,1)
g.interpolation='B_SPLINE'
link(grad.outputs[0],n['Background'].inputs[0])
w.cycles.sampling_method='NONE'
bpy.ops.render.render(write_still=True)
