"""Thornback ray and spiny dogfish. From project root
blender -b -t 2 --python models/shelf/skate.py
"""
from pathlib import Path
import sys
from math import pi, sin, cos, sqrt
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'atlantic'))
import wildlife as w
from wildlife import Shell, mix, smooth, section, point, pack_png

OUT = Path('results/shelf').resolve()
OUT.mkdir(exist_ok=True, parents=True)
DOG = [
    (0,.002,.008,.003),(.015,.012,.014,-.002),(.038,.023,.024,-.008),
    (.071,.034,.035,-.019),(.1,.041,.04,-.028),(.155,.048,.046,-.039),
    (.225,.052,.053,-.05),(.305,.056,.058,-.055),(.395,.055,.055,-.051),
    (.51,.044,.046,-.036),(.585,.036,.038,-.028),(.69,.024,.028,-.019),
    (.755,.017,.018,-.013),(.793,.015,.015,-.011),(.829,.013,.017,-.01),
    (.872,.007,.03,.007),(.901,.002,.043,.035)]
# Half-span, leading edge, trailing edge, dorsal and ventral amplitudes.
DISC = np.array([
    (0,0,.486,.06,.037),(.02,.012,.482,.059,.035),(.04,.033,.473,.05,.032),
    (.065,.064,.47,.036,.026),(.085,.088,.468,.026,.021),
    (.118,.11,.456,.019,.015),(.162,.13,.434,.016,.011),
    (.215,.15,.398,.013,.009),(.268,.174,.355,.01,.007),
    (.30,.193,.322,.007,.005),(.326,.215,.285,.005,.004),
    (.338,.232,.263,.003,.002),(.34,.245,.251,.001,.001)])


def noise(x,y,n):
    u,v=x*n,y*n
    i,j=np.floor(u).astype(int),np.floor(v).astype(int)
    f,g=smooth(0,1,u-i),smooth(0,1,v-j)
    field=rng.uniform(-1,1,(n,n))
    def span(k):
        return (1-f)*field[k%n,i%n]+f*field[k%n,(i+1)%n]
    return (1-g)*span(j)+g*span(j+1)


def mark(x,y,u,v,a,b):
    return 1-smooth(.77,1.16,((x-u)/a)**2+((y-v)/b)**2)


def enamel(c,grain):
    return pack_png(np.clip(c+grain[...,None],0,255).astype('uint8'))


def dog_paint():
    t=(np.arange(1024)[None,:]+.5)*w.xs[-1]/1024
    a=(np.arange(512)[:,None]+.5)/512
    r,m,d=np.array([section(i) for i in t.ravel()]).T
    y=np.cos(2*pi*a)
    z=m+y*d
    field=noise(t,a,20)+.6*noise(t,a,43)+.24*noise(t,a,120)
    c=mix(np.array([235,232,211]),[141,156,162],smooth(-.65,-.19,y+.045*field))
    c=mix(c,[47,68,86],smooth(-.18,.84,y+.06*field))
    c=mix(c,[187,188,176],.44*mark(t,z,.1,-.008,.066,.012))
    # A faint lateral line and irregular paired pearl flecks.
    c+=((1-smooth(.0005,.0021,abs(z-.32*d-m)))*smooth(.2,.25,t)*17)[...,None]
    for u in np.arange(.25,.765,.024):
        for sign in (-1,1):
            r0,mid,h=section(u)
            spot=mark(t,z,u+rng.uniform(-.009,.009),mid+h*rng.uniform(.33,.79),
                      rng.uniform(.0022,.005),rng.uniform(.002,.0045))
            c=mix(c,[231,229,213],spot*(sign*np.sin(2*pi*a)>0)*rng.uniform(.4,.81))
    for j in range(5):
        s=.177+.012*j+.003*(1-((z+.005)/.022)**2)+z*.14
        c=mix(c,[36,35,35],mark(t,z,s,-.004,.0026,.022-.0016*j))
        c=mix(c,[193,194,181],mark(t,z,s+.003,-.003,.0015,.021-.0016*j)*.62)
    # Spiracle, nares and curved mouth on the underside.
    c=mix(c,[23,31,37],mark(t,z,.124,.017,.006,.004))
    c=mix(c,[34,39,40],mark(t,z,.049,-.009,.005,.002))
    c=mix(c,[42,41,40],mark(t,y,.079+.072*(1+y),-.926,.0032,.135))
    return enamel(c,field*6+rng.normal(0,2,z.shape))


def skate_paint():
    x=(np.arange(768)[None,:]+.5)*.72/768-.36
    v=(np.arange(1024)[:,None]+.5)/1024
    t=(v% .5)*1.04-.01
    field=noise(x,t,17)+.54*noise(x,t,46)+.25*noise(x,t,117)
    c=mix(np.array([92,67,50]),[195,161,107],smooth(-.95,.83,field))
    # Disrupted rings and pepper spots distributed in jittered cells.
    for n,radius in [(17,.22),(39,.107),(77,.11)]:
        u,b=x*n+.092*field,t*n+.112*field
        i,j=np.floor(u).astype(int),np.floor(b).astype(int)
        dx,dy,k=rng.uniform(.27,.73,(3,n,n))[:,i,j]
        q=np.hypot(u-i-dx,b-j-dy)/(radius*(k+.5))
        c=mix(c,[54,42,34],(1-smooth(.84,1.24,q))*(.58 if n==17 else .87))
        if n==17:
            c=mix(c,[240,211,155],(1-smooth(.43,.79,q))*smooth(-.75,.2,field)*.72)
    for u,b,r in [(.178,.261,.025),(.123,.186,.009),(.109,.348,.012),(.252,.244,.008)]:
        q=np.hypot(abs(x)-u,t-b)/r+field*.26
        for edge,color in [(1.08,[82,55,33]),(.92,[232,201,130]),(.66,[58,44,34]),(.28,[172,130,74])]:
            c=mix(c,color,1-smooth(edge-.06,edge+.06,q))
    belly=np.full_like(c,[223,215,193])
    for j in range(5):
        belly=mix(belly,[109,86,67],mark(abs(x),t,.054-j*.002,.154+j*.015+(abs(x)-.05)*.22,.015,.0024))
    belly=mix(belly,[96,69,53],mark(x,t,0,.107+7*x*x,.027,.003))
    belly=mix(belly,[106,82,61],mark(abs(x),t,.017,.09,.009,.004))
    rays=np.cos(np.arctan2(t-.235,abs(x)+.03)*175)*smooth(.12,.32,abs(x))
    return enamel(mix(c,belly,v>.5),rays*6+field*5+rng.normal(0,3,c.shape[:2]))


def dog_body():
    shell=Shell()
    steps=26
    ts=[w.xs[-1]*(1-cos(pi*i/54))/2 for i in range(55)]
    grid=[]
    for t in ts:
        r,m,d=section(t)
        grid.append([(t,r*sin(a),m+d*cos(a),[255]*3) for a in np.arange(steps)*2*pi/steps])
    shell.add(grid)
    for k,face in enumerate(shell.faces):
        shell.uv[k]=tuple((ts[i//steps]/w.xs[-1],
                           1 if k%steps==steps-1 and i%steps==0 else (i%steps)/steps)
                          for i in face)
    return shell.mesh('Dogfish • mantle',True)


def disc_profile(x):
    return [np.interp(abs(x),DISC[:,0],col) for col in DISC.T[1:]]


def disc_z(x,t):
    a,b,h,d=disc_profile(x)
    f=(t-a)/(b-a)
    return sqrt(max(0,4*f*(1-f)))*h*(1.32-.83*f)


def disc():
    shell=Shell()
    grid=[]
    for x in np.linspace(-.34,.34,43):
        a,b,h,d=disc_profile(x)
        ring=[]
        for j in range(46):
            q=j*2*pi/46
            f=.5-.5*cos(q)
            z=sin(q)*(h*(1.32-.83*f) if j<=23 else d)
            ring.append((a+f*(b-a),x,z,[255]*3))
        grid.append(ring)
    shell.add(grid)
    for k,face in enumerate(shell.faces):
        shell.uv[k]=tuple((x/(.72*w.L)+.5,(.51-y/w.L)/1.04+(.5 if k%46>=23 else 0))
                          for x,y,z in (shell.vertices[i] for i in face))
    return shell.mesh('Thornback • disc',True)


def details(skate):
    shell=Shell()
    dark,light=([88,61,39],[190,161,106]) if skate else ([43,60,76],[109,130,139])

    def blade(profile,side=0):
        grid=[]
        for a,u,v,h,*offset in profile:
            ring=[]
            for i in range(10):
                q=i*2*pi/10
                f=.5-.5*cos(q)
                cross=h*sin(q)*(1.28-.65*f)
                c=mix(np.array(dark),light,.28+.56*f+.16*sin(q))
                if side:
                    x,z=side*a,offset[0]+cross
                    if sin(q)<-.2:c=[204,201,183]
                else:
                    x,z=cross,a
                ring.append((u+f*(v-u),x,z,c))
            grid.append(ring)
        shell.add(grid)

    def thorn(t,z,r,h):
        shell.add([[(t+shift+r*f*cos(a),r*f*sin(a),z+rise,c) for a in np.arange(6)*pi/3]
                   for shift,rise,f,c in [(0,-r,.85,dark),(0,0,1,light),(.61*h,h,.08,[238,217,174])]])
    if skate:
        def stock(t):
            return np.interp(t,[.364,.444,.55,.8,1],[.032,.024,.016,.011,.002])
        grid=[]
        for t in np.linspace(.364,1,58):
            r=stock(t)
            band=.45+.49*cos(2*pi*t*16)
            grid.append([(t,r*1.38*sin(a),r*cos(a),mix(np.array(dark),light,band)
                          if cos(a)>-.22 else [216,203,182]) for a in np.arange(10)*pi/5])
        shell.add(grid)
        for t in np.arange(.162,.86,.021):
            thorn(t,max(disc_z(0,t),stock(t) if t>.364 else 0)-.001,.0047,.009)
        for u in [.858,.916]:
            blade([(.003,u,u+.064,.004),(.012,u+.006,u+.054,.004),
                   (.027,u+.029,u+.044,.002),(.029,u+.037,u+.04,.001)])
        for s in [-1,1]:
            blade([(.01,.401,.556,.019,-.003),(.037,.423,.57,.013,-.005),
                   (.068,.431,.542,.01,-.006),(.088,.447,.49,.005,-.009),
                   (.093,.458,.472,.002,-.01)],s)
    else:
        blade([(.046,.324,.477,.014),(.061,.341,.451,.012),(.076,.359,.428,.009),
               (.099,.382,.426,.007),(.12,.408,.431,.004),(.129,.423,.43,.001)])
        blade([(.018,.646,.757,.01),(.032,.658,.733,.008),(.054,.68,.719,.004),
               (.066,.701,.715,.0015)])
        thorn(.345,.054,.005,.04)
        thorn(.66,.028,.004,.033)
        blade([(-.063,.892,.899,.001),(-.055,.869,.901,.002),(-.035,.845,.902,.004),
               (-.017,.83,.911,.006),(.001,.806,.942,.011),(.021,.84,.949,.01),
               (.045,.882,.942,.007),(.051,.894,.936,.006),(.071,.919,.975,.004),(.097,.973,.998,.002),
               (.103,.994,1,.0005)])
        for s in [-1,1]:
            blade([(.034,.217,.341,.014,-.023),(.057,.23,.321,.012,-.031),
                   (.08,.255,.331,.011,-.038),(.11,.289,.358,.008,-.047),
                   (.136,.328,.38,.005,-.058),(.149,.36,.385,.003,-.066),
                   (.153,.377,.384,.001,-.069)],s)
            blade([(.014,.506,.612,.01,-.024),(.036,.532,.614,.009,-.03),
                   (.057,.571,.622,.005,-.038),(.063,.603,.618,.002,-.04)],s)
    for s in [-1,1]:
        for spiracle in ([False,True] if skate else [False]):
            eye=[]
            for f,h,c in [(1,-.6,dark),(1,.06,light),(.89,.38,dark),(.8,.54,[203,177,105]),
                          (.62,.65,[123,110,76]),(.57,.67,[4,9,13]),(.3,.75,[7,15,21]),(.1,.76,[6,9,11])]:
                ring=[]
                for j in range(14):
                    q=j*pi/7
                    color=c
                    if f==.3 and j==5:color=[182,201,212]
                    if skate:
                        t=(.14 if spiracle else .106)+.016*f*cos(q)
                        x=.033+.012*f*sin(q)
                        z=disc_z(x,t)+(.0018 if spiracle else .015)*h
                        if spiracle and f<=.8:color=[40,29,23]
                    else:
                        t=.087+.013*f*cos(q)
                        z=.009+.009*f*sin(q)
                        r,m,d=section(t)
                        x=r*sqrt(1-((z-m)/d)**2)+.008*h
                    ring.append((t,s*x,z,color))
                eye.append(ring)
            shell.add(eye)
    # Use the smooth basal strip of the shared membrane map.
    shell.uv=[tuple((u,.018*v) for u,v in face) for face in shell.uv]
    return shell.mesh('Fins and features')


def ripple(parts,period):
    # Longitudinal hinges sample the travelling wave across the disc.
    rig=bpy.data.armatures.new('Rajiform motion')
    arm=bpy.data.objects.new('Thornback',rig)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    stations=np.linspace(.04,.48,9)
    def joint(label,t,x):
        bone=rig.edit_bones.new(label)
        bone.head=point(t,x,0)
        bone.tail=point(t-.036,x,0)
        return bone
    root=joint('Axis',.2,0)
    for side in (-1,1):
        for j,t in enumerate(stations):
            joint(f'Wing {side} {j}',t,.077*side).parent=root
    for j in range(4):
        joint(f'Tail {j}',.46+.12*j,0).parent=root
    bpy.ops.object.mode_set(mode='OBJECT')
    for part in parts:
        part.parent=arm
        part.modifiers.new('Wing wave','ARMATURE').object=arm
        groups={b.name:part.vertex_groups.new(name=b.name) for b in rig.bones}
        for vertex in part.data.vertices:
            x,y,z=vertex.co/w.L
            t=.5-y
            if t<.495:
                a=np.clip((t-.04)/.055,0,7.999)
                strength=smooth(.074,.248,abs(x))
                label='Wing 1 ' if x>0 else 'Wing -1 '
            else:
                a=np.clip((t-.52)/.12,0,2.999)
                strength=smooth(.495,.59,t)
                label='Tail '
            i=int(a)
            for key,weight in [('Axis',1-strength),(label+str(i),strength*(1-a+i)),
                               (label+str(i+1),strength*(a-i))]:
                if weight>0:groups[key].add([vertex.index],weight,'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    scene.frame_start=0
    scene.frame_end=period
    for f in range(period+1):
        p=2*pi*f/period
        for bone in arm.pose.bones:
            if bone.name=='Axis':continue
            j=int(bone.name[-1])
            if bone.name.startswith('Wing'):
                axis=1
                angle=int(bone.name.split()[1])*.38*sin(p-.71*j)
            else:
                axis=2
                angle=.115*sin(p-4-.5*j)
            bone.rotation_mode='XYZ'
            bone.rotation_euler[axis]=angle
            bone.keyframe_insert(data_path='rotation_euler',index=axis,frame=f)
    arm.animation_data.action.name='Thornback • glide'
    scene.frame_set(0)


for skate in [False,True]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    rng=np.random.default_rng(882)
    name='skate' if skate else 'dogfish'
    w.name=name
    w.L=1.15 if skate else 1
    w.paint=skate_paint if skate else dog_paint
    w.xs=np.array(DOG)[:,0]
    w.table=np.array(DOG)[:,1:]
    parts=[disc() if skate else dog_body(),details(skate)]
    for part in parts:
        part.data.materials[0].node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value=.46
    if skate:ripple(parts,58)
    else:w.swim(parts,40)
    for part in parts:
        part.data.calc_loop_triangles()
        print(name,part.name,len(part.data.loop_triangles),'triangles')
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
        export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
        export_armature_object_remove=True,export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
        export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE')
