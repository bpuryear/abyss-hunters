"""Cetorhinus maximus. Blender 4.3, metres, +Y forward before glTF conversion.
Stations run from the tip of the snout to the end of the large caudal lobe.
"""
from bisect import bisect_right
from functools import lru_cache
from math import sin, cos, pi, tau, exp, sqrt, radians
from pathlib import Path

import bpy
import bmesh

OUT = Path(__file__).resolve().parents[2] / 'results/pelagic'
OUT.mkdir(parents=True, exist_ok=True)
LENGTH = 6.8
# Station, half beam, back and belly. End in a narrow caudal peduncle.
BODY = [
    (.95,.472,.55,-.527),(1.28,.54,.603,-.559),
    (1.66,.557,.623,-.553),(2.1,.554,.629,-.524),
    (2.53,.519,.601,-.486),(2.99,.457,.541,-.43),
    (3.52,.371,.456,-.355),(4.05,.278,.346,-.256),
    (4.53,.213,.259,-.182),(4.97,.155,.191,-.137),
    (5.23,.116,.137,-.111),(5.46,.116,.125,-.112),
    (5.63,.111,.117,-.103),(5.78,.087,.085,-.075),(5.9,.012,.015,-.013)]
N = 80


def smooth(a,b,t):
    q=min(1,max(0,(t-a)/(b-a)))
    return q*q*(3-2*q)


def mix(a,b,t):
    return tuple(x*(1-t)+y*t for x,y in zip(a,b))


def linear(c):
    v=max(0,min(1,c/255))
    return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4


def scale(c,f):
    return tuple(x*f for x in c)


def xyz(t,x,z):
    return (x,LENGTH*.5-t,z)


@lru_cache(None)
def section(t):
    i=max(0,min(len(BODY)-2,bisect_right([p[0] for p in BODY],t)-1))
    p,a,b,q=BODY[max(i-1,0)],BODY[i],BODY[i+1],BODY[min(i+2,len(BODY)-1)]
    u=min(1,max(0,(t-a[0])/(b[0]-a[0])))
    r,h,l=(x*(1+2*u)*(1-u)**2+y*u*u*(3-2*u)+
           .5*u*(1-u)*((y-w)*(1-u)-(v-x)*u)
           for w,x,y,v in zip(p[1:],a[1:],b[1:],q[1:]))
    return r,(h+l)*.5,(h-l)*.5


def shade(t,x,z):
    # Soft olive mottling, a lighter lateral ridge and a pale, uneven belly.
    r,m,d=section(t)
    v=(z-m)/d
    ripple=sin(t*18+x*33+sin(8*z))*cos(23*z+2*sin(9*t))
    edge=-.37+.067*sin(t*4)+.028*ripple+.014*sin(31*t)
    light=smooth(edge+.19,edge-.22,v)
    c=mix((70,77,74),(119,121,108),smooth(.98,-.27,v))
    c=mix(c,(209,204,181),light)
    glint=exp(-((v-.16-.045*sin(t*3))/.05)**2)*smooth(2,3,t)
    f=1+.072*ripple+.04*sin(70*t+sin(65*x))*cos(z*99+t*41)+.07*glint
    # A few uneven pale patches and an old dorsal scrape.
    f+=.10*max(0,ripple-.27)
    f+=.29*exp(-((t-3.175+.36*z)/.045)**2-((z-.19)/.134)**2)*smooth(.1,.36,x)
    f+=.18*exp(-((t-3.25+.39*z)/.042)**2-((z-.22)/.098)**2)*smooth(.1,.36,x)
    return scale(c,f)


class Skin:
    def __init__(self):
        self.points=[]
        self.faces=[]
        self.uv=[]
        self.colors=[]
        self.parts=[]

    def loft(self,rows,part='skin'):
        m,n=len(rows[0]),len(rows)
        k=len(self.points)
        for row in rows:
            for t,x,z,c in row:
                self.points.append(xyz(t,x,z))
                self.colors.append((*map(linear,c),1))
                self.parts.append(part)
        for j in range(n-1):
            for i in range(m):
                a=k+j*m+i
                b=k+j*m+(i+1)%m
                self.faces.append((a,b,b+m,a+m))
                self.uv.append([(u/m,v/(n-1)) for u,v in
                                [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]])
        for j in [0,n-1]:
            self.faces.append(list(range(k+j*m,k+(j+1)*m)))
            self.uv.append([(.5+.49*sin(i*tau/m),.5+.49*cos(i*tau/m)) for i in range(m)])

    def mesh(self):
        me=bpy.data.meshes.new('Cetorhinus maximus • open gape')
        me.from_pydata(self.points,[],self.faces)
        me.update()
        layer=me.uv_layers.new(name='Annuli')
        for face,uv in zip(me.polygons,self.uv):
            for ix,value in zip(face.loop_indices,uv):
                layer.data[ix].uv=value
        bm=bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(me)
        bm.free()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        attr=me.color_attributes.new(name='Olive ash',type='FLOAT_COLOR',domain='POINT')
        for vertex,c in zip(attr.data,self.colors):
            vertex.color=c
        mat=bpy.data.materials.new('Pelagic patina')
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        bsdf=nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value=.53
        clr=nodes.new('ShaderNodeVertexColor')
        clr.layer_name=attr.name
        mat.node_tree.links.new(clr.outputs['Color'],bsdf.inputs['Base Color'])
        me.materials.append(mat)
        obj=bpy.data.objects.new('Basking shark • 6.8 m',me)
        bpy.context.collection.objects.link(obj)
        return obj


def gape(a,i):
    # From the pharynx outward. Jaw corners sweep aft. The upper lip
    # folds over a short projecting snout, lower jaw is thin and rounded.
    c,s=cos(a),sin(a)
    jaw=.215+.635*s*s-.031*c
    r=(.403-.029*c)*(1+.215*c*c)
    z=-.064+.401*c*(1+.325*s*s)
    if i<=42:
        q=i/42
        wall=smooth(.38,.81,abs(s))
        crest=max(0,cos(11*pi*q+.8*c))**4*wall*smooth(.98,.87,q)
        f=.087+.91*sin(q*pi*.5)-.063*crest
        t=2.05*(1-q)+(jaw+.06)*q
        blush=mix((17,18,21),(121,87,78),q**1.95)
        ivory=mix((52,49,44),(225,212,173),q)
        stripe=.85+.15*cos(a*37)*sin(pi*q)
        return t,r*f*s,z*f,mix(scale(blush,stripe),ivory,crest)
    top=smooth(.63,.924,c)
    upper=smooth(-.42,.72,c)
    # Wrapped lips and nasal arch.
    contour=[
        (jaw+.027,.990,(187,138,126)),
        (jaw-.005,1.002,(213,177,145)),
        (jaw-.020,1.034,(175,143,120)),
        (jaw-.015-.049*top,1.055,(102,90,79)),
        (jaw+.016-.200*top,1.095,None),
        (jaw+.048-.201*top,1.133,None),
        (jaw+.086-.137*top,1.166,None),
        (jaw+.125-.042*top,1.19,None)]
    j=i-43
    t,f,col=contour[min(j,7)]
    j0=min(j,7)
    nose=[0,0,0,.016,.07,.123,.139,.127][j0]*top
    x=r*s*f
    zz=z*f+.025*upper*(f-1)*4+nose
    if j>=8:
        v=(j-7)/12
        t=t*(1-v)+1.038*v
        x=x*(1-v)+.488*s*v
        zz=zz*(1-v)+(.02+.55*c)*v
        x+=.023*sin(pi*v)*s
        zz+=.024*sin(pi*v)*c
    if col is None:
        col=mix((211,198,170),shade(t,x,zz),min(1,upper*.76+.12*(j-3)))
    return t,x,zz,col


def trunk(skin):
    circle=[i*tau/N for i in range(N)]
    rows=[[gape(a,j) for a in circle] for j in range(63)]
    # The five full-height gill openings are folds in the same skin.
    for g in range(5):
        for u,relief,dark in [(0,.002,.94),(.21,.019,1),(.47,.028,1.04),
                              (.57,.03,.94),(.61,.014,.46),(.54,-.054,.12),
                              (.72,-.049,.11),(.84,-.014,.45),(.92,-.003,.89)]:
            row=[]
            for a in circle:
                c,s=cos(a),sin(a)
                f=smooth(.24,.53,abs(s))*.98
                # Unroll the pleat and fade its thickness across the spine.
                rank={.61:.59,.54:.65}.get(u,u)
                station=rank+(u-rank)*f
                t=1.08+.19*(g+station)+.135*s*s*(1-g*.135)+(.034-.008*g)*c
                r,m,d=section(t)
                x=(r+relief*f)*s
                z=m+(d+.5*relief*f)*c
                color=shade(t,x,z)
                hue=mix(color,(70,39,35),.54-.044*g+.07*c)
                row.append((t,x,z,mix(color,scale(hue,.36+.047*g+.05*c),f*(1-dark)/.73)))
            rows.append(row)
    for j in range(66):
        t=2.15+(5.90-2.15)*j/65
        r,m,d=section(t)
        row=[]
        for a in circle:
            x,z=r*sin(a),m+d*cos(a)
            keel=smooth(4.7,5.31,t)*smooth(5.84,5.44,t)*exp(-(cos(a)*7)**2)
            x*=1+.64*keel
            row.append((t,x,z,shade(t,x,z)))
        rows.append(row)
    skin.loft(rows)


def fin(skin,table,sign=0,kind='fin'):
    rows=[]
    for j,(span,front,back,depth,base) in enumerate(table):
        row=[]
        for k in range(18):
            a=k*tau/18
            u=(1-cos(a))*.5
            t=front*(1-u)+back*u
            curve=depth*sin(a)*(1.15-.65*u)
            if sign:
                x=span*sign
                z=base+curve+.024*sin(pi*u)
            else:
                x,z=curve,span
            bottom=(sign and sin(a)<0) or (not sign and kind=='ventral')
            c=(157,156,136) if bottom else (81,86,81)
            weight=.76+.24*smooth(.1,.6,u)+.053*sin(9*t+span*14)
            if u>.95:
                c=mix(c,(146,139,116),.54)
            if j==len(table)-1:weight*=.83
            row.append((t,x,z,scale(c,weight)))
        rows.append(row)
    skin.loft(rows,'pec' if kind=='pec' else kind)


def appendages(s):
    fin(s,[(.33,2.47,3.63,.092,0),(.46,2.58,3.62,.095,0),
           (.5,2.615,3.53,.091,0),(.54,2.655,3.39,.088,0),
           (.59,2.69,3.29,.079,0),(.65,2.74,3.215,.07,0),
           (.76,2.81,3.176,.061,0),(.92,2.905,3.175,.048,0),
           (1.08,2.96,3.21,.04,0),(1.18,2.999,3.23,.032,0),
           (1.259,3.054,3.222,.021,0),(1.29,3.122,3.19,.009,0)])
    fin(s,[(.117,4.32,4.99,.034,0),(.22,4.5,4.94,.031,0),
           (.27,4.598,4.782,.026,0),(.35,4.68,4.782,.021,0),
           (.406,4.751,4.796,.012,0),(.41,4.77,4.793,.005,0)])
    fin(s,[(-.085,4.48,5.046,.032,0),(-.152,4.57,5.01,.027,0),
           (-.19,4.65,4.87,.023,0),(-.304,4.805,4.882,.011,0),
           (-.31,4.84,4.864,.005,0)],kind='ventral')
    for side in [-1,1]:
        fin(s,[(.28,1.96,2.98,.075,-.227),(.423,2.052,2.98,.082,-.226),
               (.537,2.14,2.957,.083,-.261),(.636,2.198,2.898,.08,-.282),
               (.756,2.278,2.851,.072,-.317),(.903,2.394,2.85,.061,-.365),
               (1.05,2.505,2.89,.05,-.414),(1.22,2.66,2.975,.039,-.485),
               (1.344,2.815,3.025,.029,-.547),(1.429,2.957,3.063,.018,-.587),
               (1.453,3.03,3.068,.008,-.603)],side,'pec')
        fin(s,[(.09,3.735,4.48,.04,-.168),(.181,3.838,4.446,.044,-.2),
               (.258,3.953,4.367,.039,-.26),(.309,4.038,4.327,.027,-.293),
               (.358,4.141,4.302,.016,-.31),(.384,4.244,4.286,.008,-.31)],side)
    fin(s,[(-.858,6.358,6.391,.005,0),(-.837,6.282,6.4,.012,0),
           (-.772,6.167,6.378,.023,0),(-.653,6.021,6.324,.039,0),
           (-.493,5.852,6.215,.051,0),(-.303,5.68,6.068,.071,0),
           (-.179,5.577,6.012,.083,0),(-.079,5.495,5.995,.093,0),
           (.01,5.459,6.012,.095,0),(.127,5.5,6.082,.096,0),
           (.256,5.616,6.178,.087,0),(.455,5.817,6.327,.077,0),
           (.65,6.024,6.488,.064,0),(.86,6.28,6.65,.045,0),
           (.923,6.374,6.676,.037,0),(.965,6.438,6.644,.029,0),
           (1.04,6.56,6.695,.023,0),(1.112,6.706,6.793,.015,0),
           (1.124,6.76,6.8,.007,0)],kind='tail')


def eyes(s):
    for side in [-1,1]:
        rows=[]
        for radius,lift,c in [
                (.089,-.062,(89,94,79)),(.071,-.024,(114,111,96)),
                (.055,-.008,(147,144,112)),(.044,-.003,(44,45,34)),
                (.037,.001,(17,20,18)),(.03,.005,(165,151,92)),
                (.027,.006,(83,75,43)),(.022,.008,(9,12,12)),
                (.01,.011,(13,24,24)),(.002,.01,(18,27,27))]:
            row=[]
            for i in range(24):
                a=tau*i/24
                t=.827+radius*cos(a)
                z=.214+radius*sin(a)*.85
                x=side*(.448+.082*(t-.827)-.329*(z-.214)+lift)
                row.append((t,x,z,c))
            rows.append(row)
        s.loft(rows)


def rig(obj,parts):
    arm=bpy.data.armatures.new('Spine')
    root=bpy.data.objects.new('Basking shark • feeding pass',arm)
    bpy.context.collection.objects.link(root)
    bpy.context.view_layer.objects.active=root
    root.select_set(True)
    arm.display_type='STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    bones=[]
    bounds=[0,1.58,2.43,3.02,3.55,4.02,4.47,4.84,5.15,5.55,6.8]
    centers=[.5*(a+b) for a,b in zip(bounds,bounds[1:])]
    names=['Head','Gills','Dorsum','Flank','Waist','Pelvis','Stock 1','Stock 2','Stock 3','Caudal','Fin.R','Fin.L']
    for j,name in enumerate(names):
        b=arm.edit_bones.new(name)
        if j<10:
            b.head=xyz(bounds[j],0,0)
            b.tail=xyz(bounds[j+1],0,0)
            if j:
                b.parent=bones[-1]
                b.use_connect=True
        else:
            x=(2*j-21)*.48
            b.head=xyz(2.12,x,-.25)
            b.tail=xyz(2.76,x,-.25)
            b.parent=bones[1]
        bones.append(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent=root
    obj.modifiers.new('Cruising','ARMATURE').object=root
    groups=[obj.vertex_groups.new(name=n) for n in names]
    for i,part in enumerate(parts):
        x,y,z=obj.data.vertices[i].co
        t=LENGTH*.5-y
        f=0
        if part=='pec':
            f=smooth(.47,.85,abs(x))
            groups[10+int(x>0)].add([i],f,'REPLACE')
        j=min(8,max(0,bisect_right(centers,t)-1))
        u=max(0,min(1,(t-centers[j])/(centers[j+1]-centers[j])))
        if u<1:groups[j].add([i],(1-u)*(1-f),'REPLACE')
        if u>0:groups[j+1].add([i],u*(1-f),'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    scene.frame_start=0
    period=99
    scene.frame_end=period
    for frame in range(period+1):
        p=frame*tau/period
        for j,name in enumerate(names):
            b=root.pose.bones[name]
            b.rotation_mode='XYZ'
            if j<10:
                amp=[1.42,1.23,1.55,2.16,2.9,3.73,4.61,5.6,7.2,14][j]
                b.rotation_euler.z=radians(amp)*sin(p-centers[j]*1.03-(.71 if j==9 else 0))
                axis=2
            else:
                side=2*j-21
                b.rotation_euler.y=radians(2.4)*side*sin(p-.285*side)
                axis=1
            b.keyframe_insert(data_path='rotation_euler',index=axis,frame=frame)
    root.animation_data.action.name='Basking shark • filter feeding'
    scene.frame_set(0)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    skin=Skin()
    trunk(skin)
    appendages(skin)
    eyes(skin)
    obj=skin.mesh()
    rig(obj,skin.parts)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'basking.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/'basking.glb'),export_format='GLB',
        export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
        export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
        export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
        export_cameras=False,export_lights=False)


if __name__=='__main__':
    build()
