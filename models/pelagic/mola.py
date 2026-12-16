"""Original Mola mola study. Blender 4.3, metres, nose toward +Y.
Run blender -b -t 2 --factory-startup --python-exit-code 1 -P models/pelagic/mola.py
"""
from pathlib import Path
from math import cos, sin, exp, pi, tau, sqrt, copysign
from random import Random
from bisect import bisect_right
import bpy
from mathutils import Vector, noise

out = Path(__file__).resolve().parents[2] / 'results/pelagic'
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 60
rng = Random(145008)
noise.seed_set(217)
identity = bpy.data.objects.new("Ocean sunfish · 165 cm", None)
bpy.context.collection.objects.link(identity)
identity.empty_display_size = .1


def clamp(t):
    return max(0., min(1., t))


def mix(a, b, k):
    return tuple(x + clamp(k)*(y-x) for x, y in zip(a, b))


def scale(a, f):
    return tuple(clamp(t*f) for t in a)


def profile(table, t):
    """Chord, thickness, height and offset interpolate between sculpted sections."""
    i = max(0, min(len(table)-2, bisect_right([r[0] for r in table], t)-1))
    a, b, c, d = [table[k] for k in (max(0,i-1), i, i+1, min(i+2,len(table)-1))]
    s = c[0]-b[0]
    w = clamp((t-b[0])/s)
    return tuple(
        b[j] + w*w*(3-2*w)*(c[j]-b[j])
        + w*(1-w)*s*((1-w)*(c[j]-a[j])/(c[0]-a[0]) - w*(d[j]-b[j])/(d[0]-b[0]))
        for j in range(1, len(b)))


class Skin:
    def __init__(self):
        self.points, self.quads, self.tones, self.uv, self.weights = [], [], [], [], []

    def loft(self, rows, cols, point, reverse=False, motion=None):
        base = len(self.points)
        for i in range(rows+1):
            for j in range(cols):
                p, tone = point(i/rows, tau*j/cols)
                self.points.append(p)
                self.weights.append((motion, i/rows))
                self.tones.append((*tone, 1.))
        for i in range(rows):
            for j in range(cols):
                k = base + i*cols
                a, b = k+j, k+(j+1)%cols
                q = (a, b, b+cols, a+cols)
                uv = [(u/cols,v/rows) for u,v in ((j,i),(j+1,i),(j+1,i+1),(j,i+1))]
                self.quads.append(q[::-1] if reverse else q)
                self.uv.append(uv[::-1] if reverse else uv)

    def build(self, title, rough):
        m = bpy.data.meshes.new(title)
        m.from_pydata(self.points, [], self.quads, shade_flat=False)
        m.update()
        assert not m.validate()
        uv = m.uv_layers.new(name="Section UV")
        for face, coords in zip(m.polygons, self.uv):
            for i, pair in zip(face.loop_indices, coords):
                uv.data[i].uv = pair
        attr = m.color_attributes.new(name="Pigment", type='FLOAT_COLOR', domain='POINT')
        m.color_attributes.active_color = attr
        for dest, tone in zip(attr.data, self.tones):
            dest.color = tone
        mat = bpy.data.materials.new(title)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes["Principled BSDF"]
        bsdf.inputs['Roughness'].default_value = rough
        node = mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name = attr.name
        node.location = (-300,260)
        mat.node_tree.links.new(node.outputs['Color'], bsdf.inputs['Base Color'])
        m.materials.append(mat)
        obj = bpy.data.objects.new(title, m)
        bpy.context.collection.objects.link(obj)
        obj.parent = identity
        print(title, len(m.loop_triangles), 'triangles, minimum area',
              min(f.area for f in m.loop_triangles))
        return obj


hide, eye, fans = Skin(), Skin(), Skin()
# y, crown, belly, half breadth. The fin bases continue the back and belly.
stations = [
    (-.637, .067, -.060, .009), (-.598, .255, -.241, .031),
    (-.532, .357, -.341, .054), (-.422, .435, -.408, .084),
    (-.268, .486, -.463, .126), (-.118, .496, -.494, .159),
    (.108, .492, -.492, .187), (.287, .477, -.453, .19),
    (.455, .452, -.382, .17), (.607, .381, -.302, .145),
    (.71, .275, -.226, .114), (.747, .169, -.168, .085),
    (.779, .083, -.104, .066), (.807, .038, -.049, .048),
    (.814, .016, -.026, .009)
]
ink = (.008, .014, .022)
slate = (.078, .108, .132)
pewter = (.215, .268, .284)
pearl = (.58, .615, .58)
sand = (.55, .467, .289)


def cheek(y, z):
    top, low, r = profile(stations, y)
    h = (2*z-top-low)/(top-low)
    x = r*sqrt(max(0,1-h*h))
    # Rounded forehead and lower cheek lobes, recessed eye, gill and lateral ridge.
    x += .024*exp(-((y-.52)/.145)**2-((z+.107)/.11)**2)
    x -= .018*exp(-((y-.60)/.067)**2-((z-.155)/.067)**2)
    x -= .013*exp(-((y-.337-.14*z)/.035)**2-(z/.10)**2)
    x += .009*exp(-((z-.077-.17*y)/.035)**2-((y+.1)/.37)**2)
    return x


# Pale, uneven dermal patches distributed independently on both flanks.
flecks = {s: [(rng.uniform(-.54,.715),rng.uniform(-.454,.41),
               rng.uniform(.011,.043),rng.uniform(.18,.46)) for _ in range(165)]
          for s in (-1,1)}


def body(u, a):
    y = .814 - 1.451*(.5-.5*cos(pi*u))
    top, low, r = profile(stations,y)
    z = .5*(top+low+(top-low)*sin(a))
    s = 1 if cos(a)>0 else -1
    x = s*(cheek(y,z)-r*abs(cos(a)))*min(1,abs(cos(a))*5) + r*cos(a)
    cloud = noise.noise(Vector((x*8,y*6,z*8)))
    grain = noise.noise(Vector((x*29,y*32,z*34)))
    # Fine horizontal ripples fan out from the cheek towards the clavus.
    furrow = (z-.028)/(1.-.49*y)+.008*cloud
    fold = (.5+.5*cos(59*furrow+.36*sin(17*furrow)))**2
    fold *= clamp((.28-y)*4)*exp(-((z-.015)/.28)**2)
    x *= 1.+.025*cloud+.014*grain-.032*fold
    # Slightly broken dorsal saddle and a warm, reflective lower flank.
    shade = z+.059*cloud+.017*grain+.045*sin(4*y)
    c = mix(slate, pewter, (.345-shade)*3.5)
    c = mix(c, pearl, (-.07-shade)*2.9)
    c = scale(c, .90+.37*cloud+.28*grain-.24*fold)
    pigment = 0.
    for cy,cz,sigma,strength in flecks[s]:
        if abs(y-cy)>2*sigma:continue
        pigment = max(pigment, strength*exp(-((y-cy)/sigma)**2-((z-cz)/(.78*sigma))**2))
    c = mix(c, pearl, pigment*min(1,abs(cos(a))*3))
    occlusion = .6*exp(-((y-.6)/.085)**2-((z-.155)/.082)**2)
    occlusion += .57*exp(-((y-.32-.12*z)/.048)**2-(z/.101)**2)
    occlusion += .30*exp(-((y-.2)/.105)**2-((z-.016)/.076)**2)
    c = scale(c, 1.-occlusion-.34*exp(-((y+.556)/.059)**2))
    return (x,y,z),c


hide.loft(92,76,body)


def bead(mesh, center, radii, tone, rows=7, cols=14):
    def sample(u,a):
        b = (u-.5)*(pi-.022)
        x,y,z = center
        rx,ry,rz = radii
        return (x+rx*cos(b)*cos(a),y+ry*cos(b)*sin(a),z+rz*sin(b)),tone
    mesh.loft(rows,cols,sample)


for s in (-1,1):
    # Eyelid, amber iris ring, pupil and reflected pinlight.
    Y,Z = .60,.155
    X = cheek(Y,Z)
    def orbit(u,a):
        d = .074-.054*u
        y,z = Y+d*cos(a), Z+d*.91*sin(a)
        lift = .019*sin(pi*u)**1.8+.021*u-.004
        c = mix(pewter,sand,.5*u+.17*sin(a))
        return (s*(cheek(y,z)+lift),y,z),scale(c,.53+.2*sin(a)+.095*cos(18*a))
    hide.loft(6,26,orbit,s<0)
    bead(eye,(s*(X+.020),Y,Z),(.024,.039,.037),ink,10,24)
    bead(eye,(s*(X+.03),Y+.009,Z),(.019,.029,.028),(.34,.205,.085),8,20)
    bead(eye,(s*(X+.04),Y+.012,Z),(.014,.022,.022),(.002,.006,.009),8,20)
    bead(eye,(s*(X+.053),Y+.014,Z+.011),(.003,.0044,.004),(.65,.83,.90),5,9)
    # Gill opening protected by a curved pale operculum.
    def cleft(u,a):
        z = .145-.153*u
        y = .35-.042*sin(u*pi)+.005*u
        w = .013*(.18+sin(u*pi)**.6)
        y += w*cos(a)
        return (s*(cheek(y,z)+.004+w*sin(a)),y,z),mix(ink,pewter,.39*cos(a))
    hide.loft(14,9,cleft,s<0)
    for j in range(2):
        y,z=.703-.022*j,.106+.011*j
        bead(hide,(s*cheek(y,z),y,z),(.004,.006,.0045),ink,5,8)

# Continuous puckered lip folds around a dark aperture.
def mouth(u,a):
    d = .077-.064*u
    x,z = .84*d*cos(a),-.008+d*.78*sin(a)
    y = .779+.042*sin(pi*u*.79)+.004*sin(a)+.003*sin(2*a)
    c = mix((.34,.25,.166),(.70,.553,.37),sin(u*pi))
    return (x,y,z),scale(c,.93+.076*cos(14*a))
hide.loft(8,28,mouth,True)
bead(hide,(0,.814,-.008),(.024,.007,.023),(.035,.020,.017),7,18)

# The short scalloped clavus acts as a rudder, with pale ossicles at its margin.
def clavus(u,a):
    j = .5+.5*sin(a)
    corrugation = cos(11*tau*j+.16*sin(5*a))
    z = (.303+.021*sin(pi*u)-.032*u*u)*sin(a)+.004
    y = -.461-.354*u+.153*u*sin(a)**2+.009*u**4*corrugation
    x = (.049*(1.-u)**.8+.0012)*cos(a)*(1.+.13*corrugation)
    col = mix(slate,pewter,.47+.28*corrugation-.33*sin(a))
    col = mix(col,pearl, .7*u**5*(1-corrugation)*.5)
    return (x,y,z),col
fans.loft(11,176,clavus,motion='rudder')

# Sweep of the opposed fins. The leading edge is thicker than the trailing membrane.
for s in (-1,1):
    def blade(u,a):
        y0,y1,r = profile([(0,-.55,-.153,.063),(.2,-.567,-.229,.056),
            (.58,-.526,-.333,.039),(.9,-.553,-.453,.016),
            (.985,-.547,-.515,.008),(1,-.538,-.535,.002)],u)
        chord = .5+.5*cos(a)
        ray = .5+.5*cos(17*tau*chord+.25*sin(u*4))
        y = y0+(y1-y0)*chord-.018*ray*(1.-chord)**8*sin(u*pi)
        z = s*(.281+(.812 if s>0 else .749)*u)
        x = r*sin(a)*(.57+.55*chord+.095*ray)
        color = mix(pewter,slate,u*2.2+.22*s)
        color = mix(color,ink,.47*u+.13*(1.-chord))
        color = mix(color,pearl,.29*(1.-chord)**6+.37*u**18)
        return (x,y,z),scale(color,.80+.26*ray+.09*sin(chord*51))
    fans.loft(22,48,blade,s>0,'back' if s>0 else 'lower')

    def paddle(u,a):
        chord=.5+.5*cos(a)
        ray=.5+.5*cos(8*tau*chord)
        w=.043+.065*sin(1.92*u)
        x=s*(.148+.158*u+.025*sin(u*pi)+.002*ray*u)
        y=.278-.237*u+.046*sin(a)*(1.-.985*u)-.024*u*sin(a)**2
        z=-.013+w*cos(a)+.049*u
        c=mix(pewter,slate,.3+u)
        return (x,y,z),mix(scale(c,.8+.46*ray),pearl,.40*u**6)
    fans.loft(10,42,paddle,s>0,'left' if s<0 else 'right')

hide.build('Mola • skin',.59)
eye.build('Mola • cornea',.22)
obj = fans.build('Mola • rays',.54)
obj.shape_key_add(name='Rest')
for k in range(4):
    ph = k*pi/2
    key = obj.shape_key_add(name='Sweep '+str(k+1),from_mix=False)
    for dest,(x,y,z),(part,u) in zip(key.data,fans.points,fans.weights):
        if part in ('back','lower'):
            f = clamp((u-.12)/.88)
            lag = ph-.56*f+.33*(y+.4)
            x += .305*f**1.2*sin(lag)
            # Centre the two unipolar flex keys at half influence each.
            bias = 2*(-.56*f+.33*(y+.4))
            z -= copysign(.016*f**1.5,z)*(1+cos(bias)-sin(bias))
            y += .018*f*cos(lag)
        elif part=='rudder':
            x += .025*u**2*sin(ph-.72)
        else:
            a=ph+.5 if part=='left' else ph+.7
            x += copysign(.047,x)*u*sin(a-.42*u)
            z += .032*u*cos(a-.42*u)
            y += .027*u*sin(a-.42*u)
        dest.co = x,y,z
    for frame in range(0,61,3):
        key.value = .5+.5*cos(frame*tau/60-ph)
        key.keyframe_insert('value',frame=frame)
# Double-frequency shortening follows the arc of each sweeping fin.
for k in range(2):
    key = obj.shape_key_add(name='Flex '+str(k+1),from_mix=False)
    for dest,(x,y,z),(part,u) in zip(key.data,fans.points,fans.weights):
        if part not in ('back','lower'):
            continue
        f = clamp((u-.12)/.88)
        lag = -.56*f+.33*(y+.4)
        v = cos(2*lag) if k==0 else -sin(2*lag)
        dz = copysign(.064*f**1.5,z)*v
        dest.co = x,y,z+dz
    for frame in range(0,61,2):
        key.value = .5+.5*cos(frame*2*tau/60-k*pi/2)
        key.keyframe_insert('value',frame=frame)
obj.data.shape_keys.animation_data.action.name='Mola • paired fin sweep'
scene.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'mola.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'mola.glb'),export_format='GLB',
    export_animations=True,export_frame_range=True,export_vertex_color='MATERIAL',
    export_yup=True,export_morph_normal=True)
