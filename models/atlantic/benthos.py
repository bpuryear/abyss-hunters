"""Rebuild the original benthic studies. Run at the repository root:
blender -t 2 -b --python models/atlantic/benthos.py
Set BED=kelp,kelp_fan,kelp_spire to export only the three animated stands.
Set BENTHOS_PROOF=1 for two shaded proofs of each model in /tmp.
Local Z is up, metres. The tiled UVs follow the axes of tubes and blades.
"""
import bpy, os, random
from pathlib import Path
from math import sin, cos, pi, tau, sqrt, exp
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

out = Path("results/atlantic").resolve()
out.mkdir(parents=True, exist_ok=True)
Z = V((0,0,1))
X = V((1,0,0))
Y = V((0,1,0))
R = random.Random()
rand = R.uniform
def color(hexcode):
    return V(tuple((i/255)**2.2 for i in bytes.fromhex(hexcode)))

def clamp(v, a=0, b=1):
    return min(b,max(a,v))

def unit(phi):
    return X*cos(phi)+Y*sin(phi)

def signed(x,p):
    return abs(x)**p * (1 if x>=0 else -1)

def begin():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.render.fps=24
    bpy.context.scene.frame_start=0
    bpy.context.scene.frame_end=120
    layers.clear()

class Surface:
    def __init__(self,name,rough,rock=False):
        self.name=name
        self.rough=rough
        self.rock=rock
        self.points=[]
        self.paints=[]
        self.faces=[]
        self.uv=[]
        layers.append(self)

    def pt(self,p,c):
        self.points.append(V(p))
        self.paints.append(c)
        return len(self.points)-1

    def strip(self,a,b,t0,t1,closed=True):
        # Rings wind counterclockwise about the direction of growth.
        n=max(len(a),len(b))-(0 if closed else 1)
        for i in range(n):
            j=(i+1)%max(len(a),len(b))
            x,y=i/n,(i+1)/n
            if len(a)==1:
                self.faces.append((a[0],b[j],b[i]))
                self.uv.extend([((x+y)/2,t0),(y,t1),(x,t1)])
            elif len(b)==1:
                self.faces.append((a[i],a[j],b[0]))
                self.uv.extend([(x,t0),(y,t0),((x+y)/2,t1)])
            else:
                self.faces.append((a[i],a[j],b[j],b[i]))
                self.uv.extend([(x,t0),(y,t0),(y,t1),(x,t1)])

    def tube(self,stations,n):
        """Parallel-transport a local frame along an irregular tapered path."""
        prev=None
        m=len(stations)-1
        for i,(p,r,c) in enumerate(stations):
            w=(stations[min(m,i+1)][0]-stations[max(i-1,0)][0]).normalized()
            if not i:
                u=w.orthogonal().normalized()
            else:
                u=(u-w*u.dot(w)).normalized()
            v=w.cross(u)
            if r==0: ring=[self.pt(p,c)]
            else:
                ring=[self.pt(p+(u*cos(tau*j/n)+v*sin(tau*j/n))*r,c)
                      for j in range(n)]
            if prev: self.strip(prev,ring,(i-1)/m,i/m)
            prev=ring

    def build(self):
        m=bpy.data.meshes.new(self.name)
        m.from_pydata(self.points,[],self.faces)
        assert not m.validate(verbose=True)
        m.update()
        m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
        if self.rock:
            m.set_sharp_from_angle(angle=.62)
        attr=m.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
        # glTF COLOR_0 stores linear reflectance in the unit interval.
        attr.data.foreach_set('color',[clamp(q) for c in self.paints for q in (*c,1)])
        uv=m.uv_layers.new(name='Growth')
        uv.data.foreach_set('uv',[v for pair in self.uv for v in pair])
        mat=bpy.data.materials.new(self.name)
        mat.use_nodes=True
        mat.use_backface_culling=False
        node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name='Pigment'
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value=self.rough
        mat.node_tree.links.new(node.outputs[0],shader.inputs['Base Color'])
        m.materials.append(mat)
        obj=bpy.data.objects.new(self.name,m)
        bpy.context.collection.objects.link(obj)
        print('LAYER',self.name,len(m.vertices),sum(len(f)-2 for f in self.faces))
        return obj

layers=[]

def stone(layer,dx,dy,r,depth,h,n,p,seed,cold=True):
    """Chipped superellipsoid with oblique mineral seams and a tidal rind."""
    rng=random.Random(seed)
    a=rng.random()*tau
    u,v=unit(a),unit(a+pi/2)
    side=color('38424a' if cold else '594744')
    top=color('798183' if cold else '989381')
    seam=color('b5afa0')
    algae=color('7c8270' if cold else 'ad5c69')
    def sample(t,b):
        # Contract the final latitude rings to avoid a star of long skinny
        # facets converging at the pole of an otherwise boxy stone.
        w=cos(b)**(p+(1-p)*sin(b)**6)
        x,y=w*signed(cos(t),p),w*signed(sin(t),p)
        z=signed(sin(b),p)
        d=1+.071*sin(3*t+a+2*b)+.035*cos(5*t+3*b)+.034*sin(8*t+4*b)
        e=.075*sin(4*x+4*y+a)+.048*cos(7*x-9*y-4*z)+.04*sin(9*x+6*y+4*z)
        xx=(x*d+.13*z)*r
        yy=(y*d+.08*z)*depth
        zz=h*clamp((1+z+e+.15*x-.07*y)*.58-.12,0,1.4)
        f=5.4*z+2.5*x-.7*y+.25*sin(4*y+3*x)+a
        stria=.5+.5*cos(f*4)
        k=.45+.34*cos(f)+.16*sin(3*f+7*x)
        c=side.lerp(top,clamp(k))
        c=c.lerp(seam,.48*exp(-52*(sin(f*.74)**2)))
        mottling=.47*sin(6*x+7*y+a)+.36*cos(9*x-11*y)+.27*sin(14*z+19*y)
        c=c.lerp(algae,clamp((mottling-.36)*1.6))
        c*=clamp(.35+zz/h,.28,1)*(.78+.25*stria)
        return V((dx,dy,zz))+u*xx+v*yy,c
    rows=n//2
    prior=None
    for i in range(rows+1):
        ring=[]
        for j in range(1 if i in (0,rows) else n):
            b=(i/rows-.5)*pi
            t=j/n*tau
            pt,c=sample(t,b)
            if i not in (0,rows):
                pt+=V((rng.uniform(-.028,.028)*r,rng.uniform(-.028,.028)*depth,0))*cos(b)
                pt.z=max(0,pt.z+rng.uniform(-.034,.034)*h*cos(b))
            ring.append(layer.pt(pt,c*rng.uniform(.71,1.32)))
        if prior: layer.strip(prior,ring,(i-1)/rows,i/rows)
        prior=ring

def bed(layer):
    return BVHTree.FromPolygons(layer.points,layer.faces)

def land(tree,x,y):
    point,normal,_,_=tree.ray_cast(V((x,y,5)),-Z)
    if point is None:return None,None
    if normal.z<0:normal.negate()
    return point,normal

def barnacles(tree,layer,locations,diameter):
    # The outer walls catch the light. A recessed throat stays dark.
    for x,y in locations:
        p,w=land(tree,x,y)
        if p is None or p.z<.1*diameter:continue
        r=diameter*rand(.22,.56)
        w=(w+Z*.5).normalized()
        layer.tube([(p-w*r*.55,r,color('554338')),
                    (p+w*r*.50,.87*r,color('bba58a')),
                    (p+w*r*.83,.57*r,color('f9edd4')),
                    (p+w*r*.71,.33*r,color('4b4038')),
                    (p+w*r*.35,0,color('221d19'))],5)

def scatter(rock,size,n,outer):
    for i in range(n):
        a=rand(0,tau)
        r=rand(.023,.089)*size
        stone(rock,cos(a)*outer*rand(.7,1.16),sin(a)*outer*rand(.45,.76),
              r,r*rand(.48,.93),r*rand(.52,1.1),8,rand(.55,1),R.randrange(2000))

def basalt():
    R.seed(87)
    rock=Surface('Frost-split lava',.94,True)
    shell=Surface('Acorn barnacles',.58)
    stone(rock,-.29,.11,.79,.68,1.16,52,.58,42)
    stone(rock,.73,.24,.54,.39,.67,36,.67,17)
    stone(rock,.38,-.43,.38,.27,.35,30,.75,18)
    stone(rock,-.79,-.56,.34,.27,.27,28,.55,68)
    stone(rock,-.98,.56,.3,.28,.33,26,.9,27)
    for i in range(13):
        a=tau*i/13
        r=rand(.13,.24)
        stone(rock,1.18*cos(a),.76*sin(a),r,r*.68,r*rand(.6,1.43),16,.65,i+2)
    tree=bed(rock)
    for x,y in [(.45,-.45),(-.55,-.14),(.79,.32),(-.9,-.48)]:
        barnacles(tree,shell,[(R.gauss(x,.083),R.gauss(y,.059)) for i in range(14)],.038)
    scatter(rock,1.43,55,1.54)

def kelp_fan():
    kelp('fan')

def kelp_spire():
    kelp('spire')

def kelp(form='original'):
    R.seed(121)
    rock=Surface('Mooring stone',.87,True)
    root=Surface('Holdfast and stipes',.61)
    blade=Surface('Saccharina laminae',.37)
    stone(rock,0,0,.245,.198,.141,26,.82,2)
    scatter(rock,.49,11,.30)
    tree=bed(rock)
    # A broken ledge on the seaward side, smaller chips on the lee edge.
    # Keep the stipes rooted to the original stone and use independent
    # seeds so changing the ledge cannot change a blade or its animation.
    for i,(x,y,r,d,h) in enumerate([
        (-.30, .02,.172,.098,.239),(-.35, .19,.091,.072,.196),
        (-.25,-.19,.111,.074,.215),(-.11,-.25,.096,.058,.187),
        (-.53,-.07,.083,.052,.192),( .25, .13,.121,.083,.218),
        ( .39, .18,.074,.056,.185),( .23,-.15,.079,.060,.202),
        ( .04, .32,.123,.075,.181)]):
        stone(rock,x,y,r,d,h,8,.56+.07*(i%3),301+i)

    for index in range(9):
        phi=index*2.4
        reach=unit(phi)
        start=reach*(.092*sqrt(index/9))
        base,normal=land(tree,start.x,start.y)
        length=rand(1.02,1.74)*(1-.40*index/9)
        flow=unit(phi+.8)
        tilt=.1+.79*index/9
        width=rand(.070,.118)
        for i in range(6):
            d=unit(i*tau/6+phi)
            end=base+d*rand(.023,.075)
            anchor,_=land(tree,end.x,end.y)
            if anchor is None:continue
            mid=base.lerp(anchor,.48)+Z*rand(.012,.031)
            root.tube([(base+Z*.031,.007,color('655128')),(mid,.004,color('a98b46')),
                       (anchor-Z*.009,.002,color('715123'))],4)
        def spine(t):
            center=base+Z*length*(t-.20*t**4)+reach*length*tilt*t**1.42+X*.35*length*t*t+flow*.048*sin(9*t)*t
            # Shape only the free blade. Each form shares the same
            # stone, holdfasts and first 15 percent of every stalk.
            u=max(0,(t-.15)/.85)
            if form=='fan':
                # Scoured outer ribbons reach across the bed, then fold down
                # as the unsupported tip hangs past the arch.
                arch=.31+.32*index/8+.065*sin(2*phi)
                center+=length*(reach*(.55-.49*index/8)*u**1.7-Z*arch*u**2-X*.14*u*u)
                center+=Z*.055*sin(7*u+phi)*u*u
            if form=='spire':
                # The tall inner fronds twist through a narrower crown.
                center+=length*((.105-.72*tilt)*reach-X*.30)*u**1.6
                center+=Z*length*(.074+.077*sin(phi))*u**1.54
                center+=flow*.042*sin(7*u+phi)*u**1.5
            return center
        root.tube([(spine(j*.03),.009-.0006*j,color('8b7234')) for j in range(6)],6)
        phase=rand(0,tau)
        twist=rand(-1.7,2.1)
        if form=='fan':
            width*=1.32
            twist*=.66
        if form=='spire':
            width*=.73
            twist+=2.32 if twist>0 else -2.32
        midcolor=color(R.choice(['6c7132','776b2c','877031','61713d','5e6225']))
        last=None
        for i in range(51):
            t=i/50
            f=.134+.866*t
            center=spine(f)
            tangent=(spine(f+.001)-spine(f-.001)).normalized()
            right=unit(phi+twist*t+.35*sin(5*t+phi))
            other=tangent.cross(right).normalized()
            right=other.cross(tangent).normalized()
            half=width*(.085+.96*(1-exp(-18*t)))*(.065+.935*sqrt(1-t))*(1+.10*sin(17*t+phi))
            ring=[]
            for j in range(11):
                q=j*.2-1
                # Undulate each edge independently while keeping the stipe steady.
                rr=t*63+sin(20*t)+phase+2.25*q
                curl=.21*sin(rr)*abs(q)**2+.24*q*q+.055*sin(6*q+18*t)
                if form=='fan':
                    # Broad scalloped edges, legible on the reduced grid.
                    curl+=.24*sin(27*t+.9*sin(7*t)+phase+q*2.7)*q*q
                if form=='spire':
                    curl+=.15*cos(12*t+phase)*q*q
                pos=center+right*(q*half*(1+.1*q*q*sin(rr)))+other*(half*curl)
                c=midcolor.lerp(color('cfa84e'),.55*abs(q)**3+.23*t)
                c*=.68+.15*cos(q*14+sin(32*t))+.28*sin(t*pi)+.12*sin(rr)+rand(-.07,.07)
                ring.append(blade.pt(pos,c))
            if last:blade.strip(last,ring,(i-1)/50,t,False)
            last=ring

def animate(obj):
    # Two orthogonal displacement fields form a travelling wave. Each
    # gets a positive and negative target so the weights stay in [0,1].
    obj.shape_key_add(name='Still water')
    for k in range(4):
        angle=k*pi/2
        morph=obj.shape_key_add(name='Surge '+str(k))
        for v,d in zip(obj.data.vertices,morph.data):
            x,y,z=v.co
            h=max(0,z-.38)
            phase=angle-3.4*h+.88*x+.49*y
            d.co=v.co+V((.134*sin(phase),.059*cos(phase),-.041*sin(phase)))*h
        for frame in range(0,121,3):
            morph.value=max(0,cos(tau*frame/120-angle))
            morph.keyframe_insert('value',frame=frame)
    obj.data.shape_keys.animation_data.action.name='Five second swell'
    bpy.context.scene.frame_set(0)

def anemone():
    R.seed(260)
    rock=Surface('Coralline algal crust',.82,True)
    disc=Surface('Corynactis colony',.42)
    jewel=Surface('Tentacle bulbs',.23)
    stone(rock,0,0,.086,.076,.072,42,.83,13,False)
    stone(rock,.079,.015,.034,.028,.023,24,.94,11,False)
    stone(rock,-.04,-.066,.034,.022,.016,18,.89,45,False)
    tree=bed(rock)
    scatter(rock,.12,18,.106)
    for x,y in [(.062,.018),(-.038,-.052),(-.025,.023)]:
        barnacles(tree,rock,[(R.gauss(x,.009),R.gauss(y,.008)) for i in range(11)],.004)
    groups=[('a92452','f5538f','ffd6bd'),('ba4525','ff9140','ffe987'),
            ('287979','6bd4a7','e7ffd7')]
    patches=[(-.031,-.027),(.029,-.018),(.004,.025)]
    centers=[]
    for i in range(21):
        group=i%3
        foot,arms,bulb=map(color,groups[group])
        cx,cy=patches[group]
        for attempt in range(55):
            x,y=R.gauss(cx,.020),R.gauss(cy,.015)
            p,w=land(tree,x,y)
            if p is not None and w.z>.40 and p.z>.019 and all((q-p).length>.0165 for q in centers):
                break
        else:continue
        centers.append(p)
        w=(w+.75*Z).normalized()
        u=w.orthogonal().normalized()
        v=w.cross(u)
        def around(a):return u*cos(a)+v*sin(a)
        r=rand(.0067,.0109)
        # Pedal disc, column, flared oral disc and short central mouth.
        disc.tube([(p-r*.6*w,.62*r,foot*.55),(p+w*.54*r,.54*r,foot),
                   (p+w*1.10*r,.81*r,arms),(p+w*1.18*r,.56*r,bulb),
                   (p+w*1.22*r,.24*r,foot),(p+w*1.31*r,.17*r,arms),
                   (p+w*1.12*r,0,color('471928'))],10)
        for j in range(16):
            a=j*tau/16+rand(-.09,.09)
            d=around(a)
            span=rand(.90,1.33)
            height=rand(1.22,1.62)
            if j%2:
                span*=.73
                height+=rand(.35,.59)
            head=p+r*(w*height+d*span+X*.11)
            start=p+r*(w*1.06+d*(.44 if j%2 else .65))
            mid=(head+start)*.5-.1*r*d
            disc.tube([(start,.118*r,arms),(mid,.079*r,arms.lerp(bulb,.37)),
                       (head,.06*r,bulb)],4)
            rad=r*rand(.141,.192)
            jewel.tube([(head-w*rad,0,arms),(head,rad,bulb),(head+w*rad,0,bulb*1.2)],4)

def fan():
    R.seed(340)
    rock=Surface('Dropstone',.93,True)
    limb=Surface('Gorgonian skeletons',.64)
    polyp=Surface('Rosettes',.41)
    stone(rock,0,0,.295,.208,.157,34,.68,21)
    stone(rock,-.214,.04,.159,.127,.105,24,.73,35)
    stone(rock,.24,.05,.189,.148,.11,20,.71,42)
    tree=bed(rock)
    scatter(rock,.55,22,.39)
    barnacles(tree,rock,[(rand(-.26,.26),rand(-.14,.14)) for i in range(25)],.014)
    fans=[(0,.028,.21,.87,'813528','e4906e','ffe4c9'),
          (-.24,-.032,-.66,.51,'84411c','e59836','fff3c6'),
          (.23,-.057,1.14,.39,'762d38','f4706a','ffdfcf')]
    for i,(x,y,phi,size,shade,branch,tip) in enumerate(fans):
        p,n=land(tree,x,y)
        horiz=unit(phi)
        cross=unit(phi+pi/2)
        bark,bud,bloom=map(color,(shade,branch,tip))
        def grow(start,a,r,generation,side):
            k=generation
            length=size*(.138+.003*k)*rand(.59,1.24)
            def direction(theta):
                return (Z*cos(theta)+horiz*sin(theta)+cross*rand(-.2,.2)).normalized()
            d=direction(a)
            mid=start+d*length*.52
            e=direction(a*.96+rand(-.54,.54))
            stop=mid+e*length*.48
            c=bark.lerp(bud,.86*k/6)
            limb.tube([(start-d*r*.30,r,c*.89),(mid,r*rand(.73,1.02),c),
                       (stop,r*.90,c.lerp(bud,.27))],5 if k<3 else 4)
            if k>=4:
                normal=direction(a+R.choice([-1,1])*1.5)
                t=rand(-.54,.9)
                base=mid.lerp(start,-t) if t<0 else mid.lerp(stop,t)
                s=r*.95
                polyp.tube([(base,r*.77,c),(base+normal*s*1.43,s*1.13,bloom),
                            (base+normal*s*2.30,0,bud)],3)
            if k==6:
                polyp.tube([(stop-e*r*.9,r,bud),(stop+e*r*.58,r*1.53,bloom),
                            (stop+e*r*2.55,0,bloom)],3)
                return
            a0=.864*a-.077*side+rand(-.28,.28)
            spread=rand(.42,.82)*(1-.064*k)
            for j in (-1,1):
                turn=clamp(a0+j*spread,-1.43,1.43)
                grow(stop,turn,r*rand(.775,.85),k+1,j)
        grow(p-Z*.023,(-.15,-.42,.49)[i],size*.021,0,0)

def bounds():
    pts=[v for layer in layers for v in layer.points]
    lo=V(tuple(min(p[k] for p in pts) for k in range(3)))
    hi=V(tuple(max(p[k] for p in pts) for k in range(3)))
    return (lo+hi)*.5,max(hi-lo)

def proof(name):
    scene=bpy.context.scene
    scene.world=bpy.data.worlds.new('Proof')
    scene.world.color=(.033,.073,.103)
    scene.render.engine='CYCLES'
    scene.cycles.samples=4
    scene.cycles.use_denoising=False
    scene.cycles.max_bounces=2
    scene.render.resolution_x=620
    scene.render.resolution_y=620
    scene.render.resolution_percentage=100
    aim,span=bounds()
    bpy.ops.object.camera_add()
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.clip_start=.001
    for pos,c,power in [((-.82,-1.9,2.1),(1,.87,.68),140),((1.4,1.3,1.7),(.54,.91,1),90),
                         ((1.6,-.41,.5),(.42,.71,1),23)]:
        bpy.ops.object.light_add(type='AREA',location=aim+V(pos)*span)
        light=bpy.context.object
        light.rotation_euler=(aim-light.location).to_track_quat('-Z','Y').to_euler()
        light.data.color=c
        light.data.energy=power*span**2
        light.data.shape='DISK'
        light.data.size=1.7*span
    for view,angle in enumerate([(.43,-1,.32),(-.91,-.48,.86)]):
        camera.location=aim+V(angle)*span*2
        camera.rotation_euler=(aim-camera.location).to_track_quat('-Z','Y').to_euler()
        if name.startswith('kelp'):scene.frame_set(view*45)
        # Frame each projection from deformed geometry, including the full swell.
        deps=bpy.context.evaluated_depsgraph_get()
        basis=camera.rotation_euler.to_matrix()
        projected=[basis.transposed()@(v.co-aim) for obj in scene.objects if obj.type=='MESH'
                   for v in obj.evaluated_get(deps).data.vertices]
        spans=[]
        for axis in (0,1):
            left=min(p[axis] for p in projected)
            right=max(p[axis] for p in projected)
            camera.location+=basis.col[axis]*((left+right)*.5)
            spans.append(right-left)
        camera.data.ortho_scale=max(spans)*1.14
        scene.render.filepath='/tmp/benthos-'+name+str(view)+'.png'
        bpy.ops.render.render(write_still=True)

def write(generator):
    name=generator.__name__
    begin()
    generator()
    for layer in layers:
        obj=layer.build()
        if layer.name=='Saccharina laminae':animate(obj)
    tris=sum(len(f)-2 for layer in layers for f in layer.faces)
    assert tris < 15000, (name,tris)
    assert min(p.z for layer in layers for p in layer.points) == 0, name
    print('STUDY',name,tris,'triangles')
    aim,span=bounds()
    for area in getattr(bpy.context.screen, 'areas', ()):
        if area.type=='VIEW_3D':
            area.spaces.active.shading.color_type='VERTEX'
            viewport=area.spaces.active.region_3d
            viewport.view_rotation=V((-.43,1,-.32)).to_track_quat('-Z','Y')
            viewport.view_location=aim
            viewport.view_distance=span*1.65
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',
        export_vertex_color='MATERIAL',export_yup=True,export_animations=name.startswith('kelp'),
        export_morph=True,export_morph_normal=True,export_frame_range=True)
    if os.getenv('BENTHOS_PROOF'):proof(name)

for generator in (kelp,kelp_fan,kelp_spire,anemone,basalt,fan):
    if not os.getenv('BED') or generator.__name__ in os.getenv('BED').split(','):
        write(generator)
