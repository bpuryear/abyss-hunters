"""Atlantic swimmers. Run blender -t 2 -b --python models/atlantic/wildlife.py.

Station coordinates are fractions of total length measured aft of the snout.
Blender uses Y forward and Z dorsal, glTF uses -Z forward and Y dorsal.
Each export has two skinned primitives sharing one periodic skeletal action.
"""
from pathlib import Path
import math
from math import pi, sin, cos, sqrt
from tempfile import TemporaryDirectory
import zlib
import struct

import bpy
import bmesh
import numpy as np

OUT = Path('results/atlantic').resolve()
OUT.mkdir(exist_ok=True, parents=True)

# station, half-beam, dorsal height, ventral height
HERRING = [
    (0,.004,.006,-.004),(.014,.012,.019,-.016),(.035,.020,.031,-.029),
    (.068,.028,.046,-.038),(.116,.037,.061,-.05),(.164,.042,.072,-.068),
    (.24,.049,.083,-.088),(.32,.051,.09,-.096),(.4,.049,.091,-.093),
    (.50,.044,.084,-.083),(.61,.036,.071,-.069),(.71,.027,.054,-.052),
    (.78,.019,.039,-.036),(.839,.014,.025,-.023),(.87,.013,.023,-.021),
    (.900,.008,.02,-.019),(.925,.002,.006,-.005)]
COD = [
    (0,.009,.006,-.012),(.01,.018,.017,-.019),(.03,.031,.027,-.029),
    (.065,.046,.042,-.046),(.101,.053,.06,-.057),(.157,.061,.077,-.07),
    (.215,.066,.089,-.084),(.295,.068,.099,-.094),(.36,.066,.102,-.096),
    (.427,.065,.094,-.091),(.51,.057,.082,-.078),(.62,.045,.068,-.06),
    (.718,.032,.055,-.05),(.787,.025,.043,-.037),(.831,.020,.034,-.031),
    (.87,.018,.03,-.027),(.894,.016,.029,-.028),(.923,.008,.018,-.018),
    (.935,.003,.005,-.005)]
ORCA = [
    (0,.007,-.005,-.016),(.006,.024,.009,-.031),(.015,.039,.024,-.044),
    (.031,.052,.05,-.055),(.052,.065,.073,-.069),(.086,.078,.092,-.082),
    (.134,.086,.103,-.091),(.191,.092,.109,-.097),(.25,.095,.112,-.102),
    (.331,.093,.111,-.103),(.413,.084,.103,-.1),(.5,.074,.09,-.091),
    (.592,.058,.074,-.079),(.68,.042,.06,-.064),(.76,.029,.047,-.046),
    (.827,.022,.038,-.032),(.888,.018,.027,-.021),(.922,.02,.019,-.016),
    (.956,.029,.012,-.01),(.98,.01,.006,-.008),(.986,.002,.002,-.004)]


def section(t):
    # Non-uniform cubic Hermite interpolation, clamped at the ends.
    i = max(0, min(len(table)-2, np.searchsorted(xs, t)-1))
    dt = xs[i+1]-xs[i]
    q = min(1, max(0, (t-xs[i])/dt))
    a, b = max(i-1, 0), min(i+2, len(table)-1)
    v0 = (table[i+1]-table[a])/(xs[i+1]-xs[a])
    v1 = (table[b]-table[i])/(xs[b]-xs[i])
    r, top, low = ((1-q)**2*(table[i]*(1+2*q)+q*dt*v0)
                   + q*q*(table[i+1]*(3-2*q)+(q-1)*dt*v1))
    return r, (top+low)/2, (top-low)/2


def point(t,x,z):
    return (x*L,(.5-t)*L,z*L)


def smooth(a,b,t):
    q = np.clip((t-a)/(b-a),0,1)
    return q*q*(3-2*q)


def mix(a,b,t):
    return a + (np.asarray(b)-a)*np.asarray(t)[...,None]


def linear(color):
    return [((max(0,min(255,c))/255+.055)/1.055)**2.4 for c in color]+[1.0]


def pack_png(array, label="albedo"):
    def chunk(key, data):
        return (struct.pack('>I',len(data))+key+data+struct.pack('>I',zlib.crc32(key+data)))
    h,w,_ = array.shape
    header = struct.pack('>IIBBBBB',w,h,8,2,0,0,0)
    lines = b''.join(b'\0'+row.tobytes() for row in array[::-1])
    data = b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(lines,9))+chunk(b'IEND',b'')
    with TemporaryDirectory() as tmp:
        path = Path(tmp)/(name+'-'+label+'.png')
        path.write_bytes(data)
        image = bpy.data.images.load(str(path))
        image.pack()
        image.filepath = '//'+path.name
    return image


def paint():
    # The seam runs down the back. Work in normalized physical height so
    # markings keep their proportions across narrowing body stations.
    w,h = (512,256) if name=='herring' else (1024,512)
    t = ((np.arange(w)+.5)*xs[-1]/w)[None,:]
    angle = ((np.arange(h)+.5)*2*pi/h)[:,None]
    r,mid,depth = np.array([section(u) for u in t.ravel()]).T
    y = np.cos(angle)
    z = mid+y*depth
    rng = np.random.default_rng(1987)
    def relief(n):
        grain = rng.uniform(-1,1,(n,2*n))
        uv = angle*n/(2*pi)
        ux = t*2*n
        i,j = ux.astype(int),uv.astype(int)
        sx,sy = smooth(0,1,ux-i),smooth(0,1,uv-j)
        def span(b):
            return grain[b,i]*(1-sx)+grain[b,(i+1)%(2*n)]*sx
        return (1-sy)*span(j)+sy*span((j+1)%n)
    def oval(u,v,rx,ry,slope=0):
        return 1-smooth(.88,1.04,((t-u)/rx)**2+((z-v-slope*(t-u))/ry)**2)
    field = relief(22)*.5+relief(42)*.25+relief(84)*.125
    if name=='orca':
        base = mix(np.array([15,22,30]),[37,47,57],smooth(.5,1,y))
        # Cream throat, interrupted flank blaze, swept postocular patch and
        # the ash-grey saddle lying aft of the fin.
        saddle = oval(.603,.061,.116,.017,-.06)*(1-oval(.546,.05,.103,.017,-.07))
        base = mix(base,[131,144,153],saddle*.87)
        lip = -.009-.021*smooth(0,.105,t)+.008*smooth(.105,.137,t)
        edge = np.interp(t,[0,.04,.085,.133,.2,.246,.32,.54,.68,.82,.96],
                         [-.014,-.026,-.033,-.024,-.037,-.062,-.084,-.071,-.058,-.047,-.048])
        edge = edge + .00085*field
        white = (1-smooth(-.0007,.0007,z-edge))*smooth(.92,.81,t)
        # Sweep an irregular crescent up behind the pectoral.
        arc=-.032-.019*smooth(.582,.754,t)
        width=.019*np.sqrt(np.maximum(0,1-((t-.649)/.155)**2))
        hook=(1-smooth(-.001,.001,np.abs(z-arc)-width))*smooth(.495,.53,t)*smooth(.795,.741,t)
        white=np.maximum(white,hook)
        patch = oval(.188,.03,.068,.021+.004*smooth(.141,.209,t),.19)
        white=np.maximum(white,patch)
        base=mix(base,[227,230,218],white)
        jaw=(1-smooth(.0006,.0021,np.abs(z-lip)))*(1-smooth(.115,.133,t))
        base=mix(base,[8,13,19],jaw)
        # The blowhole crosses the crown, ahead of the dorsal fin.
        blow=1-smooth(.8,1.15,((t-.167)/.006)**2+(np.sin(angle)*r/.013)**2)
        base=mix(base,[4,9,15],blow*smooth(.8,.91,y))
        base+=field[...,None]*4
    else:
        cod=name=='cod'
        belly=[224,210,169] if cod else [227,237,234]
        flank=[163,145,99] if cod else [164,199,205]
        back=[64,69,42] if cod else [29,66,84]
        base=mix(np.array(belly),flank,smooth(-.74,.13,y))
        base=mix(base,back,smooth(-.15,.92,y+.13*field))
        face=1-smooth(.139,.19,t)
        if cod:
            # Irregular dark rosettes and warm-edged pale lateral line.
            mottling=relief(66)+.56*relief(31)+.38*relief(127)
            mask=smooth(-.66,-.17,y)*(1-.36*face)
            base=mix(base,[54,47,27],mask*smooth(.12,.64,mottling)*.84)
            base=mix(base,[185,155,97],mask*smooth(-.4,-1.1,mottling)*.83)
            arc=.006+.026*(1-smooth(.27,.53,t))
            band=(1-smooth(.0011,.0028,np.abs(z-arc)))*smooth(.17,.24,t)
            base=mix(base,[227,214,167],band*.95)
            base=mix(base,[71,59,33],oval(.249,.009,.019,.012)*.83)
        else:
            base=mix(base,[229,233,224],np.exp(-((y-.06)/.2)**2)*.75)
            base=mix(base,[24,103,128],np.exp(-((y-.51)/.12)**2)*.45)
        # Staggered flank scales and a crescent-shaped gill cover.
        rows=z*(122 if cod else 103)
        a=t*(125 if cod else 82)+np.floor(rows)*.5
        arc=a-.18*(1-(2*(rows%1)-1)**2)
        shimmer=np.cos(arc*2*pi)*(.51+.49*np.cos((rows-.5)*2*pi))
        base+=(shimmer*(6 if cod else 17)*(1-face)+field*(23 if cod else 7))[...,None]
        gill=(.226 if cod else .186)-.054*((z+.008)/.075)**2
        mask=smooth(.065,.048,np.abs(z+.008))
        seam=(1-smooth(.0004,.0038,np.abs(t-gill)))*mask
        base=mix(base,[52,48,33] if cod else [62,88,98],seam*.88)
        base=mix(base,belly,(1-smooth(0,.006,np.abs(t-gill+.006)))*mask*.5)
        jaw= -.005-.023*smooth(0,.1,t)+.004*smooth(.102,.118,t)
        line=(1-smooth(.0007,.0028,np.abs(z-jaw)))*(1-smooth(.09,.119,t))
        base=mix(base,[42,33,24],line)
        base=mix(base,[28,35,32],oval(.058 if cod else .044,.011,.003,.002))
    return pack_png(np.clip(base,0,255).astype('uint8'))


def ray_texture():
    # Reusable radial coordinates in the fin membrane. A paired highlight
    # and shadow run down each supporting ray, fading out at its root.
    u,v=np.meshgrid(np.arange(512)/512,np.arange(128)/128)
    phase=2*pi*20*(u+.0027*np.sin(8*pi*u+v))
    stripes=np.cos(phase)*.5+.5
    relief=54*stripes**4+17*(.5+.5*np.sin(phase))-16*stripes
    ink=255-(25+relief+21*np.sin(13*u+3*v)**2)*smooth(.08,.52,v)
    return pack_png(np.repeat(ink[...,None],3,axis=2).astype('uint8'),'fin-rays')


class Shell:
    def __init__(self):
        self.vertices=[]
        self.faces=[]
        self.uv=[]
        self.colors=[]

    def add(self,grid,closed=True):
        n,m=len(grid),len(grid[0])
        off=len(self.vertices)
        for section in grid:
            for t,x,z,c in section:
                self.vertices.append(point(t,x,z))
                self.colors.append(linear(c))
        for i in range(n-1):
            for j in range(m):
                a=off+i*m+j
                b=off+i*m+(j+1)%m
                self.faces.append((a,a+m,b+m,b))
                self.uv.append(((i/(n-1),j/m),((i+1)/(n-1),j/m),
                                ((i+1)/(n-1),(j+1)/m),(i/(n-1),(j+1)/m)))
        if closed:
            for k in (0,n-1):
                self.faces.append(tuple(range(off+k*m,off+(k+1)*m)))
                self.uv.append(tuple((.5+.49*cos(2*pi*j/m),.5+.49*sin(2*pi*j/m)) for j in range(m)))

    def mesh(self,title,painted=False):
        mesh=bpy.data.meshes.new(title)
        mesh.from_pydata(self.vertices,[],self.faces)
        mesh.update()
        uv=mesh.uv_layers.new(name='Station • angle' if painted else 'Span • section')
        for poly,coords in zip(mesh.polygons,self.uv):
            for li,values in zip(poly.loop_indices,coords):
                uv.data[li].uv=values
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        for face in mesh.polygons:
            face.use_smooth=True
        ob=bpy.data.objects.new(title,mesh)
        bpy.context.collection.objects.link(ob)
        mat=bpy.data.materials.new(title)
        mat.use_nodes=True
        mat.use_backface_culling=True
        nodes=mat.node_tree.nodes
        bsdf=nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value=.36 if name=='orca' else .30
        bsdf.inputs['Metallic'].default_value=.29 if name=='herring' else .035
        if painted:
            tex=nodes.new('ShaderNodeTexImage')
            tex.location=(-410,240)
            tex.image=paint()
            tex.extension='EXTEND'
        else:
            attr=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
            mesh.color_attributes.active_color=attr
            for dest,c in zip(attr.data,self.colors):
                dest.color=c
            tex=nodes.new('ShaderNodeVertexColor')
            tex.layer_name='Pigment'
            if name!='orca':
                tex.location=(-660,120)
                rays=nodes.new('ShaderNodeTexImage')
                rays.location=(-670,490)
                rays.image=ray_texture()
                mod=nodes.new('ShaderNodeMixRGB')
                mod.blend_type='MULTIPLY'
                mod.inputs[0].default_value=1
                mod.location=(-325,300)
                mat.node_tree.links.new(rays.outputs['Color'],mod.inputs[1])
                mat.node_tree.links.new(tex.outputs['Color'],mod.inputs[2])
                tex=mod
        mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
        mesh.materials.append(mat)
        return ob


def body():
    s=Shell()
    seg={'herring':14,'cod':28,'orca':46}[name]
    rows={'herring':26,'cod':53,'orca':88}[name]
    # Concentrate rings at the head and tail.
    stations=[xs[-1]*(1-cos(pi*i/(rows-1)))/2 for i in range(rows)]
    grid=[]
    for t in stations:
        r,mid,depth=section(t)
        grid.append([(t,r*sin(2*pi*i/seg),mid+depth*cos(2*pi*i/seg),[255]*3)
                     for i in range(seg)])
    start=len(s.uv)
    s.add(grid)
    for i in range(rows-1):
        for j in range(seg):
            s.uv[start+i*seg+j]=tuple((stations[k]/xs[-1],a/seg)
                                      for k,a in ((i,j),(i+1,j),(i+1,j+1),(i,j+1)))
    for i in (0,-1):
        s.uv[i if i else -2]=tuple((float(bool(i)),j/seg) for j in range(seg))
    return s.mesh(name.title()+' • mantle',True)


def features():
    s=Shell()
    orca=name=='orca'
    cod=name=='cod'
    steps=20 if orca else 12 if cod else 8
    dark=[24,32,39] if orca else [74,61,32] if cod else [44,78,89]
    light=[57,68,77] if orca else [152,139,85] if cod else [142,169,167]
    # Angular cross-sections run along the chord of each tapering fin.
    # Narrow the trailing edge with a camber term.
    def blade(profile,horizontal=False,side=1,fluke=False,n=None):
        grid=[]
        count=steps if n is None else n
        for j,row in enumerate(profile):
            a,u,v,half,*shift=row
            b=shift[0] if shift else 0
            ring=[]
            for i in range(count):
                q=i*2*pi/count
                f=(1-cos(q))/2
                t=u+(v-u)*f
                across=half*sin(q)*(1.35-.74*f)
                amt=.47+.37*f+.14*cos(6*pi*f+j*.12)
                if orca:amt=.23+.18*sin(q)
                c=mix(np.array(dark),light,amt)
                if horizontal:
                    x,z=side*a,b+across
                    if fluke and sin(q)<-.3 and j<len(profile)-2:
                        c=np.array([195,201,188])
                else:
                    x,z=b+across,a
                ring.append((t,x,z,c))
            grid.append(ring)
        start=len(s.uv)
        s.add(grid)
        if orca:
            return
        tailed=profile[0][1]>.84
        first,front,back,*_=profile[0]
        def ray(row,col):
            a=profile[row][0]
            t=grid[row][col%count][0]
            d=row/(len(profile)-1)
            if n==8:
                return .5,.02   # chin barbel
            if tailed:
                return .5+.48*math.atan2(a,t-.847),min(.98,.14+5*(t-.85))
            return .5+.63*((t-front)/(back-front)-.33-.26*d),.12+d*.84
        for i in range(len(profile)-1):
            for j in range(count):
                s.uv[start+i*count+j]=tuple(ray(a,b) for a,b in
                    ((i,j),(i+1,j),(i+1,j+1),(i,j+1)))
        for i in (-2,-1):
            s.uv[i]=tuple((u,.02*v) for u,v in s.uv[i])

    if orca:
        # Male, tall swept dorsal and a shallow median notch between flukes.
        blade([(.081,.335,.546,.026),(.098,.348,.54,.024),
               (.114,.368,.52,.021),(.135,.381,.503,.018),
               (.157,.391,.49,.016),(.182,.40,.481,.014),
               (.211,.407,.475,.011),(.238,.415,.471,.009),
               (.263,.422,.470,.008),(.28,.428,.469,.006),
               (.294,.433,.468,.005),(.305,.439,.466,.004),
               (.312,.446,.463,.003),(.315,.454,.459,.001)])
        for side in (-1,1):
            blade([(.049,.229,.338,.022,-.043),(.072,.236,.35,.024,-.056),
                   (.094,.243,.37,.022,-.075),(.113,.252,.397,.019,-.094),
                   (.129,.266,.419,.016,-.114),(.139,.287,.436,.013,-.134),
                   (.146,.313,.445,.011,-.15),(.15,.345,.444,.008,-.164),
                   (.154,.382,.435,.006,-.172),(.155,.403,.419,.003,-.174)],
                  True,side)
            blade([(.0001,.913,.984,.01),(.007,.92,.995,.013),
                   (.018,.919,1,.014),(.04,.92,.999,.015,.0007),
                   (.066,.922,.996,.014,.0016),(.09,.928,.992,.012,.002),
                   (.116,.936,.991,.010,.001),(.143,.95,.99,.007,-.003),
                   (.163,.967,.99,.005,-.008),(.18,.985,.995,.003,-.015),
                   (.185,.991,.994,.001,-.018)],True,side,fluke=True)
    elif cod:
        blade([(.078,.235,.374,.012),(.098,.26,.37,.01),(.114,.269,.354,.007),
               (.137,.282,.341,.005),(.151,.301,.328,.003),(.154,.31,.319,.0015)])
        blade([(.067,.376,.603,.009),(.099,.406,.552,.007),(.114,.424,.522,.004),
               (.127,.448,.491,.003),(.13,.462,.475,.001)])
        blade([(.028,.613,.824,.008),(.061,.627,.777,.006),
               (.082,.65,.744,.005),(.093,.681,.716,.003),(.094,.695,.709,.001)])
        blade([(-.056,.355,.606,.009),(-.083,.384,.564,.008),
               (-.105,.405,.534,.005),(-.12,.43,.49,.003),(-.125,.449,.47,.001)])
        blade([(-.024,.625,.84,.007),(-.059,.644,.776,.005),(-.074,.664,.743,.004),
               (-.083,.695,.719,.002)])
        for side in (-1,1):
            blade([(.047,.215,.278,.011,-.005),(.065,.23,.315,.012,.001),
                   (.079,.25,.353,.009,.008),(.089,.292,.374,.006,.016),
                   (.099,.332,.38,.004,.024),(.103,.356,.375,.002,.028)],True,side)
            blade([(.022,.174,.209,.012,-.058),(.034,.19,.236,.01,-.084),
                   (.043,.209,.274,.006,-.104),(.05,.236,.287,.003,-.112),
                   (.052,.265,.28,.001,-.114)], True,side)
        blade([(-.078,.966,.982,.001),(-.074,.943,.993,.003),(-.06,.92,.999,.003),
               (-.036,.891,1,.005),(-.022,.879,.999,.005),(.0,.872,.999,.006),
               (.022,.879,.999,.005),(.036,.89,1,.005),(.06,.919,.999,.003),
               (.074,.945,.994,.003),(.08,.964,.981,.0015)])
        # Single submental barbel.
        old=dark,light
        dark,light=[175,139,85],[231,216,171]
        blade([(-.028,.039,.052,.006),(-.044,.042,.052,.005),
               (-.058,.051,.059,.004),(-.069,.063,.069,.003),
               (-.077,.078,.082,.002),(-.08,.094,.095,.0005)],n=8)
        dark,light=old
    else:
        blade([(.067,.376,.54,.01),(.10,.407,.518,.006),(.134,.432,.49,.004),
               (.157,.45,.469,.002),(.163,.458,.463,.001)])
        blade([(-.037,.615,.787,.005),(-.07,.64,.747,.004),
               (-.084,.669,.708,.002),(-.088,.677,.687,.001)])
        for side in (-1,1):
            blade([(.022,.166,.204,.008,-.016),(.04,.19,.283,.009,-.023),
                   (.055,.234,.321,.006,-.025),(.064,.287,.344,.003,-.025),
                   (.066,.326,.339,.001,-.026)],True,side)
            blade([(.014,.446,.482,.009,-.072),(.025,.46,.522,.006,-.092),
                   (.036,.485,.556,.004,-.11),(.038,.528,.551,.001,-.117)],True,side)
        blade([(-.113,.987,.999,.001),(-.098,.96,1,.002),(-.068,.922,.982,.0035),
               (-.043,.892,.956,.004),(-.023,.87,.938,.005),(0,.869,.925,.005),
               (.025,.87,.94,.005),(.045,.892,.958,.004),(.07,.926,.983,.0035),
               (.098,.96,1,.002),(.113,.987,.999,.001)])

    # Eyes conform to local head curvature. The rim, iris and pupil
    # share a single convex corneal surface on each side.
    et,ez,er=(.115,-.003,.0064) if orca else (.102,.021,.0188) if cod else (.084,.011,.024)
    for side in (-1,1):
        iris=[67,55,44] if orca else [187,145,68] if cod else [204,217,197]
        rim=[59,62,59] if orca else [110,94,59] if cod else [76,105,119]
        pupil=[5,8,10]
        eye=[]
        for radius,lift,color in [(1,-.50,rim),(1,.02,rim),(.86,.17,rim),
                                  (.83,.21,iris),(.58,.35,iris),(.55,.36,pupil),
                                  (.28,.45,pupil),(.11,.47,pupil)]:
            ring=[]
            for j in range(20 if cod or orca else 12):
                a=j*2*pi/(20 if cod or orca else 12)
                t=et+er*radius*cos(a)
                z=ez+er*radius*sin(a)
                r,mid,depth=section(t)
                x=r*sqrt(max(.01,1-((z-mid)/depth)**2))
                c=np.array(color)*(.91+.18*sin(a))
                if radius==.28 and abs(a-2.35)<.22:c=np.array([165,181,201])
                ring.append((t,side*(x+er*lift),z,c))
            eye.append(ring)
        start=len(s.uv)
        s.add(eye)
        if not orca:
            for i in range(start,len(s.uv)):
                s.uv[i]=tuple((u,.025*v) for u,v in s.uv[i])
    return s.mesh(name.title()+' • appendages')


def swim(parts,period):
    # Travelling bending wave. Head and branchial basket stay almost
    # rigid. Opposed rotations at the tail stock feather the final blade.
    rig=bpy.data.armatures.new(name.title()+' • axial rig')
    arm=bpy.data.objects.new(name.title()+' • swim',rig)
    bpy.context.collection.objects.link(arm)
    arm.show_in_front=True
    rig.display_type='STICK'
    bpy.context.view_layer.objects.active=arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    stations=[0,.22,.36,.49,.605,.7,.785,.853,.916,1]
    centers=[(a+b)/2 for a,b in zip(stations,stations[1:])]
    names=['Cranium','Thorax','Spine A','Spine B','Spine C','Spine D','Caudal A','Caudal B','Blade']
    bones=[]
    for i,label in enumerate(names):
        b=rig.edit_bones.new(label)
        b.head=point(stations[i],0,0)
        b.tail=point(stations[i+1],0,0)
        if i:
            b.parent=bones[-1]
            b.use_connect=True
        bones.append(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in parts:
        obj.parent=arm
        mod=obj.modifiers.new('Swim envelope','ARMATURE')
        mod.object=arm
        groups=[obj.vertex_groups.new(name=label) for label in names]
        for v in obj.data.vertices:
            t=.5-v.co.y/L
            i=max(0,min(len(centers)-2,np.searchsorted(centers,t)-1))
            w=max(0,min(1,(t-centers[i])/(centers[i+1]-centers[i])))
            if w<1:groups[i].add([v.index],1-w,'REPLACE')
            if w>0:groups[i+1].add([v.index],w,'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    scene.frame_start=0
    scene.frame_end=period
    axis=0 if name=='orca' else 2
    amplitudes=[.7,.65,1.5,2.9,4.5,7,9,10,19] if name=='orca' else [1.6,1.8,2.8,3.7,4.5,6.2,8,10,16]
    for frame in range(period+1):
        phase=2*pi*frame/period
        for i,label in enumerate(names):
            bone=arm.pose.bones[label]
            bone.rotation_mode='XYZ'
            lag=centers[i]*(1.54 if name=='orca' else 2.23)
            pitch=math.radians(amplitudes[i])*sin(phase-lag*pi)
            if i==8:pitch=math.radians(amplitudes[i])*sin(phase-lag*pi-1.28)
            bone.rotation_euler[axis]=pitch
            bone.keyframe_insert(data_path='rotation_euler',index=axis,frame=frame)
    arm.animation_data.action.name=name.title()+' • cruise'
    scene.frame_set(0)


def build(key,levels,length,period):
    global name,table,xs,L
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    name=key
    L=length
    xs=np.array(levels)[:,0]
    table=np.array(levels)[:,1:]
    parts=[body(),features()]
    swim(parts,period)
    for part in parts:
        part.data.calc_loop_triangles()
        print(key,part.name,len(part.data.loop_triangles),'triangles')
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(key+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(OUT/(key+'.glb')),export_format='GLB',
        export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
        export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
        export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',export_cameras=False,export_lights=False)


if __name__=='__main__':
    build('herring',HERRING,.31,18)
    build('cod',COD,.88,31)
    build('orca',ORCA,7.2,73)
