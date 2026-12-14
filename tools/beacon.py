"""Regenerate beacon.js with blender -b -t 2 --factory-startup --python tools/beacon.py."""
from pathlib import Path
from math import pi, sin, cos
import base64
import struct
import bpy
import bmesh
from mathutils import Vector, Matrix

# Blender Z up, metres above the sea. Model one sector of each radial array.
bpy.ops.wm.read_factory_settings(use_empty=True)
cream, white, shadow = 'e6dbbe', 'fff3d9', 'b9af98'
red, red_hi, red_lo = 'af3024', 'ce4932', '80261f'
iron, lead, dark, brass = '293334', '495458', '171e21', 'c68a44'
stone = ['686962', '7a7970', '878577', '747268', '949285']
objects = {}
palette = []


def solid(points, faces, paint, repeat=1, layer=0):
    key = (repeat, layer)
    if key not in objects:
        objects[key] = bmesh.new()
    bm = objects[key]
    verts = [bm.verts.new(v) for v in points]
    if paint not in palette:
        palette.append(paint)
    for face in faces:
        bm.faces.new([verts[i] for i in face]).material_index = palette.index(paint)


# Hexahedra: counterclockwise footprint followed by matching top vertices.
sides = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5),
         (2, 3, 7, 6), (3, 0, 4, 7)]


def box(paint, center, size, repeat=1, tilt=0, angle=0):
    rot = Matrix.Rotation(angle, 3, 'Z') @ Matrix.Rotation(tilt, 3, 'X')
    pos = Matrix.Rotation(angle, 3, 'Z') @ Vector(center)
    pts = [pos + rot @ Vector((x*size[0]/2, y*size[1]/2, z*size[2]/2))
           for z in (-1, 1) for x, y in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    solid(pts, sides, paint, repeat)


def arc(paint, z, h, r, width, count, repeat, a=0, gap=0):
    pts = [(sin(t)*d, -cos(t)*d, v) for v in (z, z+h)
           for d, t in [(r, a-pi/count+gap), (r, a+pi/count-gap),
                        (r-width, a+pi/count-gap), (r-width, a-pi/count+gap)]]
    solid(pts, sides, paint, repeat)


def shell(z, r, bands, n=32, layer=0):
    # A lathed profile with alternating painted courses.
    for height, radius, paint in bands:
        pts = [(sin(a)*d, -cos(a)*d, v) for v, d in [(z,r),(height,radius)]
               for a in (-pi/n, pi/n)]
        solid(pts, [(0,1,3,2)], paint, n, layer)
        z, r = height, radius


# Dressed granite footing with staggered joints. Each fourth stone course
# segment repeats around the tower, with a different bond on the next row.
shell(7, 4.1, [(8.98, 3.78, iron), (9, 3.3, lead)])
for j in range(4):
    for k in range(6):
        arc(stone[(k*3+j)%5], 7.72+j*.31, .293, 4.06-j*.052, .28, 24, 4,
            (k+j*.5)*pi/12, .003)
shell(8.94, 3.92, [(9.09,3.92,lead),(9.19,3.78,stone[4]),(9.2,3.42,shadow),
                   (9.46,3.42,shadow),(9.53,3.35,white),
                   (14.94,2.9,cream),(15.04,2.895,red_hi),(18.95,2.57,red),
                   (19.03,2.56,red_lo),(19.09,2.555,shadow),(23.41,2.19,cream),
                   (23.41,2.32,shadow),(23.6,2.32,white),(23.64,2.2,shadow),
                   (24.2,2.2,cream),(24.64,2.81,shadow),(24.64,3.17,iron),
                   (24.81,3.17,lead),(24.81,3.24,iron),(24.98,3.24,white),
                   (25.03,3.18,white),(25.03,1.91,lead),(25.16,1.91,iron),
                   (25.16,1.83,red_lo),(26.04,1.83,red),(26.04,1.95,red_lo),
                   (26.18,1.95,iron),(26.18,.01,lead)])
# Corbels, gallery standards, rails and brass handrail.
box(iron,(0,-2.51,24.14),(.16,.19,1.37),16,.78)
box(iron,(0,-3.04,25.65),(.087,.087,1.29),16)
box(lead,(0,-3.04,25.12),(.17,.17,.20),16)
for h, c, width in [(25.34,iron,.057),(25.78,iron,.057),(26.24,brass,.095)]:
    arc(c,h,width,3.105,width,32,32)

# Lantern panes with paired mullions, dark gaskets, bright lens and lens ribs.
shell(26.17,1.73,[(28.68,1.73,'80b5be')],12,2)
box(iron,(0,-1.73,27.42),(.105,.13,2.6),12,angle=pi/12)
box(lead,(0,-1.8,27.42),(.036,.025,2.54),12,angle=pi/12)
for h in (26.45,28.32):
    arc(iron,h,.045,1.78,.08,12,12)
shell(26.18,.48,[(26.52,.48,brass),(26.52,.86,iron),(26.62,.86,brass),
                  (26.62,.01,iron)])
shell(26.57,.48,[(26.88,.81,'ffbf53'),(27.11,.91,'ffdd78'),
                  (27.77,.91,'fffada'),(28.01,.81,'ffdd78'),(28.27,.48,'ffbf53')],24,1)
for i in range(6):
    z = 26.86+i*.218
    shell(z,.79,[(z+.05,.965,'ffe99d'),(z+.082,.8,'ffc56a')],24,1)
shell(28.23,.54,[(28.33,.54,brass),(28.33,.32,iron),(28.69,.32,lead)])
shell(28.64,.01,[(28.64,1.94,iron),(28.79,1.94,iron),(28.79,2.06,red_lo),
                  (28.92,2.06,red_hi),(29.1,1.91,red),(29.63,1.34,red),
                  (29.97,.72,red_hi),(30.1,.34,red),(30.22,.34,iron),
                  (30.24,.22,brass),(30.49,.22,lead),(30.49,.31,iron),
                  (30.72,.055,iron),(31.34,.045,iron),(31.39,.125,brass),
                  (31.53,.125,brass),(31.61,.01,brass)])
for y,z,h,a in [(1.635,29.36,.82,-.82),(1.03,29.81,.74,-1.07),(.53,30.05,.44,-1.23)]:
    box(red_lo,(0,-y,z),(.055,.06,h),16,a)

# Recessed-looking sash windows on three levels, with a sill and drip mould.
for level, z in enumerate((12.92,16.98,21.34)):
    r = 3.35-.083*(z-9.53)
    a = pi/4 if level==1 else 0
    def detail(c, w, d, h, x, depth, dz):
        box(c,(x,-r-depth+.083*dz,z+dz),(w,d,h),4,-.083,a)
    detail(white,1.03,.22,1.8,0,.03,0)
    detail(iron,.81,.09,1.55,0,.153,0)
    detail('3c626c',.65,.03,1.37,0,.203,0)
    detail('86a2a1',.65,.02,.38,0,.227,.465)
    detail(cream,.056,.045,1.4,0,.24,0)
    for dz in [-.23,.23]:
        detail(cream,.68,.045,.05,0,.24,dz)
    detail(lead,1.21,.47,.14,0,.13,-.93)
    detail(white,1.16,.37,.14,0,.115,.91)

# Sea-facing entry and steps
for i in range(8):
    box(stone[i%4],(0,-6.57+i*.37,7.7+i*.09),(2.07,.4,.24+i*.18))
box(lead,(0,-3.82,9.12),(2.2,1.01,.22))
box(cream,(0,-3.34,10.48),(1.95,.47,2.64))
box(iron,(0,-3.6,10.4),(1.6,.17,2.4))
for i in range(7):
    box(red if i%2 else red_lo,((i-3)*.19,-3.71,10.38),(.18,.08,2.23))
for z in (9.68,11.03):
    box(iron,(-.42,-3.76,z),(.56,.06,.098))
box(brass,(.44,-3.81,10.21),(.12,.1,.22))
box(lead,(0,-3.52,11.81),(2.19,1.05,.19),tilt=.16)
for s in [-1,1]:
    box(iron,(s*.9,-3.47,11.49),(.107,.11,1.04),tilt=.87)

# Triangulate in Blender and bake face paint. Preserve independent face
# normals at runtime. Quantize to mm, with one palette byte per triangle.
data = bytearray()
for (count,layer), bm in objects.items():
    mesh = bpy.data.meshes.new('Skeld')
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(f'Skeld ×{count}',mesh)
    bpy.context.collection.objects.link(obj)
    assert not mesh.validate()
    mesh.calc_loop_triangles()
    data.extend(struct.pack('<BBHH',count,layer,len(mesh.vertices),len(mesh.loop_triangles)))
    for v in mesh.vertices:
        data.extend(struct.pack('<hhh',*(round(x*1000) for x in v.co)))
    for tri in mesh.loop_triangles:
        data.extend(struct.pack('<HHHB',*tri.vertices,tri.material_index))

source = """// Generated by tools/beacon.py in Blender. Do not edit by hand.
import * as T from 'three'
const colors = [PAINT].map(c=>new T.Color(c))
const baked = 'DATA'

export function lighthouse(){
  const root = new T.Group()
  const metal = new T.MeshStandardMaterial({vertexColors:true, roughness:.78})
  const lens = new T.MeshStandardMaterial({vertexColors:true, emissive:0xffbd52})
  const glass = new T.MeshStandardMaterial({vertexColors:true, transparent:true,
    opacity:.23, roughness:.14, depthWrite:false})
  const layers = [metal,lens,glass].map(material=>({material,position:[],color:[]}))
  const bytes = Uint8Array.from(atob(baked),c=>c.charCodeAt(0))
  const view = new DataView(bytes.buffer)
  let p=0
  const word=()=>{p+=2;return view.getInt16(p-2,true)}
  while(p<bytes.length){
    const repeat=bytes[p++], layer=layers[bytes[p++]], nv=word(), nf=word()
    const points=Array.from({length:nv},()=>[word()/1000,word()/1000,word()/1000])
    const start=p
    for(let k=0;k<repeat;k++){
      const angle=k*2*Math.PI/repeat, c=Math.cos(angle), s=Math.sin(angle)
      p=start
      for(let i=0;i<nf;i++){
        for(let v=0;v<3;v++){
          const [x,y,z]=points[word()]
          layer.position.push(c*x-s*y,z,-s*x-c*y)
        }
        const {r,g,b}=colors[bytes[p++]]
        for(let v=0;v<3;v++)layer.color.push(r,g,b)
      }
    }
  }
  for(const {position,color,material} of layers){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
    geometry.computeVertexNormals()
    root.add(new T.Mesh(geometry,material))
  }
  root.userData.update=(t,disabled)=>{
    metal.color.setScalar(disabled?.42:1)
    lens.color.setScalar(disabled?.035:1)
    lens.emissiveIntensity=disabled?0:.8+3*Math.max(0,Math.cos(t*2))**14
    glass.opacity=disabled?.53:.23
  }
  root.userData.update(0,false)
  return root
}
"""
output = Path(__file__).resolve().parents[1] / 'beacon.js'
output.write_text(source.replace('PAINT', ','.join('0x'+c for c in palette))
                  .replace('DATA',base64.b64encode(data).decode()))
