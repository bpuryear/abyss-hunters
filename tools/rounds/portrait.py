import sys,bpy
from mathutils import Vector
from pathlib import Path
root=Path(sys.argv[-2])
output=Path(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
r=s.render
r.engine="CYCLES"
s.cycles.samples=68
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_min_samples=6
s.cycles.adaptive_threshold=.023
s.cycles.max_bounces=0
s.cycles.use_denoising=False
r.resolution_x,r.resolution_y,r.resolution_percentage=1840,1380,100
r.image_settings.file_format='JPEG'
r.image_settings.quality=96
r.filepath=str(output)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.2
def obj(name,data,loc,target):
 o=bpy.data.objects.new(name,data)
 s.collection.objects.link(o)
 o.location=loc
 o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 return o
c=s.camera=obj("Portrait",bpy.data.cameras.new("Portrait"),(10,-6.9,6.3),(0,-.075,.05))
c.data.lens=65
c.data.sensor_fit='HORIZONTAL'
c.data.shift_x=-.052
c.data.shift_y=-.064
for model,height in [('Torpedo',-1.05),('Vertical',1.05)]:
 with bpy.data.libraries.load(str(root/(model+'.blend'))) as (src,to):
  to.objects=src.objects
 for o in to.objects:
  o.location+=c.rotation_euler.to_matrix()@Vector((0,height,0))
  s.collection.objects.link(o)
s.frame_set(24)
def light(loc,size,power,color):
 l=bpy.data.lights.new('Panel','AREA')
 l.energy=power
 l.color=color
 l.shape='RECTANGLE'
 l.size=size
 l.size_y=size*1.7
 obj('Panel',l,loc,(0,0,0))
light((-3,.9,3),3.7,460,(.40,.78,1))
light((2.8,3.5,5),5.3,375,(1,.93,.85))
light((2.9,-3.9,2.1),2.1,125,(.95,.89,.8))
light((2,.2,-2.8),3,115,(.29,.65,1))
light((-2,-4,1),1.5,120,(.4,.84,1))
s.world=w=bpy.data.worlds.new("North Atlantic")
w.use_nodes=True
n=w.node_tree.nodes
link=w.node_tree.links.new
coord=n.new('ShaderNodeTexCoord')
split=n.new('ShaderNodeSeparateXYZ')
link(coord.outputs['Window'],split.inputs[0])
grad=n.new('ShaderNodeValToRGB')
link(split.outputs[1],grad.inputs[0])
g=grad.color_ramp
g.elements[0].color=(.002,.006,.012,1)
g.elements[1].color=(.043,.14,.2,1)
g.elements.new(.66).color=(.006,.035,.056,1)
g.interpolation='B_SPLINE'
link(grad.outputs[0],n['Background'].inputs[0])
w.cycles.sampling_method='NONE'
bpy.ops.render.render(write_still=True)
